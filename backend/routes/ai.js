const express = require('express');
const { requireAuth } = require('../middleware/auth');
const aiService = require('../services/aiService');

function logAiUsage(db, userId, feature, prompt, summary, provider) {
  db.prepare(
    'INSERT INTO ai_logs (user_id, feature, prompt, response_summary, provider) VALUES (?, ?, ?, ?, ?)'
  ).run(userId, feature, String(prompt).slice(0, 300), String(summary).slice(0, 300), provider);
}

function createAiRouter(db) {
  const router = express.Router();
  router.use(requireAuth);

  router.post('/parse-task', async (req, res) => {
    const { text } = req.body || {};
    if (!text || !String(text).trim()) {
      return res.status(400).json({ error: 'Natural language text is required.' });
    }

    const parsed = await aiService.parseNaturalLanguageTask(String(text).trim());
    logAiUsage(db, req.user.id, 'parse-task', text, parsed.title, parsed.provider);
    return res.json({ parsed });
  });

  router.post('/breakdown', async (req, res) => {
    const { title, description, category } = req.body || {};
    if (!title || !String(title).trim()) {
      return res.status(400).json({ error: 'Task title is required for AI breakdown.' });
    }

    const result = await aiService.generateSubtasks(
      String(title).trim(),
      String(description || ''),
      String(category || 'General')
    );
    logAiUsage(
      db,
      req.user.id,
      'breakdown',
      title,
      `${result.subtasks.length} subtasks generated`,
      result.provider
    );
    return res.json(result);
  });

  router.post('/prioritize', async (req, res) => {
    const tasks = db.prepare('SELECT * FROM tasks WHERE user_id = ?').all(req.user.id);
    const result = await aiService.prioritizeTasks(tasks);
    logAiUsage(db, req.user.id, 'prioritize', 'Prioritize pending tasks', result.summary, result.provider);
    return res.json(result);
  });

  router.post('/chat', async (req, res) => {
    const { message } = req.body || {};
    if (!message || !String(message).trim()) {
      return res.status(400).json({ error: 'Message is required.' });
    }

    const tasks = db.prepare('SELECT * FROM tasks WHERE user_id = ?').all(req.user.id);
    const result = await aiService.chatCoach(String(message).trim(), tasks);
    logAiUsage(db, req.user.id, 'chat', message, result.reply, result.provider);
    return res.json(result);
  });

  router.get('/status', (_req, res) => {
    const hasGemini = Boolean((process.env.GEMINI_API_KEY || '').trim());
    return res.json({
      mode: hasGemini ? 'gemini' : 'local-ai',
      model: hasGemini ? process.env.GEMINI_MODEL || 'gemini-2.0-flash' : 'TaskPulse Local NLP v1',
    });
  });

  return router;
}

module.exports = createAiRouter;
