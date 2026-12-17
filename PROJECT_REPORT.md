# Project Report Summary — TaskPulse AI

Use this summary for your final-year project synopsis, documentation chapters, and viva defense.

## 1. Problem Statement
Conventional to-do applications act as passive checklists. Students and developers often struggle with task overload, unclear prioritization across deadlines, and breaking down large projects into actionable steps. **TaskPulse AI** solves this by combining full-stack CRUD persistence with an integrated AI assistant, Kanban workflow, focus tracking, and productivity analytics.

## 2. System Architecture

```mermaid
flowchart LR
  U["User Browser (React 18 + Vite)"] -->|"REST JSON + JWT"| API["Express.js API Server"]
  API -->|"Auth Middleware"| AUTH["crypto.scrypt + HS256 JWT"]
  API -->|"Prepared SQL"| DB[("SQLite Database")]
  API -->|"NLP / Breakdown / Coach"| AI["Hybrid AI Engine"]
  AI -->|"Optional GEMINI_API_KEY"| GEM["Google Gemini API"]
  AI -->|"Fallback / Offline"| LOC["Local NLP & Scoring Engine"]
```

## 3. Database ER Diagram

```mermaid
erDiagram
  USERS ||--o{ TASKS : owns
  USERS ||--o{ AI_LOGS : triggers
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
  }
```

## 4. Common Viva Questions & Answers
1. **Why SQLite instead of MongoDB?**
   Tasks and subtasks have a strict parent-child relational structure (`ON DELETE CASCADE`), and analytics queries benefit from SQL aggregations and zero-config portability for local grading.
2. **How is authentication secured?**
   Passwords are salted and hashed with `crypto.scryptSync` and verified via `crypto.timingSafeEqual`. Sessions use stateless HS256 JWTs signed with `HMAC-SHA256`.
3. **What happens if the Gemini API key is missing or offline during the viva?**
   The Hybrid AI Service automatically falls back to a deterministic Local NLP parser, heuristic urgency scorer (0–100), and context-aware subtask generator, ensuring 100% reliability during live demos.
