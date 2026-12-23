import { useMemo, useState } from 'react';
import { FiAlertOctagon, FiCheckCircle, FiInbox } from 'react-icons/fi';
import Avatar from '../../components/Avatar';
import { PriorityBadge } from '../../components/Badge';
import EmptyState from '../../components/EmptyState';
import { useTasks } from '../../hooks/useTasks';
import { useToast } from '../../hooks/useToast';
import { BLOCKER_STATUS } from '../../utils/constants';
import { formatDateTime } from '../../utils/formatters';

export default function ManagerBlockersPage() {
  const { blockers, markBlockerResolved } = useTasks();
  const { showToast } = useToast();

  const [statusFilter, setStatusFilter] = useState('OPEN');
  const [resolutionNotes, setResolutionNotes] = useState({});

  const openCount = blockers.filter((b) => b.status === BLOCKER_STATUS.OPEN).length;
  const resolvedCount = blockers.filter((b) => b.status === BLOCKER_STATUS.RESOLVED).length;

  const visibleBlockers = useMemo(() => {
    if (statusFilter === 'ALL') return blockers;
    return blockers.filter((b) => b.status === statusFilter);
  }, [blockers, statusFilter]);

  const handleResolve = (blocker) => {
    const note = resolutionNotes[blocker.id] || '';
    markBlockerResolved(blocker.id, note);
    setResolutionNotes((prev) => ({ ...prev, [blocker.id]: '' }));
    showToast({
      title: 'Blocker Resolved',
      message: `${blocker.id} marked as resolved.`,
      type: 'success',
    });
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h2 className="page-title">Work Blocker Center</h2>
          <p className="page-subtitle">
            Review obstacles reported by employees and resolve them to keep sprints moving.
          </p>
        </div>
        <span className="badge badge-high" style={{ fontSize: 12.5, padding: '8px 14px' }}>
          <FiAlertOctagon /> {openCount} Open Blocker{openCount === 1 ? '' : 's'}
        </span>
      </div>

      <div style={{ marginBottom: 20 }}>
        <div className="pill-tabs" role="tablist">
          <button
            type="button"
            className={`pill-tab ${statusFilter === 'OPEN' ? 'active' : ''}`}
            onClick={() => setStatusFilter('OPEN')}
          >
            Open <span className="pill-tab-count">{openCount}</span>
          </button>
          <button
            type="button"
            className={`pill-tab ${statusFilter === 'RESOLVED' ? 'active' : ''}`}
            onClick={() => setStatusFilter('RESOLVED')}
          >
            Resolved <span className="pill-tab-count">{resolvedCount}</span>
          </button>
          <button
            type="button"
            className={`pill-tab ${statusFilter === 'ALL' ? 'active' : ''}`}
            onClick={() => setStatusFilter('ALL')}
          >
            All <span className="pill-tab-count">{blockers.length}</span>
          </button>
        </div>
      </div>

      {visibleBlockers.length === 0 ? (
        <div className="card">
          <EmptyState
            icon={<FiInbox />}
            title={statusFilter === 'OPEN' ? 'No open blockers!' : 'No blockers found'}
            description="Your team has no active blockers in this view."
          />
        </div>
      ) : (
        <div className="blocker-grid">
          {visibleBlockers.map((blocker) => {
            const isResolved = blocker.status === BLOCKER_STATUS.RESOLVED;
            return (
              <div
                key={blocker.id}
                className={`blocker-card animate-fade-up ${isResolved ? 'resolved' : ''}`}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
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

                <div style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
                  <Avatar name={blocker.employeeName} seed={blocker.employeeId} size="sm" />
                  <div style={{ fontSize: 12.5 }}>
                    <strong>{blocker.employeeName}</strong> ({blocker.employeeId})
                    <div style={{ color: 'var(--text-muted)', fontSize: 11.5 }}>
                      Reported {formatDateTime(blocker.createdAt)}
                    </div>
                  </div>
                </div>

                {isResolved ? (
                  <div className="callout-box approved">
                    <span className="callout-label">
                      <FiCheckCircle /> Resolution Note
                    </span>
                    <span>{blocker.resolutionNote}</span>
                  </div>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                    <input
                      type="text"
                      className="form-control"
                      placeholder="Add resolution note (optional)..."
                      value={resolutionNotes[blocker.id] || ''}
                      onChange={(e) =>
                        setResolutionNotes((prev) => ({
                          ...prev,
                          [blocker.id]: e.target.value,
                        }))
                      }
                    />
                    <button
                      type="button"
                      className="btn btn-primary btn-sm"
                      onClick={() => handleResolve(blocker)}
                    >
                      <FiCheckCircle /> Resolve Blocker
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
