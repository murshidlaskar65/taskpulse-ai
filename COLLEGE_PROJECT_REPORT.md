# FINAL YEAR PROJECT REPORT

---

## COVER PAGE (Edit Details Before Printing)

<div align="center">

### **TASKPULSE AI: AN INTELLIGENT FULL-STACK TASK & PRODUCTIVITY MANAGEMENT SYSTEM**

*A Project Report Submitted in Partial Fulfillment of the Requirements for the Degree of*  
**Bachelor of Technology / Bachelor of Computer Applications (Computer Science & Engineering)**

**Submitted By:**  
Name: `[Your Full Name]`  
University Roll No.: `[Your Roll Number]`  
Registration No.: `[Your Registration Number]`  

**Under the Guidance of:**  
`[Guide / Mentor Name & Designation]`  

**Department of Computer Science & Engineering**  
`[Your College / University Name]`  
Academic Session: **2026 – 2027**

</div>

---

## CERTIFICATE

This is to certify that the project entitled **"TaskPulse AI: An Intelligent Full-Stack Task & Productivity Management System"** submitted by **`[Your Full Name]`** (Roll No: `[Your Roll Number]`) in partial fulfillment of the requirements for the award of the degree in **Computer Science & Engineering** at **`[Your College / University Name]`** is an authentic record of bonafide work carried out under my supervision and guidance during the academic year **2026–2027**.

| | |
| :--- | :--- |
| **Project Guide Signature** | **Head of Department (HOD) Signature** |
| Name: `[Guide Name]` | Name: `[HOD Name]` |
| Date: `_______________` | Date: `_______________` |

---

## DECLARATION

I hereby declare that the project work entitled **"TaskPulse AI: An Intelligent Full-Stack Task & Productivity Management System"** submitted to **`[Your College / University Name]`** is a record of an original work done by me under the guidance of **`[Guide Name]`**, and this project work has not been submitted elsewhere for the award of any other degree or diploma.

**Signature of Student:** `_______________`  
**Name:** `[Your Full Name]`  
**Date:** `_______________`

---

## ACKNOWLEDGEMENT

I express my sincere gratitude to my project guide **`[Guide Name]`** and the Head of the Department **`[HOD Name]`** for their continuous encouragement, insightful feedback, and technical guidance throughout the development of **TaskPulse AI**. I would also like to thank the faculty members, lab assistants, and my peers for their valuable suggestions during testing and documentation.

---

## ABSTRACT

Effective time and task management is critical for university students and software developers handling concurrent coursework, capstone deliverables, and technical deadlines. Traditional to-do list applications serve merely as static digital checklists, offering minimal support for breaking down complex objectives, dynamically prioritizing tasks across shifting deadlines, or measuring deep-work focus.

**TaskPulse AI** addresses these limitations by providing a full-stack, intelligent productivity platform built with **React 18 (Vite)** on the frontend, **Node.js and Express** on the backend, **SQLite (`node:sqlite`)** for relational persistence, and a **Hybrid AI Productivity Engine**. Key innovations include:
1. **Natural Language Task Parsing**: Converts free-form text (e.g., *"Submit ML assignment tomorrow urgent 45 mins #Study"*) into structured database records.
2. **AI Subtask Decomposition**: Automatically breaks complex tasks into 3–6 actionable checklist items.
3. **Multi-Factor Smart Prioritization & AI Coach**: Ranks pending tasks using an urgency-impact scoring algorithm (0–100) and provides conversational guidance grounded in live user tasks.
4. **Integrated Workflow & Analytics**: Combines a filterable List View, Drag-and-Drop Kanban Board, Pomodoro Focus Timer, and live SQL-backed Productivity Analytics.

The system guarantees 100% offline reliability for live academic demonstrations via a deterministic Local NLP & Heuristic Engine while supporting seamless cloud LLM upgrades via the Google Gemini API.

**Keywords:** React.js, Node.js, Express.js, SQLite, JWT Authentication, Natural Language Processing, Task Prioritization, Kanban Board, Full-Stack Web Application.

---

## TABLE OF CONTENTS

1. **Chapter 1: Introduction**
   - 1.1 Background
   - 1.2 Problem Statement
   - 1.3 Objectives of the Project
   - 1.4 Scope & Features
2. **Chapter 2: Literature Survey & Existing System Analysis**
   - 2.1 Limitations of Traditional To-Do Apps
   - 2.2 Comparative Study
