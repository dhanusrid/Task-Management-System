import { STORAGE_KEYS } from './storageKeys';
import { getTodayInputValue } from '../utils/formatters';

const SEED_WORKPULSE = [
  {
    id: 'WP-101',
    employeeId: 'emp01',
    employeeName: 'Dhanusri',
    date: getTodayInputValue(0),
    summary: 'Completed responsive layout checks for analytics widgets and verified LocalStorage persistence.',
    taskId: 'TF-102',
    mood: 'ON_TRACK',
    progressPct: 100,
    createdAt: new Date(Date.now() - 3600000 * 3).toISOString(),
  },
  {
    id: 'WP-102',
    employeeId: 'emp02',
    employeeName: 'Santhiya',
    date: getTodayInputValue(0),
    summary: 'Finalized sprint roadmap deck slides and prepared review notes for manager verification.',
    taskId: 'TF-101',
    mood: 'FOCUSED',
    progressPct: 85,
    createdAt: new Date(Date.now() - 3600000 * 5).toISOString(),
  },
  {
    id: 'WP-103',
    employeeId: 'emp03',
    employeeName: 'Shree',
    date: getTodayInputValue(-1),
    summary: 'Tested mobile drawer gestures across iOS and Android viewports. Documented two minor padding tweaks.',
    taskId: 'TF-103',
    mood: 'ON_TRACK',
    progressPct: 65,
    createdAt: new Date(Date.now() - 86400000).toISOString(),
  },
  {
    id: 'WP-104',
    employeeId: 'emp06',
    employeeName: 'Kavin',
    date: getTodayInputValue(-1),
    summary: 'Benchmarked LocalStorage reads and identified redundant re-renders during bulk filter changes.',
    taskId: 'TF-106',
    mood: 'SLOW',
    progressPct: 40,
    createdAt: new Date(Date.now() - 86400000 * 1.2).toISOString(),
  },
];

function readEntries() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.WORKPULSE);
    if (!raw) {
      localStorage.setItem(STORAGE_KEYS.WORKPULSE, JSON.stringify(SEED_WORKPULSE));
      return SEED_WORKPULSE;
    }
    return JSON.parse(raw);
  } catch {
    return [];
  }
}

function saveEntries(entries) {
  localStorage.setItem(STORAGE_KEYS.WORKPULSE, JSON.stringify(entries));
}

export function getAllWorkPulseEntries() {
  return [...readEntries()].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
}

export function getWorkPulseByEmployee(employeeId) {
  return getAllWorkPulseEntries().filter((entry) => entry.employeeId === employeeId);
}

export function addWorkPulseEntry(payload) {
  const entries = readEntries();
  let maxNum = 100;
  for (const item of entries) {
    const m = /^WP-(\d+)$/.exec(item.id);
    if (m && Number(m[1]) > maxNum) maxNum = Number(m[1]);
  }
  const newEntry = {
    id: `WP-${maxNum + 1}`,
    employeeId: payload.employeeId,
    employeeName: payload.employeeName,
    date: payload.date || getTodayInputValue(0),
    summary: payload.summary.trim(),
    taskId: payload.taskId || '',
    mood: payload.mood || 'ON_TRACK',
    progressPct: Number(payload.progressPct ?? 50),
    createdAt: new Date().toISOString(),
  };
  saveEntries([newEntry, ...entries]);
  return newEntry;
}
