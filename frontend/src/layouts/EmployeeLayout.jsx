import { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  FiActivity,
  FiAlertOctagon,
  FiCalendar,
  FiCheckCircle,
  FiCheckSquare,
  FiHome,
  FiLayers,
  FiLogOut,
  FiMenu,
  FiX,
} from 'react-icons/fi';
import Avatar from '../components/Avatar';
import { useAuth } from '../hooks/useAuth';
import { useTasks } from '../hooks/useTasks';
import { useToast } from '../hooks/useToast';
import { formatHeaderDate } from '../utils/formatters';

export default function EmployeeLayout() {
  const { user, logout } = useAuth();
  const { tasks, blockers } = useTasks();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [sidebarOpen, setSidebarOpen] = useState(false);

  const myTasks = tasks.filter((t) => t.assignedTo === user?.id);
  const completedCount = myTasks.filter((t) => t.status === 'COMPLETED').length;
  const openBlockers = blockers.filter(
    (b) => b.employeeId === user?.id && b.status === 'OPEN'
  ).length;

  const handleLogout = () => {
    logout();
    showToast({
      title: 'Signed out',
      message: 'See you next time!',
      type: 'info',
    });
    navigate('/login', { replace: true });
  };

  const closeSidebar = () => setSidebarOpen(false);

  return (
    <div className="app-shell">
      <div
        className={`sidebar-overlay ${sidebarOpen ? 'open' : ''}`}
        onClick={closeSidebar}
      />

      <aside className={`sidebar employee-sidebar ${sidebarOpen ? 'open' : ''}`}>
        <div className="sidebar-brand">
          <div className="sidebar-brand-left">
            <div className="brand-icon">
              <FiLayers />
            </div>
            <div className="brand-text-wrap">
              <span className="brand-name">TASKFLOW</span>
              <span className="brand-sub">Employee Hub</span>
            </div>
          </div>
          <button
            type="button"
            className="sidebar-close-btn"
            onClick={closeSidebar}
            aria-label="Close navigation"
          >
            <FiX />
          </button>
        </div>

        <div className="sidebar-section-label">My Space</div>
        <nav className="sidebar-nav" aria-label="Employee Navigation">
          <NavLink
            to="/employee/dashboard"
            onClick={closeSidebar}
            className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
          >
            <FiHome />
            <span>My Dashboard</span>
          </NavLink>

          <NavLink
            to="/employee/tasks"
            onClick={closeSidebar}
            className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
          >
            <FiCheckSquare />
            <span>My Tasks</span>
            <span className="nav-badge">{myTasks.length}</span>
          </NavLink>

          <NavLink
            to="/employee/workpulse"
            onClick={closeSidebar}
            className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
          >
            <FiActivity />
            <span>WorkPulse</span>
          </NavLink>

          <NavLink
            to="/employee/blockers"
            onClick={closeSidebar}
            className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
          >
            <FiAlertOctagon />
            <span>Blockers</span>
            {openBlockers > 0 && (
              <span className="nav-badge" style={{ background: 'var(--rose-100)', color: 'var(--rose-600)' }}>
                {openBlockers}
              </span>
            )}
          </NavLink>

          <NavLink
            to="/employee/completed"
            onClick={closeSidebar}
            className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
          >
            <FiCheckCircle />
            <span>Completed Tasks</span>
            <span className="nav-badge">{completedCount}</span>
          </NavLink>
        </nav>

        <div className="sidebar-footer">
          <div className="sidebar-user-card">
            <Avatar name={user?.name} seed={user?.id} size="sm" />
            <div className="sidebar-user-info">
              <div className="sidebar-user-name">{user?.name}</div>
              <div className="sidebar-user-role">Employee • {user?.id}</div>
            </div>
          </div>

          <button type="button" className="logout-btn" onClick={handleLogout}>
            <FiLogOut />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      <div className="main-area">
        <header className="topbar">
          <div className="topbar-left">
            <button
              type="button"
              className="mobile-menu-btn"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open menu"
            >
              <FiMenu />
            </button>
            <div className="topbar-greeting">
              <h1>Employee Workspace</h1>
              <div className="topbar-date">
                <FiCalendar />
                <span>{formatHeaderDate()}</span>
              </div>
            </div>
          </div>

          <div className="topbar-right">
            <span className="badge badge-in_progress" style={{ fontSize: 12 }}>
              <span className="badge-dot" />
              {user?.department || 'Team Member'}
            </span>
            <div className="topbar-profile">
              <Avatar name={user?.name} seed={user?.id} size="sm" />
              <div className="topbar-profile-text">
                <div className="topbar-profile-name">{user?.name}</div>
                <div className="topbar-profile-role">{user?.id}</div>
              </div>
            </div>
          </div>
        </header>

        <main className="page-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
