import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  FiArrowUp,
  FiArrowDown,
  FiCalendar,
  FiEdit2,
  FiEye,
  FiInbox,
  FiPlus,
  FiSearch,
  FiTrash2,
} from 'react-icons/fi';
import Avatar from '../../components/Avatar';
import { PriorityBadge, StatusBadge } from '../../components/Badge';
import ConfirmModal from '../../components/ConfirmModal';
import DeadlinePill from '../../components/DeadlinePill';
import EmptyState from '../../components/EmptyState';
import TaskDetailModal from '../../components/TaskDetailModal';
import TaskEditModal from '../../components/TaskEditModal';
import { useTasks } from '../../hooks/useTasks';
import { useToast } from '../../hooks/useToast';
import { PRIORITY_OPTIONS, STATUS_OPTIONS } from '../../utils/constants';
import { formatDate, isOverdue } from '../../utils/formatters';

export default function AllTasksPage() {
  const { tasks, employees, employeeMap, editTask, removeTask } = useTasks();
  const { showToast } = useToast();
  const [searchParams] = useSearchParams();

  const [search, setSearch] = useState(searchParams.get('q') || '');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [priorityFilter, setPriorityFilter] = useState('ALL');
  const [employeeFilter, setEmployeeFilter] = useState(searchParams.get('employee') || 'ALL');
  const [sortOrder, setSortOrder] = useState('asc');

  const [viewingTask, setViewingTask] = useState(null);
  const [editingTask, setEditingTask] = useState(null);
  const [deletingTask, setDeletingTask] = useState(null);

  useEffect(() => {
    const q = searchParams.get('q');
    const empParam = searchParams.get('employee');
    if (q !== null) setSearch(q);
    if (empParam !== null) setEmployeeFilter(empParam);
  }, [searchParams]);

  const filteredTasks = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = tasks.filter((task) => {
      if (statusFilter !== 'ALL' && task.status !== statusFilter) return false;
      if (priorityFilter !== 'ALL' && task.priority !== priorityFilter) return false;
      if (employeeFilter !== 'ALL' && task.assignedTo !== employeeFilter) return false;
      if (q) {
        const emp = employeeMap[task.assignedTo];
        const haystack = [
          task.id,
          task.title,
          task.description,
          task.assignedTo,
          task.assignedToName || '',
          emp?.name || '',
        ]
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });

    return list.sort((a, b) => {
      const dateA = new Date(a.dueDate || '2099-12-31').getTime();
      const dateB = new Date(b.dueDate || '2099-12-31').getTime();
      return sortOrder === 'asc' ? dateA - dateB : dateB - dateA;
    });
  }, [tasks, search, statusFilter, priorityFilter, employeeFilter, sortOrder, employeeMap]);

  const handleSaveEdit = (taskId, updates) => {
    editTask(taskId, updates);
    setEditingTask(null);
    showToast({
      title: 'Task Updated',
      message: `${taskId} has been updated.`,
      type: 'success',
    });
  };

  const handleConfirmDelete = () => {
    if (!deletingTask) return;
    removeTask(deletingTask.id);
    showToast({
      title: 'Task Deleted',
      message: `${deletingTask.id} was removed.`,
      type: 'warning',
    });
    setDeletingTask(null);
  };

  const clearFilters = () => {
    setSearch('');
    setStatusFilter('ALL');
    setPriorityFilter('ALL');
    setEmployeeFilter('ALL');
    setSortOrder('asc');
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h2 className="page-title">All Tasks</h2>
          <p className="page-subtitle">
            Showing {filteredTasks.length} of {tasks.length} total tasks across your organization.
          </p>
        </div>
        <Link to="/manager/create-task" className="btn btn-primary">
          <FiPlus /> Create Task
        </Link>
      </div>

      <div className="card animate-fade-up">
        <div className="filter-toolbar">
          <div className="filter-group">
            <div className="filter-search">
              <FiSearch />
              <input
                type="text"
                placeholder="Search by ID, title, or employee..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                aria-label="Search tasks"
              />
            </div>

            <select
              className="filter-select"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              aria-label="Filter by status"
            >
              <option value="ALL">All Statuses</option>
              {STATUS_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>

            <select
              className="filter-select"
              value={priorityFilter}
              onChange={(e) => setPriorityFilter(e.target.value)}
              aria-label="Filter by priority"
            >
              <option value="ALL">All Priorities</option>
              {PRIORITY_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>

            <select
              className="filter-select"
              value={employeeFilter}
              onChange={(e) => setEmployeeFilter(e.target.value)}
              aria-label="Filter by employee"
            >
              <option value="ALL">All Employees ({employees.length})</option>
              {employees.map((emp) => (
                <option key={emp.id} value={emp.id}>
                  {emp.name} ({emp.id})
                </option>
              ))}
            </select>
          </div>

          <div className="filter-group">
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => setSortOrder((prev) => (prev === 'asc' ? 'desc' : 'asc'))}
            >
              <FiCalendar />
              Due Date
              {sortOrder === 'asc' ? <FiArrowUp /> : <FiArrowDown />}
            </button>
            {(search || statusFilter !== 'ALL' || priorityFilter !== 'ALL' || employeeFilter !== 'ALL') && (
              <button type="button" className="btn btn-ghost btn-sm" onClick={clearFilters}>
                Reset
              </button>
            )}
          </div>
        </div>

        {filteredTasks.length === 0 ? (
          <EmptyState
            icon={<FiInbox />}
            title="No matching tasks found"
            description="Try adjusting your search query or filters, or create a new task."
            action={
              <button type="button" className="btn btn-soft-indigo btn-sm" onClick={clearFilters}>
                Clear Filters
              </button>
            }
          />
        ) : (
          <div className="table-responsive">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Task ID</th>
                  <th>Task Title</th>
                  <th>Employee</th>
                  <th>Priority</th>
                  <th>Due Date</th>
                  <th>Status</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredTasks.map((task) => {
                  const emp = employeeMap[task.assignedTo];
                  const displayName = task.assignedToName || emp?.name || task.assignedTo;
                  const overdue = isOverdue(task.dueDate, task.status);
                  return (
                    <tr key={task.id}>
                      <td>
                        <span className="task-id-pill">{task.id}</span>
                      </td>
                      <td>
                        <div className="table-task-title">{task.title}</div>
                        <div className="table-task-desc">{task.description}</div>
                      </td>
                      <td>
                        <div className="table-employee-cell">
                          <Avatar name={displayName} seed={task.assignedTo} size="sm" />
                          <div>
                            <div style={{ fontWeight: 600 }}>{displayName}</div>
                            <div style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>
                              {task.assignedTo}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td>
                        <PriorityBadge priority={task.priority} />
                      </td>
                      <td>
                        <div className={overdue ? 'overdue-text' : ''} style={{ marginBottom: 4 }}>
                          {formatDate(task.dueDate)}
                        </div>
                        <DeadlinePill dueDate={task.dueDate} status={task.status} />
                      </td>
                      <td>
                        <StatusBadge status={task.status} />
                      </td>
                      <td>
                        <div className="table-actions" style={{ justifyContent: 'flex-end' }}>
                          <button
                            type="button"
                            className="btn-icon view"
                            title="View Details"
                            onClick={() => setViewingTask(task)}
                          >
                            <FiEye />
                          </button>
                          <button
                            type="button"
                            className="btn-icon edit"
                            title="Edit Task"
                            onClick={() => setEditingTask(task)}
                          >
                            <FiEdit2 />
                          </button>
                          <button
                            type="button"
                            className="btn-icon delete"
                            title="Delete Task"
                            onClick={() => setDeletingTask(task)}
                          >
                            <FiTrash2 />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <TaskDetailModal
        task={viewingTask}
        employee={viewingTask ? employeeMap[viewingTask.assignedTo] : null}
        onClose={() => setViewingTask(null)}
        onEdit={(task) => setEditingTask(task)}
      />

      <TaskEditModal
        task={editingTask}
        employees={employees}
        onClose={() => setEditingTask(null)}
        onSave={handleSaveEdit}
      />

      <ConfirmModal
        isOpen={Boolean(deletingTask)}
        title="Delete Task"
        message={
          deletingTask
            ? `Are you sure you want to permanently delete "${deletingTask.title}" (${deletingTask.id})?`
            : ''
        }
        confirmLabel="Delete Task"
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeletingTask(null)}
      />
    </div>
  );
}
