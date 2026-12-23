import { createContext, useCallback, useEffect, useMemo, useState } from 'react';
import {
  approveTask as approveTaskService,
  createTask as createTaskService,
  deleteTask as deleteTaskService,
  getAllTasks,
  requestTaskChanges as requestTaskChangesService,
  submitTaskForReview as submitTaskForReviewService,
  updateTask as updateTaskService,
  updateTaskStatus as updateTaskStatusService,
} from '../services/taskService';
import {
  addWorkPulseEntry as addWorkPulseEntryService,
  getAllWorkPulseEntries,
} from '../services/workpulseService';
import {
  createBlocker as createBlockerService,
  getAllBlockers,
  resolveBlocker as resolveBlockerService,
} from '../services/blockerService';
import { getEmployees } from '../services/userService';
import { STORAGE_KEYS } from '../services/storageKeys';

export const TaskContext = createContext(null);

export function TaskProvider({ children }) {
  const [tasks, setTasks] = useState(() => getAllTasks());
  const [employees, setEmployees] = useState(() => getEmployees());
  const [workpulseEntries, setWorkpulseEntries] = useState(() => getAllWorkPulseEntries());
  const [blockers, setBlockers] = useState(() => getAllBlockers());

  const refreshData = useCallback(() => {
    setTasks(getAllTasks());
    setEmployees(getEmployees());
    setWorkpulseEntries(getAllWorkPulseEntries());
    setBlockers(getAllBlockers());
  }, []);

  useEffect(() => {
    const handleStorage = (event) => {
      if (
        event.key === STORAGE_KEYS.TASKS ||
        event.key === STORAGE_KEYS.USERS ||
        event.key === STORAGE_KEYS.WORKPULSE ||
        event.key === STORAGE_KEYS.BLOCKERS
      ) {
        refreshData();
      }
    };
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, [refreshData]);

  const addTask = useCallback((payload) => {
    const created = createTaskService(payload);
    setTasks(getAllTasks());
    return created;
  }, []);

  const editTask = useCallback((taskId, updates) => {
    const updated = updateTaskService(taskId, updates);
    setTasks(getAllTasks());
    return updated;
  }, []);

  const changeTaskStatus = useCallback((taskId, status) => {
    const updated = updateTaskStatusService(taskId, status);
    setTasks(getAllTasks());
    return updated;
  }, []);

  const submitForReview = useCallback((taskId, submissionNote) => {
    const updated = submitTaskForReviewService(taskId, submissionNote);
    setTasks(getAllTasks());
    return updated;
  }, []);

  const approveReview = useCallback((taskId, feedback, reviewer) => {
    const updated = approveTaskService(taskId, feedback, reviewer);
    setTasks(getAllTasks());
    return updated;
  }, []);

  const requestChanges = useCallback((taskId, feedback, reviewer) => {
    const updated = requestTaskChangesService(taskId, feedback, reviewer);
    setTasks(getAllTasks());
    return updated;
  }, []);

  const removeTask = useCallback((taskId) => {
    deleteTaskService(taskId);
    setTasks(getAllTasks());
  }, []);

  const addWorkPulse = useCallback((payload) => {
    const entry = addWorkPulseEntryService(payload);
    setWorkpulseEntries(getAllWorkPulseEntries());
    return entry;
  }, []);

  const reportBlocker = useCallback((payload) => {
    const created = createBlockerService(payload);
    setBlockers(getAllBlockers());
    return created;
  }, []);

  const markBlockerResolved = useCallback((blockerId, note) => {
    const resolved = resolveBlockerService(blockerId, note);
    setBlockers(getAllBlockers());
    return resolved;
  }, []);

  const employeeMap = useMemo(() => {
    const map = {};
    for (const emp of employees) {
      map[emp.id] = emp;
    }
    return map;
  }, [employees]);

  const value = useMemo(
    () => ({
      tasks,
      employees,
      employeeMap,
      workpulseEntries,
      blockers,
      addTask,
      editTask,
      changeTaskStatus,
      submitForReview,
      approveReview,
      requestChanges,
      removeTask,
      addWorkPulse,
      reportBlocker,
      markBlockerResolved,
      refreshData,
    }),
    [
      tasks,
      employees,
      employeeMap,
      workpulseEntries,
      blockers,
      addTask,
      editTask,
      changeTaskStatus,
      submitForReview,
      approveReview,
      requestChanges,
      removeTask,
      addWorkPulse,
      reportBlocker,
      markBlockerResolved,
      refreshData,
    ]
  );

  return <TaskContext.Provider value={value}>{children}</TaskContext.Provider>;
}
