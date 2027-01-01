import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import mongoose from "mongoose";
import { createApp } from "../src/app.js";
import { connectDatabase } from "../src/config/db.js";
import { Assessment } from "../src/models/Assessment.js";
import { PatientConnection } from "../src/models/PatientConnection.js";
import { RehabilitationPlan } from "../src/models/RehabilitationPlan.js";
import { User } from "../src/models/User.js";

process.env.NODE_ENV = "test";
process.env.JWT_SECRET =
  process.env.JWT_SECRET || "test-jwt-secret-key-at-least-32-chars";
process.env.JWT_EXPIRES_IN = "7d";
process.env.CLIENT_ORIGIN = "http://localhost:5173";

const TEST_DB_URI =
  process.env.TEST_PHASE4_MONGODB_URI ||
  "mongodb://127.0.0.1:27017/rehabmate_test_phase4";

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
let pendingPhysio;
let connectionId1;

before(async () => {
  await connectDatabase(TEST_DB_URI);
  await Promise.all([
    User.deleteMany({}),
    PatientConnection.deleteMany({}),
    Assessment.deleteMany({}),
    RehabilitationPlan.deleteMany({}),
  ]);

  const app = createApp();
  await new Promise((resolve) => {
    server = app.listen(0, "127.0.0.1", () => {
      const address = server.address();
      baseUrl = `http://127.0.0.1:${address.port}`;
      resolve();
    });
  });

  patient1 = await registerUser({
    fullName: "P4 Patient One",
    email: "p4.patient1@example.com",
    password: "Password123!",
    role: "patient",
  });

  patient2 = await registerUser({
    fullName: "P4 Patient Two",
    email: "p4.patient2@example.com",
    password: "Password123!",
    role: "patient",
  });

  physio1 = await registerUser({
    fullName: "Dr. P4 Physio One",
    email: "p4.physio1@clinic.org",
    password: "Password123!",
    role: "physiotherapist",
  });
  await User.findByIdAndUpdate(physio1.body.user.id, {
    accountStatus: "active",
  });

  physio2 = await registerUser({
    fullName: "Dr. P4 Physio Two",
    email: "p4.physio2@clinic.org",
    password: "Password123!",
    role: "physiotherapist",
  });
  await User.findByIdAndUpdate(physio2.body.user.id, {
    accountStatus: "active",
  });

  pendingPhysio = await registerUser({
    fullName: "Dr. P4 Pending",
    email: "p4.pending@clinic.org",
    password: "Password123!",
    role: "physiotherapist",
  });

  // Establish accepted connection between physio1 and patient1
  const reqRes = await fetch(`${baseUrl}/api/physio/connections`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Cookie: physio1.cookie,
    },
    body: JSON.stringify({ patientId: patient1.body.user.id }),
  });
  const reqBody = await reqRes.json();
  connectionId1 = reqBody.connection.connectionId;

  await fetch(`${baseUrl}/api/patient/connections/${connectionId1}/accept`, {
    method: "PATCH",
    headers: { Cookie: patient1.cookie },
  });
});

after(async () => {
  await Promise.all([
    User.deleteMany({}),
    PatientConnection.deleteMany({}),
    Assessment.deleteMany({}),
    RehabilitationPlan.deleteMany({}),
  ]);
  await mongoose.disconnect();
  if (server) {
    await new Promise((resolve) => server.close(resolve));
  }
});

