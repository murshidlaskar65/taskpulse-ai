const express = require('express');
const { requireAuth } = require('../middleware/auth');

const VALID_STATUSES = ['todo', 'in_progress', 'done'];
const VALID_PRIORITIES = ['low', 'medium', 'high', 'urgent'];

function attachSubtasks(db, tasks) {
  if (tasks.length === 0) return [];
  const getSubs = db.prepare(
    'SELECT id, task_id, title, is_done, sort_order FROM subtasks WHERE task_id = ? ORDER BY sort_order ASC, id ASC'
  );
  return tasks.map((task) => ({
    ...task,
    ai_generated: Boolean(task.ai_generated),
    subtasks: getSubs.all(task.id).map((s) => ({ ...s, is_done: Boolean(s.is_done) })),
  }));
}

function createTasksRouter(db) {
  const router = express.Router();
  router.use(requireAuth);

  router.get('/', (req, res) => {
    const { status, priority, category, search } = req.query;
    const conditions = ['user_id = ?'];
    const params = [req.user.id];

    if (status && VALID_STATUSES.includes(status)) {
      conditions.push('status = ?');
      params.push(status);
    }
    if (priority && VALID_PRIORITIES.includes(priority)) {
      conditions.push('priority = ?');
      params.push(priority);
    }
    if (category && category !== 'All') {
      conditions.push('category = ?');
      params.push(category);
    }
    if (search && String(search).trim()) {
      conditions.push('(LOWER(title) LIKE ? OR LOWER(description) LIKE ?)');
      const term = `%${String(search).trim().toLowerCase()}%`;
      params.push(term, term);
    }

    const sql = `
      SELECT * FROM tasks
      WHERE ${conditions.join(' AND ')}
      ORDER BY
        CASE status WHEN 'in_progress' THEN 0 WHEN 'todo' THEN 1 ELSE 2 END,
        CASE priority WHEN 'urgent' THEN 0 WHEN 'high' THEN 1 WHEN 'medium' THEN 2 ELSE 3 END,
        COALESCE(due_date, '9999-12-31') ASC,
        id DESC
    `;
    const rows = db.prepare(sql).all(...params);
    return res.json({ tasks: attachSubtasks(db, rows) });
  });

  router.post('/', (req, res) => {
    const {
      title,
      description = '',
      status = 'todo',
      priority = 'medium',
      category = 'General',
      due_date = null,
      estimated_minutes = 30,
      ai_generated = false,
      subtasks = [],
    } = req.body || {};

    if (!title || !String(title).trim()) {
      return res.status(400).json({ error: 'Task title is required.' });
    }
    const safeStatus = VALID_STATUSES.includes(status) ? status : 'todo';
    const safePriority = VALID_PRIORITIES.includes(priority) ? priority : 'medium';
    const completedAt = safeStatus === 'done' ? new Date().toISOString() : null;

    const info = db
      .prepare(`
        INSERT INTO tasks (
          user_id, title, description, status, priority, category,
          due_date, estimated_minutes, ai_generated, completed_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `)
      .run(
        req.user.id,
        String(title).trim(),
        String(description || '').trim(),
        safeStatus,
        safePriority,
        String(category || 'General').trim(),
        due_date || null,
        Math.max(5, Number(estimated_minutes) || 30),
        ai_generated ? 1 : 0,
        completedAt
      );

    const taskId = Number(info.lastInsertRowid);
    if (Array.isArray(subtasks) && subtasks.length > 0) {
      const insertSub = db.prepare(
        'INSERT INTO subtasks (task_id, title, is_done, sort_order) VALUES (?, ?, ?, ?)'
      );
      subtasks.forEach((sub, idx) => {
        const subTitle = typeof sub === 'string' ? sub : sub?.title;
        const isDone = typeof sub === 'object' && sub?.is_done ? 1 : 0;
        if (subTitle && String(subTitle).trim()) {
          insertSub.run(taskId, String(subTitle).trim(), isDone, idx);
        }
      });
    }

    const created = db.prepare('SELECT * FROM tasks WHERE id = ?').get(taskId);
    return res.status(201).json({ task: attachSubtasks(db, [created])[0] });
  });

  router.put('/:id', (req, res) => {
    const taskId = Number(req.params.id);
    const existing = db
      .prepare('SELECT * FROM tasks WHERE id = ? AND user_id = ?')
      .get(taskId, req.user.id);
    if (!existing) {
      return res.status(404).json({ error: 'Task not found.' });
    }

    const body = req.body || {};
    const title = body.title !== undefined ? String(body.title).trim() : existing.title;
    if (!title) {
      return res.status(400).json({ error: 'Task title cannot be empty.' });
    }

    const status = VALID_STATUSES.includes(body.status) ? body.status : existing.status;
    const priority = VALID_PRIORITIES.includes(body.priority) ? body.priority : existing.priority;
    const completedAt =
      status === 'done'
        ? existing.completed_at || new Date().toISOString()
        : null;

    db.prepare(`
      UPDATE tasks
      SET title = ?, description = ?, status = ?, priority = ?, category = ?,
          due_date = ?, estimated_minutes = ?, focus_minutes_logged = ?,
          completed_at = ?, updated_at = datetime('now')
      WHERE id = ? AND user_id = ?
    `).run(
      title,
      body.description !== undefined ? String(body.description) : existing.description,
      status,
      priority,
      body.category !== undefined ? String(body.category) : existing.category,
      body.due_date !== undefined ? body.due_date || null : existing.due_date,
      body.estimated_minutes !== undefined
        ? Math.max(5, Number(body.estimated_minutes) || 30)
        : existing.estimated_minutes,
      body.focus_minutes_logged !== undefined
        ? Math.max(0, Number(body.focus_minutes_logged) || 0)
        : existing.focus_minutes_logged,
      completedAt,
      taskId,
      req.user.id
    );

    const updated = db.prepare('SELECT * FROM tasks WHERE id = ?').get(taskId);
    return res.json({ task: attachSubtasks(db, [updated])[0] });
  });

  router.patch('/:id/status', (req, res) => {
    const taskId = Number(req.params.id);
    const { status } = req.body || {};
    if (!VALID_STATUSES.includes(status)) {
      return res.status(400).json({ error: 'Invalid status value.' });
    }

    const existing = db
      .prepare('SELECT * FROM tasks WHERE id = ? AND user_id = ?')
      .get(taskId, req.user.id);
    if (!existing) {
      return res.status(404).json({ error: 'Task not found.' });
    }

    const completedAt = status === 'done' ? new Date().toISOString() : null;
    db.prepare(
      "UPDATE tasks SET status = ?, completed_at = ?, updated_at = datetime('now') WHERE id = ? AND user_id = ?"
    ).run(status, completedAt, taskId, req.user.id);

    const updated = db.prepare('SELECT * FROM tasks WHERE id = ?').get(taskId);
    return res.json({ task: attachSubtasks(db, [updated])[0] });
  });

  router.post('/:id/focus', (req, res) => {
    const taskId = Number(req.params.id);
    const minutes = Math.max(1, Number(req.body?.minutes) || 25);
    const existing = db
      .prepare('SELECT * FROM tasks WHERE id = ? AND user_id = ?')
      .get(taskId, req.user.id);
    if (!existing) {
      return res.status(404).json({ error: 'Task not found.' });
    }

    db.prepare(
      "UPDATE tasks SET focus_minutes_logged = focus_minutes_logged + ?, updated_at = datetime('now') WHERE id = ?"
    ).run(minutes, taskId);

    const updated = db.prepare('SELECT * FROM tasks WHERE id = ?').get(taskId);
    return res.json({ task: attachSubtasks(db, [updated])[0] });
  });

  router.delete('/:id', (req, res) => {
    const taskId = Number(req.params.id);
    const info = db
      .prepare('DELETE FROM tasks WHERE id = ? AND user_id = ?')
      .run(taskId, req.user.id);
    if (info.changes === 0) {
      return res.status(404).json({ error: 'Task not found.' });
    }
    return res.json({ deleted: true, id: taskId });
  });

  router.post('/:id/subtasks', (req, res) => {
    const taskId = Number(req.params.id);
    const task = db
      .prepare('SELECT id FROM tasks WHERE id = ? AND user_id = ?')
      .get(taskId, req.user.id);
    if (!task) {
      return res.status(404).json({ error: 'Task not found.' });
    }

    const items = Array.isArray(req.body?.items)
      ? req.body.items
      : req.body?.title
      ? [req.body.title]
      : [];

    if (items.length === 0) {
      return res.status(400).json({ error: 'Subtask title or items required.' });
    }

    const maxOrder = db
      .prepare('SELECT COALESCE(MAX(sort_order), -1) AS maxOrder FROM subtasks WHERE task_id = ?')
      .get(taskId).maxOrder;

    const insertSub = db.prepare(
      'INSERT INTO subtasks (task_id, title, is_done, sort_order) VALUES (?, ?, 0, ?)'
    );
    items.forEach((item, idx) => {
      const text = typeof item === 'string' ? item : item?.title;
      if (text && String(text).trim()) {
        insertSub.run(taskId, String(text).trim(), maxOrder + 1 + idx);
      }
    });

    const updated = db.prepare('SELECT * FROM tasks WHERE id = ?').get(taskId);
    return res.status(201).json({ task: attachSubtasks(db, [updated])[0] });
  });

  router.patch('/:id/subtasks/:subtaskId', (req, res) => {
    const taskId = Number(req.params.id);
    const subtaskId = Number(req.params.subtaskId);
    const task = db
      .prepare('SELECT id FROM tasks WHERE id = ? AND user_id = ?')
      .get(taskId, req.user.id);
    if (!task) {
      return res.status(404).json({ error: 'Task not found.' });
    }

    const sub = db
      .prepare('SELECT * FROM subtasks WHERE id = ? AND task_id = ?')
      .get(subtaskId, taskId);
    if (!sub) {
      return res.status(404).json({ error: 'Subtask not found.' });
    }

    const nextDone = req.body?.is_done !== undefined ? (req.body.is_done ? 1 : 0) : sub.is_done ? 0 : 1;
    db.prepare('UPDATE subtasks SET is_done = ? WHERE id = ?').run(nextDone, subtaskId);

    const updated = db.prepare('SELECT * FROM tasks WHERE id = ?').get(taskId);
    return res.json({ task: attachSubtasks(db, [updated])[0] });
  });

  router.delete('/:id/subtasks/:subtaskId', (req, res) => {
    const taskId = Number(req.params.id);
    const subtaskId = Number(req.params.subtaskId);
    const task = db
      .prepare('SELECT id FROM tasks WHERE id = ? AND user_id = ?')
      .get(taskId, req.user.id);
    if (!task) {
      return res.status(404).json({ error: 'Task not found.' });
    }

    db.prepare('DELETE FROM subtasks WHERE id = ? AND task_id = ?').run(subtaskId, taskId);
    const updated = db.prepare('SELECT * FROM tasks WHERE id = ?').get(taskId);
    return res.json({ task: attachSubtasks(db, [updated])[0] });
  });

  return router;
}

module.exports = createTasksRouter;
