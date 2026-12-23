import { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  FiActivity,
  FiAlertOctagon,
  FiBarChart2,
  FiBell,
  FiCalendar,
  FiCheckSquare,
  FiGrid,
  FiLayers,
  FiList,
  FiLogOut,
  FiMenu,
  FiPlusSquare,
  FiSearch,
  FiUsers,
  FiX,
} from 'react-icons/fi';
import Avatar from '../components/Avatar';
import { useAuth } from '../hooks/useAuth';
import { useTasks } from '../hooks/useTasks';
import { useToast } from '../hooks/useToast';
import { formatDate, formatHeaderDate } from '../utils/formatters';

export default function ManagerLayout() {
  const { user, logout } = useAuth();
  const { tasks, employees, blockers } = useTasks();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [headerSearch, setHeaderSearch] = useState('');

  const pendingCount = tasks.filter((t) => t.status === 'PENDING').length;
  const reviewCount = tasks.filter((t) => t.status === 'SUBMITTED_FOR_REVIEW').length;
  const openBlockersCount = blockers.filter((b) => b.status === 'OPEN').length;
  const recentActivity = [...tasks]
    .sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt))
    .slice(0, 4);

  const handleLogout = () => {
    logout();
    showToast({
      title: 'Signed out',
      message: 'You have been securely logged out.',
      type: 'info',
    });
    navigate('/login', { replace: true });
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const q = headerSearch.trim();
    navigate(q ? `/manager/tasks?q=${encodeURIComponent(q)}` : '/manager/tasks');
    setNotifOpen(false);
  };

  const closeSidebar = () => setSidebarOpen(false);

  return (
    <div className="app-shell">
      <div
        className={`sidebar-overlay ${sidebarOpen ? 'open' : ''}`}
        onClick={closeSidebar}
      />

      <aside className={`sidebar ${sidebarOpen ? 'open' : ''}`}>
        <div className="sidebar-brand">
          <div className="sidebar-brand-left">
            <div className="brand-icon">
              <FiLayers />
            </div>
            <div className="brand-text-wrap">
              <span className="brand-name">TASKFLOW</span>
              <span className="brand-sub">Manager Suite</span>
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

        <div className="sidebar-section-label">Workspace</div>
        <nav className="sidebar-nav" aria-label="Manager Navigation">
          <NavLink
            to="/manager/overview"
            onClick={closeSidebar}
            className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
          >
            <FiGrid />
            <span>Overview</span>
          </NavLink>

          <NavLink
            to="/manager/create-task"
            onClick={closeSidebar}
            className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
          >
            <FiPlusSquare />
            <span>Create Task</span>
          </NavLink>

          <NavLink
            to="/manager/tasks"
            onClick={closeSidebar}
            className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
          >
            <FiList />
            <span>All Tasks</span>
            <span className="nav-badge">{tasks.length}</span>
          </NavLink>

          <NavLink
            to="/manager/reviews"
            onClick={closeSidebar}
            className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
          >
            <FiCheckSquare />
            <span>Review Queue</span>
            {reviewCount > 0 && (
              <span className="nav-badge" style={{ background: '#7c3aed' }}>
                {reviewCount}
              </span>
            )}
          </NavLink>

          <NavLink
            to="/manager/workpulse"
            onClick={closeSidebar}
            className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
          >
            <FiActivity />
            <span>WorkPulse</span>
          </NavLink>

          <NavLink
            to="/manager/blockers"
            onClick={closeSidebar}
            className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
          >
            <FiAlertOctagon />
            <span>Blockers</span>
            {openBlockersCount > 0 && (
              <span className="nav-badge" style={{ background: '#e11d48' }}>
                {openBlockersCount}
              </span>
            )}
          </NavLink>

          <NavLink
            to="/manager/insights"
            onClick={closeSidebar}
            className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
          >
            <FiBarChart2 />
            <span>Team Insights</span>
          </NavLink>

          <NavLink
            to="/manager/employees"
            onClick={closeSidebar}
            className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
          >
            <FiUsers />
            <span>Employees</span>
            <span className="nav-badge">{employees.length}</span>
          </NavLink>
        </nav>

        <div className="sidebar-footer">
          <div className="sidebar-user-card">
            <Avatar name={user?.name} seed={user?.id} size="sm" />
            <div className="sidebar-user-info">
              <div className="sidebar-user-name">{user?.name}</div>
              <div className="sidebar-user-role">Manager • {user?.id}</div>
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
              <h1>Welcome, Manager</h1>
              <div className="topbar-date">
                <FiCalendar />
                <span>{formatHeaderDate()}</span>
              </div>
            </div>
          </div>

          <div className="topbar-right">
            <form className="topbar-search" onSubmit={handleSearchSubmit}>
              <FiSearch />
              <input
                type="text"
                placeholder="Search tasks & press Enter..."
                value={headerSearch}
                onChange={(e) => setHeaderSearch(e.target.value)}
                aria-label="Search tasks"
              />
            </form>

            <div className="notif-wrapper">
              <button
                type="button"
                className="notif-btn"
                onClick={() => setNotifOpen((p) => !p)}
                aria-label="Notifications"
              >
                <FiBell />
                {pendingCount > 0 && <span className="notif-dot" />}
              </button>

              {notifOpen && (
                <div className="notif-dropdown">
                  <div className="notif-dropdown-header">
                    <span>Recent Updates</span>
                    <span className="badge badge-pending">{pendingCount} Pending</span>
                  </div>
                  <div className="notif-list">
                    {recentActivity.map((item) => (
                      <div
                        className="notif-item"
                        key={item.id}
                        style={{ cursor: 'pointer' }}
                        onClick={() => {
                          setNotifOpen(false);
                          navigate('/manager/tasks');
                        }}
                      >
                        <div className="notif-item-title">{item.title}</div>
                        <div className="notif-item-meta">
                          {item.id} • {item.status.replace('_', ' ')} • {formatDate(item.updatedAt)}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="topbar-profile">
              <Avatar name={user?.name} seed={user?.id} size="sm" />
              <div className="topbar-profile-text">
                <div className="topbar-profile-name">{user?.name}</div>
                <div className="topbar-profile-role">Manager</div>
              </div>
            </div>
          </div>
        </header>

        <main className="page-content" onClick={() => notifOpen && setNotifOpen(false)}>
          <Outlet />
        </main>
      </div>
    </div>
  );
}
