import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import jwt from "jsonwebtoken";
import mongoose from "mongoose";
import { createApp } from "../src/app.js";
import { connectDatabase } from "../src/config/db.js";
import { User } from "../src/models/User.js";
import { AUTH_COOKIE_NAME } from "../src/utils/jwt.js";

process.env.NODE_ENV = "test";
process.env.JWT_SECRET =
  process.env.JWT_SECRET || "test-jwt-secret-key-at-least-32-chars";
process.env.JWT_EXPIRES_IN = "7d";
process.env.CLIENT_ORIGIN = "http://localhost:5173";

const TEST_DB_URI =
  process.env.TEST_MONGODB_URI || "mongodb://127.0.0.1:27017/rehabmate_test";

let server;
let baseUrl;

function extractCookie(res) {
  const setCookie = res.headers.get("set-cookie");
  if (!setCookie) return "";
  return setCookie.split(";")[0];
}

before(async () => {
  await connectDatabase(TEST_DB_URI);
  await User.deleteMany({});
  const app = createApp();
  await new Promise((resolve) => {
    server = app.listen(0, "127.0.0.1", () => {
      const address = server.address();
      baseUrl = `http://127.0.0.1:${address.port}`;
      resolve();
    });
  });
});

after(async () => {
  await User.deleteMany({});
  await mongoose.disconnect();
  if (server) {
    await new Promise((resolve) => server.close(resolve));
  }
});

test("Health endpoint reports connected database", async () => {
  const res = await fetch(`${baseUrl}/api/health`);
  assert.equal(res.status, 200);
  const body = await res.json();
  assert.equal(body.status, "ok");
  assert.equal(body.database, "connected");
});

test("Invalid registration inputs return 400", async () => {
  const res = await fetch(`${baseUrl}/api/auth/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      fullName: "A",
      email: "bad-email",
      password: "123",
      role: "admin",
    }),
  });
  assert.equal(res.status, 400);
  const body = await res.json();
  assert.ok(body.errors.fullName);
  assert.ok(body.errors.email);
  assert.ok(body.errors.password);
  assert.ok(body.errors.role);
});

test("Patient registration hashes password, sets active status & HttpOnly cookie, and allows patient dashboard", async () => {
  const res = await fetch(`${baseUrl}/api/auth/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      fullName: "Asha Verma",
      email: "Asha.Verma@Example.com",
      password: "StrongPassword123",
      role: "patient",
      rehabFocus: "Knee recovery",
    }),
  });

  assert.equal(res.status, 201);
  const setCookieHeader = res.headers.get("set-cookie") || "";
  assert.match(setCookieHeader, /HttpOnly/i);
  const cookie = extractCookie(res);
  assert.ok(cookie.startsWith(`${AUTH_COOKIE_NAME}=`));

  const body = await res.json();
  assert.equal(body.user.email, "asha.verma@example.com");
  assert.equal(body.user.role, "patient");
  assert.equal(body.user.accountStatus, "active");
  assert.equal(body.user.passwordHash, undefined);

  const dbUser = await User.findById(body.user.id).select("+passwordHash");
  assert.ok(dbUser.passwordHash.startsWith("$2"));
  assert.notEqual(dbUser.passwordHash, "StrongPassword123");

  // Session restore via /api/auth/me
  const meRes = await fetch(`${baseUrl}/api/auth/me`, {
    headers: { Cookie: cookie },
  });
  assert.equal(meRes.status, 200);
  const meBody = await meRes.json();
  assert.equal(meBody.user.email, "asha.verma@example.com");

  // Patient can access patient dashboard
  const patientDash = await fetch(`${baseUrl}/api/patient/dashboard`, {
    headers: { Cookie: cookie },
  });
  assert.equal(patientDash.status, 200);
  const dashBody = await patientDash.json();
  assert.deepEqual(dashBody.assignedExercises, []);
  assert.deepEqual(dashBody.recentSessions, []);

  // Patient cannot access physiotherapist dashboard
  const physioDash = await fetch(`${baseUrl}/api/physio/dashboard`, {
    headers: { Cookie: cookie },
  });
  assert.equal(physioDash.status, 403);
});

