# CivicConnect – Test Cases & Automated Test Execution Report

## 1. Test Environment
- **Test Runner:** Node.js built-in test runner (`node --test tests/api.test.js`) + `supertest`
- **Database:** `mongodb-memory-server` (isolated MongoDB instance seeded via `src/utils/seed.js`)
- **Command Executed:** `npm test` in `civicconnect/backend`

## 2. Executed Test Cases Summary

| Test ID | Test Scenario | Input / Action | Expected Output | Actual Output | Result |
|---|---|---|---|---|---|
| **TC-01** | Citizen Registration & Duplicate Email Check | `POST /api/auth/register` with valid citizen payload, then repeat same email | `201 Created` with JWT & `role: "citizen"` (no password field); duplicate returns `409 Conflict` | `201` returned with token & safe user object; duplicate returned `409` (404.9ms) | **PASS** |
| **TC-02** | Role-Based Login & Invalid Credential Rejection | `POST /api/auth/login` for Citizen, Authority, Admin, plus wrong password | `401 Unauthorized` on bad password; `200 OK` with JWT & role for all 3 accounts | All 3 role logins returned `200` + JWT; wrong password returned `401` (884.3ms) | **PASS** |
| **TC-03** | Unauthorized & Cross-Role Access Prevention | Unauthenticated `GET /api/complaints`; Citizen calling `GET /api/users` and `POST /api/departments` | `401` when unauthenticated; `403 Forbidden` for citizen attempting admin actions | Returned `401` and `403` respectively (62.6ms) | **PASS** |
| **TC-04** | Smart Complaint Categorization | `POST /api/complaints/suggest-category` with water pipe burst description | `200 OK` suggesting `"Water Leakage & Supply"` with confidence > 0.5 | Returned `"Water Leakage & Supply"` with confidence > 0.5 (31.5ms) | **PASS** |
| **TC-05** | Complaint Submission, Image Upload & Ownership Guard | `POST /api/complaints` (multipart PNG upload) + second citizen `GET /api/complaints/:id` | `201 Created` with unique `CC-YYYY-XXXXXX` ID & 1 image; second citizen gets `403` | Generated `CC-YYYY-XXXXXX` ID, stored 1 PNG, blocked 2nd citizen with `403` (135.4ms) | **PASS** |
| **TC-06** | Malicious / Invalid File Upload Rejection | `POST /api/complaints` attaching `malicious.txt` (`text/plain`) | `400 Bad Request` rejecting non-image MIME/extension | Multer filter rejected `.txt` upload with `400` (26.8ms) | **PASS** |
| **TC-07** | Geospatial Duplicate Detection | `POST /api/complaints/check-duplicates` near Bandra Station coordinates | `200 OK` with `hasDuplicates: true` matching the newly submitted complaint | `hasDuplicates: true` returned with matching complaint ID (33.6ms) | **PASS** |
| **TC-08** | Admin Assignment & Priority Escalation | `PUT /api/complaints/:id/assign` with department, officer, and `Critical` priority | `200 OK` updating status to `"Assigned"` and priority to `"Critical"` | Status became `"Assigned"`, priority `"Critical"` (99.7ms) | **PASS** |
| **TC-09** | Authority Processing & After-Photo Resolution | `PUT /api/complaints/:id/status` to `"In Progress"`, then `"Resolved"` with PNG proof | `200 OK`, `resolvedDate` populated, `afterImages.length === 1` | Transitioned to `"In Progress"` and `"Resolved"` with 1 after-image (162.8ms) | **PASS** |
| **TC-10** | Public Tracking & Map PII Protection | `GET /api/complaints/track/:code` and `GET /api/complaints/public` | Timeline returned publicly; `citizenId` omitted on public map endpoint | Timeline verified (>=4 events); `citizenId === undefined` publicly (63.1ms) | **PASS** |
| **TC-11** | Notifications Retrieval & Read Status | `GET /api/notifications` and `PUT /api/notifications/:id/read` for citizen | `200 OK` listing alert for complaint; `readStatus` updated to `true` | Alert retrieved and marked `readStatus: true` (53.7ms) | **PASS** |
| **TC-12** | Citizen Feedback & Rating | `POST /api/feedback` with rating `5` and comment on resolved complaint | `201 Created` saving rating `5` | Feedback persisted with rating `5` (43.5ms) | **PASS** |
| **TC-13** | Citizen Complaint Reopen Workflow | `POST /api/complaints/:id/reopen` with valid reason | `200 OK`, status set to `"Reopened"`, `reopenHistory` recorded | Status changed to `"Reopened"` with 1 history entry (61.8ms) | **PASS** |
| **TC-14** | Admin Department Creation, SLA Escalation & Analytics | Create department `UFC`, backdate deadline & trigger `/escalate`, fetch `/analytics/dashboard` | `201` dept created; `escalatedCount >= 1`; live KPIs & dept scorecard returned | All 3 admin operations succeeded (`201`/`200`) with live DB stats (41.6ms) | **PASS** |
| **TC-15** | Idempotent `SystemSetting` Upsert & Repeat Seeding | Customize settings, run 3 concurrent `getSettings()`, `seedDatabase({ clearExisting: false })`, and `ensureSeededIfEmpty()` | Zero `E11000` errors; single `{ key: "global" }` doc preserved with custom values | All concurrent reads & repeat seeds succeeded; custom settings preserved (88.2ms) | **PASS** |

## 3. Automated Execution Summary
- **Total Suites:** 1
- **Total Tests:** 15
- **Passed:** 15
- **Failed:** 0
- **Skipped:** 0
- **Total Duration:** 13,390.15 ms