3. **Chapter 3: Software Requirement Specification (SRS)**
   - 3.1 Functional Requirements
   - 3.2 Non-Functional Requirements
   - 3.3 Hardware & Software Requirements
4. **Chapter 4: System Design & Architecture**
   - 4.1 System Architecture Diagram
   - 4.2 Data Flow Diagrams (DFD Level 0 & Level 1)
   - 4.3 Use Case Overview
   - 4.4 Sequence Diagram (AI Smart Add & Authentication)
   - 4.5 Database Design & ER Diagram
5. **Chapter 5: Implementation Details**
   - 5.1 Frontend Architecture (React + Vite)
   - 5.2 Backend REST API & Security
   - 5.3 Hybrid AI Engine Algorithm
6. **Chapter 6: Testing & Verification**
   - 6.1 Testing Methodology
   - 6.2 Test Cases & Observed Results
7. **Chapter 7: Results & Discussion**
8. **Chapter 8: Conclusion & Future Scope**
9. **Chapter 9: References & Viva Voce Q&A**

---

## CHAPTER 1: INTRODUCTION

### 1.1 Background
In modern academic and software engineering environments, students and developers simultaneously track assignments, project sprints, exam revisions, and personal habits. While hundreds of productivity applications exist, most require tedious manual form entry (title, due date, category, priority, subtasks) and provide zero analytical feedback on focus time or workload urgency.

### 1.2 Problem Statement
Existing lightweight to-do list applications suffer from four core shortcomings:
1. **High Friction Input**: Users must manually select multiple dropdown fields for every new task.
2. **Lack of Decomposition**: Large ambiguous tasks (e.g., *"Prepare Viva Slide Deck"*) cause procrastination because they are not broken into concrete steps.
3. **Static Ordering**: Tasks are typically sorted alphabetically or by creation time rather than real deadline urgency and effort.
4. **Disconnected Analytics & Focus**: Users need separate apps for Kanban boards, Pomodoro timers, and productivity charts.

### 1.3 Objectives of the Project
- Design and implement a responsive, theme-aware (**Dark/Light**) single-page web application using **React JS**.
- Build a secure **Node.js + Express** REST API with salted password hashing (`crypto.scryptSync`) and stateless **HS256 JWT** authentication.
- Persist multi-user relational data (`users`, `tasks`, `subtasks`, `ai_logs`) in **SQLite** with foreign-key integrity.
- Develop a **Hybrid AI Service** capable of natural language task extraction, automated subtask generation, task priority scoring, and interactive coaching—working both offline and with Google Gemini.
- Verify correctness through automated integration tests (`node:test`) and production bundle validation.

### 1.4 Scope & Features
- **Authentication**: User registration, login, session verification, and one-click Demo Student Login.
- **Task Views**: Searchable/filterable Task List, 3-column Drag-and-Drop Kanban Board (`To Do`, `In Progress`, `Completed`), Analytics Dashboard, and AI Studio.
- **Focus Tracking**: Built-in 25-minute Pomodoro timer that saves logged focus minutes to SQLite.
- **AI Capabilities**: Smart Add bar, One-Click `AI Split`, Smart Prioritizer, and AI Coach Chat.

---

## CHAPTER 2: LITERATURE SURVEY & EXISTING SYSTEM ANALYSIS

### 2.1 Limitations of Traditional To-Do Apps
- **Basic Checklists (e.g., Google Keep / Apple Reminders)**: Support simple lists and dates but lack Kanban workflows, Pomodoro integration, subtask progress tracking, and analytics.
- **Project Boards (e.g., Trello)**: Strong Kanban visualization, but heavyweight for personal student time-management and lack built-in natural language task parsing or focus timers in the base tier.
- **Enterprise AI Suites**: Often require paid subscriptions and mandatory cloud API dependencies, making offline evaluation difficult.

### 2.2 Comparative Study

| Feature | Basic To-Do Apps | Standard Kanban Tools | **TaskPulse AI (Proposed)** |
| :--- | :---: | :---: | :---: |
| Relational Subtasks + Progress Bar | Limited | Yes | **Yes** |
| Drag-and-Drop Kanban Board | No | Yes | **Yes** |
| Natural Language Task Parsing | Rare / Paid | No | **Yes (Built-in)** |
| AI Subtask Breakdown | No | Paid Add-on | **Yes (1-Click)** |
| AI Priority Scoring (0–100) | No | No | **Yes** |
| Integrated Pomodoro Focus Timer | No | No | **Yes (SQL-logged)** |
| Offline-Capable AI Fallback | No | No | **Yes (`local-ai`)** |
| Zero-Config Local Database | Varies | Cloud Only | **Yes (SQLite)** |

