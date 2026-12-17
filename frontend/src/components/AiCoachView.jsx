import { useState, useEffect } from 'react';
import { Sparkles, Send, Zap, Play, Loader2 } from 'lucide-react';
import { aiApi } from '../api/client';

const QUICK_QUESTIONS = [
  'What should I do first today?',
  'Show my overdue tasks',
  'Give me quick wins under 30 mins',
  'Give me a productivity summary',
];

export default function AiCoachView({ tasks, onStartFocus }) {
  const [priorityData, setPriorityData] = useState(null);
  const [prioLoading, setPrioLoading] = useState(false);
  const [messages, setMessages] = useState([
    {
      role: 'ai',
      text: 'Hi! I am your TaskPulse AI Coach. I analyze your live SQLite tasks to recommend priorities, uncover overdue work, and guide your study/project sessions.',
    },
  ]);
  const [prompt, setPrompt] = useState('');
  const [chatLoading, setChatLoading] = useState(false);

  async function runPrioritizer() {
    setPrioLoading(true);
    try {
      const data = await aiApi.prioritize();
      setPriorityData(data);
    } finally {
      setPrioLoading(false);
    }
  }

  useEffect(() => {
    runPrioritizer();
  }, [tasks.length]);

  async function sendMessage(textToSend) {
    const q = (textToSend ?? prompt).trim();
    if (!q || chatLoading) return;
    setMessages((prev) => [...prev, { role: 'user', text: q }]);
    if (!textToSend) setPrompt('');
    setChatLoading(true);
    try {
      const data = await aiApi.chat(q);
      setMessages((prev) => [
        ...prev,
        { role: 'ai', text: data.reply, provider: data.provider },
      ]);
    } catch (err) {
      setMessages((prev) => [...prev, { role: 'ai', text: `Error: ${err.message}` }]);
    } finally {
      setChatLoading(false);
    }
  }

  return (
    <div className="ai-studio-grid">
      <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Zap size={18} color="#fbbf24" />
            <h3 style={{ margin: 0, fontSize: '1.05rem' }}>AI Smart Prioritizer</h3>
          </div>
          <button type="button" className="btn btn-sm" onClick={runPrioritizer} disabled={prioLoading}>
            {prioLoading ? 'Scoring...' : 'Re-rank'}
          </button>
        </div>

        {priorityData?.summary && (
          <div
            style={{
              padding: 12,
              borderRadius: 'var(--radius-sm)',
              background: 'var(--accent-soft)',
              border: '1px solid rgba(99, 102, 241, 0.3)',
              fontSize: '0.86rem',
              lineHeight: 1.5,
            }}
          >
            {priorityData.summary}
          </div>
        )}

        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {(priorityData?.ranked || []).slice(0, 6).map((item, idx) => {
            const matchedTask = tasks.find((t) => t.id === item.task_id);
            return (
              <div
                key={item.task_id}
                style={{
                  padding: 12,
                  borderRadius: 'var(--radius-sm)',
                  background: 'var(--bg-elevated)',
                  border: '1px solid var(--border)',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: 10,
                }}
              >
                <div style={{ minWidth: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <span style={{ fontWeight: 700, color: '#818cf8' }}>#{idx + 1}</span>
                    <strong style={{ fontSize: '0.9rem' }}>{item.title}</strong>
                  </div>
                  <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: 4 }}>
                    {item.reason}
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0 }}>
                  <span className="badge badge-medium">Score {item.ai_score}</span>
                  {matchedTask && (
                    <button
                      type="button"
                      className="btn btn-sm"
                      onClick={() => onStartFocus(matchedTask)}
                    >
                      <Play size={12} color="#10b981" />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
          {priorityData && priorityData.ranked.length === 0 && (
            <p style={{ color: 'var(--text-muted)', fontSize: '0.86rem' }}>
              No pending tasks to prioritize. You are all caught up!
            </p>
          )}
        </div>
      </div>

      <div className="card chat-box">
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
          <Sparkles size={18} color="#818cf8" />
          <h3 style={{ margin: 0, fontSize: '1.05rem' }}>AI Productivity Coach</h3>
        </div>

        <div className="chat-messages">
          {messages.map((msg, i) => (
            <div key={i} className={`chat-bubble ${msg.role}`}>
              {msg.text}
            </div>
          ))}
          {chatLoading && (
            <div className="chat-bubble ai">
              <Loader2 size={14} /> Thinking...
            </div>
          )}
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 10 }}>
          {QUICK_QUESTIONS.map((q) => (
            <button
              key={q}
              type="button"
              className="chip chip-btn"
              onClick={() => sendMessage(q)}
            >
              {q}
            </button>
          ))}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            sendMessage();
          }}
          style={{ display: 'flex', gap: 8 }}
        >
          <input
            className="input"
            placeholder="Ask AI Coach about your schedule or deadlines..."
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            disabled={chatLoading}
          />
          <button className="btn btn-ai" type="submit" disabled={chatLoading || !prompt.trim()}>
            <Send size={15} />
          </button>
        </form>
      </div>
    </div>
  );
}
