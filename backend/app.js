const express = require('express');
const cors = require('cors');
const path = require('node:path');
const fs = require('node:fs');
const { initDatabase } = require('./db/database');
const createAuthRouter = require('./routes/auth');
const createTasksRouter = require('./routes/tasks');
const createAnalyticsRouter = require('./routes/analytics');
const createAiRouter = require('./routes/ai');

function createApp(dbPath) {
  const db = initDatabase(dbPath);
  const app = express();

  app.use(cors());
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req, res) => {
    const userCount = db.prepare('SELECT COUNT(*) AS count FROM users').get().count;
    const taskCount = db.prepare('SELECT COUNT(*) AS count FROM tasks').get().count;
    res.json({
      status: 'ok',
      service: 'TaskPulse AI Backend',
      database: 'sqlite',
      users: userCount,
      tasks: taskCount,
      aiMode: (process.env.GEMINI_API_KEY || '').trim() ? 'gemini' : 'local-ai',
    });
  });

  app.use('/api/auth', createAuthRouter(db));
  app.use('/api/tasks', createTasksRouter(db));
  app.use('/api/analytics', createAnalyticsRouter(db));
  app.use('/api/ai', createAiRouter(db));

  const distDir = path.resolve(__dirname, '..', 'frontend', 'dist');
  if (fs.existsSync(distDir)) {
    app.use(express.static(distDir));
    app.get('*', (req, res, next) => {
      if (req.path.startsWith('/api/')) return next();
      return res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.use((err, _req, res, _next) => {
    console.error('[API Error]', err);
    res.status(500).json({ error: 'Internal server error.' });
  });

  return { app, db };
}

module.exports = { createApp };
