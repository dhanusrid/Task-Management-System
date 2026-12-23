import { useMemo, useState } from 'react';
import { FiActivity, FiCalendar, FiInbox, FiSearch } from 'react-icons/fi';
import Avatar from '../../components/Avatar';
import EmptyState from '../../components/EmptyState';
import ProgressBar from '../../components/ProgressBar';
import { useTasks } from '../../hooks/useTasks';
import { WORKPULSE_MOODS } from '../../utils/constants';
import { formatDate, formatDateTime } from '../../utils/formatters';

export default function ManagerWorkPulsePage() {
  const { workpulseEntries, employees } = useTasks();

  const [search, setSearch] = useState('');
  const [employeeFilter, setEmployeeFilter] = useState('ALL');
  const [moodFilter, setMoodFilter] = useState('ALL');

  const moodLookup = useMemo(() => {
    const map = {};
    for (const m of WORKPULSE_MOODS) map[m.value] = m;
    return map;
  }, []);

  const filteredEntries = useMemo(() => {
    const q = search.trim().toLowerCase();
    return workpulseEntries.filter((entry) => {
      if (employeeFilter !== 'ALL' && entry.employeeId !== employeeFilter) return false;
      if (moodFilter !== 'ALL' && entry.mood !== moodFilter) return false;
      if (q) {
        const hay = `${entry.employeeName} ${entry.employeeId} ${entry.summary} ${entry.taskId}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [workpulseEntries, search, employeeFilter, moodFilter]);

  return (
    <div>
      <div className="page-header">
        <div>
          <h2 className="page-title">WorkPulse — Daily Progress</h2>
          <p className="page-subtitle">
            Monitor daily work check-ins submitted by your 25 team members.
          </p>
        </div>
        <span className="badge badge-in_progress" style={{ fontSize: 12.5, padding: '8px 14px' }}>
          <FiActivity /> {workpulseEntries.length} Total Updates
        </span>
      </div>

      <div className="card" style={{ marginBottom: 22 }}>
        <div className="filter-toolbar" style={{ borderBottom: 'none' }}>
          <div className="filter-group">
            <div className="filter-search">
              <FiSearch />
              <input
                type="text"
                placeholder="Search updates, names, or task IDs..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                aria-label="Search WorkPulse updates"
              />
            </div>

            <select
              className="filter-select"
              value={employeeFilter}
              onChange={(e) => setEmployeeFilter(e.target.value)}
            >
              <option value="ALL">All Employees</option>
              {employees.map((emp) => (
                <option key={emp.id} value={emp.id}>
                  {emp.name} ({emp.id})
                </option>
              ))}
            </select>

            <select
              className="filter-select"
              value={moodFilter}
              onChange={(e) => setMoodFilter(e.target.value)}
            >
              <option value="ALL">All Statuses</option>
              {WORKPULSE_MOODS.map((m) => (
                <option key={m.value} value={m.value}>
                  {m.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {filteredEntries.length === 0 ? (
        <div className="card">
          <EmptyState
            icon={<FiInbox />}
            title="No WorkPulse updates found"
            description="Adjust your filters or wait for employees to submit their daily progress."
          />
        </div>
      ) : (
        <div className="pulse-timeline">
          {filteredEntries.map((entry) => {
            const mood = moodLookup[entry.mood] || WORKPULSE_MOODS[0];
            return (
              <article key={entry.id} className={`pulse-card mood-${entry.mood} animate-fade-up`}>
                <div className="pulse-card-head">
                  <div className="pulse-author">
                    <Avatar name={entry.employeeName} seed={entry.employeeId} size="md" />
                    <div>
                      <div style={{ fontWeight: 700, fontSize: 14 }}>
                        {entry.employeeName}{' '}
                        <span style={{ color: 'var(--text-muted)', fontWeight: 500, fontSize: 12 }}>
                          ({entry.employeeId})
                        </span>
                      </div>
                      <div className="pulse-meta">
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                          <FiCalendar /> {formatDate(entry.date)}
                        </span>
                        <span>• Logged {formatDateTime(entry.createdAt)}</span>
                      </div>
                    </div>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    {entry.taskId && <span className="task-id-pill">{entry.taskId}</span>}
                    <span
                      className="badge"
                      style={{
                        background: `${mood.color}18`,
                        color: mood.color,
                        border: `1px solid ${mood.color}33`,
                      }}
                    >
                      {mood.label}
                    </span>
                  </div>
                </div>

                <p className="pulse-summary">{entry.summary}</p>

                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <div style={{ flex: 1 }}>
                    <ProgressBar
                      value={entry.progressPct}
                      size="sm"
                      variant={entry.progressPct >= 80 ? 'emerald' : entry.progressPct < 40 ? 'amber' : ''}
                    />
                  </div>
                  <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-secondary)' }}>
                    {entry.progressPct}% day progress
                  </span>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
