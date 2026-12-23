import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { FiAward, FiCheckCircle } from 'react-icons/fi';
import EmployeeTaskCard from '../../components/EmployeeTaskCard';
import EmptyState from '../../components/EmptyState';
import { useAuth } from '../../hooks/useAuth';
import { useTasks } from '../../hooks/useTasks';
import { useToast } from '../../hooks/useToast';
import { STATUS_LABELS, TASK_STATUS } from '../../utils/constants';

export default function EmployeeCompletedPage() {
  const { user } = useAuth();
  const { tasks, changeTaskStatus } = useTasks();
  const { showToast } = useToast();

  const completedTasks = useMemo(
    () =>
      tasks.filter(
        (t) => t.assignedTo === user?.id && t.status === TASK_STATUS.COMPLETED
      ),
    [tasks, user?.id]
  );

  const handleStatusChange = (task, nextStatus) => {
    changeTaskStatus(task.id, nextStatus);
    showToast({
      title: 'Status Updated',
      message: `${task.id} moved back to ${STATUS_LABELS[nextStatus]}.`,
      type: 'info',
    });
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h2 className="page-title">Completed Tasks</h2>
          <p className="page-subtitle">
            Review everything you have successfully delivered.
          </p>
        </div>
      </div>

      <div className="completed-banner animate-fade-up">
        <div className="completed-banner-icon">
          <FiAward />
        </div>
        <div>
          <h3 style={{ fontSize: 17, fontWeight: 800, color: 'var(--text-primary)' }}>
            {completedTasks.length} Completed Deliverable{completedTasks.length === 1 ? '' : 's'}
          </h3>
          <p style={{ fontSize: 13.5, color: 'var(--text-secondary)', marginTop: 2 }}>
            Awesome work, {user?.name}! You can reopen any task below by changing its status.
          </p>
        </div>
      </div>

      {completedTasks.length === 0 ? (
        <div className="card">
          <EmptyState
            icon={<FiCheckCircle />}
            title="No completed tasks yet"
            description="Mark a task as Completed from My Tasks to see your accomplishments here."
            action={
              <Link to="/employee/tasks" className="btn btn-primary btn-sm">
                Go to My Tasks
              </Link>
            }
          />
        </div>
      ) : (
        <div className="emp-task-grid">
          {completedTasks.map((task) => (
            <EmployeeTaskCard
              key={task.id}
              task={task}
              onStatusChange={handleStatusChange}
            />
          ))}
        </div>
      )}
    </div>
  );
}