test("Assessments: create initial & follow-up, retrieve, update with revision history, enforce auth", async () => {
  // Invalid patientId returns 400
  const badPatientRes = await fetch(`${baseUrl}/api/assessments`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Cookie: physio1.cookie,
    },
    body: JSON.stringify({
      patientId: "not-an-id",
      assessmentType: "initial",
      patientReportedConcerns: "Stiffness",
    }),
  });
  assert.equal(badPatientRes.status, 400);

  // Patient cannot create assessments
  const patientCreate = await fetch(`${baseUrl}/api/assessments`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Cookie: patient1.cookie,
    },
    body: JSON.stringify({
      patientId: patient1.body.user.id,
      assessmentType: "initial",
      patientReportedConcerns: "Self entry",
    }),
  });
  assert.equal(patientCreate.status, 403);

  // Pending physiotherapist cannot create assessments
  const pendingCreate = await fetch(`${baseUrl}/api/assessments`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Cookie: pendingPhysio.cookie,
    },
    body: JSON.stringify({
      patientId: patient1.body.user.id,
      assessmentType: "initial",
      patientReportedConcerns: "Pending test",
    }),
  });
  assert.equal(pendingCreate.status, 403);

  // Unconnected physio2 cannot create assessment for patient1
  const unconnectedCreate = await fetch(`${baseUrl}/api/assessments`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Cookie: physio2.cookie,
    },
    body: JSON.stringify({
      patientId: patient1.body.user.id,
      assessmentType: "initial",
      patientReportedConcerns: "Unauthorized",
    }),
  });
  assert.equal(unconnectedCreate.status, 403);

  // Connected physio1 creates initial assessment
  const initialRes = await fetch(`${baseUrl}/api/assessments`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Cookie: physio1.cookie,
    },
    body: JSON.stringify({
      patientId: patient1.body.user.id,
      assessmentType: "initial",
      assessmentDate: "2026-12-20T09:00:00.000Z",
      patientReportedConcerns: "Mild stiffness after sitting",
      functionalObservations: "Independent sit-to-stand with mild hesitation",
      mobilityObservations: "Right knee extension slightly limited",
      assessmentNotes: "Baseline observation recorded.",
    }),
  });
  assert.equal(initialRes.status, 201);
  const initialBody = await initialRes.json();
  const initialId = initialBody.assessment.id;

  // Connected physio1 creates follow-up assessment
  const followUpRes = await fetch(`${baseUrl}/api/assessments`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Cookie: physio1.cookie,
    },
    body: JSON.stringify({
      patientId: patient1.body.user.id,
      assessmentType: "follow-up",
      assessmentDate: "2026-12-28T09:00:00.000Z",
      patientReportedConcerns: "Less stiffness in the morning",
      functionalObservations: "Smoother chair rise",
    }),
  });
  assert.equal(followUpRes.status, 201);

  // Patient1 and physio1 can list assessments; patient2 and physio2 cannot
  const p1List = await fetch(
    `${baseUrl}/api/patients/${patient1.body.user.id}/assessments`,
    { headers: { Cookie: patient1.cookie } }
  );
  assert.equal(p1List.status, 200);
  const p1ListBody = await p1List.json();
  assert.equal(p1ListBody.assessments.length, 2);

  const p2List = await fetch(
    `${baseUrl}/api/patients/${patient1.body.user.id}/assessments`,
    { headers: { Cookie: patient2.cookie } }
  );
  assert.equal(p2List.status, 403);

  const physio2List = await fetch(
    `${baseUrl}/api/patients/${patient1.body.user.id}/assessments`,
    { headers: { Cookie: physio2.cookie } }
  );
  assert.equal(physio2List.status, 403);

  // Invalid assessment ID returns 400
  const badAssessmentId = await fetch(`${baseUrl}/api/assessments/invalid-id`, {
    headers: { Cookie: physio1.cookie },
  });
  assert.equal(badAssessmentId.status, 400);

  // Update assessment preserves revisionHistory
  const updateRes = await fetch(`${baseUrl}/api/assessments/${initialId}`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
      Cookie: physio1.cookie,
    },
    body: JSON.stringify({
      assessmentNotes: "Updated baseline note after review.",
    }),
  });
  assert.equal(updateRes.status, 200);
  const updateBody = await updateRes.json();
  assert.equal(
    updateBody.assessment.assessmentNotes,
    "Updated baseline note after review."
  );
  assert.equal(updateBody.assessment.revisionHistory.length, 1);
  assert.equal(
    updateBody.assessment.revisionHistory[0].previousValues.assessmentNotes,
    "Baseline observation recorded."
  );

  // Patient cannot update assessment
  const patientUpdate = await fetch(`${baseUrl}/api/assessments/${initialId}`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
      Cookie: patient1.cookie,
    },
    body: JSON.stringify({ assessmentNotes: "Tampered" }),
  });
  assert.equal(patientUpdate.status, 403);
});

