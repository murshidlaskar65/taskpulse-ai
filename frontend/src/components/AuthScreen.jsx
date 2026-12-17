import { useState } from 'react';
import { Sparkles, CheckCircle2, Brain, Database, Layers } from 'lucide-react';
import { authApi } from '../api/client';

export default function AuthScreen({ onAuthenticated }) {
  const [mode, setMode] = useState('login');
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'Final Year Student' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const data =
        mode === 'login'
          ? await authApi.login({ email: form.email, password: form.password })
          : await authApi.register(form);
      onAuthenticated(data.user, data.token);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleDemoLogin() {
    setError('');
    setLoading(true);
    try {
      const data = await authApi.login({
        email: 'demo@taskpulse.ai',
        password: 'demo1234',
      });
      onAuthenticated(data.user, data.token);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-shell">
        <div className="auth-hero">
          <div>
            <div className="brand" style={{ padding: 0, marginBottom: 20 }}>
              <div className="brand-icon">
                <Sparkles size={20} />
              </div>
              <div>
                <h1 style={{ fontSize: '1.25rem' }}>TaskPulse AI</h1>
                <span>Final Year Full-Stack Productivity Suite</span>
              </div>
            </div>

            <h2 style={{ fontSize: '1.75rem', lineHeight: 1.25, margin: '0 0 12px' }}>
              Smart Task Management powered by React, Node &amp; AI.
            </h2>
            <p style={{ color: 'var(--text-muted)', lineHeight: 1.6, margin: 0 }}>
              Organize deadlines, decompose complex projects with AI, track Pomodoro focus sessions,
              and monitor analytics backed by a relational SQLite database.
            </p>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 10, fontSize: '0.86rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <Brain size={17} color="#818cf8" />
              <span>Natural Language Task Parser &amp; AI Subtask Generator</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <Layers size={17} color="#38bdf8" />
              <span>Interactive List View, Kanban Board &amp; Live Analytics</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <Database size={17} color="#34d399" />
              <span>RESTful Express API + SQLite Relational Storage + JWT Auth</span>
            </div>
          </div>
        </div>

        <div className="auth-form-pane">
          <div>
            <h3 style={{ margin: '0 0 6px', fontSize: '1.35rem' }}>
              {mode === 'login' ? 'Welcome back' : 'Create your account'}
            </h3>
            <p style={{ margin: 0, color: 'var(--text-muted)', fontSize: '0.86rem' }}>
              {mode === 'login'
                ? 'Sign in to access your tasks, AI coach, and analytics.'
                : 'Register a new student or developer workspace.'}
            </p>
          </div>

          {error && <div className="error-banner">{error}</div>}

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {mode === 'register' && (
              <>
                <div className="field">
                  <label>Full Name</label>
                  <input
                    className="input"
                    required
                    placeholder="e.g., Aarav Sen"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                  />
                </div>
                <div className="field">
                  <label>Role / Department</label>
                  <input
                    className="input"
                    placeholder="e.g., Final Year CSE"
                    value={form.role}
                    onChange={(e) => setForm({ ...form, role: e.target.value })}
                  />
                </div>
              </>
            )}

            <div className="field">
              <label>Email Address</label>
              <input
                className="input"
                type="email"
                required
                placeholder="you@example.com"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
              />
            </div>

            <div className="field">
              <label>Password</label>
              <input
                className="input"
                type="password"
                required
                minLength={6}
                placeholder="Minimum 6 characters"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
              />
            </div>

            <button className="btn btn-primary" type="submit" disabled={loading}>
              {loading ? 'Please wait...' : mode === 'login' ? 'Sign In' : 'Create Account'}
            </button>
          </form>

          <button
            type="button"
            className="btn btn-ai"
            onClick={handleDemoLogin}
            disabled={loading}
          >
            <CheckCircle2 size={16} />
            Quick Demo Login (demo@taskpulse.ai)
          </button>

          <div style={{ textAlign: 'center', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
            {mode === 'login' ? (
              <>
                New here?{' '}
                <button
                  type="button"
                  onClick={() => {
                    setMode('register');
                    setError('');
                  }}
                  style={{
                    background: 'none',
                    border: 'none',
                    color: 'var(--accent-hover)',
                    fontWeight: 600,
                    padding: 0,
                  }}
                >
                  Create an account
                </button>
              </>
            ) : (
              <>
                Already have an account?{' '}
                <button
                  type="button"
                  onClick={() => {
                    setMode('login');
                    setError('');
                  }}
                  style={{
                    background: 'none',
                    border: 'none',
                    color: 'var(--accent-hover)',
                    fontWeight: 600,
                    padding: 0,
                  }}
                >
                  Sign in
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
