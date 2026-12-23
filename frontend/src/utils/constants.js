export const ROLES = {
  MANAGER: 'MANAGER',
  EMPLOYEE: 'EMPLOYEE',
};

export const TASK_STATUS = {
  PENDING: 'PENDING',
  IN_PROGRESS: 'IN_PROGRESS',
  SUBMITTED_FOR_REVIEW: 'SUBMITTED_FOR_REVIEW',
  COMPLETED: 'COMPLETED',
};

export const TASK_PRIORITY = {
  LOW: 'LOW',
  MEDIUM: 'MEDIUM',
  HIGH: 'HIGH',
};

export const STATUS_LABELS = {
  PENDING: 'Pending',
  IN_PROGRESS: 'In Progress',
  SUBMITTED_FOR_REVIEW: 'In Review',
  COMPLETED: 'Completed',
};

export const PRIORITY_LABELS = {
  LOW: 'Low',
  MEDIUM: 'Medium',
  HIGH: 'High',
};

export const STATUS_OPTIONS = [
  { value: TASK_STATUS.PENDING, label: 'Pending' },
  { value: TASK_STATUS.IN_PROGRESS, label: 'In Progress' },
  { value: TASK_STATUS.SUBMITTED_FOR_REVIEW, label: 'Submitted for Review' },
  { value: TASK_STATUS.COMPLETED, label: 'Completed' },
];

export const PRIORITY_OPTIONS = [
  { value: TASK_PRIORITY.LOW, label: 'Low' },
  { value: TASK_PRIORITY.MEDIUM, label: 'Medium' },
  { value: TASK_PRIORITY.HIGH, label: 'High' },
];

export const BLOCKER_STATUS = {
  OPEN: 'OPEN',
  RESOLVED: 'RESOLVED',
};

export const WORKPULSE_MOODS = [
  { value: 'ON_TRACK', label: 'On Track', color: '#059669' },
  { value: 'FOCUSED', label: 'Deep Focus', color: '#4f46e5' },
  { value: 'SLOW', label: 'Needs Help', color: '#d97706' },
];

export const WORKLOAD_THRESHOLD_HIGH = 3;

export const AVATAR_GRADIENTS = [
  'linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%)',
  'linear-gradient(135deg, #0ea5e9 0%, #6366f1 100%)',
  'linear-gradient(135deg, #10b981 0%, #0d9488 100%)',
  'linear-gradient(135deg, #f59e0b 0%, #ef4444 100%)',
  'linear-gradient(135deg, #8b5cf6 0%, #ec4899 100%)',
];
