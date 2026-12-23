import { STORAGE_KEYS } from './storageKeys';
import { ensureInitialized, getUserById } from './userService';

function readTasks() {
  ensureInitialized();
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.TASKS);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveTasks(tasks) {
  localStorage.setItem(STORAGE_KEYS.TASKS, JSON.stringify(tasks));
}

function generateTaskId(existingTasks) {
  let maxNum = 100;
  for (const task of existingTasks) {
    const match = /^TF-(\d+)$/.exec(task.id);
    if (match) {
      const n = Number(match[1]);
      if (n > maxNum) maxNum = n;
    }
  }
  return `TF-${maxNum + 1}`;
}

export function getAllTasks() {
  return readTasks();
}

export function getTasksByEmployee(employeeId) {
  return readTasks().filter((t) => t.assignedTo === employeeId);
}

export function createTask(payload) {
  const tasks = readTasks();
  const now = new Date().toISOString();
  const assignedUser = getUserById(payload.assignedTo);
  const newTask = {
    id: generateTaskId(tasks),
    title: payload.title.trim(),
    description: payload.description.trim(),
    assignedTo: payload.assignedTo,
    assignedToName: payload.assignedToName || assignedUser?.name || payload.assignedTo,
    priority: payload.priority,
    dueDate: payload.dueDate,
    status: payload.status,
    createdAt: now,
    updatedAt: now,
  };
  const updated = [newTask, ...tasks];
  saveTasks(updated);
  return newTask;
}

export function updateTask(taskId, updates) {
  const tasks = readTasks();
  let updatedTask = null;
  const resolvedName =
    updates.assignedTo !== undefined
      ? updates.assignedToName || getUserById(updates.assignedTo)?.name || updates.assignedTo
      : updates.assignedToName;
  const nextTasks = tasks.map((task) => {
    if (task.id !== taskId) return task;
    updatedTask = {
      ...task,
      ...updates,
      ...(resolvedName !== undefined ? { assignedToName: resolvedName } : {}),
      updatedAt: new Date().toISOString(),
    };
    return updatedTask;
  });
  saveTasks(nextTasks);
  return updatedTask;
}

export function updateTaskStatus(taskId, status) {
  return updateTask(taskId, { status });
}

export function submitTaskForReview(taskId, submissionNote) {
  return updateTask(taskId, {
    status: 'SUBMITTED_FOR_REVIEW',
    submissionNote: (submissionNote || '').trim(),
    submittedAt: new Date().toISOString(),
  });
}

export function approveTask(taskId, reviewFeedback = '', reviewedBy = 'Manager') {
  return updateTask(taskId, {
    status: 'COMPLETED',
    reviewFeedback: reviewFeedback.trim() || 'Approved and verified.',
    reviewedAt: new Date().toISOString(),
    reviewedBy,
  });
}

export function requestTaskChanges(taskId, reviewFeedback = '', reviewedBy = 'Manager') {
  return updateTask(taskId, {
    status: 'IN_PROGRESS',
    reviewFeedback: reviewFeedback.trim() || 'Please revise and resubmit for review.',
    reviewedAt: new Date().toISOString(),
    reviewedBy,
  });
}

export function deleteTask(taskId) {
  const tasks = readTasks();
  const nextTasks = tasks.filter((task) => task.id !== taskId);
  saveTasks(nextTasks);
  return nextTasks;
}
