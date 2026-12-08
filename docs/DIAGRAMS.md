# CivicConnect – Software Engineering & UML Diagrams

All diagrams below accurately model the implemented **CivicConnect** architecture, collections, roles, and API workflows.

---

## 1. Use Case Diagram

```mermaid
flowchart LR
    Citizen((Citizen))
    Authority((Municipal Authority))
    Admin((Administrator))
    Public((Public Visitor))

    subgraph CivicConnect System
        UC1["Register & Login (JWT)"]
        UC2["Report Civic Issue + Map Pin + Photos"]
        UC3["Smart Category & Duplicate Check"]
        UC4["Track Complaint & Timeline"]
        UC5["View Public Issues Map"]
        UC6["Submit Feedback / Reopen Complaint"]
        UC7["View Assigned Dept Queue & Filters"]
        UC8["Update Progress & Upload After Photos"]
        UC9["Manage Users, Depts & Categories"]
        UC10["Assign Complaint & Priority"]
        UC11["Monitor Overdue SLA & Analytics"]
    end

    Citizen --> UC1
    Citizen --> UC2
    UC2 -.->|includes| UC3
    Citizen --> UC4
    Citizen --> UC6
    Public --> UC4
    Public --> UC5
    Authority --> UC1
    Authority --> UC7
    Authority --> UC8
    Admin --> UC1
    Admin --> UC9
    Admin --> UC10
    Admin --> UC11
```

---

## 2. Context Diagram (DFD Level 0 Context)

```mermaid
flowchart TB
    Citizen["Citizen"]
    Authority["Municipal Authority"]
    Admin["System Administrator"]
    OSM["OpenStreetMap Tile Server"]

    CC(("CivicConnect\nSmart Civic System"))

    Citizen -->|"Registration, Issue Details, Photos, Feedback"| CC
    CC -->|"Complaint ID, Duplicate Alerts, Timeline, Notifications"| Citizen

    Admin -->|"Dept/User Config, Assignments, Priority & SLA Rules"| CC
    CC -->|"City Analytics, Overdue Alerts, Reports"| Admin

    Authority -->|"Progress Notes, Status Updates, After Photos"| CC
    CC -->|"Departmental Complaint Queue, SLA Deadlines"| Authority

    CC <-->|"Map Tiles & Coordinates"| OSM
```

---

## 3. DFD Level 0

```mermaid
flowchart LR
    Citizen["Citizen"] -->|"1. Submit Issue / Track ID"| P0(("0.0\nCivicConnect\nPlatform"))
    P0 -->|"Complaint ID & Alerts"| Citizen
    Admin["Administrator"] -->|"Assign Dept & Rules"| P0
    P0 -->|"Analytics & Overdue List"| Admin
    Authority["Municipal Authority"] -->|"Resolution Updates & Photos"| P0
    P0 -->|"Assigned Work Orders"| Authority
```

---

## 4. DFD Level 1

```mermaid
flowchart TB
    Citizen["Citizen"]
    Admin["Administrator"]
    Authority["Municipal Authority"]

    P1(("1.0\nAuth & RBAC"))
    P2(("2.0\nComplaint Intake,\nNLP & Duplicate Check"))
    P3(("3.0\nTriage & Dept\nAssignment"))
    P4(("4.0\nField Resolution\n& Evidence"))
    P5(("5.0\nAnalytics, SLA\n& Notifications"))

    D1[("D1: Users")]
    D2[("D2: Complaints")]
    D3[("D3: Departments & Categories")]
    D4[("D4: Notifications & Feedback")]

    Citizen -->|"Credentials"| P1
    P1 <--> D1
    Citizen -->|"Issue + Geo + Images"| P2
    P2 <--> D2
    P2 <--> D3
    Admin -->|"Assign Dept/Officer"| P3
    P3 <--> D2
    P3 --> D4
    Authority -->|"Status + After Images"| P4
    P4 <--> D2
    P4 --> D4
    P5 <--> D2
    P5 <--> D4
    P5 -->|"KPIs & Alerts"| Admin
    P5 -->|"Status Alerts"| Citizen
```

---

## 5. Entity-Relationship (ER) Diagram

