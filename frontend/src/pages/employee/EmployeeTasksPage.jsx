import { useMemo, useState } from 'react';
import { FiInbox, FiSearch } from 'react-icons/fi';
import EmployeeTaskCard from '../../components/EmployeeTaskCard';
import EmptyState from '../../components/EmptyState';
import ReportBlockerModal from '../../components/ReportBlockerModal';
import SubmitReviewModal from '../../components/SubmitReviewModal';
import { useAuth } from '../../hooks/useAuth';
import { useTasks } from '../../hooks/useTasks';
import { useToast } from '../../hooks/useToast';
import { STATUS_LABELS, TASK_STATUS } from '../../utils/constants';

export default function EmployeeTasksPage() {
  const { user } = useAuth();
  const { tasks, changeTaskStatus, submitForReview, reportBlocker } = useTasks();
  const { showToast } = useToast();

  const [filterStatus, setFilterStatus] = useState('ALL');
  const [search, setSearch] = useState('');
  const [reviewTask, setReviewTask] = useState(null);
  const [blockerTask, setBlockerTask] = useState(null);

  const myTasks = useMemo(
    () => tasks.filter((t) => t.assignedTo === user?.id),
    [tasks, user?.id]
  );

  const counts = useMemo(
    () => ({
      ALL: myTasks.length,
      PENDING: myTasks.filter((t) => t.status === TASK_STATUS.PENDING).length,
      IN_PROGRESS: myTasks.filter((t) => t.status === TASK_STATUS.IN_PROGRESS).length,
      SUBMITTED_FOR_REVIEW: myTasks.filter(
        (t) => t.status === TASK_STATUS.SUBMITTED_FOR_REVIEW
      ).length,
      COMPLETED: myTasks.filter((t) => t.status === TASK_STATUS.COMPLETED).length,
    }),
    [myTasks]
  );

  const visibleTasks = useMemo(() => {
    const q = search.trim().toLowerCase();
    return myTasks.filter((t) => {
      if (filterStatus !== 'ALL' && t.status !== filterStatus) return false;
      if (q) {
        const hay = `${t.id} ${t.title} ${t.description}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [myTasks, filterStatus, search]);

  const handleStatusChange = (task, nextStatus) => {
    changeTaskStatus(task.id, nextStatus);
    showToast({
      title: 'Status Updated',
      message: `${task.id} is now ${STATUS_LABELS[nextStatus]}.`,
      type: 'success',
    });
  };

  const handleReviewSubmit = (taskId, note) => {
    submitForReview(taskId, note);
    setReviewTask(null);
    showToast({
      title: 'Submitted for Review',
      message: `${taskId} sent to your manager for verification.`,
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
      message: 'Your manager can now view and resolve this blocker.',
      type: 'warning',
    });
  };

  const tabs = [
    { key: 'ALL', label: 'All' },
    { key: TASK_STATUS.PENDING, label: 'Pending' },
    { key: TASK_STATUS.IN_PROGRESS, label: 'In Progress' },
    { key: TASK_STATUS.SUBMITTED_FOR_REVIEW, label: 'In Review' },
    { key: TASK_STATUS.COMPLETED, label: 'Completed' },
  ];

  return (
    <div>
      <div className="page-header">
        <div>
          <h2 className="page-title">My Tasks</h2>
          <p className="page-subtitle">
            All tasks assigned to <strong>{user?.name}</strong> ({user?.id}).
          </p>
        </div>
      </div>

      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 14,
          flexWrap: 'wrap',
          marginBottom: 22,
        }}
      >
        <div className="pill-tabs" role="tablist">
          {tabs.map((tab) => (
            <button
              key={tab.key}
              type="button"
              role="tab"
              aria-selected={filterStatus === tab.key}
              className={`pill-tab ${filterStatus === tab.key ? 'active' : ''}`}
              onClick={() => setFilterStatus(tab.key)}
            >
              {tab.label}
              <span className="pill-tab-count">{counts[tab.key]}</span>
            </button>
          ))}
        </div>

        <div className="filter-search">
          <FiSearch />
          <input
            type="text"
            placeholder="Search my tasks..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            aria-label="Search my tasks"
          />
        </div>
      </div>

      {visibleTasks.length === 0 ? (
        <div className="card">
          <EmptyState
            icon={<FiInbox />}
            title="No tasks found"
            description="No assigned tasks match your current filter or search."
            action={
              (filterStatus !== 'ALL' || search) && (
                <button
                  type="button"
                  className="btn btn-soft-indigo btn-sm"
                  onClick={() => {
                    setFilterStatus('ALL');
                    setSearch('');
                  }}
                >
                  Show All My Tasks
                </button>
              )
            }
          />
        </div>
      ) : (
        <div className="emp-task-grid">
          {visibleTasks.map((task) => (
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