---

## CHAPTER 3: SOFTWARE REQUIREMENT SPECIFICATION (SRS)

### 3.1 Functional Requirements
- **FR1 — User Authentication**: Users shall be able to register, log in, and access protected endpoints using Bearer JWT tokens.
- **FR2 — Task & Subtask CRUD**: Users shall be able to create, read, update, filter, search, and delete tasks and nested subtasks.
- **FR3 — Workflow Management**: Users shall be able to transition task statuses (`todo`, `in_progress`, `done`) via list toggles or Kanban drag-and-drop.
- **FR4 — AI Natural Language Parsing**: Given a plain-text sentence, the system shall extract title, priority, category, due date, and estimated duration.
- **FR5 — AI Subtask Decomposition**: Given a task title/category, the system shall generate 3–6 actionable subtasks.
- **FR6 — AI Prioritization & Chat**: The system shall rank pending tasks on a 0–100 scale and answer user queries against live task data.
- **FR7 — Focus & Analytics**: Users shall log Pomodoro focus minutes per task and view completion rates, productivity scores, and category/priority distributions.

### 3.2 Non-Functional Requirements
- **Security**: Passwords must never be stored in plaintext; salted `scrypt` hashes and `timingSafeEqual` verification are mandatory.
- **Reliability**: All AI features must remain functional offline via deterministic local NLP fallback.
- **Performance**: API responses for local CRUD and SQLite queries execute in under 50 ms; frontend bundles cleanly via Vite.
- **Usability**: Responsive layout supporting desktop and mobile viewports with Dark and Light themes.

### 3.3 Hardware & Software Requirements

| Component | Specification Used |
| :--- | :--- |
| **Operating System** | Windows 10/11, macOS, or Linux |
| **Processor & RAM** | Dual-Core 2.0 GHz+, Minimum 4 GB RAM |
| **Runtime** | Node.js `v24.18.1` (with native `node:sqlite`) |
| **Frontend Stack** | React `18.3.1`, Vite `6.0.5`, Lucide Icons `0.469.0` |
| **Backend Stack** | Express `4.21.2`, CORS `2.8.5`, Dotenv `16.4.7` |
| **Database** | SQLite 3 (via Node.js `DatabaseSync` + WAL mode) |
| **Optional Cloud AI** | Google Gemini API (`gemini-2.0-flash`) |

---

## CHAPTER 4: SYSTEM DESIGN & ARCHITECTURE

### 4.1 System Architecture Diagram

```mermaid
flowchart LR
  U["User Browser<br/>React 18 + Vite UI"] -->|"REST JSON + Bearer JWT"| API["Express.js API Server<br/>(Routes + Auth Middleware)"]
  API -->|"Password Hash & JWT"| SEC["crypto.scryptSync + HS256"]
  API -->|"Prepared Statements"| DB[("SQLite Database<br/>users, tasks, subtasks, ai_logs")]
  API -->|"Parse / Split / Rank / Coach"| AI["Hybrid AI Engine<br/>(aiService.js)"]
  AI -->|"When GEMINI_API_KEY set"| GEM["Google Gemini REST API"]
  AI -->|"Offline / Fallback Mode"| LOC["Local NLP & Heuristic Scorer"]
```

### 4.2 Data Flow Diagrams (DFD)

#### DFD Level 0 (Context Diagram)
```mermaid
flowchart LR
  USER(("User / Student")) -->|"Credentials, Tasks, Prompts"| SYS["TaskPulse AI System"]
  SYS -->|"Kanban, Analytics, AI Plan, Timer"| USER
  SYS <-->|"SQL Queries & Persistence"| STORE[("SQLite DB")]
```

