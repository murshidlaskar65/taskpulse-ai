import { useState, useEffect, useCallback } from 'react';
import { Plus, Search, Menu, Sparkles } from 'lucide-react';
import {
  authApi,
  tasksApi,
  analyticsApi,
  aiApi,
  getStoredToken,
  setStoredToken,
} from './api/client';
import AuthScreen from './components/AuthScreen';
import Sidebar from './components/Sidebar';
import SmartAddBar from './components/SmartAddBar';
import TaskCard from './components/TaskCard';
import TaskModal from './components/TaskModal';
import KanbanBoard from './components/KanbanBoard';
import AnalyticsView from './components/AnalyticsView';
import AiCoachView from './components/AiCoachView';
import FocusTimerWidget from './components/FocusTimerWidget';

export default function App() {
  const [user, setUser] = useState(null);
  const [authChecking, setAuthChecking] = useState(true);
  const [theme, setTheme] = useState(() => localStorage.getItem('taskpulse_theme') || 'dark');
  const [activeTab, setActiveTab] = useState('tasks');
  const [activeCategory, setActiveCategory] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [priorityFilter, setPriorityFilter] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [tasks, setTasks] = useState([]);
  const [summary, setSummary] = useState(null);
  const [aiMode, setAiMode] = useState('local-ai');
  const [modalTask, setModalTask] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [focusTask, setFocusTask] = useState(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('taskpulse_theme', theme);
  }, [theme]);

  useEffect(() => {
    const token = getStoredToken();
    if (!token) {
      setAuthChecking(false);
      return;
    }
    authApi
      .me()
      .then((res) => setUser(res.user))
      .catch(() => setStoredToken(null))
      .finally(() => setAuthChecking(false));
  }, []);

  const refreshWorkspace = useCallback(async () => {
    if (!user) return;
    const [taskRes, analyticsRes, aiStatusRes] = await Promise.all([
      tasksApi.list(),
      analyticsApi.summary(),
      aiApi.status(),
    ]);
    setTasks(taskRes.tasks || []);
    setSummary(analyticsRes);
    setAiMode(aiStatusRes.mode || 'local-ai');
  }, [user]);

  useEffect(() => {
    refreshWorkspace();
  }, [refreshWorkspace]);

  function handleAuthenticated(loggedInUser, token) {
    setStoredToken(token);
    setUser(loggedInUser);
  }

  function handleLogout() {
    setStoredToken(null);
    setUser(null);
    setTasks([]);
    setSummary(null);
    setFocusTask(null);
  }

  async function handleCreateTask(payload) {
    await tasksApi.create(payload);
    await refreshWorkspace();
  }

  async function handleSaveModalTask(payload) {
    if (modalTask?.id) {
      await tasksApi.update(modalTask.id, payload);
    } else {
      await tasksApi.create(payload);
    }
    await refreshWorkspace();
  }

  async function handleToggleStatus(task) {
    const nextStatus =
      task.status === 'todo' ? 'in_progress' : task.status === 'in_progress' ? 'done' : 'todo';
    await tasksApi.updateStatus(task.id, nextStatus);
    await refreshWorkspace();
  }

  async function handleMoveTask(taskId, targetStatus) {
    await tasksApi.updateStatus(taskId, targetStatus);
    await refreshWorkspace();
  }

  async function handleToggleSubtask(taskId, subtaskId, isDone) {
    await tasksApi.toggleSubtask(taskId, subtaskId, isDone);
    await refreshWorkspace();
  }

  async function handleAiBreakdown(task) {
    const res = await aiApi.breakdown({
      title: task.title,
      description: task.description,
      category: task.category,
    });
    if (res.subtasks?.length) {
      await tasksApi.addSubtasks(task.id, res.subtasks);
      await refreshWorkspace();
    }
  }

  async function handleDeleteTask(taskId) {
    await tasksApi.remove(taskId);
    if (focusTask?.id === taskId) setFocusTask(null);
    await refreshWorkspace();
  }

  async function handleLogFocus(taskId, minutes) {
    await tasksApi.logFocus(taskId, minutes);
    await refreshWorkspace();
  }

  if (authChecking) {
    return (
      <div className="auth-page">
        <div className="card">Loading TaskPulse AI...</div>
      </div>
    );
  }

  if (!user) {
    return <AuthScreen onAuthenticated={handleAuthenticated} />;
  }

  const filteredTasks = tasks.filter((t) => {
    if (activeCategory !== 'All' && t.category !== activeCategory) return false;
    if (statusFilter !== 'All' && t.status !== statusFilter) return false;
    if (priorityFilter !== 'All' && t.priority !== priorityFilter) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const match =
        t.title.toLowerCase().includes(q) || (t.description || '').toLowerCase().includes(q);
      if (!match) return false;
    }
    return true;
  });

  const headerMeta = {
    tasks: {
      title: activeCategory === 'All' ? 'My Tasks' : `${activeCategory} Tasks`,
      subtitle: 'Create tasks manually or with Natural Language AI parsing.',
    },
    kanban: {
      title: 'Kanban Workflow Board',
      subtitle: 'Drag and drop tasks across To Do, In Progress, and Completed.',
    },
    analytics: {
      title: 'Productivity Analytics',
      subtitle: 'Live metrics computed from your SQLite database.',
    },
    ai: {
      title: 'AI Productivity Studio',
      subtitle: 'Automated task prioritization and interactive AI coach.',
    },
  }[activeTab];

  return (
    <div className="app-shell">
      <Sidebar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        activeCategory={activeCategory}
        onSelectCategory={setActiveCategory}
        tasks={tasks}
        user={user}
        theme={theme}
        onToggleTheme={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
        onLogout={handleLogout}
        aiMode={aiMode}
        isOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <main className="main-area">
        <header className="topbar">
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <button
              type="button"
              className="btn mobile-menu-btn"
              onClick={() => setMobileMenuOpen((o) => !o)}
            >
              <Menu size={18} />
            </button>
            <div className="topbar-title">
              <h2>{headerMeta.title}</h2>
              <p>{headerMeta.subtitle}</p>
            </div>
          </div>

          <div className="topbar-actions">
            <button
              type="button"
              className="btn"
              onClick={() => setActiveTab('ai')}
            >
              <Sparkles size={16} color="#818cf8" />
              AI Coach
            </button>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => {
                setModalTask(null);
                setIsModalOpen(true);
              }}
            >
              <Plus size={16} />
              New Task
            </button>
          </div>
        </header>

        {(activeTab === 'tasks' || activeTab === 'kanban') && (
          <SmartAddBar onCreateTask={handleCreateTask} />
        )}

        {activeTab === 'tasks' && (
          <>
            <div className="filter-bar">
              <div className="search-wrap">
                <Search size={15} className="search-icon" />
                <input
                  className="input search-input"
                  placeholder="Search tasks by title or description..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>

              <select
                className="select"
                style={{ width: 'auto', minWidth: 135 }}
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
              >
                <option value="All">All Statuses</option>
                <option value="todo">To Do</option>
                <option value="in_progress">In Progress</option>
                <option value="done">Done</option>
              </select>

              <select
                className="select"
                style={{ width: 'auto', minWidth: 135 }}
                value={priorityFilter}
                onChange={(e) => setPriorityFilter(e.target.value)}
              >
                <option value="All">All Priorities</option>
                <option value="urgent">Urgent</option>
                <option value="high">High</option>
                <option value="medium">Medium</option>
                <option value="low">Low</option>
              </select>
            </div>

            {filteredTasks.length === 0 ? (
              <div className="card" style={{ textAlign: 'center', padding: 36 }}>
                <p style={{ margin: '0 0 12px', color: 'var(--text-muted)' }}>
                  No tasks match the current filter.
                </p>
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => {
                    setModalTask(null);
                    setIsModalOpen(true);
                  }}
                >
                  <Plus size={16} /> Add First Task
                </button>
              </div>
            ) : (
              <div className="task-grid">
                {filteredTasks.map((task) => (
                  <TaskCard
                    key={task.id}
                    task={task}
                    onToggleStatus={handleToggleStatus}
                    onToggleSubtask={handleToggleSubtask}
                    onAiBreakdown={handleAiBreakdown}
                    onStartFocus={setFocusTask}
                    onEdit={(t) => {
                      setModalTask(t);
                      setIsModalOpen(true);
                    }}
                    onDelete={handleDeleteTask}
                  />
                ))}
              </div>
            )}
          </>
        )}

        {activeTab === 'kanban' && (
          <KanbanBoard
            tasks={tasks.filter(
              (t) => activeCategory === 'All' || t.category === activeCategory
            )}
            onMoveTask={handleMoveTask}
            onEditTask={(t) => {
              setModalTask(t);
              setIsModalOpen(true);
            }}
            onStartFocus={setFocusTask}
            activeCategory={activeCategory}
            onClearCategory={() => setActiveCategory('All')}
            onAddToColumn={(status) => {
              setModalTask({
                status,
                category: activeCategory === 'All' ? 'Project' : activeCategory,
              });
              setIsModalOpen(true);
            }}
          />
        )}

        {activeTab === 'analytics' && <AnalyticsView summary={summary} />}

        {activeTab === 'ai' && (
          <AiCoachView tasks={tasks} onStartFocus={setFocusTask} />
        )}
      </main>

      {isModalOpen && (
        <TaskModal
          initialTask={modalTask}
          onClose={() => setIsModalOpen(false)}
          onSave={handleSaveModalTask}
        />
      )}

      <FocusTimerWidget
        task={focusTask}
        onLogMinutes={handleLogFocus}
        onClose={() => setFocusTask(null)}
      />
    </div>
  );
}