test("Rehabilitation plans: create, validate references/dates, version history, status transitions, read-only patient, and removal revocation", async () => {
  // Fetch physio1's assessment for patient1
  const listAssessments = await fetch(
    `${baseUrl}/api/patients/${patient1.body.user.id}/assessments`,
    { headers: { Cookie: physio1.cookie } }
  );
  const { assessments } = await listAssessments.json();
  const validAssessmentId = assessments[0].id;

  // Invalid assessment reference (non-existent ObjectId) returns 404
  const fakeAssessmentId = new mongoose.Types.ObjectId().toString();
  const missingAssessmentRes = await fetch(`${baseUrl}/api/plans`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Cookie: physio1.cookie,
    },
    body: JSON.stringify({
      patientId: patient1.body.user.id,
      assessmentId: fakeAssessmentId,
      planName: "Invalid Ref Plan",
      goals: ["Goal 1"],
      startDate: "2026-12-29",
    }),
  });
  assert.equal(missingAssessmentRes.status, 404);

  // Invalid date range (endDate < startDate) returns 400
  const badDateRes = await fetch(`${baseUrl}/api/plans`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Cookie: physio1.cookie,
    },
    body: JSON.stringify({
      patientId: patient1.body.user.id,
      assessmentId: validAssessmentId,
      planName: "Bad Date Plan",
      goals: ["Goal 1"],
      startDate: "2026-12-29",
      endDate: "2026-12-01",
    }),
  });
  assert.equal(badDateRes.status, 400);

  // Valid plan creation (draft v1)
  const createRes = await fetch(`${baseUrl}/api/plans`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Cookie: physio1.cookie,
    },
    body: JSON.stringify({
      patientId: patient1.body.user.id,
      assessmentId: validAssessmentId,
      planName: "Initial Mobility Plan",
      goals: ["Improve knee comfort", "Maintain upright posture"],
      startDate: "2026-12-29",
      endDate: "2027-01-31",
      notes: "Phase 1 gentle focus.",
    }),
  });
  assert.equal(createRes.status, 201);
  const { plan } = await createRes.json();
  assert.equal(plan.status, "draft");
  assert.equal(plan.version, 1);

  // Invalid plan ID returns 400
  const badPlanId = await fetch(`${baseUrl}/api/plans/not-an-id`, {
    headers: { Cookie: physio1.cookie },
  });
  assert.equal(badPlanId.status, 400);

  // Patient1 can read own plan (without internal notes/versionHistory), cannot modify plan or status
  const p1PlanRead = await fetch(`${baseUrl}/api/plans/${plan.id}`, {
    headers: { Cookie: patient1.cookie },
  });
  assert.equal(p1PlanRead.status, 200);
  const p1PlanBody = await p1PlanRead.json();
  assert.equal(p1PlanBody.plan.notes, undefined);
  assert.equal(p1PlanBody.plan.versionHistory, undefined);

  const p1PlanPatch = await fetch(`${baseUrl}/api/plans/${plan.id}`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
      Cookie: patient1.cookie,
    },
    body: JSON.stringify({ planName: "Patient Edit" }),
  });
  assert.equal(p1PlanPatch.status, 403);

  const p1StatusPatch = await fetch(`${baseUrl}/api/plans/${plan.id}/status`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
      Cookie: patient1.cookie,
    },
    body: JSON.stringify({ status: "active" }),
  });
  assert.equal(p1StatusPatch.status, 403);

  // Cross-patient and cross-physio access prevented
  const p2Read = await fetch(`${baseUrl}/api/plans/${plan.id}`, {
    headers: { Cookie: patient2.cookie },
  });
  assert.equal(p2Read.status, 403);

  const physio2Read = await fetch(`${baseUrl}/api/plans/${plan.id}`, {
    headers: { Cookie: physio2.cookie },
  });
  assert.equal(physio2Read.status, 403);

  // Update plan increments version and stores versionHistory snapshot
  const reviseRes = await fetch(`${baseUrl}/api/plans/${plan.id}`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
      Cookie: physio1.cookie,
    },
    body: JSON.stringify({
      planName: "Revised Mobility Plan",
      notes: "Updated after discussion.",
    }),
  });
  assert.equal(reviseRes.status, 200);
  const revisedBody = await reviseRes.json();
  assert.equal(revisedBody.plan.version, 2);
  assert.equal(revisedBody.plan.versionHistory.length, 1);
  assert.equal(
    revisedBody.plan.versionHistory[0].planName,
    "Initial Mobility Plan"
  );

  // Status transitions: draft -> active -> paused -> completed; completed is terminal
  const toActive = await fetch(`${baseUrl}/api/plans/${plan.id}/status`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
      Cookie: physio1.cookie,
    },
    body: JSON.stringify({ status: "active" }),
  });
  assert.equal(toActive.status, 200);

  const toPaused = await fetch(`${baseUrl}/api/plans/${plan.id}/status`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
      Cookie: physio1.cookie,
    },
    body: JSON.stringify({ status: "paused" }),
  });
  assert.equal(toPaused.status, 200);

  const toCompleted = await fetch(`${baseUrl}/api/plans/${plan.id}/status`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
      Cookie: physio1.cookie,
    },
    body: JSON.stringify({ status: "completed" }),
  });
  assert.equal(toCompleted.status, 200);

  const invalidReopen = await fetch(`${baseUrl}/api/plans/${plan.id}/status`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
      Cookie: physio1.cookie,
    },
    body: JSON.stringify({ status: "active" }),
  });
  assert.equal(invalidReopen.status, 409);

  // Removing connection immediately revokes physiotherapist access
  await fetch(`${baseUrl}/api/connections/${connectionId1}`, {
    method: "DELETE",
    headers: { Cookie: patient1.cookie },
  });

  const revokedPlanRead = await fetch(`${baseUrl}/api/plans/${plan.id}`, {
    headers: { Cookie: physio1.cookie },
  });
  assert.equal(revokedPlanRead.status, 403);

  const revokedAssessments = await fetch(
    `${baseUrl}/api/patients/${patient1.body.user.id}/assessments`,
    { headers: { Cookie: physio1.cookie } }
  );
  assert.equal(revokedAssessments.status, 403);

  // Patient still retains read-only access to own history after disconnect
  const p1StillReads = await fetch(
    `${baseUrl}/api/patients/${patient1.body.user.id}/plans`,
    { headers: { Cookie: patient1.cookie } }
  );
  assert.equal(p1StillReads.status, 200);
});
