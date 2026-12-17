import {
  LayoutDashboard,
  ListTodo,
  Kanban,
  Sparkles,
  Sun,
  Moon,
  LogOut,
  Tag,
} from 'lucide-react';

const CATEGORIES = ['All', 'Project', 'Study', 'Work', 'Health', 'Personal', 'General'];

export default function Sidebar({
  activeTab,
  onSelectTab,
  activeCategory,
  onSelectCategory,
  tasks,
  user,
  theme,
  onToggleTheme,
  onLogout,
  aiMode,
  isOpen,
  onCloseMobile,
}) {
  const pendingCount = tasks.filter((t) => t.status !== 'done').length;
  const doneCount = tasks.filter((t) => t.status === 'done').length;

  const navItems = [
    { id: 'tasks', label: 'My Tasks', icon: ListTodo, count: `${pendingCount} open` },
    { id: 'kanban', label: 'Kanban Board', icon: Kanban, count: `${tasks.length} total` },
    { id: 'analytics', label: 'Analytics', icon: LayoutDashboard, count: `${doneCount} done` },
    { id: 'ai', label: 'AI Studio', icon: Sparkles, count: aiMode === 'gemini' ? 'Gemini' : 'Smart AI' },
  ];

  return (
    <aside className={`sidebar ${isOpen ? 'open' : ''}`}>
      <div className="brand">
        <div className="brand-icon">
          <Sparkles size={19} />
        </div>
        <div>
          <h1>TaskPulse AI</h1>
          <span>React + Express + SQLite</span>
        </div>
      </div>

      <div className="nav-group">
        <div className="nav-label">Workspace</div>
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              type="button"
              className={`nav-btn ${activeTab === item.id ? 'active' : ''}`}
              onClick={() => {
                onSelectTab(item.id);
                onCloseMobile();
              }}
            >
              <span className="nav-btn-left">
                <Icon size={17} />
                {item.label}
              </span>
              <span className="badge-count">{item.count}</span>
            </button>
          );
        })}
      </div>

      <div className="nav-group" style={{ flex: 1, overflowY: 'auto' }}>
        <div className="nav-label">Categories</div>
        {CATEGORIES.map((cat) => {
          const count =
            cat === 'All' ? tasks.length : tasks.filter((t) => t.category === cat).length;
          return (
            <button
              key={cat}
              type="button"
              className={`nav-btn ${activeCategory === cat ? 'active' : ''}`}
              onClick={() => {
                onSelectCategory(cat);
                if (activeTab === 'analytics' || activeTab === 'ai') {
                  onSelectTab('tasks');
                }
                onCloseMobile();
              }}
            >
              <span className="nav-btn-left">
                <Tag size={15} />
                {cat}
              </span>
              <span className="badge-count">{count}</span>
            </button>
          );
        })}
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 10, borderTop: '1px solid var(--border)', paddingTop: 14 }}>
        <button type="button" className="btn" onClick={onToggleTheme} style={{ justifyContent: 'space-between' }}>
          <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
            {theme === 'dark' ? 'Light Theme' : 'Dark Theme'}
          </span>
        </button>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 8,
            padding: '8px 10px',
            borderRadius: 'var(--radius-sm)',
            background: 'var(--bg-card)',
            border: '1px solid var(--border)',
          }}
        >
          <div style={{ minWidth: 0 }}>
            <div style={{ fontSize: '0.86rem', fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              {user.name}
            </div>
            <div style={{ fontSize: '0.73rem', color: 'var(--text-muted)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              {user.role || user.email}
            </div>
          </div>
          <button
            type="button"
            className="btn btn-sm"
            title="Sign out"
            onClick={onLogout}
            style={{ padding: 7 }}
          >
            <LogOut size={15} />
          </button>
        </div>
      </div>
    </aside>
  );
}
