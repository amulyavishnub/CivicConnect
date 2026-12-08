# MODULE 2 – Requirements Engineering

## 2.1 Problem Statement
Traditional municipal grievance systems rely on fragmented phone helplines, physical complaint registers, or non-transparent email inboxes. Citizens lack confirmation of whether their issue was routed to the correct department, have no visibility into field progress or photographic proof of repair, and frequently submit duplicate complaints for the same pothole or broken streetlight. Meanwhile, municipal administrators struggle to track overdue complaints, measure department turnaround times, and identify recurring urban hotspots.

## 2.2 Project Objectives
1. Provide a centralized, responsive web platform where citizens can report civic issues across 9 standardized categories with map coordinates and multi-image uploads.
2. Automate unique Complaint ID generation (`CC-YYYY-XXXXXX`), smart category suggestion, and nearby duplicate detection.
3. Enforce a transparent 7-state complaint lifecycle (`Submitted`, `Under Review`, `Assigned`, `In Progress`, `Resolved`, `Rejected`, `Reopened`) with an immutable audit timeline.
4. Empower municipal authorities with filtered departmental queues, progress note logging, and before-and-after photo uploads.
5. Equip administrators with user/department/category governance, SLA escalation monitoring, and live database-driven analytics.

## 2.3 Stakeholder Identification
| Stakeholder | Role / Interest | System Interaction |
|---|---|---|
| **Citizens (Residents)** | Report neighborhood problems accurately and track timely resolution | Register/login, submit complaints, inspect timeline & before/after photos, rate or reopen |
| **Municipal Authorities (Field Officers / Engineers)** | Receive clear departmental assignments and document resolution | View assigned queue, filter issues, update status, upload after-repair evidence |
| **System Administrators (Municipal Commissioners)** | Oversee city-wide SLAs, prevent bottlenecks, manage departments & users | Triage/assign complaints, adjust priority, configure SLA rules, export reports |
| **Public / Community Visitors** | View neighborhood issue status transparently without login | Browse Public Issues Map and track any Complaint ID publicly |

## 2.4 Functional Requirements
- **FR-01 Authentication & RBAC:** Citizen self-registration (`POST /api/auth/register`), JWT login (`POST /api/auth/login`), password hashing via `bcryptjs`, and role guards (`citizen`, `authority`, `admin`).
- **FR-02 Complaint Submission:** Citizens submit title, description, category, priority, address, ward, lat/lng map coordinates, and up to 5 images (`POST /api/complaints`).
- **FR-03 Smart Categorization & Duplicate Detection:** Suggest category from description (`POST /api/complaints/suggest-category`) and warn citizens about open complaints within configured geo-radius (`POST /api/complaints/check-duplicates`).
- **FR-04 Complaint Triage & Assignment:** Admins assign department, officer, and priority (`PUT /api/complaints/:id/assign`).
- **FR-05 Authority Processing & Resolution:** Authorities update status (`In Progress`, `Resolved`, `Rejected`), attach progress notes, and upload after-repair photos (`PUT /api/complaints/:id/status`).
- **FR-06 Citizen Reopen & Feedback:** Citizens reopen resolved/rejected complaints with a valid reason (`POST /api/complaints/:id/reopen`) or submit 1–5 star feedback (`POST /api/feedback`).
- **FR-07 Public Map & Tracking:** Public map (`GET /api/complaints/public`) and ID tracking (`GET /api/complaints/track/:identifier`) without exposing citizen PII.
- **FR-08 Notifications & SLA Escalation:** Automated notifications on submission, assignment, status change, resolution, reopen, and SLA breach (`POST /api/complaints/escalate`).
- **FR-09 Admin Governance & Analytics:** CRUD for Users, Departments, Categories, SystemSettings, and live analytics (`GET /api/analytics/dashboard`) with CSV export.

## 2.5 Non-Functional Requirements
- **NFR-01 Security:** Passwords never stored in plaintext or returned in API JSON (`select: false` + `toSafeJSON()`); Multer restricts uploads to `.jpg`, `.jpeg`, `.png`, `.webp` under 5 MB.
- **NFR-02 Performance:** Indexed MongoDB fields (`complaintId`, `status`, `category`, `coordinates`, `deadlineAt`) ensure sub-second query response times.
- **NFR-03 Usability & Responsiveness:** Clean Navy (`#0f1f3d`), White, and Teal (`#0d9488`) UI adapts cleanly across desktop, tablet, and mobile viewports.
- **NFR-04 Maintainability:** Strict separation of concerns across React components/pages and Express routes/controllers/models/utils.
- **NFR-05 Reliability & Fallback:** Built-in NLP categorization operates offline without requiring external AI keys; MongoDB connection supports Atlas URI with local dev fallback.

## 2.6 Requirement Elicitation
Requirements were elicited via:
1. **Domain Analysis** of municipal grievance workflows (311 civic portals and smart city portals).
2. **Persona Walkthroughs** for Citizens, Ward Engineers, and Municipal Commissioners.
3. **Prototyping & Scenario Review** to finalize the 7-status lifecycle and before-and-after verification mechanism.

## 2.7 Use Case Descriptions
### Use Case UC-01: Report Civic Issue
- **Actor:** Citizen
- **Precondition:** Citizen is authenticated with valid JWT.
- **Main Flow:**
  1. Citizen navigates to `/citizen/report`.
  2. Citizen enters title and detailed description; optionally clicks *Smart Auto-Categorize*.
  3. Citizen pins location on Leaflet `LocationPickerMap` and enters street address.
  4. System automatically runs `check-duplicates` and alerts if similar active issues exist within 350m.
  5. Citizen attaches up to 5 photographs and submits.
  6. Backend validates inputs, generates `CC-YYYY-XXXXXX`, computes SLA `deadlineAt`, stores complaint, and notifies admins.
- **Postcondition:** Complaint persisted with status `Submitted`.

### Use Case UC-02: Assign and Resolve Complaint
- **Actors:** Administrator, Municipal Authority
- **Precondition:** Complaint is in `Submitted` or `Under Review` state.
- **Main Flow:**
  1. Administrator reviews complaint and assigns Department, Officer, and Priority (`PUT /api/complaints/:id/assign`). Status becomes `Assigned`.
  2. Authority receives notification, accepts ticket, and transitions status to `In Progress`.
  3. Upon field completion, Authority uploads resolution photos and summary, setting status to `Resolved`.
  4. Citizen receives notification and can view before/after gallery, rate 1–5 stars, or reopen if unsatisfactory.

## 2.8 Scenario-Based, Data & Behavioural Modelling
- **Scenario-Based Modelling:** Covered by user stories and end-to-end use case flows in Section 2.7 and Sequence Diagrams in `DIAGRAMS.md`.
- **Data Modelling:** Modeled via 7 normalized Mongoose collections (`User`, `Department`, `Category`, `Complaint`, `Feedback`, `Notification`, `SystemSetting`) and the Entity-Relationship Diagram in `DIAGRAMS.md`.
- **Behavioural Modelling:** Modeled through the 7-state Complaint Lifecycle State/Activity flow and Sequence Diagrams (`DIAGRAMS.md`).
- **Use Case & Class Diagrams:** Provided in `docs/DIAGRAMS.md`.
