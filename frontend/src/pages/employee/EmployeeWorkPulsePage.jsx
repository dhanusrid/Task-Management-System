import { useMemo, useState } from 'react';
import { FiActivity, FiAlertCircle, FiCalendar, FiInbox, FiSend } from 'react-icons/fi';
import EmptyState from '../../components/EmptyState';
import ProgressBar from '../../components/ProgressBar';
import { useAuth } from '../../hooks/useAuth';
import { useTasks } from '../../hooks/useTasks';
import { useToast } from '../../hooks/useToast';
import { WORKPULSE_MOODS } from '../../utils/constants';
import { formatDate, formatDateTime, getTodayInputValue } from '../../utils/formatters';

export default function EmployeeWorkPulsePage() {
  const { user } = useAuth();
  const { tasks, workpulseEntries, addWorkPulse } = useTasks();
  const { showToast } = useToast();

  const myTasks = useMemo(
    () => tasks.filter((t) => t.assignedTo === user?.id),
    [tasks, user?.id]
  );

  const myEntries = useMemo(
    () => workpulseEntries.filter((w) => w.employeeId === user?.id),
    [workpulseEntries, user?.id]
  );

  const [date, setDate] = useState(getTodayInputValue(0));
  const [taskId, setTaskId] = useState('');
  const [mood, setMood] = useState('ON_TRACK');
  const [progressPct, setProgressPct] = useState(70);
  const [summary, setSummary] = useState('');
  const [error, setError] = useState('');

  const moodLookup = useMemo(() => {
    const map = {};
    for (const m of WORKPULSE_MOODS) map[m.value] = m;
    return map;
  }, []);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (summary.trim().length < 10) {
      setError('Please write at least 10 characters summarizing your daily progress.');
      return;
    }

    addWorkPulse({
      employeeId: user.id,
      employeeName: user.name,
      date,
      taskId,
      mood,
      progressPct,
      summary,
    });

    setSummary('');
    setError('');
    showToast({
      title: 'WorkPulse Submitted',
      message: 'Your daily progress update is now visible to your manager.',
      type: 'success',
    });
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h2 className="page-title">WorkPulse — Daily Progress</h2>
          <p className="page-subtitle">
            Share quick daily updates so your manager stays aligned without extra meetings.
          </p>
        </div>
        <span className="badge badge-in_progress" style={{ fontSize: 12.5, padding: '8px 14px' }}>
          <FiActivity /> {myEntries.length} Check-in{myEntries.length === 1 ? '' : 's'}
        </span>
      </div>

      <div className="workpulse-layout">
        {/* Submit Update Form */}
        <div className="card animate-fade-up">
          <div className="card-header">
            <div>
              <h3 className="card-title">Submit Daily Update</h3>
              <p className="card-subtitle">Log what you accomplished today</p>
            </div>
          </div>

          <form className="card-body" onSubmit={handleSubmit}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 15 }}>
              <div className="form-grid-2">
                <div className="form-group">
                  <label className="form-label" htmlFor="wp-date">
                    Date
                  </label>
                  <input
                    id="wp-date"
                    type="date"
                    className="form-control"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="wp-task">
                    Linked Task
                  </label>
                  <select
                    id="wp-task"
                    className="form-control"
                    value={taskId}
                    onChange={(e) => setTaskId(e.target.value)}
                  >
                    <option value="">General update</option>
                    {myTasks.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.id} — {t.title}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="form-group">
                <span className="form-label">Work Pace</span>
                <div className="mood-selector">
                  {WORKPULSE_MOODS.map((m) => (
                    <button
                      key={m.value}
                      type="button"
                      className={`mood-btn ${mood === m.value ? 'active' : ''}`}
                      onClick={() => setMood(m.value)}
                    >
                      {m.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="form-group">
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <label className="form-label" htmlFor="wp-pct">
                    Daily Progress
                  </label>
                  <span style={{ fontWeight: 700, color: 'var(--indigo-600)' }}>
                    {progressPct}%
                  </span>
                </div>
                <input
                  id="wp-pct"
                  type="range"
                  min={0}
                  max={100}
                  step={5}
                  value={progressPct}
                  onChange={(e) => setProgressPct(Number(e.target.value))}
                  style={{ width: '100%', accentColor: '#4f46e5' }}
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="wp-summary">
                  What did you complete today? <span className="required">*</span>
                </label>
                <textarea
                  id="wp-summary"
                  rows={4}
                  className={`form-control ${error ? 'has-error' : ''}`}
                  placeholder="Share highlights, milestones hit, or next steps for tomorrow..."
                  value={summary}
                  onChange={(e) => {
                    setSummary(e.target.value);
                    if (error) setError('');
                  }}
                />
                {error && (
                  <span className="form-error">
                    <FiAlertCircle /> {error}
                  </span>
                )}
              </div>

              <button type="submit" className="btn btn-primary btn-lg">
                <FiSend /> Post WorkPulse Update
              </button>
            </div>
          </form>
        </div>

        {/* History Timeline */}
        <div>
          <h3 className="card-title" style={{ marginBottom: 14 }}>
            My Daily Progress History
          </h3>

          {myEntries.length === 0 ? (
            <div className="card">
              <EmptyState
                icon={<FiInbox />}
                title="No updates yet"
                description="Submit your first WorkPulse check-in to start building your progress timeline."
              />
            </div>
          ) : (
            <div className="pulse-timeline">
              {myEntries.map((entry) => {
                const moodObj = moodLookup[entry.mood] || WORKPULSE_MOODS[0];
                return (
                  <article key={entry.id} className={`pulse-card mood-${entry.mood} animate-fade-up`}>
                    <div className="pulse-card-head">
                      <div className="pulse-meta">
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, fontWeight: 700, color: 'var(--text-primary)' }}>
                          <FiCalendar /> {formatDate(entry.date)}
                        </span>
                        <span>• {formatDateTime(entry.createdAt)}</span>
                      </div>
                      <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                        {entry.taskId && <span className="task-id-pill">{entry.taskId}</span>}
                        <span
                          className="badge"
                          style={{
                            background: `${moodObj.color}18`,
                            color: moodObj.color,
                            border: `1px solid ${moodObj.color}33`,
                          }}
                        >
                          {moodObj.label}
                        </span>
                      </div>
                    </div>

                    <p className="pulse-summary">{entry.summary}</p>

                    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                      <div style={{ flex: 1 }}>
                        <ProgressBar value={entry.progressPct} size="sm" />
                      </div>
                      <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--indigo-600)' }}>
                        {entry.progressPct}%
                      </span>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
