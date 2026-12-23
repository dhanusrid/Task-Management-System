import { FiAlertOctagon, FiCalendar, FiCornerUpLeft, FiMessageSquare, FiSend } from 'react-icons/fi';
import { PriorityBadge, StatusBadge } from './Badge';
import DeadlinePill from './DeadlinePill';
import { TASK_STATUS } from '../utils/constants';
import { formatDate, isOverdue } from '../utils/formatters';

export default function EmployeeTaskCard({
  task,
  onStatusChange,
  onSubmitReview,
  onReportBlocker,
}) {
  const overdue = isOverdue(task.dueDate, task.status);
  const isInReview = task.status === TASK_STATUS.SUBMITTED_FOR_REVIEW;
  const isCompleted = task.status === TASK_STATUS.COMPLETED;

  return (
    <article className={`emp-task-card priority-${task.priority} animate-fade-up`}>
      <div className="emp-task-card-top">
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span className="task-id-pill">{task.id}</span>
          <PriorityBadge priority={task.priority} />
        </div>
        <StatusBadge status={task.status} />
      </div>

      <h3 className="emp-task-title">{task.title}</h3>
      <p className="emp-task-desc">{task.description}</p>

      {/* Submission note when awaiting review */}
      {isInReview && (
        <div className="callout-box review">
          <span className="callout-label">
            <FiMessageSquare /> Awaiting Manager Review
          </span>
          <span>{task.submissionNote || 'Submitted for verification.'}</span>
        </div>
      )}

      {/* Manager feedback when returned for changes */}
      {task.status === TASK_STATUS.IN_PROGRESS && task.reviewFeedback && (
        <div className="callout-box feedback">
          <span className="callout-label">
            <FiCornerUpLeft /> Changes Requested
          </span>
          <span>{task.reviewFeedback}</span>
        </div>
      )}

      {/* Approval note when completed */}
      {isCompleted && task.reviewFeedback && (
        <div className="callout-box approved">
          <span className="callout-label">Verified by {task.reviewedBy || 'Manager'}</span>
          <span>{task.reviewFeedback}</span>
        </div>
      )}

      <div className="emp-task-meta">
        <span className={`emp-task-due ${overdue ? 'overdue-text' : ''}`}>
          <FiCalendar />
          {formatDate(task.dueDate)}
        </span>
        <DeadlinePill dueDate={task.dueDate} status={task.status} />
      </div>

      {!isCompleted && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {!isInReview && (
            <div className="emp-status-control">
              <label htmlFor={`status-${task.id}`}>Stage</label>
              <select
                id={`status-${task.id}`}
                className="emp-status-select"
                value={task.status}
                onChange={(e) => onStatusChange(task, e.target.value)}
              >
                <option value={TASK_STATUS.PENDING}>Pending</option>
                <option value={TASK_STATUS.IN_PROGRESS}>In Progress</option>
              </select>
            </div>
          )}

          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            {!isInReview && onSubmitReview && (
              <button
                type="button"
                className="btn btn-primary btn-sm"
                style={{ flex: 1 }}
                onClick={() => onSubmitReview(task)}
              >
                <FiSend /> Submit for Review
              </button>
            )}
            {onReportBlocker && (
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => onReportBlocker(task)}
                title="Report a blocker for this task"
              >
                <FiAlertOctagon style={{ color: 'var(--rose-500)' }} /> Blocker
              </button>
            )}
          </div>
        </div>
      )}

      {isCompleted && onStatusChange && (
        <button
          type="button"
          className="btn btn-ghost btn-sm"
          onClick={() => onStatusChange(task, TASK_STATUS.IN_PROGRESS)}
        >
          Reopen to In Progress
        </button>
      )}
    </article>
  );
}
