const express = require('express');
const { requireAuth } = require('../middleware/auth');

function createAnalyticsRouter(db) {
  const router = express.Router();
  router.use(requireAuth);

  router.get('/summary', (req, res) => {
    const userId = req.user.id;
    const tasks = db.prepare('SELECT * FROM tasks WHERE user_id = ?').all(userId);
    const today = new Date().toISOString().slice(0, 10);

    const total = tasks.length;
    const done = tasks.filter((t) => t.status === 'done').length;
    const inProgress = tasks.filter((t) => t.status === 'in_progress').length;
    const todo = tasks.filter((t) => t.status === 'todo').length;
    const overdue = tasks.filter((t) => t.status !== 'done' && t.due_date && t.due_date < today).length;
    const dueToday = tasks.filter((t) => t.status !== 'done' && t.due_date === today).length;
    const focusMinutes = tasks.reduce((sum, t) => sum + (t.focus_minutes_logged || 0), 0);

    const byPriority = {
      urgent: tasks.filter((t) => t.priority === 'urgent').length,
      high: tasks.filter((t) => t.priority === 'high').length,
      medium: tasks.filter((t) => t.priority === 'medium').length,
      low: tasks.filter((t) => t.priority === 'low').length,
    };

    const categoryMap = {};
    for (const t of tasks) {
      categoryMap[t.category] = (categoryMap[t.category] || 0) + 1;
    }
    const byCategory = Object.entries(categoryMap)
      .map(([category, count]) => ({ category, count }))
      .sort((a, b) => b.count - a.count);

    const aiLogsCount = db
      .prepare('SELECT COUNT(*) AS count FROM ai_logs WHERE user_id = ?')
      .get(userId).count;

    const completionRate = total > 0 ? Math.round((done / total) * 100) : 0;
    const productivityScore = Math.min(
      100,
      Math.round(completionRate * 0.65 + Math.min(35, focusMinutes / 5))
    );

    return res.json({
      total,
      done,
      inProgress,
      todo,
      overdue,
      dueToday,
      focusMinutes,
      completionRate,
      productivityScore,
      aiInteractions: aiLogsCount,
      byPriority,
      byCategory,
    });
  });

  return router;
}

module.exports = createAnalyticsRouter;
