import { useMemo, useState } from 'react';
import { FiAlertOctagon, FiCheckCircle, FiInbox, FiPlus } from 'react-icons/fi';
import { PriorityBadge } from '../../components/Badge';
import EmptyState from '../../components/EmptyState';
import ReportBlockerModal from '../../components/ReportBlockerModal';
import { useAuth } from '../../hooks/useAuth';
import { useTasks } from '../../hooks/useTasks';
import { useToast } from '../../hooks/useToast';
import { BLOCKER_STATUS } from '../../utils/constants';
import { formatDateTime } from '../../utils/formatters';

export default function EmployeeBlockersPage() {
  const { user } = useAuth();
  const { tasks, blockers, reportBlocker } = useTasks();
  const { showToast } = useToast();

  const [modalOpen, setModalOpen] = useState(false);

  const myTasks = useMemo(
    () => tasks.filter((t) => t.assignedTo === user?.id),
    [tasks, user?.id]
  );

  const myBlockers = useMemo(
    () => blockers.filter((b) => b.employeeId === user?.id),
    [blockers, user?.id]
  );

  const openCount = myBlockers.filter((b) => b.status === BLOCKER_STATUS.OPEN).length;

  const handleReportSubmit = (payload) => {
    reportBlocker({
      ...payload,
      employeeId: user.id,
      employeeName: user.name,
    });
    setModalOpen(false);
    showToast({
      title: 'Blocker Reported',
      message: 'Your manager has been notified to help resolve this.',
      type: 'warning',
    });
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h2 className="page-title">My Work Blockers</h2>
          <p className="page-subtitle">
            Flag obstacles preventing task completion and track manager resolutions.
          </p>
        </div>
        <button type="button" className="btn btn-primary" onClick={() => setModalOpen(true)}>
          <FiPlus /> Report Blocker
        </button>
      </div>

      {myBlockers.length === 0 ? (
        <div className="card">
          <EmptyState
            icon={<FiInbox />}
            title="No blockers reported"
            description="Smooth sailing! If anything blocks your tasks, report it here for quick manager support."
            action={
              <button
                type="button"
                className="btn btn-soft-indigo btn-sm"
                onClick={() => setModalOpen(true)}
              >
                <FiAlertOctagon /> Report a Blocker
              </button>
            }
          />
        </div>
      ) : (
        <>
          <div style={{ marginBottom: 16 }}>
            <span className={`badge ${openCount > 0 ? 'badge-high' : 'badge-completed'}`}>
              {openCount} Open • {myBlockers.length - openCount} Resolved
            </span>
          </div>
          <div className="blocker-grid">
            {myBlockers.map((blocker) => {
              const isResolved = blocker.status === BLOCKER_STATUS.RESOLVED;
              return (
                <div
                  key={blocker.id}
                  className={`blocker-card animate-fade-up ${isResolved ? 'resolved' : ''}`}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <span className="task-id-pill">{blocker.id}</span>
                      {blocker.taskId && <span className="badge badge-low">{blocker.taskId}</span>}
                      <PriorityBadge priority={blocker.severity} />
                    </div>
                    <span className={`badge ${isResolved ? 'badge-completed' : 'badge-high'}`}>
                      {isResolved ? 'Resolved' : 'Open'}
                    </span>
                  </div>

                  <div>
                    <h3 className="blocker-title">{blocker.title}</h3>
                    <p className="blocker-desc" style={{ marginTop: 4 }}>
                      {blocker.description}
                    </p>
                  </div>

                  <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                    Reported {formatDateTime(blocker.createdAt)}
                  </div>

                  {isResolved && (
                    <div className="callout-box approved">
                      <span className="callout-label">
                        <FiCheckCircle /> Manager Resolution
                      </span>
                      <span>{blocker.resolutionNote}</span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </>
      )}

      <ReportBlockerModal
        isOpen={modalOpen}
        tasks={myTasks}
        onClose={() => setModalOpen(false)}
        onSubmit={handleReportSubmit}
      />
    </div>
  );
}
