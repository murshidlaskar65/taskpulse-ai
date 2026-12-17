import { ArrowRight, ArrowLeft, Play, Plus } from 'lucide-react';

const COLUMNS = [
  { id: 'todo', title: 'To Do', accent: '#94a3b8' },
  { id: 'in_progress', title: 'In Progress', accent: '#6366f1' },
  { id: 'done', title: 'Completed', accent: '#10b981' },
];

export default function KanbanBoard({
  tasks,
  onMoveTask,
  onEditTask,
  onStartFocus,
  onAddToColumn,
  activeCategory,
  onClearCategory,
}) {
  function handleDragStart(e, taskId) {
    e.dataTransfer.setData('text/plain', String(taskId));
  }

  function handleDrop(e, targetStatus) {
    e.preventDefault();
    const taskId = Number(e.dataTransfer.getData('text/plain'));
    if (taskId) {
      onMoveTask(taskId, targetStatus);
    }
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      {activeCategory && activeCategory !== 'All' && (
        <div
          className="card"
          style={{
            padding: '10px 14px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            fontSize: '0.86rem',
          }}
        >
          <span>
            Showing only <strong>{activeCategory}</strong> tasks on Kanban Board.
          </span>
          <button type="button" className="btn btn-sm" onClick={onClearCategory}>
            Show All Categories
          </button>
        </div>
      )}

      <div className="kanban-grid">
      {COLUMNS.map((col) => {
        const colTasks = tasks.filter((t) => t.status === col.id);
        return (
          <div
            key={col.id}
            className="kanban-col"
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => handleDrop(e, col.id)}
          >
            <div className="kanban-col-head">
              <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span
                  style={{
                    width: 10,
                    height: 10,
                    borderRadius: '50%',
                    background: col.accent,
                  }}
                />
                {col.title}
              </span>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <span className="badge-count">{colTasks.length}</span>
                {onAddToColumn && (
                  <button
                    type="button"
                    className="btn btn-sm"
                    style={{ padding: '4px 7px' }}
                    title={`Add task directly to ${col.title}`}
                    onClick={() => onAddToColumn(col.id)}
                  >
                    <Plus size={13} />
                  </button>
                )}
              </div>
            </div>

            {colTasks.length === 0 ? (
              <div
                style={{
                  padding: 20,
                  textAlign: 'center',
                  color: 'var(--text-soft)',
                  fontSize: '0.84rem',
                  border: '1px dashed var(--border)',
                  borderRadius: 'var(--radius-sm)',
                }}
              >
                Drag tasks here
              </div>
            ) : (
              colTasks.map((task) => (
                <div
                  key={task.id}
                  draggable
                  onDragStart={(e) => handleDragStart(e, task.id)}
                  className="task-card"
                  style={{ cursor: 'grab', padding: 13 }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}>
                    <strong
                      style={{ fontSize: '0.9rem', cursor: 'pointer' }}
                      onClick={() => onEditTask(task)}
                    >
                      {task.title}
                    </strong>
                    <span className={`badge badge-${task.priority}`}>{task.priority}</span>
                  </div>

                  <div className="task-meta">
                    <span className="chip">{task.category}</span>
                    {task.due_date && <span className="chip">{task.due_date}</span>}
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: 6 }}>
                    <div style={{ display: 'flex', gap: 6 }}>
                      {col.id !== 'todo' && (
                        <button
                          type="button"
                          className="btn btn-sm"
                          onClick={() =>
                            onMoveTask(task.id, col.id === 'done' ? 'in_progress' : 'todo')
                          }
                          title="Move Left"
                        >
                          <ArrowLeft size={13} />
                        </button>
                      )}
                      {col.id !== 'done' && (
                        <button
                          type="button"
                          className="btn btn-sm"
                          onClick={() =>
                            onMoveTask(task.id, col.id === 'todo' ? 'in_progress' : 'done')
                          }
                          title="Move Right"
                        >
                          <ArrowRight size={13} />
                        </button>
                      )}
                    </div>

                    {col.id !== 'done' && (
                      <button
                        type="button"
                        className="btn btn-sm"
                        onClick={() => onStartFocus(task)}
                      >
                        <Play size={12} color="#10b981" /> Focus
                      </button>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        );
      })}
      </div>
    </div>
  );
}
