import { FiAlertTriangle, FiCheckCircle, FiClock } from 'react-icons/fi';
import { getDeadlineInfo } from '../utils/formatters';

export default function DeadlinePill({ dueDate, status }) {
  const info = getDeadlineInfo(dueDate, status);

  const icon =
    info.tone === 'overdue' ? (
      <FiAlertTriangle />
    ) : info.tone === 'done' ? (
      <FiCheckCircle />
    ) : (
      <FiClock />
    );

  return (
    <span className={`deadline-pill ${info.tone}`}>
      {icon}
      {info.label}
    </span>
  );
}