```mermaid
erDiagram
    USER ||--o{ COMPLAINT : submits
    USER ||--o{ COMPLAINT : assigned_officer
    USER ||--o{ NOTIFICATION : receives
    USER ||--o{ FEEDBACK : writes
    DEPARTMENT ||--o{ USER : employs
    DEPARTMENT ||--o{ COMPLAINT : handles
    DEPARTMENT ||--o{ CATEGORY : default_for
    COMPLAINT ||--o| FEEDBACK : receives
    COMPLAINT ||--o{ NOTIFICATION : triggers

    USER {
        ObjectId _id PK
        string fullName
        string email UK
        string password
        string phone
        string role
        string address
        ObjectId department FK
        boolean isActive
    }

    DEPARTMENT {
        ObjectId _id PK
        string name UK
        string code UK
        string description
        number slaHours
        boolean isActive
    }

    CATEGORY {
        ObjectId _id PK
        string name UK
        ObjectId defaultDepartment FK
        string defaultPriority
        number slaHours
    }

    COMPLAINT {
        ObjectId _id PK
        string complaintId UK
        string title
        string description
        string category
        string priority
        string status
        ObjectId citizenId FK
        ObjectId assignedDepartment FK
        ObjectId assignedOfficer FK
        date deadlineAt
        boolean isOverdue
        date resolvedDate
    }

    FEEDBACK {
        ObjectId _id PK
        ObjectId complaintId FK
        ObjectId citizenId FK
        number rating
        string comments
    }

    NOTIFICATION {
        ObjectId _id PK
        ObjectId userId FK
        ObjectId complaintId FK
        string message
        string type
        boolean readStatus
    }
```

---

## 6. UML Class Diagram

```mermaid
classDiagram
    class User {
        +ObjectId _id
        +String fullName
        +String email
        +String password
        +String phone
        +String role
        +ObjectId department
        +Boolean isActive
        +comparePassword(candidate) Boolean
        +toSafeJSON() Object
    }

    class Department {
        +ObjectId _id
        +String name
        +String code
        +String description
        +Number slaHours
        +ObjectId[] assignedAuthorities
    }

    class Category {
        +ObjectId _id
        +String name
        +String defaultPriority
        +Number slaHours
        +ObjectId defaultDepartment
    }

    class Complaint {
        +ObjectId _id
        +String complaintId
        +String title
        +String description
        +String category
        +Object location
        +Object coordinates
        +String[] images
        +String priority
        +String status
        +Date deadlineAt
        +Boolean isOverdue
        +ProgressUpdate[] progressUpdates
        +Object resolutionDetails
    }

    class Feedback {
        +ObjectId _id
        +ObjectId complaintId
        +ObjectId citizenId
        +Number rating
        +String comments
    }

    class Notification {
        +ObjectId _id
        +ObjectId userId
        +ObjectId complaintId
        +String message
        +String type
        +Boolean readStatus
    }

    User "1" --> "0..*" Complaint : citizenId
    User "0..1" <-- "0..*" Complaint : assignedOfficer
    Department "0..1" <-- "0..*" Complaint : assignedDepartment
    Department "1" --> "0..*" User : assignedAuthorities
    Complaint "1" --> "0..1" Feedback : complaintId
    User "1" --> "0..*" Notification : userId
```

---

## 7. Sequence Diagram – Complaint Submission

```mermaid
sequenceDiagram
    actor Citizen
    participant UI as React ReportIssuePage
    participant API as Express Complaint API
    participant NLP as Categorizer & Duplicate Engine
    participant DB as MongoDB

    Citizen->>UI: Enter title, description & pick map location
    UI->>API: POST /api/complaints/suggest-category
    API->>NLP: suggestCategory(title, description)
    NLP-->>UI: Suggested category & priority
    UI->>API: POST /api/complaints/check-duplicates
    API->>DB: Bounding-box geo query
    DB-->>API: Nearby active complaints
    API-->>UI: Duplicate alert (if distance <= 350m)
    Citizen->>UI: Attach images & submit complaint
    UI->>API: POST /api/complaints (multipart/form-data + JWT)
    API->>API: Multer validate + generate CC-YYYY-XXXXXX
    API->>DB: Save Complaint + Admin/Citizen Notifications
    DB-->>API: Saved Complaint doc
    API-->>UI: 201 Created (Unique Complaint ID)
```

---

## 8. Sequence Diagram – Complaint Resolution

```mermaid
sequenceDiagram
    actor Admin
    actor Authority
    actor Citizen
    participant API as Express API
    participant DB as MongoDB

    Admin->>API: PUT /api/complaints/:id/assign (dept, officer, priority)
    API->>DB: Update status="Assigned", push progressUpdate & Notifications
    DB-->>Authority: New assignment notification

    Authority->>API: PUT /api/complaints/:id/status (status="In Progress")
    API->>DB: Update status & timeline
    DB-->>Citizen: Status update notification

    Authority->>API: PUT /api/complaints/:id/status (status="Resolved", afterImages)
    API->>DB: Save afterImages, resolutionSummary, resolvedDate, notify Citizen
    DB-->>Citizen: Resolution notification

    Citizen->>API: POST /api/feedback (rating 1-5, comments)
    API->>DB: Persist Feedback & notify Officer
```

