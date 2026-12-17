import { useState } from 'react';
import {
  Check,
  Clock,
  Calendar,
  Sparkles,
  Play,
  Edit3,
  Trash2,
  Loader2,
  CheckSquare,
  Square,
} from 'lucide-react';

export default function TaskCard({
  task,
  onToggleStatus,
  onToggleSubtask,
  onAiBreakdown,
  onStartFocus,
  onEdit,
  onDelete,
}) {
  const [breakingDown, setBreakingDown] = useState(false);

  const subtasks = task.subtasks || [];
  const completedSubs = subtasks.filter((s) => s.is_done).length;
  const subPct = subtasks.length > 0 ? Math.round((completedSubs / subtasks.length) * 100) : 0;

  const today = new Date().toISOString().slice(0, 10);
  const isOverdue = task.status !== 'done' && task.due_date && task.due_date < today;
  const isDueToday = task.status !== 'done' && task.due_date === today;

  async function handleBreakdownClick() {
    setBreakingDown(true);
    try {
      await onAiBreakdown(task);
    } finally {
      setBreakingDown(false);
    }
  }

  return (
    <article className={`task-card ${task.status === 'done' ? 'done' : ''}`}>
      <div className="task-header">
        <div className="task-title-row">
          <button
            type="button"
            className={`status-toggle ${task.status}`}
            title="Cycle task status (To Do -> In Progress -> Done)"
            onClick={() => onToggleStatus(task)}
          >
            {task.status === 'done' && <Check size={14} />}
            {task.status === 'in_progress' && <Clock size={12} />}
          </button>
          <div>
            <h3 className="task-title">{task.title}</h3>
          </div>
        </div>

        <span className={`badge badge-${task.priority}`}>{task.priority}</span>
      </div>

      {task.description && <p className="task-desc">{task.description}</p>}

      <div className="task-meta">
        <span className="chip">{task.category}</span>
        {task.due_date && (
          <span
            className="chip"
            style={{
              borderColor: isOverdue
                ? 'rgba(239, 68, 68, 0.5)'
                : isDueToday
                ? 'rgba(245, 158, 11, 0.5)'
                : undefined,
              color: isOverdue ? '#f87171' : isDueToday ? '#fbbf24' : undefined,
            }}
          >
            <Calendar size={12} />
            {isOverdue ? `Overdue (${task.due_date})` : isDueToday ? 'Due Today' : task.due_date}
          </span>
        )}
        <span className="chip">
          <Clock size={12} />
          ~{task.estimated_minutes}m
          {task.focus_minutes_logged > 0 ? ` (${task.focus_minutes_logged}m logged)` : ''}
        </span>
        {task.ai_generated && (
          <span className="chip" style={{ color: '#a5b4fc', borderColor: 'rgba(99, 102, 241, 0.35)' }}>
            <Sparkles size={11} />
            AI
          </span>
        )}
      </div>

      {subtasks.length > 0 && (
        <div className="subtask-list">
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
            <span>Subtasks</span>
            <span>
              {completedSubs}/{subtasks.length} ({subPct}%)
            </span>
          </div>
          <div className="progress-track">
            <div className="progress-fill" style={{ width: `${subPct}%` }} />
          </div>
          {subtasks.map((sub) => (
            <div
              key={sub.id}
              className={`subtask-item ${sub.is_done ? 'checked' : ''}`}
              onClick={() => onToggleSubtask(task.id, sub.id, !sub.is_done)}
            >
              {sub.is_done ? (
                <CheckSquare size={15} color="#10b981" style={{ flexShrink: 0 }} />
              ) : (
                <Square size={15} style={{ flexShrink: 0 }} />
              )}
              <span>{sub.title}</span>
            </div>
          ))}
        </div>
      )}

      <div className="task-actions">
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          <button
            type="button"
            className="btn btn-sm"
            onClick={handleBreakdownClick}
            disabled={breakingDown}
            title="Generate AI subtasks for this task"
          >
            {breakingDown ? <Loader2 size={13} /> : <Sparkles size={13} color="#818cf8" />}
            {breakingDown ? 'Splitting...' : 'AI Split'}
          </button>
          {task.status !== 'done' && (
            <button
              type="button"
              className="btn btn-sm"
              onClick={() => onStartFocus(task)}
              title="Start 25-min Pomodoro Focus Session"
            >
              <Play size={13} color="#10b981" />
              Focus
            </button>
          )}
        </div>

        <div style={{ display: 'flex', gap: 6 }}>
          <button type="button" className="btn btn-sm" onClick={() => onEdit(task)} title="Edit task">
            <Edit3 size={13} />
          </button>
          <button
            type="button"
            className="btn btn-sm btn-danger"
            onClick={() => onDelete(task.id)}
            title="Delete task"
          >
            <Trash2 size={13} />
          </button>
        </div>
      </div>
    </article>
  );
}
