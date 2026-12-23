import { useEffect, useState } from 'react';
import { FiAlertCircle, FiAlertOctagon, FiX } from 'react-icons/fi';
import { PRIORITY_OPTIONS, TASK_PRIORITY } from '../utils/constants';

export default function ReportBlockerModal({ isOpen, tasks = [], initialTask = null, onClose, onSubmit }) {
  const [taskId, setTaskId] = useState('');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [severity, setSeverity] = useState(TASK_PRIORITY.MEDIUM);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (isOpen) {
      setTaskId(initialTask?.id || tasks[0]?.id || '');
      setTitle('');
      setDescription('');
      setSeverity(TASK_PRIORITY.MEDIUM);
      setErrors({});
    }
  }, [isOpen, initialTask, tasks]);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    const next = {};
    if (!title.trim()) next.title = 'Blocker title is required.';
    if (description.trim().length < 10) {
      next.description = 'Describe the problem (at least 10 characters).';
    }
    setErrors(next);
    if (Object.keys(next).length > 0) return;

    const linkedTask = tasks.find((t) => t.id === taskId);
    onSubmit({
      taskId: linkedTask?.id || '',
      taskTitle: linkedTask?.title || '',
      title: title.trim(),
      description: description.trim(),
      severity,
    });
  };

  return (
    <div className="modal-backdrop" onClick={onClose} role="dialog" aria-modal="true">
      <div className="modal-card sm" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div
              style={{
                width: 36,
                height: 36,
                borderRadius: 10,
                background: 'var(--rose-50)',
                color: 'var(--rose-600)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: 18,
              }}
            >
              <FiAlertOctagon />
            </div>
            <h2 className="modal-title">Report Work Blocker</h2>
          </div>
          <button type="button" className="btn-icon" onClick={onClose} aria-label="Close">
            <FiX />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="modal-body" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div className="form-group">
              <label className="form-label" htmlFor="blocker-task">
                Related Task
              </label>
              <select
                id="blocker-task"
                className="form-control"
                value={taskId}
                onChange={(e) => setTaskId(e.target.value)}
              >
                <option value="">General / No specific task</option>
                {tasks.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.id} — {t.title}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="blocker-title">
                Blocker Title <span className="required">*</span>
              </label>
              <input
                id="blocker-title"
                type="text"
                placeholder="e.g. Waiting for design assets"
                className={`form-control ${errors.title ? 'has-error' : ''}`}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
              {errors.title && (
                <span className="form-error">
                  <FiAlertCircle /> {errors.title}
                </span>
              )}
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="blocker-desc">
                Description <span className="required">*</span>
              </label>
              <textarea
                id="blocker-desc"
                rows={3}
                placeholder="Explain what is blocking completion and what support you need..."
                className={`form-control ${errors.description ? 'has-error' : ''}`}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
              {errors.description && (
                <span className="form-error">
                  <FiAlertCircle /> {errors.description}
                </span>
              )}
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="blocker-severity">
                Severity
              </label>
              <select
                id="blocker-severity"
                className="form-control"
                value={severity}
                onChange={(e) => setSeverity(e.target.value)}
              >
                {PRIORITY_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn-danger">
              <FiAlertOctagon /> Submit Blocker
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
