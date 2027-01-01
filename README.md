# REHABMATE — AI-Powered Tele-Rehabilitation & Intelligent Movement Monitoring

A modular tele-rehabilitation platform connecting patients and physiotherapists, built incrementally across 8 phases.

## Project Structure

- `frontend/` — React.js + Vite + Tailwind CSS v4 web application (Phase 1 landing page, Phase 2 auth & dashboards, Phase 3 patient management & exercise library, Phase 4 clinical workspace & patient plans/prescriptions)
- `backend/` — Node.js + Express.js + MongoDB API (JWT HttpOnly cookie auth, RBAC, patient–physiotherapist connections, exercise library, assessments, rehabilitation plans, exercise assignments)
- `cv-service/` — Python + FastAPI + MediaPipe Pose + OpenCV service *(placeholder documentation; scheduled for Phase 5+)*

## Required Software

- **Node.js** (v18+ or v20+) and **npm**
- **MongoDB** (local MongoDB Community Server running on `127.0.0.1:27017` or a valid MongoDB Atlas URI)
- **Python 3.10+** *(required later in Phase 5 for `cv-service/`)*

## Environment Configuration

### Backend (`backend/.env`)
Copy `backend/.env.example` to `backend/.env` and customize values (never commit `.env`):

```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://127.0.0.1:27017/rehabmate
JWT_SECRET=replace-with-a-long-random-secret-key-at-least-32-chars
JWT_EXPIRES_IN=7d
CLIENT_ORIGIN=http://localhost:5173
```

### Frontend (`frontend/.env` — optional in local dev)
See `frontend/.env.example`. In local development, Vite proxies `/api` requests to `http://localhost:5000`, so `VITE_API_BASE_URL` can remain empty.

## Setup & Running Locally

### 1. Backend Setup
```powershell
cd backend
npm install
npm run seed:exercises
npm run dev
```
The API server starts on `http://localhost:5000`.

### 2. Frontend Setup
```powershell
cd frontend
npm install
npm run dev
```
The frontend dev server starts on `http://localhost:5173`.

### 3. Seeding the Exercise Library
```powershell
cd backend
npm run seed:exercises
```
The seed script inserts 12 general beginner/intermediate reference exercises across Neck, Shoulder, Elbow, Wrist, Back, Hip, Knee, Ankle, and Full Body. It uses idempotent `$setOnInsert` upserts by `slug`, so running it multiple times will not duplicate or delete existing records.

### 4. Running Tests & Production Build
```powershell
# Backend automated tests (isolated test databases)
cd backend
npm test

# Frontend production build
cd frontend
npm run build
```

## Database Models

- **`User`** (`backend/src/models/User.js`) — `fullName`, `email`, `passwordHash` (`select: false`), `role` (`patient` | `physiotherapist`), `accountStatus` (`active` | `pending` | `inactive`), optional role profiles, verification metadata, timestamps.
- **`PatientConnection`** (`backend/src/models/PatientConnection.js`) — `physiotherapistId`, `patientId`, `status` (`pending` | `accepted` | `rejected` | `cancelled` | `removed`), `requestedAt`, `respondedAt`, `removedAt`, `removedBy`, timestamps. Partial unique index prevents duplicate `pending`/`accepted` pairs while preserving history.
- **`Exercise`** (`backend/src/models/Exercise.js`) — `name`, `slug` (unique), `description`, `bodyRegion`, `category`, `difficulty`, `equipment`, `startingPosition`, `instructions`, `recommendedRepetitions`, `recommendedDuration`, `commonMistakes`, `precautions`, `monitoringSupported`, `monitoringNotes`, `isActive`, timestamps.
- **`Assessment`** (`backend/src/models/Assessment.js`) — `patientId`, `physiotherapistId`, `assessmentType` (`initial` | `follow-up`), `assessmentDate`, `patientReportedConcerns`, `functionalObservations`, `mobilityObservations`, `assessmentNotes`, `revisionHistory`, timestamps.
- **`RehabilitationPlan`** (`backend/src/models/RehabilitationPlan.js`) — `patientId`, `physiotherapistId`, `assessmentId`, `planName`, `goals`, `startDate`, `endDate`, `status` (`draft` | `active` | `paused` | `completed`), `notes`, `version`, `versionHistory`, timestamps.
- **`ExerciseAssignment`** (`backend/src/models/ExerciseAssignment.js`) — `planId`, `patientId`, `physiotherapistId`, `exerciseId`, `exerciseSnapshot`, `sets`, `repetitions`, `duration`, `schedule`, `personalizedInstructions`, `precautions`, `status` (`active` | `paused` | `completed`), `assignedAt`, `version`, `prescriptionHistory`, timestamps.

