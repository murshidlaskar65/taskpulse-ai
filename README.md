# TaskPulse AI — Intelligent Full-Stack To-Do & Productivity Application

A complete **Final-Year Capstone Project** built with **React JS (Vite)**, **Node.js + Express**, **SQLite (`node:sqlite`)**, **JWT Authentication**, and a **Hybrid AI Productivity Engine** (Google Gemini API + Offline Local NLP & Smart Scoring Engine).

---

## Key Features

### 1. Frontend & Modern UI (`frontend/`)
- **React 18 + Vite** single-page application with Dark / Light theme toggle.
- **Multiple Views**:
  - **My Tasks**: Search, filter by status/priority/category, inline subtask checklists, progress bars, and quick actions.
  - **Kanban Board**: 3-column workflow (`To Do`, `In Progress`, `Completed`) with drag-and-drop and one-click move controls.
  - **Analytics Dashboard**: Productivity Score, Completion Rate, Focus Minutes Logged, Priority & Category distribution bars.
  - **AI Productivity Studio**: Smart Task Prioritizer (0–100 AI score) + Interactive AI Productivity Coach chat.
- **Pomodoro Focus Timer**: Docked 25-minute timer tied to any active task that logs focus minutes straight into SQLite.

### 2. Backend REST API (`backend/`)
- **Node.js + Express** modular architecture (`routes/`, `middleware/`, `services/`, `db/`, `utils/`).
- **Authentication**: Password hashing via `crypto.scrypt` with random salts and HMAC-SHA256 JWT tokens.
- **Endpoints**:
  - `GET /api/health` — System, DB, and AI mode health check
  - `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me`
  - `GET/POST /api/tasks`, `PUT/DELETE /api/tasks/:id`, `PATCH /api/tasks/:id/status`, `POST /api/tasks/:id/focus`
  - `POST /api/tasks/:id/subtasks`, `PATCH/DELETE /api/tasks/:id/subtasks/:subtaskId`
  - `GET /api/analytics/summary`
  - `POST /api/ai/parse-task`, `POST /api/ai/breakdown`, `POST /api/ai/prioritize`, `POST /api/ai/chat`, `GET /api/ai/status`

### 3. Relational Database (`backend/db/database.js`)
- **SQLite** using Node.js native `node:sqlite` (`DatabaseSync`) with foreign keys, WAL mode, and indexes.
- Tables: `users`, `tasks`, `subtasks`, `ai_logs`.
- Auto-seeds a realistic demo account (`demo@taskpulse.ai` / `demo1234`) on first launch.

### 4. Hybrid AI Engine (`backend/services/aiService.js`)
- **Zero-config Offline AI (`local-ai`)**: Works out-of-the-box for demos/viva without needing an external API key:
  - Natural Language Parser (`"Submit ML report tomorrow urgent 45 mins #Study"`)
  - Context-aware AI Subtask Generator
  - Multi-factor Task Prioritizer (deadline proximity, priority weight, quick-win boost)
  - Conversational Productivity Coach grounded in your live SQLite tasks
- **Optional Cloud LLM (`gemini`)**: Add `GEMINI_API_KEY` in `backend/.env` to upgrade parsing, subtask generation, and coaching to Google Gemini with automatic fallback.

---

## How to Run Locally

### Option 1: Development Mode (Frontend Hot-Reload + Backend API)
```bash
npm run dev
```
- **Frontend UI**: http://localhost:5173
- **Backend API**: http://localhost:5000

### Option 2: Production Single-Server Mode
```bash
npm run build:frontend
npm run start:backend
```
Open http://localhost:5000 in your browser.

### Demo Login Credentials
- **Email**: `demo@taskpulse.ai`
- **Password**: `demo1234`
*(Or click **"Quick Demo Login"** directly on the sign-in screen.)*

---

## Automated Tests
```bash
npm test --prefix backend
```
Runs integration tests against an in-memory SQLite database covering auth, task CRUD, subtasks, focus logging, analytics, and all AI endpoints.

---

## Final-Year College Report Files
- **[COLLEGE_PROJECT_REPORT.md](COLLEGE_PROJECT_REPORT.md)** — Complete 9-chapter college report (Cover Page, Certificate, Declaration, Abstract, SRS, DFD/ER/Sequence Diagrams, Implementation, Test Cases, References & Viva Q&A).
- **[docs/College_Project_Report_Printable.html](docs/College_Project_Report_Printable.html)** — A4 print-ready HTML report (open in any browser and click **Print / Save as PDF**).
- **[PROJECT_REPORT.md](PROJECT_REPORT.md)** — Concise synopsis & viva quick-reference.