#### DFD Level 1 (Core Processes)
```mermaid
flowchart TD
  U(("Authenticated User")) -->|"1. Natural Text"| P1["1.0 AI NLP Parser"]
  P1 -->|"Structured Task"| P2["2.0 Task & Subtask Manager"]
  U -->|"Manual Task / Kanban Move"| P2
  P2 <-->|"Read/Write"| D1[("tasks & subtasks tables")]
  U -->|"Start Pomodoro"| P3["3.0 Focus & Analytics Engine"]
  D1 --> P3
  P3 -->|"Productivity Score & Charts"| U
  D1 --> P4["4.0 AI Prioritizer & Coach"]
  U -->|"Chat Query"| P4
  P4 -->|"Log Usage"| D2[("ai_logs table")]
  P4 -->|"Ranked Action Plan"| U
```

### 4.3 Use Case Overview

| Actor | Use Case | Description |
| :--- | :--- | :--- |
| **Student / User** | Register & Login | Create account or use Quick Demo Login (`demo@taskpulse.ai`). |
| **Student / User** | AI Smart Add | Type natural language sentence to auto-extract task + subtasks. |
| **Student / User** | Manage Kanban | Drag cards across `To Do`, `In Progress`, and `Done`. |
| **Student / User** | Run Focus Timer | Start 25-minute timer and log minutes to SQLite. |
| **Student / User** | Consult AI Coach | Ask *"What should I do first today?"* or re-rank backlog. |
| **System** | Compute Analytics | Aggregate completion rate, overdue count, and score. |

### 4.4 Sequence Diagram (AI Smart Add Flow)

```mermaid
sequenceDiagram
  participant User
  participant ReactUI as React Frontend
  participant Express as Express API (/api/ai & /api/tasks)
  participant AIService as Hybrid AI Engine
  participant SQLite as SQLite DB

  User->>ReactUI: Enters "Submit ML report tomorrow urgent 45m #Study"
  ReactUI->>Express: POST /api/ai/parse-task (with JWT)
  Express->>AIService: parseNaturalLanguageTask(text)
  AIService-->>Express: {title, priority: "urgent", category: "Study", due_date, 45m}
  Express->>SQLite: INSERT INTO ai_logs
  Express-->>ReactUI: Parsed JSON
  ReactUI->>Express: POST /api/ai/breakdown
  Express->>AIService: generateSubtasks(title, category)
  AIService-->>Express: [4 actionable subtasks]
  ReactUI->>Express: POST /api/tasks (with subtasks)
  Express->>SQLite: INSERT INTO tasks & subtasks
  Express-->>ReactUI: 201 Created (Task + Subtasks)
  ReactUI-->>User: Renders new task card with progress bar
```

### 4.5 Database Design & ER Diagram

```mermaid
erDiagram
  USERS ||--o{ TASKS : owns
  USERS ||--o{ AI_LOGS : generates
  TASKS ||--o{ SUBTASKS : contains

  USERS {
    int id PK
    string name
    string email UK
    string password_hash
    string role
    string created_at
  }
  TASKS {
    int id PK
    int user_id FK
    string title
    string description
    string status
    string priority
    string category
    string due_date
    int estimated_minutes
    int focus_minutes_logged
    int ai_generated
    string completed_at
    string created_at
    string updated_at
  }
  SUBTASKS {
    int id PK
    int task_id FK
    string title
    int is_done
    int sort_order
  }
  AI_LOGS {
    int id PK
    int user_id FK
    string feature
    string prompt
    string response_summary
    string provider
    string created_at
  }
```

#### Table Constraints & Indexes
- `PRAGMA foreign_keys = ON;` enforced on every connection with `ON DELETE CASCADE`.
- `tasks.status` constrained via `CHECK (status IN ('todo', 'in_progress', 'done'))`.
- `tasks.priority` constrained via `CHECK (priority IN ('low', 'medium', 'high', 'urgent'))`.
- Indexes created on `tasks(user_id, status)`, `tasks(due_date)`, and `subtasks(task_id)`.

---

## CHAPTER 5: IMPLEMENTATION DETAILS

### 5.1 Frontend Architecture (`frontend/src/`)
The UI is structured into modular React functional components using Hooks (`useState`, `useEffect`, `useCallback`) and CSS custom properties for instant Dark/Light theming:
- `AuthScreen.jsx`: Split-screen authentication form with Quick Demo Login.
- `Sidebar.jsx`: Workspace tabs (`My Tasks`, `Kanban Board`, `Analytics`, `AI Studio`), category filters, theme toggle, and user profile bar.
- `SmartAddBar.jsx`: Natural language input with sample prompt chips and optional auto-subtask toggle.
- `TaskCard.jsx` & `TaskModal.jsx`: Interactive checklist toggling, overdue/today badges, inline `AI Split`, and full edit modal.
- `KanbanBoard.jsx`: HTML5 drag-and-drop columns with directional move buttons for mobile accessibility.
- `AnalyticsView.jsx`: KPI summary cards and proportional distribution bars for priority, workflow status, and category.
- `AiCoachView.jsx`: Live AI Priority Ranker and conversational coach interface.
- `FocusTimerWidget.jsx`: Floating 25-minute Pomodoro timer docked at bottom-right.

