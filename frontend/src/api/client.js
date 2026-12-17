const TOKEN_KEY = 'taskpulse_token';

export function getStoredToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export function setStoredToken(token) {
  if (token) {
    localStorage.setItem(TOKEN_KEY, token);
  } else {
    localStorage.removeItem(TOKEN_KEY);
  }
}

async function request(path, options = {}) {
  const token = getStoredToken();
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {}),
  };

  const res = await fetch(`/api${path}`, {
    ...options,
    headers,
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(data.error || `Request failed (${res.status})`);
    err.status = res.status;
    throw err;
  }
  return data;
}

export const authApi = {
  login: (payload) => request('/auth/login', { method: 'POST', body: JSON.stringify(payload) }),
  register: (payload) => request('/auth/register', { method: 'POST', body: JSON.stringify(payload) }),
  me: () => request('/auth/me'),
};

export const tasksApi = {
  list: (params = {}) => {
    const qs = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v && v !== 'All') qs.set(k, v);
    });
    const suffix = qs.toString() ? `?${qs.toString()}` : '';
    return request(`/tasks${suffix}`);
  },
  create: (payload) => request('/tasks', { method: 'POST', body: JSON.stringify(payload) }),
  update: (id, payload) => request(`/tasks/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  updateStatus: (id, status) =>
    request(`/tasks/${id}/status`, { method: 'PATCH', body: JSON.stringify({ status }) }),
  logFocus: (id, minutes) =>
    request(`/tasks/${id}/focus`, { method: 'POST', body: JSON.stringify({ minutes }) }),
  remove: (id) => request(`/tasks/${id}`, { method: 'DELETE' }),
  addSubtasks: (taskId, items) =>
    request(`/tasks/${taskId}/subtasks`, { method: 'POST', body: JSON.stringify({ items }) }),
  toggleSubtask: (taskId, subtaskId, is_done) =>
    request(`/tasks/${taskId}/subtasks/${subtaskId}`, {
      method: 'PATCH',
      body: JSON.stringify({ is_done }),
    }),
  deleteSubtask: (taskId, subtaskId) =>
    request(`/tasks/${taskId}/subtasks/${subtaskId}`, { method: 'DELETE' }),
};

export const analyticsApi = {
  summary: () => request('/analytics/summary'),
};

export const aiApi = {
  status: () => request('/ai/status'),
  parseTask: (text) => request('/ai/parse-task', { method: 'POST', body: JSON.stringify({ text }) }),
  breakdown: (payload) => request('/ai/breakdown', { method: 'POST', body: JSON.stringify(payload) }),
  prioritize: () => request('/ai/prioritize', { method: 'POST' }),
  chat: (message) => request('/ai/chat', { method: 'POST', body: JSON.stringify({ message }) }),
};
