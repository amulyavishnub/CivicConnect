# MODULE 4 – Software Engineering Principles and Project Management

## 4.1 Core Software Engineering Principles Applied
1. **Separation of Concerns:** Distinct frontend SPA and backend REST API tiers with modular controllers, models, middleware, and utilities.
2. **Don't Repeat Yourself (DRY):** Reusable UI components (`StatCard`, `StatusBadge`, `PriorityBadge`, `ComplaintTimeline`, `IssuesMap`) and shared Express middleware (`protect`, `authorize`, `errorHandler`).
3. **Anticipation of Change:** Dynamic `Category`, `Department`, and `SystemSetting` collections allow municipal admins to tune SLAs and categories without code modifications.
4. **Defense in Depth:** Client-side form validation backed by strict server-side Mongoose validation, Multer file filters, and role/ownership checks.

## 4.2 Business Case
Urban municipalities spend significant operational budgets dispatching teams to duplicate or poorly described complaints. CivicConnect reduces triage overhead by:
- Eliminating duplicate field dispatches via 350m geospatial duplicate alerts.
- Routing issues directly to the right department via smart categorization.
- Enforcing measurable turnaround SLAs, improving public trust and municipal transparency.

## 4.3 Project Planning & Lifecycle
The project followed a 12-week Agile Incremental lifecycle divided into five structured phases:
1. **Initiation & Requirements (Weeks 1–2):** Problem definition, stakeholder analysis, SRS, and database modeling.
2. **Core Architecture & Auth (Weeks 3–4):** Backend Express setup, MongoDB models, JWT & RBAC implementation.
3. **Feature Increments (Weeks 5–8):** Citizen reporting, Leaflet maps, duplicate detector, admin dispatch, and authority resolution workflows.
4. **Analytics & UI Polish (Weeks 9–10):** Live Recharts dashboards, notifications, CSV exports, and responsive UI refinement.
5. **Testing & Documentation (Weeks 11–12):** Automated Supertest API suite, build verification, SEPM modules, and UML diagrams.

## 4.4 Project Activities & Scheduling (Gantt Summary)
| Task ID | Activity | Duration | Timeline |
|---|---|---|---|
| T1 | Requirement Elicitation & SRS | 2 Weeks | Week 1 – Week 2 |
| T2 | Architecture, DB Schema & Auth | 2 Weeks | Week 3 – Week 4 |
| T3 | Complaint Lifecycle APIs & Uploads | 2 Weeks | Week 5 – Week 6 |
| T4 | Maps, Duplicate Detection & Smart NLP | 2 Weeks | Week 7 – Week 8 |
| T5 | Role Dashboards & Recharts Analytics | 2 Weeks | Week 9 – Week 10 |
| T6 | Automated Testing, Seed & SEPM Docs | 2 Weeks | Week 11 – Week 12 |

*(See `docs/DIAGRAMS.md` for the visual Gantt Chart.)*

## 4.5 Team Responsibilities (Academic Role Matrix)
| Role | Key Responsibilities |
|---|---|
| **Project Manager & Architect** | Sprint planning, risk tracking, API contract definition, SEPM documentation |
| **Backend Engineer** | Express controllers, Mongoose schemas, JWT/RBAC, Multer, SLA escalation & Supertest suite |
| **Frontend & UI/UX Engineer** | Tailwind design system, 18 responsive pages, Leaflet maps, Recharts analytics |
| **QA & DevOps Lead** | Seed data creation, integration test execution, Vite build checks, deployment configuration |

## 4.6 Traditional vs. Agile Project Management
| Dimension | Traditional (Waterfall) | Agile (Adopted in CivicConnect) |
|---|---|---|
| **Planning** | Upfront fixed scope for all 18 pages | Iterative sprint backlog prioritized by user role workflows |
| **Risk Handling** | Discovered late during final integration | Mitigated early via incremental API + UI verification |
| **Customer / Faculty Review** | Single final demo | Working software increment demonstrated after each sprint |
| **Change Readiness** | High cost of scope change | Easy adjustment of SLA rules, map markers, and analytics charts |
