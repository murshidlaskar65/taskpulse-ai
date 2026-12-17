import { useState, useEffect } from 'react';
import { X, Sparkles, Plus, Trash2 } from 'lucide-react';
import { aiApi } from '../api/client';

const CATEGORIES = ['Project', 'Study', 'Work', 'Health', 'Personal', 'General'];

export default function TaskModal({ initialTask, onClose, onSave }) {
  const isEditing = Boolean(initialTask?.id);
  const [form, setForm] = useState({
    title: '',
    description: '',
    status: 'todo',
    priority: 'medium',
    category: 'Project',
    due_date: new Date().toISOString().slice(0, 10),
    estimated_minutes: 30,
  });
  const [subtasks, setSubtasks] = useState([]);
  const [newSub, setNewSub] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (initialTask) {
      setForm({
        title: initialTask.title || '',
        description: initialTask.description || '',
        status: initialTask.status || 'todo',
        priority: initialTask.priority || 'medium',
        category: initialTask.category || 'General',
        due_date: initialTask.due_date || '',
        estimated_minutes: initialTask.estimated_minutes || 30,
      });
      setSubtasks((initialTask.subtasks || []).map((s) => s.title));
    }
  }, [initialTask]);

  async function handleGenerateSubtasks() {
    if (!form.title.trim()) return;
    setAiLoading(true);
    try {
      const res = await aiApi.breakdown({
        title: form.title,
        description: form.description,
        category: form.category,
      });
      setSubtasks((prev) => [...prev, ...(res.subtasks || [])]);
      if (res.estimated_minutes) {
        setForm((prev) => ({ ...prev, estimated_minutes: res.estimated_minutes }));
      }
    } finally {
      setAiLoading(false);
    }
  }

  function addSubtaskItem() {
    if (!newSub.trim()) return;
    setSubtasks((prev) => [...prev, newSub.trim()]);
    setNewSub('');
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!form.title.trim()) return;
    setSaving(true);
    try {
      await onSave({
        ...form,
        estimated_minutes: Number(form.estimated_minutes) || 30,
        subtasks: isEditing ? undefined : subtasks,
      });
      onClose();
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-panel" onClick={(e) => e.stopPropagation()}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h3 style={{ margin: 0 }}>{isEditing ? 'Edit Task' : 'Create New Task'}</h3>
          <button type="button" className="btn btn-sm" onClick={onClose}>
            <X size={16} />
          </button>
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div className="field">
            <label>Task Title</label>
            <input
              className="input"
              required
              placeholder="e.g., Implement JWT Authentication"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
            />
          </div>

          <div className="field">
            <label>Description</label>
            <textarea
              className="textarea"
              rows={3}
              placeholder="Add notes, acceptance criteria, or links..."
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
            />
          </div>

          <div className="form-grid">
            <div className="field">
              <label>Priority</label>
              <select
                className="select"
                value={form.priority}
                onChange={(e) => setForm({ ...form, priority: e.target.value })}
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
                <option value="urgent">Urgent</option>
              </select>
            </div>

            <div className="field">
              <label>Status</label>
              <select
                className="select"
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value })}
              >
                <option value="todo">To Do</option>
                <option value="in_progress">In Progress</option>
                <option value="done">Done</option>
              </select>
            </div>

            <div className="field">
              <label>Category</label>
              <select
                className="select"
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div className="field">
              <label>Due Date</label>
              <input
                className="input"
                type="date"
                value={form.due_date}
                onChange={(e) => setForm({ ...form, due_date: e.target.value })}
              />
            </div>
          </div>

          <div className="field">
            <label>Estimated Duration (minutes)</label>
            <input
              className="input"
              type="number"
              min={5}
              max={480}
              value={form.estimated_minutes}
              onChange={(e) => setForm({ ...form, estimated_minutes: e.target.value })}
            />
          </div>

          {!isEditing && (
            <div className="field">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <label>Subtasks ({subtasks.length})</label>
                <button
                  type="button"
                  className="btn btn-sm btn-ai"
                  disabled={!form.title.trim() || aiLoading}
                  onClick={handleGenerateSubtasks}
                >
                  <Sparkles size={13} />
                  {aiLoading ? 'Generating...' : 'AI Suggest Subtasks'}
                </button>
              </div>

              <div style={{ display: 'flex', gap: 8 }}>
                <input
                  className="input"
                  placeholder="Add a subtask manually..."
                  value={newSub}
                  onChange={(e) => setNewSub(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      addSubtaskItem();
                    }
                  }}
                />
                <button type="button" className="btn" onClick={addSubtaskItem}>
                  <Plus size={16} />
                </button>
              </div>

              {subtasks.length > 0 && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginTop: 6 }}>
                  {subtasks.map((s, idx) => (
                    <div
                      key={`${s}-${idx}`}
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        background: 'var(--bg-elevated)',
                        padding: '6px 10px',
                        borderRadius: 8,
                        fontSize: '0.84rem',
                      }}
                    >
                      <span>{s}</span>
                      <button
                        type="button"
                        className="btn btn-sm btn-danger"
                        onClick={() => setSubtasks((prev) => prev.filter((_, i) => i !== idx))}
                      >
                        <Trash2 size={12} />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 6 }}>
            <button type="button" className="btn" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? 'Saving...' : isEditing ? 'Update Task' : 'Create Task'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
