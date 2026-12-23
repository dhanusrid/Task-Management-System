import { PRIORITY_LABELS, STATUS_LABELS } from '../utils/constants';

export function StatusBadge({ status }) {
  const key = (status || 'PENDING').toLowerCase();
  const label = STATUS_LABELS[status] || status;
  return (
    <span className={`badge badge-${key}`}>
      <span className="badge-dot" />
      {label}
    </span>
  );
}

export function PriorityBadge({ priority }) {
  const key = (priority || 'LOW').toLowerCase();
  const label = PRIORITY_LABELS[priority] || priority;
  return <span className={`badge badge-${key}`}>{label}</span>;
}
