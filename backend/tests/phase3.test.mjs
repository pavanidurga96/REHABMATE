import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import mongoose from "mongoose";
import { createApp } from "../src/app.js";
import { connectDatabase } from "../src/config/db.js";
import { Exercise } from "../src/models/Exercise.js";
import { PatientConnection } from "../src/models/PatientConnection.js";
import { User } from "../src/models/User.js";
import { seedExercises } from "../src/seeds/seedExercises.js";

process.env.NODE_ENV = "test";
process.env.JWT_SECRET =
  process.env.JWT_SECRET || "test-jwt-secret-key-at-least-32-chars";
process.env.JWT_EXPIRES_IN = "7d";
process.env.CLIENT_ORIGIN = "http://localhost:5173";

const TEST_DB_URI =
  process.env.TEST_PHASE3_MONGODB_URI ||
  "mongodb://127.0.0.1:27017/rehabmate_test_phase3";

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
let inactivePatient;

before(async () => {
  await connectDatabase(TEST_DB_URI);
  await Promise.all([
    User.deleteMany({}),
    PatientConnection.deleteMany({}),
    Exercise.deleteMany({}),
  ]);

  await seedExercises({ disconnectAfter: false });

  // Create one inactive exercise to verify it is hidden from public library endpoints
  await Exercise.create({
    name: "Archived Clinical Drill",
    slug: "archived-clinical-drill",
    description: "Unpublished exercise used to verify inactive filtering.",
    bodyRegion: "Knee",
    category: "Mobility",
    difficulty: "Beginner",
    equipment: "None",
    startingPosition: "Seated upright.",
    instructions: ["Step 1"],
    recommendedRepetitions: "5 reps",
    recommendedDuration: "1 minute",
    monitoringSupported: false,
    isActive: false,
  });

  const app = createApp();
  await new Promise((resolve) => {
    server = app.listen(0, "127.0.0.1", () => {
      const address = server.address();
      baseUrl = `http://127.0.0.1:${address.port}`;
      resolve();
    });
  });

  patient1 = await registerUser({
    fullName: "Patient One",
    email: "patient.one@example.com",
    password: "Password123!",
    role: "patient",
    rehabFocus: "Knee mobility",
  });

  patient2 = await registerUser({
    fullName: "Patient Two",
    email: "patient.two@example.com",
    password: "Password123!",
    role: "patient",
    rehabFocus: "Shoulder stretch",
  });

  inactivePatient = await registerUser({
    fullName: "Inactive Patient",
    email: "inactive.patient@example.com",
    password: "Password123!",
    role: "patient",
  });
  await User.findByIdAndUpdate(inactivePatient.body.user.id, {
    accountStatus: "inactive",
  });

  physio1 = await registerUser({
    fullName: "Dr. Physio One",
    email: "physio.one@clinic.org",
    password: "Password123!",
    role: "physiotherapist",
    specialization: "Orthopedic",
    clinicName: "Greenleaf Clinic",
  });
  await User.findByIdAndUpdate(physio1.body.user.id, {
    accountStatus: "active",
  });

  physio2 = await registerUser({
    fullName: "Dr. Physio Two",
    email: "physio.two@clinic.org",
    password: "Password123!",
    role: "physiotherapist",
  });
  await User.findByIdAndUpdate(physio2.body.user.id, {
    accountStatus: "active",
  });

  pendingPhysio = await registerUser({
    fullName: "Dr. Pending Physio",
    email: "physio.pending@clinic.org",
    password: "Password123!",
    role: "physiotherapist",
  });
});

after(async () => {
  await Promise.all([
    User.deleteMany({}),
    PatientConnection.deleteMany({}),
    Exercise.deleteMany({}),
  ]);
  await mongoose.disconnect();
  if (server) {
    await new Promise((resolve) => server.close(resolve));
  }
});

test("Patient search enforces active physiotherapist role and returns minimal masked fields", async () => {
  const nonPhysioRes = await fetch(
    `${baseUrl}/api/physio/patients/search?email=patient.one@example.com`,
    { headers: { Cookie: patient1.cookie } }
  );
  assert.equal(nonPhysioRes.status, 403);

  const pendingRes = await fetch(
    `${baseUrl}/api/physio/patients/search?email=patient.one@example.com`,
    { headers: { Cookie: pendingPhysio.cookie } }
  );
  assert.equal(pendingRes.status, 403);

  const searchRes = await fetch(
    `${baseUrl}/api/physio/patients/search?email=PATIENT.ONE@example.com`,
    { headers: { Cookie: physio1.cookie } }
  );
  assert.equal(searchRes.status, 200);
  const data = await searchRes.json();
  assert.equal(data.patient.id, patient1.body.user.id);
  assert.equal(data.patient.fullName, "Patient One");
  assert.notEqual(data.patient.maskedEmail, "patient.one@example.com");
  assert.equal(data.patient.email, undefined);
  assert.equal(data.patient.passwordHash, undefined);
  assert.equal(data.patient.connectionStatus, "none");
});

