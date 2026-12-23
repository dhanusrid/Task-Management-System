import { useMemo, useState } from 'react';
import {
  FiCheckCircle,
  FiClock,
  FiCornerUpLeft,
  FiInbox,
  FiMessageSquare,
} from 'react-icons/fi';
import Avatar from '../../components/Avatar';
import { PriorityBadge, StatusBadge } from '../../components/Badge';
import DeadlinePill from '../../components/DeadlinePill';
import EmptyState from '../../components/EmptyState';
import { useAuth } from '../../hooks/useAuth';
import { useTasks } from '../../hooks/useTasks';
import { useToast } from '../../hooks/useToast';
import { TASK_STATUS } from '../../utils/constants';
import { formatDate, formatDateTime } from '../../utils/formatters';

export default function ManagerVerificationPage() {
  const { user } = useAuth();
  const { tasks, employeeMap, approveReview, requestChanges } = useTasks();
  const { showToast } = useToast();

  const [feedbackMap, setFeedbackMap] = useState({});

  const pendingReviews = useMemo(
    () =>
      tasks
        .filter((t) => t.status === TASK_STATUS.SUBMITTED_FOR_REVIEW)
        .sort((a, b) => new Date(b.submittedAt || b.updatedAt) - new Date(a.submittedAt || a.updatedAt)),
    [tasks]
  );

  const recentlyReviewed = useMemo(
    () =>
      tasks
        .filter((t) => t.reviewedAt)
        .sort((a, b) => new Date(b.reviewedAt) - new Date(a.reviewedAt))
        .slice(0, 6),
    [tasks]
  );

  const handleApprove = (task) => {
    const note = feedbackMap[task.id] || '';
    approveReview(task.id, note, user?.name || 'Manager');
    setFeedbackMap((prev) => ({ ...prev, [task.id]: '' }));
    showToast({
      title: 'Task Approved & Verified',
      message: `${task.id} moved to Completed.`,
      type: 'success',
    });
  };

  const handleRequestChanges = (task) => {
    const note = (feedbackMap[task.id] || '').trim();
    if (!note) {
      showToast({
        title: 'Feedback Required',
        message: 'Add a short review note explaining what changes are needed.',
        type: 'warning',
      });
      return;
    }
    requestChanges(task.id, note, user?.name || 'Manager');
    setFeedbackMap((prev) => ({ ...prev, [task.id]: '' }));
    showToast({
      title: 'Changes Requested',
      message: `${task.id} returned to In Progress for revision.`,
      type: 'info',
    });
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h2 className="page-title">Task Verification Queue</h2>
          <p className="page-subtitle">
            Review employee submissions before marking tasks as Completed.
          </p>
        </div>
        <span className="badge badge-submitted_for_review" style={{ fontSize: 12.5, padding: '8px 14px' }}>
          <FiClock /> {pendingReviews.length} Awaiting Review
        </span>
      </div>

      {pendingReviews.length === 0 ? (
        <div className="card" style={{ marginBottom: 24 }}>
          <EmptyState
            icon={<FiCheckCircle />}
            title="All submissions reviewed!"
            description="No tasks are currently waiting for verification. Employees' submitted work will appear here."
          />
        </div>
      ) : (
        <div className="review-grid" style={{ marginBottom: 28 }}>
          {pendingReviews.map((task) => {
            const emp = employeeMap[task.assignedTo];
            const empName = task.assignedToName || emp?.name || task.assignedTo;
            return (
              <div key={task.id} className="review-card animate-fade-up">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <span className="task-id-pill">{task.id}</span>
                    <PriorityBadge priority={task.priority} />
                  </div>
                  <DeadlinePill dueDate={task.dueDate} status={task.status} />
                </div>

                <div>
                  <h3 style={{ fontSize: 16.5, fontWeight: 700, color: 'var(--text-primary)' }}>
                    {task.title}
                  </h3>
                  <p style={{ fontSize: 13, color: 'var(--text-muted)', marginTop: 4, lineHeight: 1.5 }}>
                    {task.description}
                  </p>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <Avatar name={empName} seed={task.assignedTo} size="sm" />
                  <div>
                    <div style={{ fontSize: 13, fontWeight: 700 }}>{empName}</div>
                    <div style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>
                      {task.assignedTo} • Submitted {formatDateTime(task.submittedAt || task.updatedAt)}
                    </div>
                  </div>
                </div>

                <div className="callout-box review">
                  <span className="callout-label">
                    <FiMessageSquare /> Employee Completion Note
                  </span>
                  <span>
                    {task.submissionNote || 'Submitted without additional note.'}
                  </span>
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor={`fb-${task.id}`} style={{ fontSize: 12 }}>
                    Review Feedback (required when requesting changes)
                  </label>
                  <textarea
                    id={`fb-${task.id}`}
                    rows={2}
                    className="form-control"
                    style={{ minHeight: 74, fontSize: 13 }}
                    placeholder="Write approval comment or revision instructions..."
                    value={feedbackMap[task.id] || ''}
                    onChange={(e) =>
                      setFeedbackMap((prev) => ({ ...prev, [task.id]: e.target.value }))
                    }
                  />
                </div>

                <div className="review-actions">
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={() => handleRequestChanges(task)}
                  >
                    <FiCornerUpLeft /> Request Changes
                  </button>
                  <button
                    type="button"
                    className="btn btn-primary"
                    onClick={() => handleApprove(task)}
                  >
                    <FiCheckCircle /> Approve
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Recently Reviewed History */}
      <div className="card">
        <div className="card-header">
          <div>
            <h3 className="card-title">Recent Verification Decisions</h3>
            <p className="card-subtitle">Approved and revision-requested tasks</p>
          </div>
        </div>
        <div className="card-body">
          {recentlyReviewed.length === 0 ? (
            <EmptyState
              icon={<FiInbox />}
              title="No review history yet"
              description="Approve or request changes on a submitted task to log decisions here."
            />
          ) : (
            <div className="recent-task-list">
              {recentlyReviewed.map((task) => {
                const empName = task.assignedToName || employeeMap[task.assignedTo]?.name || task.assignedTo;
                return (
                  <div key={task.id} className="recent-task-item" style={{ cursor: 'default' }}>
                    <div className="recent-task-main">
                      <div className="recent-task-title">
                        {task.id} — {task.title}
                      </div>
                      <div className="recent-task-meta">
                        <span>{empName}</span>
                        <span>• Reviewed {formatDate(task.reviewedAt)}</span>
                        {task.reviewFeedback && <span>• &ldquo;{task.reviewFeedback}&rdquo;</span>}
                      </div>
                    </div>
                    <StatusBadge status={task.status} />
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
