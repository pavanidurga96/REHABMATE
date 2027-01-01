import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import mongoose from "mongoose";
import { createApp } from "../src/app.js";
import { connectDatabase } from "../src/config/db.js";
import { Assessment } from "../src/models/Assessment.js";
import { Exercise } from "../src/models/Exercise.js";
import { ExerciseAssignment } from "../src/models/ExerciseAssignment.js";
import { PatientConnection } from "../src/models/PatientConnection.js";
import { RehabilitationPlan } from "../src/models/RehabilitationPlan.js";
import { User } from "../src/models/User.js";
import { seedExercises } from "../src/seeds/seedExercises.js";

process.env.NODE_ENV = "test";
process.env.JWT_SECRET =
  process.env.JWT_SECRET || "test-jwt-secret-key-at-least-32-chars";
process.env.JWT_EXPIRES_IN = "7d";
process.env.CLIENT_ORIGIN = "http://localhost:5173";

const TEST_DB_URI =
  process.env.TEST_PHASE4_ASSIGN_MONGODB_URI ||
  "mongodb://127.0.0.1:27017/rehabmate_test_phase4_assignments";

let server;
let baseUrl;

function extractCookie(res) {
  const setCookie = res.headers.get("set-cookie");
  return setCookie ? setCookie.split(";")[0] : "";
}

async function registerUser(payload) {
  const res = await fetch(`${baseUrl}/api/auth/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  const body = await res.json();
  return { res, body, cookie: extractCookie(res) };
}

let patient1;
let patient2;
let physio1;
let physio2;
let activePlanId;
let exerciseId;
let inactiveExerciseId;

before(async () => {
  await connectDatabase(TEST_DB_URI);
  await Promise.all([
    User.deleteMany({}),
    PatientConnection.deleteMany({}),
    Exercise.deleteMany({}),
    Assessment.deleteMany({}),
    RehabilitationPlan.deleteMany({}),
    ExerciseAssignment.deleteMany({}),
  ]);

  await seedExercises({ disconnectAfter: false });
  const seeded = await Exercise.findOne({ slug: "seated-knee-extension" });
  exerciseId = seeded._id.toString();

  const inactiveEx = await Exercise.create({
    name: "Archived Test Exercise",
    slug: "archived-test-exercise",
    description: "Should not be assignable.",
    bodyRegion: "Knee",
    category: "Mobility",
    difficulty: "Beginner",
    equipment: "None",
    startingPosition: "Seated.",
    instructions: ["Step 1"],
    recommendedRepetitions: "5",
    recommendedDuration: "1 min",
    isActive: false,
  });
  inactiveExerciseId = inactiveEx._id.toString();

  const app = createApp();
  await new Promise((resolve) => {
    server = app.listen(0, "127.0.0.1", () => {
      const address = server.address();
      baseUrl = `http://127.0.0.1:${address.port}`;
      resolve();
    });
  });

  patient1 = await registerUser({
    fullName: "Assign Patient One",
    email: "assign.p1@example.com",
    password: "Password123!",
    role: "patient",
  });
  patient2 = await registerUser({
    fullName: "Assign Patient Two",
    email: "assign.p2@example.com",
    password: "Password123!",
    role: "patient",
  });

  physio1 = await registerUser({
    fullName: "Dr. Assign Physio One",
    email: "assign.ph1@clinic.org",
    password: "Password123!",
    role: "physiotherapist",
  });
  await User.findByIdAndUpdate(physio1.body.user.id, {
    accountStatus: "active",
  });

  physio2 = await registerUser({
    fullName: "Dr. Assign Physio Two",
    email: "assign.ph2@clinic.org",
    password: "Password123!",
    role: "physiotherapist",
  });
  await User.findByIdAndUpdate(physio2.body.user.id, {
    accountStatus: "active",
  });

  // Connect physio1 <-> patient1
  const connRes = await fetch(`${baseUrl}/api/physio/connections`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Cookie: physio1.cookie,
    },
    body: JSON.stringify({ patientId: patient1.body.user.id }),
  });
  const connBody = await connRes.json();
  await fetch(
    `${baseUrl}/api/patient/connections/${connBody.connection.connectionId}/accept`,
    { method: "PATCH", headers: { Cookie: patient1.cookie } }
  );

  // Create assessment & active plan for patient1
  const aRes = await fetch(`${baseUrl}/api/assessments`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Cookie: physio1.cookie,
    },
    body: JSON.stringify({
      patientId: patient1.body.user.id,
      assessmentType: "initial",
      patientReportedConcerns: "Mild stiffness",
    }),
  });
  const aBody = await aRes.json();

  const pRes = await fetch(`${baseUrl}/api/plans`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Cookie: physio1.cookie,
    },
    body: JSON.stringify({
      patientId: patient1.body.user.id,
      assessmentId: aBody.assessment.id,
      planName: "Knee Mobility Plan",
      goals: ["Improve extension comfort"],
      startDate: "2026-12-29",
      status: "active",
    }),
  });
  const pBody = await pRes.json();
  activePlanId = pBody.plan.id;
});

