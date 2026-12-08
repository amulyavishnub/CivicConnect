# MODULE 3 – Software Design and Testing

## 3.1 Software Design Concepts
CivicConnect applies foundational software design principles:
- **Modularity & Separation of Concerns:** Frontend UI (`pages/`, `components/`, `context/`, `api/`) is decoupled from backend REST services (`routes/`, `controllers/`, `models/`, `middleware/`, `utils/`).
- **Abstraction & Encapsulation:** Mongoose schemas encapsulate validation, password hashing hooks (`pre('save')`), and safe serialization (`toSafeJSON()`).
- **Low Coupling, High Cohesion:** Cross-cutting concerns (JWT verification, Multer file validation, centralized error formatting, SLA escalation) live in dedicated middleware and utility modules.

## 3.2 System Architecture
CivicConnect follows a **Three-Tier Client-Server Architecture**:
1. **Presentation Tier (React 18 + Vite + Tailwind CSS):** Single-Page Application (SPA) with role-based route protection (`ProtectedRoute`), Leaflet/OpenStreetMap geospatial views, and Recharts analytics.
2. **Application Tier (Node.js + Express.js):** Stateless REST API secured by JWT Bearer tokens, handling business workflows, file uploads, duplicate detection, smart categorization, and SLA escalation.
3. **Data Tier (MongoDB Atlas + Mongoose ODM):** Document database with compound indexes, schema validation, and local disk storage (`/uploads`) for image evidence.

## 3.3 Database Design
Seven core collections implement relational integrity via Mongoose `ObjectId` references:
- `users`: Stores credentials (`password` with `select: false`), `role` (`citizen | authority | admin`), `department` ref, and `isActive`.
- `departments`: Stores municipal wing metadata, SLA hours, and `assignedAuthorities` array.
- `categories`: Maps 9 civic issue categories to default departments, priorities, and SLAs.
- `complaints`: Core aggregate containing `complaintId`, `location`, `coordinates`, `images`, `priority`, `status`, `progressUpdates[]`, `resolutionDetails`, `deadlineAt`, `isOverdue`, and `reopenHistory[]`.
- `feedbacks`: Enforces unique 1-to-1 citizen rating per resolved complaint.
- `notifications`: Tracks per-user unread/read alerts linked to `complaintId`.
- `systemsettings`: Stores configurable duplicate radius (`350m`), priority SLA hours, and auto-escalation toggles.

## 3.4 Component Design
- **Frontend Components:**
  - `DashboardLayout`: Adaptive sidebar + topbar with live unread notification badge.
  - `IssuesMap` & `LocationPickerMap`: Custom Leaflet `DivIcon` markers color-coded by category with status border rings.
  - `ComplaintTimeline`: Chronological visual audit trail of all status updates.
  - `BeforeAfterGallery`: Side-by-side comparison of citizen-uploaded issue photos and authority resolution proof.

## 3.5 UI Design
Follows a modern government SaaS aesthetic:
- **Color Palette:** Deep Navy (`#0f1f3d` / `#0b172e`), Crisp White cards (`#ffffff`), Slate neutral backgrounds (`#f8fafc`), and Civic Teal (`#0d9488`) accents.
- **Typography & Accessibility:** Inter font family, high-contrast status/priority badges, clear form labels, and mobile-first responsive grids.

## 3.6 Software Quality Attributes
- **Security:** Password hashing (`bcryptjs`), JWT expiration, strict RBAC (`authorize('admin')`, ownership checks), and MIME/extension filtering.
- **Reliability:** Graceful error handling middleware (`errorHandler.js`) and offline NLP fallback for smart categorization.
- **Usability:** One-click demo account selectors on login, auto-populated duplicate warnings, and instant tracking by Complaint ID.

## 3.7 Testing Strategies & Verification Levels
CivicConnect employs multi-level verification documented in detail in `docs/TEST_REPORT.md`:
1. **Unit Testing:** Isolated logic validation (Haversine distance calculation, keyword categorization scoring, Complaint ID format).
2. **Integration Testing:** Automated HTTP API suite (`backend/tests/api.test.js`) using Node's native test runner (`node --test`), `supertest`, and `mongodb-memory-server` covering registration, RBAC, Multer uploads, duplicate detection, assignment, resolution, feedback, reopen, and SLA escalation.
3. **Validation Testing:** Verifying Mongoose validation errors (invalid email, short description, invalid file extension, unauthorized complaint access).
4. **System & Security Testing:** End-to-end verification of protected endpoints returning `401`/`403`, PII stripping on `/api/complaints/public`, and frontend production compilation via `vite build`.
5. **Performance Testing:** Indexed queries on `complaintId`, `status`, and bounding-box coordinates ensure low latency during duplicate checks and analytics aggregations.
