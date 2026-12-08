# MODULE 1 – Software Engineering and Process Models

## 1.1 Introduction to Software Engineering
Software Engineering is the systematic, disciplined, and quantifiable application of engineering principles to the design, development, operation, and maintenance of software systems. For **CivicConnect – Smart Civic Issue Reporting and Management System**, software engineering rigor ensures that citizen complaints, geospatial data, photographic evidence, role-based access control, and municipal Service Level Agreements (SLAs) operate reliably at scale.

## 1.2 Nature of Software
CivicConnect exhibits the core characteristics of modern web-based enterprise software:
- **Intangibility & Complexity:** Business logic spans multi-role workflows (Citizen → Admin → Municipal Authority → Citizen verification), geospatial duplicate detection, and automated SLA escalation.
- **Continuous Evolution:** Municipal categories, departmental jurisdictions, and SLA thresholds change over time, requiring schema flexibility and configurable `SystemSetting` records.
- **No Physical Wear, Yet Software Aging:** Without modular separation (`controllers/`, `models/`, `middleware/`, `utils/`), feature additions cause coupling and regression defects.

## 1.3 Web Application Characteristics
CivicConnect demonstrates key attributes of modern WebApps:
1. **Network-Intensive & Multi-User:** Concurrent access by citizens on mobile browsers, municipal field officers, and central administrators over RESTful HTTP/JSON APIs.
2. **Content & Data-Driven:** Real-time MongoDB aggregations power public maps, role dashboards, and Recharts analytics.
3. **Immediacy & Continuous Availability:** Citizens expect instant Complaint ID issuance (`CC-YYYY-XXXXXX`), rapid map rendering via OpenStreetMap/Leaflet, and immediate status notifications.
4. **Security-Critical:** Enforces JWT authentication, `bcryptjs` password hashing, Multer MIME/extension validation, and strict role/ownership authorization guards.

## 1.4 Software Process Models Overview
| Process Model | Core Mechanism | Strengths | Weaknesses |
|---|---|---|---|
| **Waterfall Model** | Sequential phases (Requirements → Design → Implementation → Testing → Maintenance) | Clear milestones and documentation | Rigid; late working software; poor fit for evolving UI/UX and dashboard metrics |
| **V-Model** | Sequential phases paired with verification & validation test levels | Strong traceability between requirements and tests | Inflexible to changing stakeholder feedback |
| **Incremental Model** | Delivers core product first, then adds planned functional increments | Early usable software; manageable risk per increment | Requires stable core architecture upfront |
| **Spiral Model** | Iterative cycles combining prototyping and formal risk analysis | Strong risk management | High management overhead for academic/mid-size teams |
| **Agile (Scrum / Agile Incremental)** | Short time-boxed iterations delivering tested, working increments with continuous feedback | Rapid delivery, adaptable to UX & workflow refinements, high quality | Demands disciplined backlog and test automation |

## 1.5 Justification for Selecting the Agile Incremental Model
For CivicConnect, the **Agile Incremental Model** was selected because:
1. **Layered Role Dependencies:** Citizen reporting, Admin triage/assignment, and Authority resolution form distinct, testable increments that build progressively on a shared MongoDB schema.
2. **Early Core Validation:** Increment 1 validates authentication, database models, and Complaint ID generation before layering interactive Leaflet maps, duplicate detection, and Recharts analytics.
3. **Feedback-Driven UI Refinement:** Citizen UX (map pin picking, before/after galleries) and Admin KPIs benefit from iterative evaluation and refinement.
4. **Academic Alignment:** Fits a 12-week semester schedule with clear sprint deliverables and verifiable integration tests at the end of each increment.

## 1.6 Agile Development Approach & Development Iterations
CivicConnect was engineered across **5 Agile Increments (Sprints)**:
- **Iteration 1 – Foundation & Security (Weeks 1–2):** Repository setup, Express server, MongoDB Mongoose schemas (`User`, `Department`, `Category`, `Complaint`, `Feedback`, `Notification`, `SystemSetting`), JWT auth, and `bcryptjs` hashing.
- **Iteration 2 – Core Complaint Lifecycle (Weeks 3–5):** Complaint submission with Multer photo uploads, unique `CC-YYYY-XXXXXX` ID generation, Admin department/officer assignment, Authority status updates, resolution proof, and citizen reopen/feedback workflows.
- **Iteration 3 – Intelligence & Geospatial Features (Weeks 6–7):** Leaflet + OpenStreetMap interactive city map, location picker, Haversine + token similarity duplicate detection, built-in NLP smart categorization, and automated SLA overdue escalation.
- **Iteration 4 – Role Dashboards & Analytics (Weeks 8–9):** Live MongoDB aggregation pipelines, Recharts visualizations, CSV report export, public transparency dashboard, and notification center.
- **Iteration 5 – Testing, Hardening & Documentation (Weeks 10–12):** Automated API integration testing (`node:test` + `supertest`), frontend Vite production build verification, seed script (`seed.js`), SEPM documentation, and UML/DFD modeling.
