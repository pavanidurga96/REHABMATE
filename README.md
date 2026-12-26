# REHABMATE — AI-Powered Tele-Rehabilitation & Intelligent Movement Monitoring

A modular tele-rehabilitation platform connecting patients and physiotherapists, built incrementally across 8 phases.

## Project Structure

- `frontend/` — React.js + Vite + Tailwind CSS v4 web application
- `backend/` — Node.js + Express.js + MongoDB API (JWT HttpOnly cookie authentication & role-based access control)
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

### 3. Running Backend Tests
```powershell
cd backend
npm test
```

## Authentication & Role Authorization Flow (Phase 2)

1. **HttpOnly Cookie JWT:** Registration (`POST /api/auth/register`) and login (`POST /api/auth/login`) validate inputs, hash/verify passwords using `bcryptjs` (12 salt rounds), and issue a signed JWT stored in an `HttpOnly` cookie (`rehabmate_token`). The frontend sends requests with `credentials: "include"` and never stores tokens in `localStorage`.
2. **Patient Accounts:** Registering as `patient` creates an `active` account with access to `/patient` and `GET /api/patient/dashboard`.
3. **Physiotherapist Verification:** Registering as `physiotherapist` creates a `pending` account. Pending physiotherapists are routed to `/pending-verification` and receive `403 ACCOUNT_PENDING` on therapist APIs until an administrator approves the account (`active`). Submitted license references are stored for administrative review only.
4. **Role & Status Enforcement:** Backend middleware (`requireAuth`, `requireRole`, `requireActiveAccount`) enforces `401` for missing/invalid/expired tokens and `403` for cross-role access, pending physiotherapists, or inactive accounts.

## Important Clinical & Technical Scope

- REHABMATE supports home-based physiotherapy under a physiotherapist's guidance; it does not diagnose medical conditions, assess pain or strength, or replace professional care.
- Camera positioning and body visibility checks are performed prior to movement monitoring (Phases 5–6).