after(async () => {
  await Promise.all([
    User.deleteMany({}),
    PatientConnection.deleteMany({}),
    Exercise.deleteMany({}),
    Assessment.deleteMany({}),
    RehabilitationPlan.deleteMany({}),
    ExerciseAssignment.deleteMany({}),
  ]);
  await mongoose.disconnect();
  if (server) {
    await new Promise((resolve) => server.close(resolve));
  }
});

test("Exercise assignment lifecycle: create, snapshot, validation, security, edit history, pause/resume/complete, and patient filtering", async () => {
  // Invalid plan & exercise references
  const fakeId = new mongoose.Types.ObjectId().toString();
  const badPlanRes = await fetch(`${baseUrl}/api/assignments`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Cookie: physio1.cookie,
    },
    body: JSON.stringify({
      planId: fakeId,
      patientId: patient1.body.user.id,
      exerciseId,
      sets: 3,
      repetitions: "10 reps",
      schedule: "Daily",
    }),
  });
  assert.equal(badPlanRes.status, 404);

  const inactiveExRes = await fetch(`${baseUrl}/api/assignments`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Cookie: physio1.cookie,
    },
    body: JSON.stringify({
      planId: activePlanId,
      patientId: patient1.body.user.id,
      exerciseId: inactiveExerciseId,
      sets: 3,
      repetitions: "10 reps",
      schedule: "Daily",
    }),
  });
  assert.equal(inactiveExRes.status, 404);

  // Patient cannot assign exercises
  const patientAssign = await fetch(`${baseUrl}/api/assignments`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Cookie: patient1.cookie,
    },
    body: JSON.stringify({
      planId: activePlanId,
      patientId: patient1.body.user.id,
      exerciseId,
      sets: 3,
      repetitions: "10 reps",
      schedule: "Daily",
    }),
  });
  assert.equal(patientAssign.status, 403);

  // Successful assignment
  const createRes = await fetch(`${baseUrl}/api/assignments`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Cookie: physio1.cookie,
    },
    body: JSON.stringify({
      planId: activePlanId,
      patientId: patient1.body.user.id,
      exerciseId,
      sets: 3,
      repetitions: "10 reps",
      duration: "3 seconds hold",
      schedule: "Daily, morning",
      personalizedInstructions: "Keep back supported against chair.",
      precautions: ["Stop if sharp pain occurs"],
    }),
  });
  assert.equal(createRes.status, 201);
  const { assignment } = await createRes.json();
  assert.equal(assignment.status, "active");
  assert.equal(assignment.version, 1);
  assert.equal(assignment.exerciseSnapshot.name, "Seated Knee Extension");

  // Patient1 can read own assignment; filter by status
  const p1ListActive = await fetch(
    `${baseUrl}/api/patient/assignments?status=active`,
    { headers: { Cookie: patient1.cookie } }
  );
  assert.equal(p1ListActive.status, 200);
  const p1ListBody = await p1ListActive.json();
  assert.equal(p1ListBody.assignments.length, 1);

  // Connected physio1 can list patient1's assignments; physio2 cannot
  const ph1List = await fetch(
    `${baseUrl}/api/patients/${patient1.body.user.id}/assignments`,
    { headers: { Cookie: physio1.cookie } }
  );
  assert.equal(ph1List.status, 200);
  const ph1ListBody = await ph1List.json();
  assert.equal(ph1ListBody.assignments.length, 1);

  const ph2List = await fetch(
    `${baseUrl}/api/patients/${patient1.body.user.id}/assignments`,
    { headers: { Cookie: physio2.cookie } }
  );
  assert.equal(ph2List.status, 403);

  const p1Detail = await fetch(
    `${baseUrl}/api/patient/assignments/${assignment.id}`,
    { headers: { Cookie: patient1.cookie } }
  );
  assert.equal(p1Detail.status, 200);

  // Cross-patient & cross-physiotherapist access prevented
  const p2Read = await fetch(
    `${baseUrl}/api/patient/assignments/${assignment.id}`,
    { headers: { Cookie: patient2.cookie } }
  );
  assert.equal(p2Read.status, 403);

  const physio2Read = await fetch(
    `${baseUrl}/api/assignments/${assignment.id}`,
    { headers: { Cookie: physio2.cookie } }
  );
  assert.equal(physio2Read.status, 403);

  // Patient cannot modify prescription
  const p1Patch = await fetch(`${baseUrl}/api/assignments/${assignment.id}`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
      Cookie: patient1.cookie,
    },
    body: JSON.stringify({ sets: 1 }),
  });
  assert.equal(p1Patch.status, 403);

  // Edit prescription preserves prescriptionHistory
  const editRes = await fetch(`${baseUrl}/api/assignments/${assignment.id}`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
      Cookie: physio1.cookie,
    },
    body: JSON.stringify({
      sets: 4,
      repetitions: "12 reps",
    }),
  });
  assert.equal(editRes.status, 200);
  const editBody = await editRes.json();
  assert.equal(editBody.assignment.sets, 4);
  assert.equal(editBody.assignment.version, 2);
  assert.equal(editBody.assignment.prescriptionHistory.length, 1);
  assert.equal(editBody.assignment.prescriptionHistory[0].sets, 3);

  // Pause -> resume -> complete; completed is terminal and non-editable
  const pauseRes = await fetch(
    `${baseUrl}/api/assignments/${assignment.id}/status`,
    {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        Cookie: physio1.cookie,
      },
      body: JSON.stringify({ status: "paused" }),
    }
  );
  assert.equal(pauseRes.status, 200);

  const resumeRes = await fetch(
    `${baseUrl}/api/assignments/${assignment.id}/status`,
    {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        Cookie: physio1.cookie,
      },
      body: JSON.stringify({ status: "active" }),
    }
  );
  assert.equal(resumeRes.status, 200);

  const completeRes = await fetch(
    `${baseUrl}/api/assignments/${assignment.id}/status`,
    {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        Cookie: physio1.cookie,
      },
      body: JSON.stringify({ status: "completed" }),
    }
  );
  assert.equal(completeRes.status, 200);

  const reopenRes = await fetch(
    `${baseUrl}/api/assignments/${assignment.id}/status`,
    {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        Cookie: physio1.cookie,
      },
      body: JSON.stringify({ status: "active" }),
    }
  );
  assert.equal(reopenRes.status, 409);

  const editCompleted = await fetch(
    `${baseUrl}/api/assignments/${assignment.id}`,
    {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        Cookie: physio1.cookie,
      },
      body: JSON.stringify({ sets: 5 }),
    }
  );
  assert.equal(editCompleted.status, 409);

  // Patient filtering confirms completed status
  const p1ListCompleted = await fetch(
    `${baseUrl}/api/patient/assignments?status=completed`,
    { headers: { Cookie: patient1.cookie } }
  );
  const completedBody = await p1ListCompleted.json();
  assert.equal(completedBody.assignments.length, 1);

  // Assigning to a completed plan is blocked
  await fetch(`${baseUrl}/api/plans/${activePlanId}/status`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
      Cookie: physio1.cookie,
    },
    body: JSON.stringify({ status: "completed" }),
  });

  const assignClosedPlan = await fetch(`${baseUrl}/api/assignments`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Cookie: physio1.cookie,
    },
    body: JSON.stringify({
      planId: activePlanId,
      patientId: patient1.body.user.id,
      exerciseId,
      sets: 2,
      repetitions: "8 reps",
      schedule: "Daily",
    }),
  });
  assert.equal(assignClosedPlan.status, 409);
});
