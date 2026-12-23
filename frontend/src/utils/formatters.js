import { AVATAR_GRADIENTS } from './constants';

export function formatDate(dateString) {
  if (!dateString) return '—';
  const date = new Date(dateString.includes('T') ? dateString : `${dateString}T00:00:00`);
  if (Number.isNaN(date.getTime())) return dateString;
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function formatDateTime(dateString) {
  if (!dateString) return '—';
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return dateString;
  return date.toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

export function formatHeaderDate(date = new Date()) {
  return date.toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });
}

export function isOverdue(dueDate, status) {
  if (!dueDate || status === 'COMPLETED') return false;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const due = new Date(`${dueDate}T00:00:00`);
  return due < today;
}

export function getDeadlineInfo(dueDate, status) {
  if (status === 'COMPLETED') {
    return { daysRemaining: null, label: 'Completed', tone: 'done', isUrgent: false };
  }
  if (!dueDate) {
    return { daysRemaining: null, label: 'No due date', tone: 'normal', isUrgent: false };
  }
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const due = new Date(`${dueDate}T00:00:00`);
  const diffDays = Math.round((due.getTime() - today.getTime()) / 86400000);

  if (diffDays < 0) {
    const abs = Math.abs(diffDays);
    return {
      daysRemaining: diffDays,
      label: `${abs}d overdue`,
      tone: 'overdue',
      isUrgent: true,
    };
  }
  if (diffDays === 0) {
    return { daysRemaining: 0, label: 'Due today', tone: 'urgent', isUrgent: true };
  }
  if (diffDays <= 2) {
    return {
      daysRemaining: diffDays,
      label: `${diffDays}d left`,
      tone: 'urgent',
      isUrgent: true,
    };
  }
  if (diffDays <= 5) {
    return {
      daysRemaining: diffDays,
      label: `${diffDays}d left`,
      tone: 'soon',
      isUrgent: false,
    };
  }
  return {
    daysRemaining: diffDays,
    label: `${diffDays}d left`,
    tone: 'normal',
    isUrgent: false,
  };
}

export function getInitials(name = '') {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'TF';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export function getAvatarGradient(seed = '') {
  let hash = 0;
  for (let i = 0; i < seed.length; i += 1) {
    hash = seed.charCodeAt(i) + ((hash << 5) - hash);
  }
  const index = Math.abs(hash) % AVATAR_GRADIENTS.length;
  return AVATAR_GRADIENTS[index];
}

export function getTodayInputValue(offsetDays = 0) {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}