### 5.2 Backend REST API & Security (`backend/`)

| Method | Endpoint | Auth | Purpose |
| :--- | :--- | :---: | :--- |
| `GET` | `/api/health` | Public | Database & AI mode health check |
| `POST` | `/api/auth/register` | Public | Register user with `scrypt` hashed password |
| `POST` | `/api/auth/login` | Public | Verify credentials & return HS256 JWT |
| `GET` | `/api/auth/me` | JWT | Fetch authenticated user profile |
| `GET` | `/api/tasks` | JWT | List tasks with optional status/priority/category/search filters |
| `POST` | `/api/tasks` | JWT | Create task with optional nested subtasks |
| `PUT` | `/api/tasks/:id` | JWT | Update task fields |
| `PATCH` | `/api/tasks/:id/status` | JWT | Transition status & auto-manage `completed_at` |
| `POST` | `/api/tasks/:id/focus` | JWT | Increment `focus_minutes_logged` |
| `DELETE` | `/api/tasks/:id` | JWT | Delete task (cascades to subtasks) |
| `POST/PATCH/DELETE` | `/api/tasks/:id/subtasks...` | JWT | Add, toggle, or remove subtasks |
| `GET` | `/api/analytics/summary` | JWT | Aggregate KPIs, completion rate, and productivity score |
| `POST` | `/api/ai/parse-task` | JWT | Natural language task parser |
| `POST` | `/api/ai/breakdown` | JWT | Generate 3–6 actionable subtasks |
| `POST` | `/api/ai/prioritize` | JWT | Score & rank pending tasks (0–100) |
| `POST` | `/api/ai/chat` | JWT | Context-aware productivity coach |

### 5.3 Hybrid AI Engine Algorithm (`backend/services/aiService.js`)
1. **Natural Language Parser**: Uses regex and keyword scoring to extract ISO/relative dates (`today`, `tomorrow`, `next <weekday>`, `in N days`, `YYYY-MM-DD`), effort duration (`45 mins`, `2 hours`), priority signals (`urgent/asap`, `high/exam/viva`, `low/later`), and `#Category` tags.
2. **Urgency & Impact Scoring Formula**:
   $$\text{AI Score} = \min\Big(100,\; W_{\text{priority}} + W_{\text{deadline}} + W_{\text{momentum}} + W_{\text{quickwin}}\Big)$$
   where $W_{\text{priority}} \in \{40, 28, 16, 6\}$, $W_{\text{deadline}}$ adds $+45$ (overdue), $+35$ (due today), $+22$ (tomorrow), or $+12$ ($\le 3$ days), $W_{\text{momentum}} = +10$ if `in_progress`, and $W_{\text{quickwin}} = +6$ if $\text{estimated\_minutes} \le 30$.
3. **Cloud Upgrade**: When `GEMINI_API_KEY` is provided in `backend/.env`, `callGemini()` queries Google Gemini (`gemini-2.0-flash`) with structured JSON generation and automatically falls back to the local engine on error or offline usage.

---

## CHAPTER 6: TESTING & VERIFICATION

### 6.1 Testing Methodology
Backend integration testing was implemented using Node.js's built-in test runner (`node --test`) against an isolated in-memory SQLite database (`:memory:`) in `backend/tests/api.test.js`. Frontend production compilation was verified with Vite (`vite build`), and live HTTP serving was verified against port `5000`.

### 6.2 Test Cases & Observed Results