test("Connection workflow: invalid patientId, send, prevent duplicate, wrong-patient block, accept, access patient, remove revokes access", async () => {
  // Invalid patientId returns 400
  const invalidIdRes = await fetch(`${baseUrl}/api/physio/connections`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Cookie: physio1.cookie,
    },
    body: JSON.stringify({ patientId: "not-a-valid-object-id" }),
  });
  assert.equal(invalidIdRes.status, 400);

  // Pending physiotherapist cannot send connection requests
  const pendingSend = await fetch(`${baseUrl}/api/physio/connections`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Cookie: pendingPhysio.cookie,
    },
    body: JSON.stringify({ patientId: patient1.body.user.id }),
  });
  assert.equal(pendingSend.status, 403);

  // Send request succeeds
  const createRes = await fetch(`${baseUrl}/api/physio/connections`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Cookie: physio1.cookie,
    },
    body: JSON.stringify({ patientId: patient1.body.user.id }),
  });
  assert.equal(createRes.status, 201);
  const createBody = await createRes.json();
  const connectionId = createBody.connection.connectionId;

  // Duplicate pending request is prevented
  const dupRes = await fetch(`${baseUrl}/api/physio/connections`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Cookie: physio1.cookie,
    },
    body: JSON.stringify({ patientId: patient1.body.user.id }),
  });
  assert.equal(dupRes.status, 409);

  // Patient 1 sees incoming request; Patient 2 does not
  const p1ReqRes = await fetch(`${baseUrl}/api/patient/connections/requests`, {
    headers: { Cookie: patient1.cookie },
  });
  assert.equal(p1ReqRes.status, 200);
  const p1ReqBody = await p1ReqRes.json();
  assert.equal(p1ReqBody.requests.length, 1);

  const p2ReqRes = await fetch(`${baseUrl}/api/patient/connections/requests`, {
    headers: { Cookie: patient2.cookie },
  });
  const p2ReqBody = await p2ReqRes.json();
  assert.equal(p2ReqBody.requests.length, 0);

  // Wrong patient cannot respond to another patient's request
  const wrongPatientAccept = await fetch(
    `${baseUrl}/api/patient/connections/${connectionId}/accept`,
    {
      method: "PATCH",
      headers: { Cookie: patient2.cookie },
    }
  );
  assert.equal(wrongPatientAccept.status, 403);

  // Unconnected physio cannot access patient details
  const unconnectedDetail = await fetch(
    `${baseUrl}/api/physio/patients/${patient1.body.user.id}`,
    { headers: { Cookie: physio1.cookie } }
  );
  assert.equal(unconnectedDetail.status, 403);

  // Patient 1 accepts request
  const acceptRes = await fetch(
    `${baseUrl}/api/patient/connections/${connectionId}/accept`,
    {
      method: "PATCH",
      headers: { Cookie: patient1.cookie },
    }
  );
  assert.equal(acceptRes.status, 200);

  // Connected physio1 can access permitted patient details
  const connectedDetail = await fetch(
    `${baseUrl}/api/physio/patients/${patient1.body.user.id}`,
    { headers: { Cookie: physio1.cookie } }
  );
  assert.equal(connectedDetail.status, 200);
  const detailBody = await connectedDetail.json();
  assert.equal(detailBody.patient.fullName, "Patient One");

  // Unconnected physio2 still cannot access patient1
  const otherPhysioDetail = await fetch(
    `${baseUrl}/api/physio/patients/${patient1.body.user.id}`,
    { headers: { Cookie: physio2.cookie } }
  );
  assert.equal(otherPhysioDetail.status, 403);

  // Patient cannot access another patient's profile via physio endpoint
  const crossPatientRes = await fetch(
    `${baseUrl}/api/physio/patients/${patient2.body.user.id}`,
    { headers: { Cookie: patient1.cookie } }
  );
  assert.equal(crossPatientRes.status, 403);

  // Unrelated participant cannot remove connection
  const unauthorizedDelete = await fetch(
    `${baseUrl}/api/connections/${connectionId}`,
    {
      method: "DELETE",
      headers: { Cookie: physio2.cookie },
    }
  );
  assert.equal(unauthorizedDelete.status, 403);

  // Patient removes connection -> immediate revocation
  const removeRes = await fetch(`${baseUrl}/api/connections/${connectionId}`, {
    method: "DELETE",
    headers: { Cookie: patient1.cookie },
  });
  assert.equal(removeRes.status, 200);

  const revokedDetail = await fetch(
    `${baseUrl}/api/physio/patients/${patient1.body.user.id}`,
    { headers: { Cookie: physio1.cookie } }
  );
  assert.equal(revokedDetail.status, 403);
});

