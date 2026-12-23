import { useEffect } from 'react';
import { FiCalendar, FiClock, FiFlag, FiHash, FiX } from 'react-icons/fi';
import Avatar from './Avatar';
import { PriorityBadge, StatusBadge } from './Badge';
import { formatDate, isOverdue } from '../utils/formatters';

export default function TaskDetailModal({ task, employee, onClose, onEdit }) {
  useEffect(() => {
    if (!task) return;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [task, onClose]);

  if (!task) return null;

  const overdue = isOverdue(task.dueDate, task.status);

  return (
    <div className="modal-backdrop" onClick={onClose} role="dialog" aria-modal="true">
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
              <span className="task-id-pill">{task.id}</span>
              <StatusBadge status={task.status} />
            </div>
            <h2 className="modal-title">{task.title}</h2>
          </div>
          <button type="button" className="btn-icon" onClick={onClose} aria-label="Close">
            <FiX />
          </button>
        </div>

        <div className="modal-body">
          <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            Description
          </div>
          <p className="detail-description">{task.description}</p>

          <div className="detail-meta-grid">
            <div className="detail-meta-item">
              <span className="detail-meta-label">Assigned To</span>
              <span className="detail-meta-value">
                <Avatar name={employee?.name || task.assignedTo} seed={task.assignedTo} size="xs" />
                <span>{employee ? employee.name : task.assignedTo}</span>
              </span>
            </div>

            <div className="detail-meta-item">
              <span className="detail-meta-label">Priority</span>
              <span className="detail-meta-value">
                <FiFlag style={{ color: 'var(--text-subtle)' }} />
                <PriorityBadge priority={task.priority} />
              </span>
            </div>

            <div className="detail-meta-item">
              <span className="detail-meta-label">Due Date</span>
              <span className={`detail-meta-value ${overdue ? 'overdue-text' : ''}`}>
                <FiCalendar style={{ color: overdue ? 'var(--rose-500)' : 'var(--text-subtle)' }} />
                {formatDate(task.dueDate)}
                {overdue && <span style={{ fontSize: 11 }}>(Overdue)</span>}
              </span>
            </div>

            <div className="detail-meta-item">
              <span className="detail-meta-label">Last Updated</span>
              <span className="detail-meta-value">
                <FiClock style={{ color: 'var(--text-subtle)' }} />
                {formatDate(task.updatedAt)}
              </span>
            </div>

            <div className="detail-meta-item">
              <span className="detail-meta-label">Employee ID</span>
              <span className="detail-meta-value">
                <FiHash style={{ color: 'var(--text-subtle)' }} />
                {task.assignedTo}
              </span>
            </div>

            <div className="detail-meta-item">
              <span className="detail-meta-label">Created On</span>
              <span className="detail-meta-value">
                <FiCalendar style={{ color: 'var(--text-subtle)' }} />
                {formatDate(task.createdAt)}
              </span>
            </div>
          </div>
        </div>

        <div className="modal-footer">
          <button type="button" className="btn btn-secondary" onClick={onClose}>
            Close
          </button>
          {onEdit && (
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => {
                onClose();
                onEdit(task);
              }}
            >
              Edit Task
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
