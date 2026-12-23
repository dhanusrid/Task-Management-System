import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  FiArrowRight,
  FiCheckCircle,
  FiClock,
  FiLayers,
  FiZap,
} from 'react-icons/fi';
import EmployeeTaskCard from '../../components/EmployeeTaskCard';
import EmptyState from '../../components/EmptyState';
import ReportBlockerModal from '../../components/ReportBlockerModal';
import StatCard from '../../components/StatCard';
import SubmitReviewModal from '../../components/SubmitReviewModal';
import { useAuth } from '../../hooks/useAuth';
import { useTasks } from '../../hooks/useTasks';
import { useToast } from '../../hooks/useToast';
import { STATUS_LABELS, TASK_STATUS } from '../../utils/constants';

export default function EmployeeDashboardPage() {
  const { user } = useAuth();
  const { tasks, changeTaskStatus, submitForReview, reportBlocker } = useTasks();
  const { showToast } = useToast();

  const [reviewTask, setReviewTask] = useState(null);
  const [blockerTask, setBlockerTask] = useState(null);

  const myTasks = useMemo(
    () => tasks.filter((task) => task.assignedTo === user?.id),
    [tasks, user?.id]
  );

  const stats = useMemo(() => {
    const total = myTasks.length;
    const pending = myTasks.filter((t) => t.status === TASK_STATUS.PENDING).length;
    const inProgress = myTasks.filter(
      (t) =>
        t.status === TASK_STATUS.IN_PROGRESS ||
        t.status === TASK_STATUS.SUBMITTED_FOR_REVIEW
    ).length;
    const completed = myTasks.filter((t) => t.status === TASK_STATUS.COMPLETED).length;
    const pct = total > 0 ? Math.round((completed / total) * 100) : 0;
    return { total, pending, inProgress, completed, pct };
  }, [myTasks]);

  const activeTasks = useMemo(
    () =>
      myTasks
        .filter((t) => t.status !== TASK_STATUS.COMPLETED)
        .sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate))
        .slice(0, 6),
    [myTasks]
  );

  const handleStatusChange = (task, nextStatus) => {
    changeTaskStatus(task.id, nextStatus);
    showToast({
      title: 'Status Updated',
      message: `${task.id} moved to ${STATUS_LABELS[nextStatus]}.`,
      type: 'success',
    });
  };

  const handleReviewSubmit = (taskId, note) => {
    submitForReview(taskId, note);
    setReviewTask(null);
    showToast({
      title: 'Submitted for Verification',
      message: `${taskId} is now awaiting manager review.`,
      type: 'success',
    });
  };

  const handleBlockerSubmit = (payload) => {
    reportBlocker({
      ...payload,
      employeeId: user.id,
      employeeName: user.name,
    });
    setBlockerTask(null);
    showToast({
      title: 'Blocker Reported',
      message: 'Your manager has been alerted.',
      type: 'warning',
    });
  };

  const ringRadius = 54;
  const ringCirc = 2 * Math.PI * ringRadius;
  const ringOffset = ringCirc - (stats.pct / 100) * ringCirc;

  return (
    <div>
      <section className="emp-hero animate-fade-up">
        <div className="emp-hero-content">
          <div className="emp-hero-badge">
            <FiZap /> Personal Focus Hub • {user?.id}
          </div>
          <h2 className="emp-hero-title">Welcome back, {user?.name}!</h2>
          <p className="emp-hero-subtitle">
            You have <strong>{stats.pending + stats.inProgress}</strong> active task
            {stats.pending + stats.inProgress === 1 ? '' : 's'} remaining and{' '}
            <strong>{stats.completed}</strong> verified complete. Submit finished work for review
            or log your daily WorkPulse update.
          </p>
          <div className="emp-hero-actions">
            <Link to="/employee/tasks" className="emp-hero-btn">
              View All My Tasks <FiArrowRight />
            </Link>
            <Link
              to="/employee/workpulse"
              className="btn btn-ghost"
              style={{ color: '#e0e7ff', border: '1px solid rgba(255,255,255,0.28)' }}
            >
              Log Daily WorkPulse
            </Link>
          </div>
        </div>

        <div className="emp-hero-ring" aria-label={`Completion rate ${stats.pct}%`}>
          <svg width="136" height="136" viewBox="0 0 136 136">
            <circle
              cx="68"
              cy="68"
              r={ringRadius}
              fill="none"
              stroke="rgba(255,255,255,0.18)"
              strokeWidth="12"
            />
            <circle
              cx="68"
              cy="68"
              r={ringRadius}
              fill="none"
              stroke="#a5b4fc"
              strokeWidth="12"
              strokeLinecap="round"
              strokeDasharray={ringCirc}
              strokeDashoffset={ringOffset}
              transform="rotate(-90 68 68)"
              style={{ transition: 'stroke-dashoffset 700ms cubic-bezier(0.16, 1, 0.3, 1)' }}
            />
          </svg>
          <div className="emp-hero-ring-label">
            <span className="emp-hero-ring-pct">{stats.pct}%</span>
            <span className="emp-hero-ring-sub">Complete</span>
          </div>
        </div>
      </section>

      <div className="emp-stats-grid">
        <StatCard
          label="Total Assigned"
          value={stats.total}
          icon={<FiLayers />}
          tone="indigo"
          delayClass="stagger-1"
        />
        <StatCard
          label="Pending Tasks"
          value={stats.pending}
          icon={<FiClock />}
          tone="amber"
          delayClass="stagger-2"
        />
        <StatCard
          label="In Progress / Review"
          value={stats.inProgress}
          icon={<FiZap />}
          tone="violet"
          delayClass="stagger-3"
        />
        <StatCard
          label="Completed Tasks"
          value={stats.completed}
          icon={<FiCheckCircle />}
          tone="emerald"
          delayClass="stagger-4"
        />
      </div>

      <div className="page-header" style={{ marginBottom: 16 }}>
        <div>
          <h3 className="page-title" style={{ fontSize: 19 }}>
            Active Focus Queue
          </h3>
          <p className="page-subtitle">
            Sorted by nearest deadline • Submit completed work for manager verification
          </p>
        </div>
        <Link to="/employee/tasks" className="btn btn-soft-indigo btn-sm">
          Open Full List <FiArrowRight />
        </Link>
      </div>

      {activeTasks.length === 0 ? (
        <div className="card">
          <EmptyState
            icon={<FiCheckCircle />}
            title="You're all caught up!"
            description="Every task assigned to you is verified complete. Great momentum!"
            action={
              <Link to="/employee/completed" className="btn btn-primary btn-sm">
                View Completed Tasks
              </Link>
            }
          />
        </div>
      ) : (
        <div className="emp-task-grid">
          {activeTasks.map((task) => (
            <EmployeeTaskCard
              key={task.id}
              task={task}
              onStatusChange={handleStatusChange}
              onSubmitReview={(t) => setReviewTask(t)}
              onReportBlocker={(t) => setBlockerTask(t)}
            />
          ))}
        </div>
      )}

      <SubmitReviewModal
        task={reviewTask}
        onClose={() => setReviewTask(null)}
        onSubmit={handleReviewSubmit}
      />

      <ReportBlockerModal
        isOpen={Boolean(blockerTask)}
        tasks={myTasks}
        initialTask={blockerTask}
        onClose={() => setBlockerTask(null)}
        onSubmit={handleBlockerSubmit}
      />
    </div>
  );
}