| Test ID | Test Scenario | Input / Action | Expected Output | Observed Result |
| :--- | :--- | :--- | :--- | :---: |
| **TC-01** | Health Check Endpoint | `GET /api/health` | HTTP 200, `status: "ok"`, `database: "sqlite"` | **PASS** |
| **TC-02** | Protected Route Guard | `GET /api/tasks` without JWT | HTTP 401 Unauthorized | **PASS** |
| **TC-03** | User Registration & Login | `POST /api/auth/register` & `/login` | HTTP 201 / 200 with valid HS256 JWT | **PASS** |
| **TC-04** | AI Natural Language Parse | `"Submit Machine Learning lab report tomorrow urgent 45 mins #Study"` | Priority `urgent`, Category `Study`, 45 mins | **PASS** |
| **TC-05** | AI Subtask Breakdown | `POST /api/ai/breakdown` | Array of $\ge 3$ actionable subtasks | **PASS** |
| **TC-06** | Task & Subtask Persistence | Create task + toggle subtask `is_done` | Subtask saved & updated in SQLite | **PASS** |
| **TC-07** | Focus Time & Analytics | `POST /api/tasks/:id/focus` (25m) + `GET /api/analytics/summary` | `focus_minutes_logged = 25`, KPIs updated | **PASS** |
| **TC-08** | AI Prioritizer & Coach Chat | `POST /api/ai/prioritize` & `/chat` | Ranked array + contextual reply | **PASS** |
| **TC-09** | Frontend Production Build | `npm --prefix frontend run build` | Clean bundle in `frontend/dist` | **PASS** |

*Summary*: `npm --prefix backend test` executed **3 integration suites (all assertions passed, 0 failures)** and `vite build` transformed **1,587 modules** with 0 errors.

---

## CHAPTER 7: RESULTS & DISCUSSION

The implemented application delivers a cohesive full-stack workflow:
- **Zero-Configuration Portability**: Unlike setups requiring separate MongoDB/PostgreSQL servers, `node:sqlite` allows evaluators to clone and run the project with `npm run dev` on any machine with Node.js 24+.
- **Responsive UI**: Dark and Light themes, real-time filtering, inline subtask progress bars, and drag-and-drop Kanban columns function smoothly without page reloads.
- **Reliable AI Demo**: Even in university viva rooms without internet access, every AI feature responds instantaneously via the local NLP engine.

*(Tip for Printing: Capture 4–5 screenshots from `http://localhost:5173` — Login Screen, Task List with AI Smart Add, Kanban Board, Analytics Dashboard, and AI Coach — and insert them in this chapter before binding.)*

---

## CHAPTER 8: CONCLUSION & FUTURE SCOPE

### 8.1 Conclusion
**TaskPulse AI** successfully fulfills the objective of building a production-structured, AI-augmented full-stack to-do and productivity application. It bridges the gap between simple checklists and intelligent personal project management by unifying React UI engineering, secure Express REST APIs, relational SQLite storage, Pomodoro focus tracking, and Hybrid AI assistance.

### 8.2 Future Scope
1. **Voice-to-Task Capture**: Integrating the browser Web Speech API directly into the AI Smart Add bar.
2. **Real-Time Collaboration**: Adding WebSockets (`Socket.IO`) for shared team Kanban boards.
3. **Calendar Sync & Push Notifications**: Two-way Google Calendar sync and browser deadline alerts.
4. **CSV / PDF Export**: One-click weekly productivity report downloads.

---

## CHAPTER 9: REFERENCES & VIVA VOCE Q&A

### 9.1 References
1. React Official Documentation — https://react.dev
2. Vite Build Tool Documentation — https://vite.dev
3. Express.js Web Framework — https://expressjs.com
4. Node.js `node:sqlite` Documentation — https://nodejs.org/api/sqlite.html
5. Google Gemini API Reference — https://ai.google.dev/docs

### 9.2 Key Viva Questions & Answers
1. **Why did you choose SQLite over MongoDB?**  
   Tasks and subtasks have a strict parent-child relational structure (`ON DELETE CASCADE`), and analytics benefit from SQL constraints and aggregations with zero external database setup.
2. **How are passwords and sessions secured?**  
   Passwords are salted and hashed with `crypto.scryptSync` and checked using constant-time `crypto.timingSafeEqual`. Sessions use HS256 JWTs signed via `HMAC-SHA256`.
3. **How does your AI work without an internet connection?**  
   `aiService.js` implements a Hybrid Architecture: if `GEMINI_API_KEY` is configured and reachable, it uses Gemini; otherwise, it falls back seamlessly to a local NLP regex parser, domain-based subtask generator, and multi-factor priority scorer.
4. **How is the Productivity Score calculated?**  
   It combines task completion rate ($65\%$ weight) and logged Pomodoro focus minutes (up to $35$ bonus points), capped at $100$.