## API Endpoints

### Health & Authentication (Phase 2)
- `GET /api/health` — Server and MongoDB connection status
- `POST /api/auth/register` — Register `patient` (`active`) or `physiotherapist` (`pending`), set HttpOnly JWT cookie
- `POST /api/auth/login` — Authenticate user, reject `inactive` (`403`), set HttpOnly JWT cookie
- `POST /api/auth/logout` — Clear authentication cookie
- `GET /api/auth/me` — Restore current user session

### Patient Management & Connections (Phase 3)
- `GET /api/patient/dashboard` — Patient dashboard summary, incoming requests, connected physiotherapists (`patient` only)
- `GET /api/patient/connections/requests` — Incoming pending connection requests (`patient` only)
- `GET /api/patient/connections` — Accepted physiotherapist connections (`patient` only)
- `PATCH /api/patient/connections/:id/accept` — Accept a pending request (`patient` owner only)
- `PATCH /api/patient/connections/:id/reject` — Reject a pending request (`patient` owner only)
- `GET /api/physio/dashboard` — Physiotherapist dashboard summary, accepted patients, outgoing pending requests (approved `physiotherapist` only)
- `GET /api/physio/patients/search?email=...` — Search active patient by exact normalized email; returns minimal masked info (approved `physiotherapist` only)
- `POST /api/physio/connections` — Send connection request (`{ patientId }`) (approved `physiotherapist` only)
- `GET /api/physio/connections` — List accepted and pending outgoing connections (approved `physiotherapist` only)
- `GET /api/physio/patients/:patientId` — View connected patient details (requires `accepted` connection)
- `DELETE /api/connections/:id` — Soft-remove an accepted connection or cancel/reject a pending request (participants only; revokes access immediately)

### Exercise Library (Phase 3)
- `GET /api/exercises` — List active exercises with `search`, `bodyRegion`, `category`, `difficulty`, `page`, and `limit` query parameters (active `patient` or approved `physiotherapist`)
- `GET /api/exercises/:id` — Retrieve full details for an active exercise

### Assessments, Rehabilitation Plans & Exercise Assignments (Phase 4)
- `POST /api/assessments` — Create initial or follow-up assessment (connected approved `physiotherapist` only)
- `GET /api/patients/:patientId/assessments` — List assessments (owning `patient` or connected `physiotherapist`)
- `GET /api/assessments/:id` — Get assessment details
- `PATCH /api/assessments/:id` — Update assessment while preserving `revisionHistory` (owning connected `physiotherapist`)
- `POST /api/plans` — Create rehabilitation plan linked to an assessment (connected approved `physiotherapist`)
- `GET /api/patients/:patientId/plans` — List plans (patient receives sanitized read-only view without internal clinician `notes` or `versionHistory`)
- `GET /api/plans/:id` — Get plan details (sanitized for patient)
- `PATCH /api/plans/:id` — Revise plan, incrementing `version` and appending to `versionHistory`
- `PATCH /api/plans/:id/status` — Update plan status (`draft` / `active` / `paused` / `completed`; `completed` is terminal)
- `POST /api/assignments` — Assign an active exercise to a `draft`/`active` plan (captures `exerciseSnapshot`)
- `GET /api/patients/:patientId/assignments` — List assignments for a patient (owning `patient` or connected `physiotherapist`)
- `GET /api/assignments/:id` — Get assignment details
- `PATCH /api/assignments/:id` — Edit prescription while preserving `prescriptionHistory` (`completed` locked)
- `PATCH /api/assignments/:id/status` — Pause, resume, or complete assignment (`completed` is terminal)
- `GET /api/patient/assignments` — List authenticated patient's own assignments (supports `?status=active|paused|completed`)
- `GET /api/patient/assignments/:id` — Get authenticated patient's assignment details

## Known Limitations (Current Phase)

- No admin UI/endpoint exists yet to approve `pending` physiotherapists (manual DB approval is required during local testing).
- Camera pose detection (Phase 5), movement analysis/feedback (Phase 6), and session history (Phase 7) are not implemented yet.
- The Exercise Library is read-only via public APIs and populated through the controlled seed script.

## Important Clinical & Technical Scope

- REHABMATE supports home-based physiotherapy under a physiotherapist's guidance; it does not diagnose medical conditions, assess pain or strength, or replace professional care.
- Camera positioning and body visibility checks are performed prior to movement monitoring (Phases 5–6).
