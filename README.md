# CivicConnect – Smart Civic Issue Reporting and Management System

A full-stack, production-grade municipal issue reporting, tracking, and SLA-governed resolution platform built with **React, Vite, Tailwind CSS, Node.js, Express, MongoDB Atlas, Leaflet/OpenStreetMap, and Recharts**.

---

## Key Capabilities

- **Three Role-Based Portals:** Citizen, Municipal Authority, and Administrator with JWT + `bcryptjs` authentication and strict backend RBAC.
- **Complete 7-Stage Complaint Lifecycle:** `Submitted` → `Under Review` → `Assigned` → `In Progress` → `Resolved` (with `Rejected` and citizen `Reopened` flows) and a visual audit timeline.
- **Interactive City Map (Leaflet + OpenStreetMap):** Color-coded markers by category and status on the Public Issues Map and click-to-pin coordinate picker on the report form.
- **Duplicate Complaint Detection:** Alerts citizens to active complaints within a configurable 350m Haversine radius before creating redundant tickets.
- **Smart Complaint Categorization:** Built-in NLP keyword & urgency scoring engine (with optional `GEMINI_API_KEY` enhancement).
- **Before-and-After Evidence & SLA Escalation:** Multer-validated photo uploads for initial issues and post-resolution proof, plus automatic overdue escalation.
- **Live Database-Driven Analytics:** Recharts dashboards, department scorecards, and downloadable CSV reports.

---

## Project Structure

```text
civicconnect/
├── backend/
│   ├── src/
│   │   ├── config/          # Environment & MongoDB Atlas connection (+ dev fallback)
│   │   ├── controllers/     # Auth, Complaints, Departments, Categories, Feedback, Notifications, Analytics, Users, Settings
│   │   ├── middleware/      # JWT auth, role guards, Multer upload filter, error handler
│   │   ├── models/          # 7 Mongoose schemas with indexes & validation
│   │   ├── routes/          # Express REST API routers
│   │   └── utils/           # Unique ID, NLP categorizer, duplicate detector, SLA escalation, seed script
│   ├── tests/               # Automated integration tests (node --test + supertest)
│   ├── uploads/             # Uploaded before/after photographic evidence
│   └── .env.example
├── frontend/
│   ├── src/
│   │   ├── api/             # Axios instance & JWT interceptor
│   │   ├── components/      # Layout, Sidebar, Leaflet maps, Timeline, Before/After gallery
│   │   ├── context/         # AuthContext
│   │   └── pages/           # 18 complete pages across Public, Citizen, Authority, Admin & Shared views
│   └── .env.example
└── docs/                    # 5 SEPM Syllabus Modules, 12 Mermaid Diagrams, Test Report & Project Report
```

---

## Setup & Running in VS Code

### 1. Prerequisites
- **Node.js** v18+ (verified on v24.19.0)
- **MongoDB Atlas** cluster URI (for cloud persistence). *Note: If `MONGO_URI` is left as the placeholder in development mode, the backend automatically falls back to a local persistent `MongoMemoryServer` instance so you can test immediately.*

### 2. Configure Environment Variables

**Backend (`backend/.env`):**
```bash
cd backend
cp .env.example .env
```
Edit `backend/.env` and set your MongoDB Atlas URI and JWT secret:
```env
PORT=5000
NODE_ENV=development
CLIENT_URL=http://localhost:5173
MONGO_URI=mongodb+srv://<username>:<password>@<cluster-url>/civicconnect?retryWrites=true&w=majority
ALLOW_MEMORY_DB_FALLBACK=true
JWT_SECRET=your_super_secret_random_string_here
JWT_EXPIRES_IN=7d
GEMINI_API_KEY=
```

**Frontend (`frontend/.env`):**
```bash
cd frontend
cp .env.example .env
```

### 3. Install Dependencies

Open two terminals in VS Code:

**Terminal 1 (Backend):**
```bash
cd backend
npm install
```

**Terminal 2 (Frontend):**
```bash
cd frontend
npm install
```

### 4. Seed Sample Data (Accounts, Departments, Categories, Complaints)
```bash
cd backend
npm run seed
```

### 5. Run the Application
- **Start Backend (Terminal 1):**
  ```bash
  cd backend
  npm run dev
  ```
  Backend runs on `http://localhost:5000`.
- **Start Frontend (Terminal 2):**
  ```bash
  cd frontend
  npm run dev
  ```
  Frontend runs on `http://localhost:5173`.

---

## Seeded Demo Accounts

| Role | Email | Password |
|---|---|---|
| **Administrator** | `admin@civicconnect.gov` | `Password123!` |
| **Municipal Authority (Roads)** | `roads.officer@civicconnect.gov` | `Password123!` |
| **Municipal Authority (Sanitation)** | `sanitation.officer@civicconnect.gov` | `Password123!` |
| **Municipal Authority (Water)** | `water.officer@civicconnect.gov` | `Password123!` |
| **Citizen** | `citizen@civicconnect.gov` | `Password123!` |

*(You can also click the Quick Demo buttons on `/login` or register a new Citizen at `/register`.)*

---

## Running Automated Tests
```bash
cd backend
npm test
```
See [docs/TEST_REPORT.md](./docs/TEST_REPORT.md) for the complete 14-case verification table and results.

---

## SEPM Documentation & Diagrams
- [SEPM Project Report](./docs/SEPM_PROJECT_REPORT.md)
- [Module 1 – Software Engineering & Process Models](./docs/MODULE_1_PROCESS_MODELS.md)
- [Module 2 – Requirements Engineering](./docs/MODULE_2_REQUIREMENTS_ENGINEERING.md)
- [Module 3 – Software Design & Testing](./docs/MODULE_3_DESIGN_AND_TESTING.md)
- [Module 4 – Project Management](./docs/MODULE_4_PROJECT_MANAGEMENT.md)
- [Module 5 – Evaluation & Estimation](./docs/MODULE_5_EVALUATION_ESTIMATION.md)
- [UML, DFD, ER & Gantt Diagrams](./docs/DIAGRAMS.md)
- [Test Cases & Test Report](./docs/TEST_REPORT.md)
