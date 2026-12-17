const path = require('node:path');
const fs = require('node:fs');
const { DatabaseSync } = require('node:sqlite');
const { hashPassword } = require('../utils/crypto');

let dbInstance = null;

function resolveDbPath(customPath) {
  if (customPath === ':memory:') return ':memory:';
  const configured = customPath || process.env.DB_PATH || path.join(__dirname, 'taskpulse.sqlite');
  const absPath = path.isAbsolute(configured)
    ? configured
    : path.resolve(__dirname, '..', configured);
  fs.mkdirSync(path.dirname(absPath), { recursive: true });
  return absPath;
}

/**
 * Initialize SQLite database, enforce foreign keys, create schema, and seed demo data.
 */
function initDatabase(customPath) {
  if (dbInstance && !customPath) return dbInstance;

  const dbPath = resolveDbPath(customPath);
  const db = new DatabaseSync(dbPath);
  db.exec('PRAGMA foreign_keys = ON;');
  if (dbPath !== ':memory:') {
    db.exec('PRAGMA journal_mode = WAL;');
  }

  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'student',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS tasks (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      title TEXT NOT NULL,
      description TEXT NOT NULL DEFAULT '',
      status TEXT NOT NULL DEFAULT 'todo' CHECK (status IN ('todo', 'in_progress', 'done')),
      priority TEXT NOT NULL DEFAULT 'medium' CHECK (priority IN ('low', 'medium', 'high', 'urgent')),
      category TEXT NOT NULL DEFAULT 'General',
      due_date TEXT,
      estimated_minutes INTEGER NOT NULL DEFAULT 30,
      focus_minutes_logged INTEGER NOT NULL DEFAULT 0,
      ai_generated INTEGER NOT NULL DEFAULT 0,
      completed_at TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS subtasks (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      task_id INTEGER NOT NULL,
      title TEXT NOT NULL,
      is_done INTEGER NOT NULL DEFAULT 0,
      sort_order INTEGER NOT NULL DEFAULT 0,
      FOREIGN KEY (task_id) REFERENCES tasks(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS ai_logs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      feature TEXT NOT NULL,
      prompt TEXT NOT NULL,
      response_summary TEXT NOT NULL,
      provider TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE INDEX IF NOT EXISTS idx_tasks_user_status ON tasks(user_id, status);
    CREATE INDEX IF NOT EXISTS idx_tasks_due_date ON tasks(due_date);
    CREATE INDEX IF NOT EXISTS idx_subtasks_task_id ON subtasks(task_id);
  `);

  seedDemoData(db);

  if (!customPath) {
    dbInstance = db;
  }
  return db;
}

function formatOffsetDate(daysOffset) {
  const date = new Date();
  date.setDate(date.getDate() + daysOffset);
  return date.toISOString().slice(0, 10);
}

function seedDemoData(db) {
  const existingUsers = db.prepare('SELECT COUNT(*) AS count FROM users').get();
  if (existingUsers.count > 0) return;

  const insertUser = db.prepare(
    'INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, ?)'
  );
  const demoResult = insertUser.run(
    'Aarav Sen',
    'demo@taskpulse.ai',
    hashPassword('demo1234'),
    'Final Year CS Student'
  );
  const userId = Number(demoResult.lastInsertRowid);

  const insertTask = db.prepare(`
    INSERT INTO tasks (
      user_id, title, description, status, priority, category,
      due_date, estimated_minutes, focus_minutes_logged, ai_generated, completed_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const insertSubtask = db.prepare(
    'INSERT INTO subtasks (task_id, title, is_done, sort_order) VALUES (?, ?, ?, ?)'
  );

  const demoTasks = [
    {
      title: 'Finalize Final-Year Project IEEE Report',
      description: 'Complete Chapter 4 (System Architecture) and Chapter 5 (Experimental Results) with diagrams.',
      status: 'in_progress',
      priority: 'urgent',
      category: 'Project',
      due_date: formatOffsetDate(0),
      estimated_minutes: 90,
      focus_minutes_logged: 45,
      ai_generated: 0,
      completed_at: null,
      subtasks: [
        ['Draw ER Diagram & Data Flow Diagram', 1],
        ['Export API latency benchmark table', 1],
        ['Proofread abstract and conclusion', 0],
      ],
    },
    {
      title: 'Prepare Viva Defense Slide Deck',
      description: 'Create 12 concise slides covering problem statement, React UI, Express API, SQLite schema, and AI engine.',
      status: 'todo',
      priority: 'high',
      category: 'Project',
      due_date: formatOffsetDate(1),
      estimated_minutes: 60,
      focus_minutes_logged: 0,
      ai_generated: 1,
      completed_at: null,
      subtasks: [
        ['Outline demo script for live presentation', 0],
        ['Capture dark/light theme UI screenshots', 0],
      ],
    },
    {
      title: 'Revise Distributed Systems & OS Notes',
      description: 'Review Raft consensus, deadlocks, and virtual memory page replacement algorithms.',
      status: 'todo',
      priority: 'high',
      category: 'Study',
      due_date: formatOffsetDate(2),
      estimated_minutes: 50,
      focus_minutes_logged: 0,
      ai_generated: 0,
      completed_at: null,
      subtasks: [
        ['Solve 5 previous year gate questions', 0],
      ],
    },
    {
      title: 'Deploy SQLite Backup & Health Check Endpoint',
      description: 'Verify /api/health returns database stats and automated test suite passes cleanly.',
      status: 'done',
      priority: 'medium',
      category: 'Work',
      due_date: formatOffsetDate(-1),
      estimated_minutes: 40,
      focus_minutes_logged: 40,
      ai_generated: 0,
      completed_at: new Date(Date.now() - 86400000).toISOString(),
      subtasks: [
        ['Add /api/health route', 1],
        ['Run node --test suite', 1],
      ],
    },
    {
      title: 'Evening 30-Min Workout & Hydration',
      description: 'Take a break from screen time: brisk walk, stretching, and 2L water goal.',
      status: 'done',
      priority: 'low',
      category: 'Health',
      due_date: formatOffsetDate(0),
      estimated_minutes: 30,
      focus_minutes_logged: 30,
      ai_generated: 0,
      completed_at: new Date().toISOString(),
      subtasks: [],
    },
    {
      title: 'Submit Internship Portfolio Link',
      description: 'Update GitHub README with live screenshots and send application before deadline.',
      status: 'todo',
      priority: 'medium',
      category: 'Personal',
      due_date: formatOffsetDate(4),
      estimated_minutes: 25,
      focus_minutes_logged: 0,
      ai_generated: 0,
      completed_at: null,
      subtasks: [],
    },
  ];

  for (const task of demoTasks) {
    const res = insertTask.run(
      userId,
      task.title,
      task.description,
      task.status,
      task.priority,
      task.category,
      task.due_date,
      task.estimated_minutes,
      task.focus_minutes_logged,
      task.ai_generated,
      task.completed_at
    );
    const taskId = Number(res.lastInsertRowid);
    task.subtasks.forEach(([subTitle, isDone], idx) => {
      insertSubtask.run(taskId, subTitle, isDone, idx);
    });
  }
}

function getDb() {
  if (!dbInstance) {
    return initDatabase();
  }
  return dbInstance;
}

module.exports = {
  initDatabase,
  getDb,
};
