# CivicConnect – Smart Civic Issue Reporting and Management System
## SEPM Academic Project Report

### 1. Executive Summary
**CivicConnect** is a full-stack civic engagement and municipal grievance management platform engineered using the **MERN Stack (MongoDB, Express.js, React.js, Node.js)** with **Tailwind CSS**, **Leaflet/OpenStreetMap**, **Recharts**, **JWT**, **bcryptjs**, and **Multer**. Designed to fulfill the complete Software Engineering and Project Management (SEPM) lifecycle, the platform bridges citizens, municipal field authorities, and city administrators through transparent, SLA-monitored issue resolution.

### 2. Project Scope & Implemented Features
1. **Role-Based Portals (3 Distinct Roles):**
   - **Citizen Portal:** Self-registration, personal dashboard, multi-photo issue reporting, interactive map coordinate picker, AI/NLP category suggestion, nearby duplicate warning, timeline tracking, before/after photo inspection, 1–5 star feedback, complaint reopening, notifications, and profile management.
   - **Municipal Authority Portal:** Department-scoped complaint queue, multi-criteria filters (category, priority, status, search), one-click complaint acceptance, progress note logging, after-repair photo uploads, and department workload charts.
   - **Administrator Console:** City-wide command dashboard, user & authority account management, department CRUD, category & SLA configuration, complaint assignment/re-prioritization, automated overdue escalation engine, and Recharts analytics with CSV export.
2. **Public Transparency Features:**
   - Interactive **Public Issues Map** (`/map`) with custom category/status markers and anonymized citizen data.
   - Instant **Complaint ID Tracker** (`/track`) displaying real-time status timelines and resolution proof.
3. **Engineering Documentation Suite (`docs/`):**
   - [Module 1: Process Models](./MODULE_1_PROCESS_MODELS.md)
   - [Module 2: Requirements Engineering](./MODULE_2_REQUIREMENTS_ENGINEERING.md)
   - [Module 3: Design & Testing](./MODULE_3_DESIGN_AND_TESTING.md)
   - [Module 4: Project Management](./MODULE_4_PROJECT_MANAGEMENT.md)
   - [Module 5: Evaluation & Estimation](./MODULE_5_EVALUATION_ESTIMATION.md)
   - [UML, DFD, ER & Gantt Diagrams](./DIAGRAMS.md)
   - [Test Cases & Execution Report](./TEST_REPORT.md)

### 3. Technology Stack Summary
| Layer | Technologies Used |
|---|---|
| Frontend | React 18, Vite, Tailwind CSS, React Router v6, Axios, Lucide React, Recharts, Leaflet + React-Leaflet |
| Backend | Node.js, Express.js, JWT (`jsonwebtoken`), `bcryptjs`, Multer, `dotenv`, CORS |
| Database | MongoDB Atlas / Mongoose ODM (with `mongodb-memory-server` local dev/test fallback) |
| Testing | Node Native Test Runner (`node --test`), Supertest, MongoDB Memory Server |

### 4. Conclusion
CivicConnect demonstrates end-to-end software engineering excellence—combining modular clean architecture, strong security controls, interactive geospatial visualization, and verifiable automated testing into a production-ready municipal platform.
