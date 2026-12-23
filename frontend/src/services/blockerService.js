import { STORAGE_KEYS } from './storageKeys';
import { BLOCKER_STATUS, TASK_PRIORITY } from '../utils/constants';

const SEED_BLOCKERS = [
  {
    id: 'BL-101',
    taskId: 'TF-106',
    taskTitle: 'Optimize LocalStorage Sync Performance',
    employeeId: 'emp06',
    employeeName: 'Kavin',
    title: 'Unclear retention limit for WorkPulse history',
    description:
      'Need confirmation on how many daily WorkPulse entries should be cached per employee before archiving older records.',
    severity: TASK_PRIORITY.MEDIUM,
    status: BLOCKER_STATUS.OPEN,
    resolutionNote: '',
    createdAt: new Date(Date.now() - 86400000 * 0.8).toISOString(),
    resolvedAt: null,
  },
  {
    id: 'BL-102',
    taskId: 'TF-101',
    taskTitle: 'Design Q1 Product Roadmap Deck',
    employeeId: 'emp02',
    employeeName: 'Santhiya',
    title: 'Awaiting final Q1 milestone dates',
    description:
      'Need final sign-off on the February release window so the roadmap timeline matches leadership expectations.',
    severity: TASK_PRIORITY.HIGH,
    status: BLOCKER_STATUS.OPEN,
    resolutionNote: '',
    createdAt: new Date(Date.now() - 86400000 * 1.4).toISOString(),
    resolvedAt: null,
  },
];

function readBlockers() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.BLOCKERS);
    if (!raw) {
      localStorage.setItem(STORAGE_KEYS.BLOCKERS, JSON.stringify(SEED_BLOCKERS));
      return SEED_BLOCKERS;
    }
    return JSON.parse(raw);
  } catch {
    return [];
  }
}

function saveBlockers(blockers) {
  localStorage.setItem(STORAGE_KEYS.BLOCKERS, JSON.stringify(blockers));
}

export function getAllBlockers() {
  return [...readBlockers()].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
}

export function createBlocker(payload) {
  const blockers = readBlockers();
  let maxNum = 100;
  for (const b of blockers) {
    const m = /^BL-(\d+)$/.exec(b.id);
    if (m && Number(m[1]) > maxNum) maxNum = Number(m[1]);
  }
  const newBlocker = {
    id: `BL-${maxNum + 1}`,
    taskId: payload.taskId || '',
    taskTitle: payload.taskTitle || '',
    employeeId: payload.employeeId,
    employeeName: payload.employeeName,
    title: payload.title.trim(),
    description: payload.description.trim(),
    severity: payload.severity || TASK_PRIORITY.MEDIUM,
    status: BLOCKER_STATUS.OPEN,
    resolutionNote: '',
    createdAt: new Date().toISOString(),
    resolvedAt: null,
  };
  saveBlockers([newBlocker, ...blockers]);
  return newBlocker;
}

export function resolveBlocker(blockerId, resolutionNote = '') {
  const blockers = readBlockers();
  let updated = null;
  const next = blockers.map((b) => {
    if (b.id !== blockerId) return b;
    updated = {
      ...b,
      status: BLOCKER_STATUS.RESOLVED,
      resolutionNote: resolutionNote.trim() || 'Resolved by Manager.',
      resolvedAt: new Date().toISOString(),
    };
    return updated;
  });
  saveBlockers(next);
  return updated;
}
