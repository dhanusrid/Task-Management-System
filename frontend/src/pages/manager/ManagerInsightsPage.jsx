import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  FiActivity,
  FiAlertTriangle,
  FiCalendar,
  FiPlus,
  FiSearch,
  FiX,
} from 'react-icons/fi';
import Avatar from '../../components/Avatar';
import ProgressBar from '../../components/ProgressBar';
import { useTasks } from '../../hooks/useTasks';
import { TASK_STATUS, WORKLOAD_THRESHOLD_HIGH } from '../../utils/constants';
import { formatDate, isOverdue } from '../../utils/formatters';

export default function ManagerInsightsPage() {
  const { employees, tasks, workpulseEntries } = useTasks();

  const [search, setSearch] = useState('');
  const [loadFilter, setLoadFilter] = useState('ALL');
  const [selectedEmpId, setSelectedEmpId] = useState(null);

  useEffect(() => {
    if (!selectedEmpId) return;
    const onKey = (e) => {
      if (e.key === 'Escape') setSelectedEmpId(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [selectedEmpId]);

  const metrics = useMemo(() => {
    return employees.map((emp) => {
      const assigned = tasks.filter((t) => t.assignedTo === emp.id);
      const completed = assigned.filter((t) => t.status === TASK_STATUS.COMPLETED).length;
      const pending = assigned.filter((t) => t.status === TASK_STATUS.PENDING).length;
      const inProgress = assigned.filter((t) => t.status === TASK_STATUS.IN_PROGRESS).length;
      const inReview = assigned.filter((t) => t.status === TASK_STATUS.SUBMITTED_FOR_REVIEW).length;
      const activeCount = pending + inProgress + inReview;
      const overdueCount = assigned.filter((t) => isOverdue(t.dueDate, t.status)).length;
      const pct = assigned.length > 0 ? Math.round((completed / assigned.length) * 100) : 0;
      const pulseHistory = workpulseEntries.filter((w) => w.employeeId === emp.id);

      const loadLevel =
        activeCount >= WORKLOAD_THRESHOLD_HIGH
          ? 'high'
          : activeCount === 0
          ? 'available'
          : 'balanced';

      return {
        ...emp,
        total: assigned.length,
        completed,
        pending,
        inProgress,
        inReview,
        activeCount,
        overdueCount,
        pct,
        loadLevel,
        pulseCount: pulseHistory.length,
        pulseHistory,
      };
    });
  }, [employees, tasks, workpulseEntries]);

  const highLoadCount = metrics.filter((m) => m.loadLevel === 'high').length;
  const availableCount = metrics.filter((m) => m.loadLevel === 'available').length;
  const totalOverdue = metrics.reduce((acc, m) => acc + m.overdueCount, 0);

  const filteredMetrics = useMemo(() => {
    const q = search.trim().toLowerCase();
    return metrics
      .filter((m) => {
        if (loadFilter === 'HIGH' && m.loadLevel !== 'high') return false;
        if (loadFilter === 'AVAILABLE' && m.loadLevel !== 'available') return false;
        if (loadFilter === 'OVERDUE' && m.overdueCount === 0) return false;
        if (q) {
          const hay = `${m.id} ${m.name} ${m.department}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      })
      .sort((a, b) => b.activeCount - a.activeCount || b.overdueCount - a.overdueCount);
  }, [metrics, search, loadFilter]);

  const modalEmp = useMemo(
    () => metrics.find((m) => m.id === selectedEmpId) || null,
    [metrics, selectedEmpId]
  );

  return (
    <div>
      <div className="page-header">
        <div>
          <h2 className="page-title">Team Insights & Smart Workload</h2>
          <p className="page-subtitle">
            Balance active workloads across all 25 employees and track completion, overdue items, and daily WorkPulse history.
          </p>
        </div>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <span className="badge badge-high" style={{ padding: '7px 12px' }}>
            <FiAlertTriangle /> {highLoadCount} High Load ({WORKLOAD_THRESHOLD_HIGH}+ active)
          </span>
          <span className="badge badge-completed" style={{ padding: '7px 12px' }}>
            {availableCount} Available
          </span>
          {totalOverdue > 0 && (
            <span className="badge badge-pending" style={{ padding: '7px 12px' }}>
              {totalOverdue} Overdue Tasks
            </span>
          )}
        </div>
      </div>

      {/* Filters */}
      <div className="card" style={{ marginBottom: 22 }}>
        <div className="filter-toolbar" style={{ borderBottom: 'none' }}>
          <div className="filter-group">
            <div className="filter-search">
              <FiSearch />
              <input
                type="text"
                placeholder="Search employee name or ID..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <select
              className="filter-select"
              value={loadFilter}
              onChange={(e) => setLoadFilter(e.target.value)}
            >
              <option value="ALL">All Workload Levels</option>
              <option value="HIGH">High Load Only ({WORKLOAD_THRESHOLD_HIGH}+ active)</option>
              <option value="AVAILABLE">Available (0 active)</option>
              <option value="OVERDUE">Has Overdue Tasks</option>
            </select>
          </div>
        </div>
      </div>

      {/* Smart Workload Balance Strip */}
      <div className="card" style={{ marginBottom: 24 }}>
        <div className="card-header">
          <div>
            <h3 className="card-title">Smart Workload Balance</h3>
            <p className="card-subtitle">
              Active tasks (Pending + In Progress + In Review) per employee • High load highlighted in rose
            </p>
          </div>
        </div>
        <div className="card-body">
          <div className="workload-grid">
            {filteredMetrics.map((m) => (
              <div key={m.id} className={`workload-card ${m.loadLevel}`}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 9, minWidth: 0 }}>
                    <Avatar name={m.name} seed={m.id} size="sm" />
                    <div style={{ minWidth: 0 }}>
                      <div style={{ fontWeight: 700, fontSize: 13, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        {m.name}
                      </div>
                      <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{m.id}</div>
                    </div>
                  </div>
                  <span
                    className={`badge ${
                      m.loadLevel === 'high'
                        ? 'badge-high'
                        : m.loadLevel === 'available'
                        ? 'badge-completed'
                        : 'badge-in_progress'
                    }`}
                  >
                    {m.activeCount} active
                  </span>
                </div>

                <ProgressBar
                  value={Math.min(100, (m.activeCount / 4) * 100)}
                  size="sm"
                  variant={m.loadLevel === 'high' ? 'rose' : m.loadLevel === 'available' ? 'emerald' : ''}
                />

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 11.5 }}>
                  <span style={{ color: 'var(--text-muted)' }}>
                    {m.loadLevel === 'high'
                      ? 'High workload — consider redistributing'
                      : m.loadLevel === 'available'
                      ? 'Ready for assignment'
                      : 'Balanced capacity'}
                  </span>
                  <Link
                    to={`/manager/create-task?employee=${m.id}`}
                    className="btn btn-ghost btn-sm"
                    style={{ padding: '4px 7px', color: 'var(--indigo-600)' }}
                  >
                    <FiPlus /> Assign
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Employee Performance Matrix */}
      <div className="card">
        <div className="card-header">
          <div>
            <h3 className="card-title">Employee Performance Matrix</h3>
            <p className="card-subtitle">
              Full breakdown with overdue counts and daily WorkPulse history
            </p>
          </div>
        </div>
        <div className="table-responsive" style={{ marginTop: 14 }}>
          <table className="data-table">
            <thead>
              <tr>
                <th>Employee</th>
                <th>Assigned</th>
                <th>Completed</th>
                <th>Pending</th>
                <th>Overdue</th>
                <th>Completion %</th>
                <th>Daily Updates</th>
              </tr>
            </thead>
            <tbody>
              {filteredMetrics.map((m) => (
                <tr key={m.id}>
                  <td>
                    <div className="table-employee-cell">
                      <Avatar name={m.name} seed={m.id} size="sm" />
                      <div>
                        <div style={{ fontWeight: 700 }}>{m.name}</div>
                        <div style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>
                          {m.id} • {m.department}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td style={{ fontWeight: 700 }}>{m.total}</td>
                  <td style={{ color: 'var(--emerald-600)', fontWeight: 700 }}>{m.completed}</td>
                  <td style={{ color: 'var(--amber-600)', fontWeight: 700 }}>{m.pending}</td>
                  <td>
                    {m.overdueCount > 0 ? (
                      <span className="badge badge-high">{m.overdueCount} overdue</span>
                    ) : (
                      <span style={{ color: 'var(--text-muted)' }}>0</span>
                    )}
                  </td>
                  <td style={{ minWidth: 140 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <div style={{ flex: 1 }}>
                        <ProgressBar
                          value={m.pct}
                          size="sm"
                          variant={m.pct >= 70 ? 'emerald' : m.pct < 40 ? 'amber' : ''}
                        />
                      </div>
                      <span style={{ fontWeight: 700, fontSize: 12.5 }}>{m.pct}%</span>
                    </div>
                  </td>
                  <td>
                    <button
                      type="button"
                      className="btn btn-soft-indigo btn-sm"
                      onClick={() => setSelectedEmpId(m.id)}
                    >
                      <FiActivity /> {m.pulseCount} logs
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Employee Daily Progress History Modal */}
      {modalEmp && (
        <div
          className="modal-backdrop"
          onClick={() => setSelectedEmpId(null)}
          role="dialog"
          aria-modal="true"
        >
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <Avatar name={modalEmp.name} seed={modalEmp.id} size="md" />
                <div>
                  <h2 className="modal-title">{modalEmp.name} — Daily Progress</h2>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                    {modalEmp.id} • {modalEmp.pulseCount} WorkPulse update{modalEmp.pulseCount === 1 ? '' : 's'}
                  </div>
                </div>
              </div>
              <button
                type="button"
                className="btn-icon"
                onClick={() => setSelectedEmpId(null)}
                aria-label="Close"
              >
                <FiX />
              </button>
            </div>
            <div className="modal-body">
              {modalEmp.pulseHistory.length === 0 ? (
                <p style={{ color: 'var(--text-muted)', fontSize: 13.5 }}>
                  No daily WorkPulse updates submitted yet by {modalEmp.name}.
                </p>
              ) : (
                <div className="pulse-timeline">
                  {modalEmp.pulseHistory.map((p) => (
                    <div key={p.id} className={`pulse-card mood-${p.mood}`}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, color: 'var(--text-muted)' }}>
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, fontWeight: 600 }}>
                          <FiCalendar /> {formatDate(p.date)}
                        </span>
                        <span style={{ fontWeight: 700, color: 'var(--indigo-600)' }}>
                          {p.progressPct}%
                        </span>
                      </div>
                      <p className="pulse-summary">{p.summary}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
            <div className="modal-footer">
              <button type="button" className="btn btn-secondary" onClick={() => setSelectedEmpId(null)}>
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
