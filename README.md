# AwasTrack — End-to-End Redevelopment-to-Resettlement Assurance Platform

> **"From Housing Completion to Human-Ready Rehabilitation."**
> Seva Innovation Challenge 2026 — Urban Development Category (Proof of Concept)

AwasTrack is a civic-tech governance platform that ensures urban families are not relocated into incomplete, unserviced, or hazardous housing environments. Its central innovation is the **Pre-Occupancy Service Gating Safeguard**, which prevents a redevelopment project from being marked eligible for resettlement review until mandatory critical services are field-verified.

---

## 1. Architecture & Technology Stack

- **Frontend:** React 18 (Vite), Tailwind CSS, Lucide React, Leaflet + OpenStreetMap (`react-leaflet`), Recharts, Axios
- **Backend:** Node.js, Express.js, JWT + bcryptjs
- **Database:** MongoDB with Mongoose (with automatic resilient **In-Memory Demonstration Fallback** when MongoDB is unavailable)

---

## 2. Quick Start (Local Development)

### Prerequisites
- Node.js 18+
- Optional: MongoDB 6+ running on `mongodb://127.0.0.1:27017/awastrack` (if unavailable, the backend automatically starts in In-Memory Demo Fallback mode with all sample data pre-loaded).

### 1. Backend Setup
```bash
cd backend
cp .env.example .env
npm install
# Optional if MongoDB is running:
npm run seed
npm start
```
Backend runs on `http://localhost:5000`.

### 2. Frontend Setup
```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```
Frontend runs on `http://localhost:5173`.

---

## 3. Demo Login Credentials

For local development, set `DEMO_PASSWORD` and `VITE_DEMO_PASSWORD` to the same local-only value in the backend and frontend `.env` files. Demo roles and quick login are disabled in production builds.

The public project status page is available at `http://localhost:5173/` and does not require sign-in. Official staff tools are available through **Staff sign in** or at `/login`; after sign-in, the governance workspace opens under `/official`.

## Deploy Public Demo (Vercel + Render)

1. Push this workspace to a Git provider. The frontend Vercel configuration is in `frontend/vercel.json`; the backend Render blueprint is `render.yaml`.
2. Create a new MongoDB Atlas database for the demo. Do not reuse a database containing real resident information.
3. Create the Render service from the Blueprint. Set `MONGODB_URI` to the new Atlas connection string, `DEMO_PASSWORD` to a new strong password, and `CORS_ORIGIN` to the exact Vercel site origin (for example `https://awastrack-demo.vercel.app`). Render generates `JWT_SECRET`.
4. Create the Vercel project with the Root Directory set to `frontend`. Set `VITE_API_BASE_URL` to `https://<render-service>.onrender.com/api` and deploy.
5. Confirm the Render health endpoint reports `MongoDB`, then open the Vercel site and test public project status, concern tracking, and staff sign-in.

The public build does not include one-click demo logins or a default password. The backend refuses to start in production without MongoDB, a JWT secret, a demo password, and an allowed frontend origin. Configure the demo password only in Render's environment settings; do not commit it.

| Role | Email | Can Verify SRI Services? |
|---|---|---|
| Municipal Commissioner / ULB Officer | `commissioner@ulb.gov.in` | Yes |
| Field Inspector | `inspector@ulb.gov.in` | Yes |
| Department Officer | `dept.water@ulb.gov.in` | Yes |
| Super Administrator | `admin@awastrack.gov.in` | Yes |
| Read-only Auditor | `auditor@cag.gov.in` | No (Read-only) |

Staff sign-in is limited to authorised government personnel using `.gov.in` or `.nic.in` work email addresses. Public project updates and resident services do not require sign-in.

---

## 4. Live 9-Step Evaluation Demo Flow

1. Select **Staff sign in**, then sign in as **Municipal Commissioner** (`commissioner@ulb.gov.in`).
2. View the **Overview Dashboard** showing 3 sample projects:
   - **Shivaji Nagar Cluster** (`PRJ-SNC-001`, 320 households, 88% construction, **BLOCKED**)
   - **Ganeshwadi Rehabilitation** (`PRJ-GWR-002`, 210 households, 100% construction, **ELIGIBLE FOR AUTHORISED REVIEW**)
   - **Lakeview Renewal** (`PRJ-LVR-003`, 178 households, 67% construction, **BLOCKED**)