test("Patient can reject a request and receive a new request later", async () => {
  const req1 = await fetch(`${baseUrl}/api/physio/connections`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Cookie: physio2.cookie,
    },
    body: JSON.stringify({ patientId: patient2.body.user.id }),
  });
  assert.equal(req1.status, 201);
  const req1Body = await req1.json();

  const rejectRes = await fetch(
    `${baseUrl}/api/patient/connections/${req1Body.connection.connectionId}/reject`,
    {
      method: "PATCH",
      headers: { Cookie: patient2.cookie },
    }
  );
  assert.equal(rejectRes.status, 200);

  // New request after rejection creates a new pending record without overwriting history
  const req2 = await fetch(`${baseUrl}/api/physio/connections`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Cookie: physio2.cookie,
    },
    body: JSON.stringify({ patientId: patient2.body.user.id }),
  });
  assert.equal(req2.status, 201);

  const historyCount = await PatientConnection.countDocuments({
    physiotherapistId: physio2.body.user.id,
    patientId: patient2.body.user.id,
  });
  assert.equal(historyCount, 2);
});

test("Exercise library supports listing, search, filters, pagination, detail, invalid IDs, and authorization", async () => {
  // Unauthorized access blocked
  const unauthRes = await fetch(`${baseUrl}/api/exercises`);
  assert.equal(unauthRes.status, 401);

  const pendingRes = await fetch(`${baseUrl}/api/exercises`, {
    headers: { Cookie: pendingPhysio.cookie },
  });
  assert.equal(pendingRes.status, 403);

  const inactiveRes = await fetch(`${baseUrl}/api/exercises`, {
    headers: { Cookie: inactivePatient.cookie },
  });
  assert.equal(inactiveRes.status, 403);

  // List active exercises (12 seeded; inactive archived drill excluded)
  const listRes = await fetch(`${baseUrl}/api/exercises?limit=5&page=1`, {
    headers: { Cookie: patient1.cookie },
  });
  assert.equal(listRes.status, 200);
  const listBody = await listRes.json();
  assert.equal(listBody.pagination.total, 12);
  assert.equal(listBody.exercises.length, 5);
  assert.equal(listBody.pagination.totalPages, 3);

  // Page 3 returns remaining 2
  const page3Res = await fetch(`${baseUrl}/api/exercises?limit=5&page=3`, {
    headers: { Cookie: physio1.cookie },
  });
  assert.equal(page3Res.status, 200);
  const page3Body = await page3Res.json();
  assert.equal(page3Body.exercises.length, 2);

  // Search by name
  const searchRes = await fetch(`${baseUrl}/api/exercises?search=knee`, {
    headers: { Cookie: patient1.cookie },
  });
  assert.equal(searchRes.status, 200);
  const searchBody = await searchRes.json();
  assert.equal(searchBody.exercises.length, 1);
  assert.equal(searchBody.exercises[0].slug, "seated-knee-extension");

  // Filter by bodyRegion, category, difficulty
  const filterRes = await fetch(
    `${baseUrl}/api/exercises?bodyRegion=Ankle&category=Balance&difficulty=Intermediate`,
    { headers: { Cookie: physio1.cookie } }
  );
  assert.equal(filterRes.status, 200);
  const filterBody = await filterRes.json();
  assert.equal(filterBody.exercises.length, 1);
  assert.equal(filterBody.exercises[0].slug, "standing-heel-raises");

  // Detail retrieval
  const detailRes = await fetch(
    `${baseUrl}/api/exercises/${searchBody.exercises[0].id}`,
    { headers: { Cookie: patient1.cookie } }
  );
  assert.equal(detailRes.status, 200);
  const detailBody = await detailRes.json();
  assert.ok(Array.isArray(detailBody.exercise.instructions));
  assert.equal(detailBody.exercise.monitoringSupported, true);

  // Invalid ID returns 400
  const badIdRes = await fetch(`${baseUrl}/api/exercises/not-a-valid-id`, {
    headers: { Cookie: patient1.cookie },
  });
  assert.equal(badIdRes.status, 400);

  // Inactive exercise is not accessible via detail endpoint
  const inactiveEx = await Exercise.findOne({ slug: "archived-clinical-drill" });
  const inactiveDetailRes = await fetch(
    `${baseUrl}/api/exercises/${inactiveEx._id.toString()}`,
    { headers: { Cookie: physio1.cookie } }
  );
  assert.equal(inactiveDetailRes.status, 404);
});