---

## 9. Activity Diagram (Complaint Lifecycle)

```mermaid
flowchart TD
    Start(["Citizen Spots Issue"]) --> Submit["Submit Complaint + Photos + Geo Pin"]
    Submit --> Dup{"Nearby Duplicate\nDetected?"}
    Dup -->|Yes| Alert["Show Warning to Citizen"]
    Alert --> SubmitConfirm["Proceed or View Existing"]
    Dup -->|No| Submitted["Status: Submitted"]
    SubmitConfirm --> Submitted
    Submitted --> Review["Admin Reviews & Assigns Dept/Officer"]
    Review --> Assigned["Status: Assigned"]
    Assigned --> Accept["Authority Accepts & Starts Work"]
    Accept --> InProg["Status: In Progress"]
    InProg --> SLA{"SLA Deadline\nExceeded?"}
    SLA -->|Yes| Escalate["Auto-Flag Overdue & Escalate Priority"]
    Escalate --> InProg
    SLA -->|No| Resolve["Upload After Photos & Summary"]
    Resolve --> Resolved["Status: Resolved"]
    Resolved --> CitizenCheck{"Satisfied?"}
    CitizenCheck -->|Yes| Feedback["Submit 1-5 Star Feedback"]
    CitizenCheck -->|No| Reopen["Reopen with Reason (Status: Reopened)"]
    Reopen --> Accept
    Feedback --> EndNode(["Closed & Verified"])
```

---

## 10. System Architecture Diagram

```mermaid
flowchart TB
    subgraph Client Tier["Presentation Tier (Browser)"]
        React["React 18 + Vite + Tailwind CSS"]
        Leaflet["Leaflet + OpenStreetMap"]
        Recharts["Recharts Analytics"]
        Axios["Axios + JWT Interceptor"]
    end

    subgraph Server Tier["Application Tier (Node.js + Express.js)"]
        AuthMW["JWT & RBAC Middleware"]
        UploadMW["Multer Image Validator"]
        Controllers["REST Controllers (Auth, Complaint, Dept, Analytics, Settings)"]
        Services["NLP Categorizer, Duplicate Detector, SLA Escalation"]
    end

    subgraph Data Tier["Data & Storage Tier"]
        Mongo[("MongoDB Atlas / Mongoose ODM")]
        Disk[("Local /uploads Evidence Store")]
    end

    React --> Axios
    Leaflet --> React
    Recharts --> React
    Axios -->|"HTTPS / JSON + Bearer JWT"| AuthMW
    AuthMW --> UploadMW --> Controllers
    Controllers --> Services
    Controllers --> Mongo
    UploadMW --> Disk
```

---

## 11. Deployment Diagram

```mermaid
flowchart LR
    UserDevice["Citizen / Authority / Admin Browser"] -->|"HTTPS"| FrontendHost["Static Web Host / Vite Build (Vercel / Netlify / Nginx)"]
    UserDevice -->|"REST API + Multipart"| BackendHost["Node.js + Express Runtime (Render / Railway / AWS EC2)"]
    BackendHost -->|"TLS MongoDB Driver"| Atlas[("MongoDB Atlas Cloud Cluster")]
    BackendHost -->|"Read/Write"| Volume["Persistent Uploads Volume (/uploads)"]
    UserDevice -->|"Tile Requests"| OSM["OpenStreetMap Tile CDN"]
```

---

## 12. Project Schedule – Gantt Chart

```mermaid
gantt
    title CivicConnect 12-Week Agile Development Schedule
    dateFormat  YYYY-MM-DD
    section Planning & Requirements
    Problem Analysis & SRS           :a1, 2026-01-05, 14d
    section Core Backend & Auth
    Mongoose Models & JWT Auth       :a2, 2026-01-19, 14d
    section Complaint Lifecycle
    CRUD, Multer & Timeline APIs     :a3, 2026-02-02, 14d
    section Advanced Features
    Leaflet Maps, Duplicates & NLP   :a4, 2026-02-16, 14d
    section Dashboards & Analytics
    3 Role Portals & Recharts        :a5, 2026-03-02, 14d
    section Testing & SEPM Docs
    API Tests, Build & SEPM Report   :a6, 2026-03-16, 14d
```
