# MODULE 5 – Project Evaluation and Estimation

## 5.1 Feasibility Analysis
- **Technical Feasibility:** Built on mature open-source MERN technologies (React, Node.js, Express, MongoDB Atlas, Leaflet/OpenStreetMap) requiring zero proprietary GIS licenses.
- **Operational Feasibility:** Intuitive role-specific portals require minimal training for municipal staff and zero onboarding friction for citizens.
- **Economic Feasibility:** Open-source stack and free-tier MongoDB Atlas / OpenStreetMap tiles keep hosting and licensing costs near zero for academic and pilot municipal deployment.
- **Schedule Feasibility:** Modular increment sizing fits comfortably within a standard 12-week engineering semester.

## 5.2 Cost-Benefit Analysis (Academic / Pilot Municipal Deployment)
- **Estimated Development Effort:** ~320 person-hours across a 4-student SEPM team (4 students × 8 hrs/week × 10 active dev weeks).
- **Infrastructure Cost (Annual Pilot):** \$0–\$25/month using MongoDB Atlas Free/Shared Cluster, OpenStreetMap public tiles, and standard Node.js hosting.
- **Tangible & Intangible Benefits:** Faster complaint routing, reduced duplicate dispatches, measurable SLA compliance, and verifiable citizen satisfaction ratings.

## 5.3 Risk Identification & Assessment Matrix
| Risk ID | Risk Description | Likelihood | Impact | Severity | Mitigation Strategy |
|---|---|---|---|---|---|
| R1 | Unauthorized role escalation or PII exposure on public map | Medium | High | High | Strict JWT + `authorize()` middleware; `/complaints/public` projection omits citizen PII |
| R2 | Malicious file uploads via complaint photo form | Medium | High | High | Multer MIME & extension allowlist + 5 MB limit + randomized filenames |
| R3 | External AI or MongoDB Atlas unavailable during offline demo | Medium | Medium | Medium | Built-in NLP keyword scorer fallback + local MongoMemoryServer dev fallback |
| R4 | Duplicate complaint spam flooding departments | High | Medium | Medium | Geo-radius + token similarity warning before submission |
| R5 | Complaints stalling indefinitely without resolution | Medium | High | High | Automated SLA deadline calculation & escalation job (`escalation.js`) |

## 5.4 Resource Allocation
- **Compute / Tooling:** Node.js v24+, Vite 5, MongoDB Atlas (or `mongodb-memory-server` for automated testing), VS Code, Git.
- **Human Resource Split:** 35% Backend & Database, 40% Frontend & Map/Charts UX, 15% Testing & QA, 10% SEPM Documentation & Diagrams.

## 5.5 Software & Scope Estimation
### Decomposition Technique (Functional Point / Module Breakdown)
| Module | Components / Endpoints | Estimated LOC | Effort (Person-Hours) |
|---|---|---|---|
| Auth & User Management | 4 auth routes + 4 user routes + Login/Register/Profile UI | ~950 | 45 |
| Complaint Lifecycle & Uploads | 10 routes + Multer + Timeline + Before/After Gallery | ~1,800 | 95 |
| Geospatial Map & Duplicate Engine | Leaflet `IssuesMap` + `LocationPickerMap` + Haversine detector | ~750 | 45 |
| Smart Categorization & SLA Escalation | NLP keyword scorer + Gemini fallback + Escalation engine | ~450 | 30 |
| Dashboards, Depts, Categories & Analytics | 4 admin pages + Authority/Citizen dashboards + Recharts | ~1,650 | 75 |
| Automated Testing & Seed | 14 integration test cases + realistic seed dataset | ~700 | 30 |
| **Total** | | **~6,300 LOC** | **320 Hours** |

### COCOMO Basic Organic Estimation (Reference)
Using Basic COCOMO for an Organic project ($KLOC \approx 6.3$):
- Effort $E = 2.4 \times (6.3)^{1.05} \approx 16.58$ person-months (for full enterprise-grade hardening & QA; academic MVP achieved in ~2.0 person-months equivalent via reusable open-source libraries).

## 5.6 Make-or-Buy Decision
| Capability | Decision | Rationale |
|---|---|---|
| Map Rendering & Geocoding | **Reuse (Open Source)** | Leaflet + OpenStreetMap avoids Google Maps API billing and key lock-in |
| Charts & Visualizations | **Reuse (Open Source)** | Recharts integrates natively with React 18 responsive containers |
| Duplicate Detector & SLA Engine | **Make (Custom)** | Tailored to municipal geo-radius (`350m`) and CivicConnect's 4-tier priority SLA rules |
| Smart Categorization | **Hybrid (Custom NLP + Optional API)** | Built-in keyword scoring guarantees offline availability with optional Gemini enhancement |

## 5.7 Project Evaluation
CivicConnect satisfies all functional, architectural, security, and academic SEPM requirements:
- Complete three-role workflow verified through automated integration tests.
- Live database-driven dashboards with zero hardcoded mock statistics.
- Full traceability across requirements, design diagrams, source code, and test reports.
