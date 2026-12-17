const test = require('node:test');
const assert = require('node:assert/strict');
const { createApp } = require('../app');

let server;
let baseUrl;
let dbRef;

test.before(async () => {
  const { app, db } = createApp(':memory:');
  dbRef = db;
  await new Promise((resolve) => {
    server = app.listen(0, () => {
      const addr = server.address();
      baseUrl = `http://127.0.0.1:${addr.port}`;
      resolve();
    });
  });
});

test.after(async () => {
  await new Promise((resolve) => server.close(resolve));
  dbRef.close();
});

test('GET /api/health returns database and AI status', async () => {
  const res = await fetch(`${baseUrl}/api/health`);
  assert.equal(res.status, 200);
  const data = await res.json();
  assert.equal(data.status, 'ok');
  assert.equal(data.database, 'sqlite');
  assert.ok(data.users >= 1);
  assert.ok(data.tasks >= 1);
});

test('Auth register, login, and protected routes work end-to-end', async () => {
  const unauthRes = await fetch(`${baseUrl}/api/tasks`);
  assert.equal(unauthRes.status, 401);

  const regRes = await fetch(`${baseUrl}/api/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      name: 'Riya Das',
      email: 'riya@example.com',
      password: 'password123',
      role: 'Final Year Student',
    }),
  });
  assert.equal(regRes.status, 201);
  const regData = await regRes.json();
  assert.ok(regData.token);
  assert.equal(regData.user.email, 'riya@example.com');

  const loginRes = await fetch(`${baseUrl}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      email: 'demo@taskpulse.ai',
      password: 'demo1234',
    }),
  });
  assert.equal(loginRes.status, 200);
  const loginData = await loginRes.json();
  assert.ok(loginData.token);
});

test('Task CRUD, subtasks, focus timer, analytics, and AI endpoints work', async () => {
  const loginRes = await fetch(`${baseUrl}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'demo@taskpulse.ai', password: 'demo1234' }),
  });
  const { token } = await loginRes.json();
  const headers = {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${token}`,
  };

  // AI Natural Language Parse
  const parseRes = await fetch(`${baseUrl}/api/ai/parse-task`, {
    method: 'POST',
    headers,
    body: JSON.stringify({
      text: 'Submit Machine Learning lab report tomorrow urgent 45 mins #Study',
    }),
  });
  assert.equal(parseRes.status, 200);
  const { parsed } = await parseRes.json();
  assert.equal(parsed.priority, 'urgent');
  assert.equal(parsed.category, 'Study');
  assert.equal(parsed.estimated_minutes, 45);

  // AI Subtask Breakdown
  const breakdownRes = await fetch(`${baseUrl}/api/ai/breakdown`, {
    method: 'POST',
    headers,
    body: JSON.stringify({
      title: 'Build React Todo App',
      description: 'Frontend and backend',
      category: 'Project',
    }),
  });
  assert.equal(breakdownRes.status, 200);
  const breakdown = await breakdownRes.json();
  assert.ok(Array.isArray(breakdown.subtasks) && breakdown.subtasks.length >= 3);

  // Create Task with Subtasks
  const createRes = await fetch(`${baseUrl}/api/tasks`, {
    method: 'POST',
    headers,
    body: JSON.stringify({
      title: parsed.title,
      description: parsed.description,
      priority: parsed.priority,
      category: parsed.category,
      due_date: parsed.due_date,
      estimated_minutes: parsed.estimated_minutes,
      ai_generated: true,
      subtasks: breakdown.subtasks,
    }),
  });
  assert.equal(createRes.status, 201);
  const { task } = await createRes.json();
  assert.equal(task.subtasks.length, breakdown.subtasks.length);

  // Toggle first subtask
  const subId = task.subtasks[0].id;
  const toggleSubRes = await fetch(`${baseUrl}/api/tasks/${task.id}/subtasks/${subId}`, {
    method: 'PATCH',
    headers,
    body: JSON.stringify({ is_done: true }),
  });
  assert.equal(toggleSubRes.status, 200);
  const toggled = await toggleSubRes.json();
  assert.equal(toggled.task.subtasks[0].is_done, true);

  // Log Focus Time
  const focusRes = await fetch(`${baseUrl}/api/tasks/${task.id}/focus`, {
    method: 'POST',
    headers,
    body: JSON.stringify({ minutes: 25 }),
  });
  assert.equal(focusRes.status, 200);
  const focused = await focusRes.json();
  assert.equal(focused.task.focus_minutes_logged, 25);

  // AI Prioritize
  const prioRes = await fetch(`${baseUrl}/api/ai/prioritize`, {
    method: 'POST',
    headers,
  });
  assert.equal(prioRes.status, 200);
  const prioData = await prioRes.json();
  assert.ok(Array.isArray(prioData.ranked) && prioData.ranked.length > 0);

  // AI Chat Coach
  const chatRes = await fetch(`${baseUrl}/api/ai/chat`, {
    method: 'POST',
    headers,
    body: JSON.stringify({ message: 'What should I do first today?' }),
  });
  assert.equal(chatRes.status, 200);
  const chatData = await chatRes.json();
  assert.ok(chatData.reply.length > 10);

  // Analytics Summary
  const analyticsRes = await fetch(`${baseUrl}/api/analytics/summary`, { headers });
  assert.equal(analyticsRes.status, 200);
  const summary = await analyticsRes.json();
  assert.ok(summary.total >= 7);
  assert.ok(summary.aiInteractions >= 4);

  // Delete created task
  const delRes = await fetch(`${baseUrl}/api/tasks/${task.id}`, {
    method: 'DELETE',
    headers,
  });
  assert.equal(delRes.status, 200);
});
