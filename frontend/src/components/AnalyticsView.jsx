export default function AnalyticsView({ summary }) {
  if (!summary) {
    return <div className="card">Loading productivity analytics...</div>;
  }

  const maxPriorityCount = Math.max(
    1,
    summary.byPriority.urgent,
    summary.byPriority.high,
    summary.byPriority.medium,
    summary.byPriority.low
  );

  const maxCategoryCount = Math.max(
    1,
    ...(summary.byCategory.map((c) => c.count) || [1])
  );

  const priorityRows = [
    { label: 'Urgent', count: summary.byPriority.urgent, color: '#f43f5e' },
    { label: 'High', count: summary.byPriority.high, color: '#f59e0b' },
    { label: 'Medium', count: summary.byPriority.medium, color: '#6366f1' },
    { label: 'Low', count: summary.byPriority.low, color: '#10b981' },
  ];

  const statusSegments = [
    { label: 'Done', value: summary.done, color: '#10b981' },
    { label: 'In Progress', value: summary.inProgress, color: '#6366f1' },
    { label: 'To Do', value: summary.todo, color: '#64748b' },
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      <div className="stats-grid">
        <div className="stat-card">
          <span className="stat-label">Productivity Score</span>
          <span className="stat-value" style={{ color: '#818cf8' }}>
            {summary.productivityScore}/100
          </span>
          <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
            Based on completion &amp; focus time
          </span>
        </div>

        <div className="stat-card">
          <span className="stat-label">Completion Rate</span>
          <span className="stat-value" style={{ color: '#34d399' }}>
            {summary.completionRate}%
          </span>
          <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
            {summary.done} of {summary.total} tasks completed
          </span>
        </div>

        <div className="stat-card">
          <span className="stat-label">Focus Time Logged</span>
          <span className="stat-value">{summary.focusMinutes}m</span>
          <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
            Pomodoro &amp; deep work sessions
          </span>
        </div>

        <div className="stat-card">
          <span className="stat-label">Deadlines &amp; AI Assists</span>
          <span className="stat-value" style={{ color: summary.overdue > 0 ? '#fb7185' : 'var(--text)' }}>
            {summary.dueToday} today
          </span>
          <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
            {summary.overdue} overdue • {summary.aiInteractions} AI actions
          </span>
        </div>
      </div>

      <div className="charts-grid">
        <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <h3 style={{ margin: 0, fontSize: '1rem' }}>Tasks by Priority</h3>
          {priorityRows.map((row) => (
            <div key={row.label} className="bar-row">
              <span>{row.label}</span>
              <div className="bar-track">
                <div
                  className="bar-fill"
                  style={{
                    width: `${(row.count / maxPriorityCount) * 100}%`,
                    background: row.color,
                  }}
                />
              </div>
              <span style={{ textAlign: 'right', color: 'var(--text-muted)' }}>{row.count}</span>
            </div>
          ))}

          <h3 style={{ margin: '10px 0 0', fontSize: '1rem' }}>Workflow Distribution</h3>
          <div style={{ display: 'flex', height: 14, borderRadius: 999, overflow: 'hidden', background: 'var(--bg-elevated)' }}>
            {summary.total > 0 &&
              statusSegments.map((seg) => (
                <div
                  key={seg.label}
                  style={{
                    width: `${(seg.value / summary.total) * 100}%`,
                    background: seg.color,
                  }}
                  title={`${seg.label}: ${seg.value}`}
                />
              ))}
          </div>
          <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
            {statusSegments.map((seg) => (
              <span key={seg.label} style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                <span style={{ width: 9, height: 9, borderRadius: '50%', background: seg.color }} />
                {seg.label}: {seg.value}
              </span>
            ))}
          </div>
        </div>

        <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <h3 style={{ margin: 0, fontSize: '1rem' }}>Tasks by Category</h3>
          {summary.byCategory.length === 0 ? (
            <p style={{ color: 'var(--text-muted)', fontSize: '0.86rem' }}>No tasks yet.</p>
          ) : (
            summary.byCategory.map((item) => (
              <div key={item.category} className="bar-row">
                <span>{item.category}</span>
                <div className="bar-track">
                  <div
                    className="bar-fill"
                    style={{
                      width: `${(item.count / maxCategoryCount) * 100}%`,
                      background: 'var(--ai-glow)',
                    }}
                  />
                </div>
                <span style={{ textAlign: 'right', color: 'var(--text-muted)' }}>{item.count}</span>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