test("Duplicate email registration returns 409", async () => {
  const res = await fetch(`${baseUrl}/api/auth/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      fullName: "Duplicate Patient",
      email: "asha.verma@example.com",
      password: "StrongPassword123",
      role: "patient",
    }),
  });
  assert.equal(res.status, 409);
});

test("Login validates input, rejects wrong password, and supports logout", async () => {
  const invalidRes = await fetch(`${baseUrl}/api/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: "invalid", password: "" }),
  });
  assert.equal(invalidRes.status, 400);

  const wrongRes = await fetch(`${baseUrl}/api/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      email: "asha.verma@example.com",
      password: "WrongPassword999",
    }),
  });
  assert.equal(wrongRes.status, 401);

  const loginRes = await fetch(`${baseUrl}/api/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      email: "ASHA.VERMA@EXAMPLE.COM",
      password: "StrongPassword123",
    }),
  });
  assert.equal(loginRes.status, 200);
  const cookie = extractCookie(loginRes);
  assert.ok(cookie);

  const logoutRes = await fetch(`${baseUrl}/api/auth/logout`, {
    method: "POST",
    headers: { Cookie: cookie },
  });
  assert.equal(logoutRes.status, 200);
  const clearedCookie = logoutRes.headers.get("set-cookie") || "";
  assert.match(clearedCookie, /rehabmate_token=;/);
});

test("Invalid, missing, and expired tokens return 401", async () => {
  const missingRes = await fetch(`${baseUrl}/api/auth/me`);
  assert.equal(missingRes.status, 401);

  const invalidRes = await fetch(`${baseUrl}/api/auth/me`, {
    headers: { Cookie: `${AUTH_COOKIE_NAME}=not-a-valid-jwt` },
  });
  assert.equal(invalidRes.status, 401);

  const expiredToken = jwt.sign(
    { sub: new mongoose.Types.ObjectId().toString(), role: "patient" },
    process.env.JWT_SECRET,
    { expiresIn: -10 }
  );
  const expiredRes = await fetch(`${baseUrl}/api/auth/me`, {
    headers: { Cookie: `${AUTH_COOKIE_NAME}=${expiredToken}` },
  });
  assert.equal(expiredRes.status, 401);
});

test("Physiotherapist registration defaults to pending, blocks therapist routes until approved, and enforces role separation", async () => {
  const regRes = await fetch(`${baseUrl}/api/auth/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      fullName: "Dr. Kabir Rao",
      email: "kabir.rao@clinic.org",
      password: "ClinicPassword123",
      role: "physiotherapist",
      specialization: "Orthopedic Physiotherapy",
      clinicName: "Greenleaf Rehab",
      licenseReference: "PT-99881",
    }),
  });
  assert.equal(regRes.status, 201);
  const regBody = await regRes.json();
  assert.equal(regBody.user.role, "physiotherapist");
  assert.equal(regBody.user.accountStatus, "pending");

  const physioCookie = extractCookie(regRes);

  // Pending physiotherapist can check /me but is blocked from /api/physio/dashboard
  const meRes = await fetch(`${baseUrl}/api/auth/me`, {
    headers: { Cookie: physioCookie },
  });
  assert.equal(meRes.status, 200);

  const blockedPhysioRes = await fetch(`${baseUrl}/api/physio/dashboard`, {
    headers: { Cookie: physioCookie },
  });
  assert.equal(blockedPhysioRes.status, 403);
  const blockedBody = await blockedPhysioRes.json();
  assert.equal(blockedBody.code, "ACCOUNT_PENDING");

  // Simulate future admin approval in database
  await User.findByIdAndUpdate(regBody.user.id, { accountStatus: "active" });

  const approvedRes = await fetch(`${baseUrl}/api/physio/dashboard`, {
    headers: { Cookie: physioCookie },
  });
  assert.equal(approvedRes.status, 200);
  const approvedBody = await approvedRes.json();
  assert.deepEqual(approvedBody.patients, []);
  assert.equal(approvedBody.assignmentSection.enabled, false);

  // Approved physiotherapist cannot access patient dashboard
  const crossRoleRes = await fetch(`${baseUrl}/api/patient/dashboard`, {
    headers: { Cookie: physioCookie },
  });
  assert.equal(crossRoleRes.status, 403);

  // Inactive account restriction
  await User.findByIdAndUpdate(regBody.user.id, { accountStatus: "inactive" });

  const inactiveMeRes = await fetch(`${baseUrl}/api/auth/me`, {
    headers: { Cookie: physioCookie },
  });
  assert.equal(inactiveMeRes.status, 403);

  const inactiveLoginRes = await fetch(`${baseUrl}/api/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      email: "kabir.rao@clinic.org",
      password: "ClinicPassword123",
    }),
  });
  assert.equal(inactiveLoginRes.status, 403);
});