3. Open **Shivaji Nagar Cluster** (`/official/projects/PRJ-SNC-001`).
4. Inspect the **12-Service Readiness Index (SRI)**: `Sewerage and drainage` is **Failed** and `All-weather road access` is **Pending**.
5. Observe the **Pre-Occupancy Service Gating Engine** locking resettlement readiness as **BLOCKED**.
6. Click **Mark Re-Inspected & Verified** (or **Update Status**) for both Sewerage and Road Access.
7. Observe the Pre-Occupancy Gate immediately transition to **ELIGIBLE FOR AUTHORISED REVIEW**.
8. Open **Inspections & Audit Trail** (`/official/inspections`) to view the timestamped status changes and verification records.
9. Note the statutory safeguard banner: AwasTrack provides technical readiness gating only; **final statutory resettlement authorisation remains solely with the legally authorised government officer**.
10. Use **Reset Demo** in the header anytime to restore the initial state.

---

## 5. API Documentation

Base URL: `http://localhost:5000/api`

- `GET /health` — Service health & database mode (`MongoDB` or `In-Memory Demo Fallback`)
- `POST /auth/login` — Authenticate with `{ email, password }`, returns JWT + user profile
- `GET /auth/me` — Current authenticated user profile
- `GET /projects` — List all projects with computed `gateEvaluation`
- `GET /projects/:projectCode` — Detailed project, 7-stage lifecycle, 12 SRI indicators, and livelihood metrics
- `PATCH /projects/:projectCode/services/:serviceKey` — Update SRI status (`Verified` | `Pending` | `Failed` | `Not applicable`), triggers Pre-Occupancy Gate re-evaluation & audit log (RBAC restricted)
- `POST /projects/demo/reset` — Reset demonstration dataset
- `GET /governance/overview` — Dashboard KPIs
- `GET /governance/beneficiaries` — Privacy-masked fictional beneficiary directory
- `GET /governance/ai-audit` — Transparent rule-based audit findings (0–100 risk score)
- `POST /governance/livelihood/calculate` — Compute livelihood-aware suitability score
- `GET /governance/inspections` & `POST /governance/inspections` — Inspection scheduling & tracking
- `GET /governance/audit-logs` — Immutable timestamped audit trail
- `GET /governance/alerts` & `PATCH /governance/alerts/:id/read` — In-app Alert Centre
- `GET /citizen/projects` — Public project progress, essential service checks, and milestone updates
- `GET /citizen/household/:ref` — Public household status lookup by reference number
- `POST /citizen/concern` — Send a resident concern and receive an `AW-` tracking code
- `GET /citizen/concerns/:trackingCode` — Public status and update history; does not return the report text
- `PATCH /governance/concerns/:trackingCode/status` — Staff-only next-step update (`Received` → `Assigned` → `In progress` → `Resolved`)

---

## 6. Implemented vs. Proposed Features

### Implemented (Working in This Proof of Concept)
- Pre-Occupancy Service Gating Engine (rule-based lock on 5 critical utilities)
- 12-Service Readiness Index (SRI) with status tracking, evidence notes, and re-verification history
- 7-Stage Redevelopment-to-Resettlement Lifecycle tracking
- 6-Role JWT + bcrypt RBAC
- Interactive Leaflet + OpenStreetMap GIS view with sample project boundaries
- Human-in-the-Loop AI Audit (transparent rule-based fallback)
- Livelihood-Aware Suitability Calculator
- Inspection Scheduling, Audit Trail, In-App Alert Centre, and Trackable Resident Concerns

### Proposed (Future Pilot & Scale-Up)
- Formal ULB validation of the 12-Service Readiness Index standard
- Integration with PMAY-U 2.0, DigiLocker KYC, and State Housing Board MIS APIs
- Verified municipal GIS cadastral shapefiles & geotagged mobile photo uploads
- SMS/WhatsApp citizen notifications & multi-ULB deployment (~₹2.5 lakh per ULB project, subject to cost validation)
