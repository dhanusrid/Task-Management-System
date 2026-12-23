import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  FiCalendar,
  FiEye,
  FiInbox,
  FiMail,
  FiPlus,
  FiSearch,
  FiUsers,
  FiX,
} from 'react-icons/fi';
import Avatar from '../../components/Avatar';
import { PriorityBadge, StatusBadge } from '../../components/Badge';
import EmptyState from '../../components/EmptyState';
import ProgressBar from '../../components/ProgressBar';
import { useTasks } from '../../hooks/useTasks';
import { TASK_STATUS } from '../../utils/constants';
import { formatDate, isOverdue } from '../../utils/formatters';

export default function EmployeesPage() {
  const { employees, tasks } = useTasks();

  const [search, setSearch] = useState('');
  const [workloadFilter, setWorkloadFilter] = useState('ALL');
  const [departmentFilter, setDepartmentFilter] = useState('ALL');
  const [selectedEmployee, setSelectedEmployee] = useState(null);

  useEffect(() => {
    if (!selectedEmployee) return;
    const onKey = (e) => {
      if (e.key === 'Escape') setSelectedEmployee(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [selectedEmployee]);

  const departments = useMemo(() => {
    return Array.from(new Set(employees.map((e) => e.department).filter(Boolean))).sort();
  }, [employees]);

  const employeeCards = useMemo(() => {
    return employees.map((emp) => {
      const assigned = tasks.filter((t) => t.assignedTo === emp.id);
      const completed = assigned.filter((t) => t.status === TASK_STATUS.COMPLETED).length;
      const pending = assigned.filter((t) => t.status === TASK_STATUS.PENDING).length;
      const inProgress = assigned.filter((t) => t.status === TASK_STATUS.IN_PROGRESS).length;
      const progress = assigned.length > 0 ? Math.round((completed / assigned.length) * 100) : 0;

      return {
        ...emp,
        tasks: assigned,
        totalAssigned: assigned.length,
        completed,
        pending,
        inProgress,
        progress,
      };
    });
  }, [employees, tasks]);

  const filteredEmployees = useMemo(() => {
    const q = search.trim().toLowerCase();
    return employeeCards.filter((emp) => {
      if (departmentFilter !== 'ALL' && emp.department !== departmentFilter) return false;
      if (workloadFilter === 'WITH_TASKS' && emp.totalAssigned === 0) return false;
      if (workloadFilter === 'PENDING' && emp.pending === 0) return false;
      if (workloadFilter === 'IN_PROGRESS' && emp.inProgress === 0) return false;
      if (workloadFilter === 'HIGH_PROGRESS' && emp.progress < 70) return false;
      if (workloadFilter === 'NO_TASKS' && emp.totalAssigned > 0) return false;

      if (q) {
        const hay = `${emp.id} ${emp.name} ${emp.email} ${emp.department}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [employeeCards, search, workloadFilter, departmentFilter]);

  const activeModalEmployee = useMemo(() => {
    if (!selectedEmployee) return null;
    return employeeCards.find((e) => e.id === selectedEmployee.id) || null;
  }, [selectedEmployee, employeeCards]);

  const clearFilters = () => {
    setSearch('');
    setWorkloadFilter('ALL');
    setDepartmentFilter('ALL');
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h2 className="page-title">Team Directory</h2>
          <p className="page-subtitle">
            Showing {filteredEmployees.length} of {employees.length} employees • Search, filter,
            and inspect assigned task progress.
          </p>
        </div>
        <span className="badge badge-in_progress" style={{ fontSize: 12.5, padding: '8px 14px' }}>
          <FiUsers /> {employees.length} Active Employees
        </span>
      </div>

      {/* Search & Filter Toolbar */}
      <div className="card" style={{ marginBottom: 22 }}>
        <div className="filter-toolbar" style={{ borderBottom: 'none' }}>
          <div className="filter-group">
            <div className="filter-search">
              <FiSearch />
              <input
                type="text"
                placeholder="Search by name, ID, or email..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                aria-label="Search employees"
              />
            </div>

            <select
              className="filter-select"
              value={workloadFilter}
              onChange={(e) => setWorkloadFilter(e.target.value)}
              aria-label="Filter employees by task status"
            >
              <option value="ALL">All Employees</option>
              <option value="WITH_TASKS">With Assigned Tasks</option>
              <option value="PENDING">Has Pending Tasks</option>
              <option value="IN_PROGRESS">Has In Progress Tasks</option>
              <option value="HIGH_PROGRESS">High Progress (70%+)</option>
              <option value="NO_TASKS">No Tasks Assigned</option>
            </select>

            <select
              className="filter-select"
              value={departmentFilter}
              onChange={(e) => setDepartmentFilter(e.target.value)}
              aria-label="Filter employees by department"
            >
              <option value="ALL">All Departments</option>
              {departments.map((dept) => (
                <option key={dept} value={dept}>
                  {dept}
                </option>
              ))}
            </select>
          </div>

          {(search || workloadFilter !== 'ALL' || departmentFilter !== 'ALL') && (
            <button type="button" className="btn btn-ghost btn-sm" onClick={clearFilters}>
              Reset Filters
            </button>
          )}
        </div>
      </div>

      {filteredEmployees.length === 0 ? (
        <div className="card">
          <EmptyState
            icon={<FiInbox />}
            title="No employees match your filter"
            description="Try a different name, ID, department, or workload filter."
            action={
              <button type="button" className="btn btn-soft-indigo btn-sm" onClick={clearFilters}>
                Show All Employees
              </button>
            }
          />
        </div>
      ) : (
        <div className="employees-grid">
          {filteredEmployees.map((emp) => (
            <div key={emp.id} className="card card-hover employee-card animate-fade-up">
              <div className="employee-card-banner">
                <span className="employee-card-id">{emp.id}</span>
              </div>

              <div className="employee-card-body">
                <div className="employee-card-avatar-wrap">
                  <Avatar name={emp.name} seed={emp.id} size="xl" />
                </div>

                <h3 className="employee-card-name">{emp.name}</h3>
                <div className="employee-card-role">
                  {emp.title} • {emp.department}
                </div>

                <div className="employee-card-email">
                  <FiMail />
                  <span>{emp.email}</span>
                </div>

                <div className="employee-metrics-grid-4">
                  <div className="employee-metric">
                    <div className="employee-metric-val">{emp.totalAssigned}</div>
                    <div className="employee-metric-label">Total</div>
                  </div>
                  <div className="employee-metric">
                    <div className="employee-metric-val amber">{emp.pending}</div>
                    <div className="employee-metric-label">Pending</div>
                  </div>
                  <div className="employee-metric">
                    <div className="employee-metric-val indigo">{emp.inProgress}</div>
                    <div className="employee-metric-label">Active</div>
                  </div>
                  <div className="employee-metric">
                    <div className="employee-metric-val emerald">{emp.completed}</div>
                    <div className="employee-metric-label">Done</div>
                  </div>
                </div>

                <div>
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      marginBottom: 7,
                      fontSize: 12.5,
                    }}
                  >
                    <span style={{ fontWeight: 600, color: 'var(--text-secondary)' }}>
                      Task Completion
                    </span>
                    <span
                      style={{
                        fontFamily: 'var(--font-display)',
                        fontWeight: 800,
                        color: emp.progress >= 70 ? 'var(--emerald-600)' : 'var(--indigo-600)',
                      }}
                    >
                      {emp.progress}%
                    </span>
                  </div>
                  <ProgressBar
                    value={emp.progress}
                    variant={emp.progress >= 70 ? 'emerald' : emp.progress >= 40 ? '' : 'amber'}
                  />
                </div>

                <div style={{ display: 'flex', gap: 10, marginTop: 16 }}>
                  <button
                    type="button"
                    className="btn btn-soft-indigo btn-sm"
                    style={{ flex: 1 }}
                    onClick={() => setSelectedEmployee(emp)}
                  >
                    <FiEye /> View Tasks ({emp.totalAssigned})
                  </button>
                  <Link
                    to={`/manager/tasks?employee=${emp.id}`}
                    className="btn btn-secondary btn-sm"
                  >
                    Filter Table
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Employee Task Details Modal */}
      {activeModalEmployee && (
        <div
          className="modal-backdrop"
          onClick={() => setSelectedEmployee(null)}
          role="dialog"
          aria-modal="true"
        >
          <div className="modal-card" style={{ maxWidth: 640 }} onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div style={{ display: 'flex', alignItems: 'center', gap: 13 }}>
                <Avatar
                  name={activeModalEmployee.name}
                  seed={activeModalEmployee.id}
                  size="lg"
                />
                <div>
                  <h2 className="modal-title">{activeModalEmployee.name}</h2>
                  <div style={{ fontSize: 12.5, color: 'var(--text-muted)', marginTop: 2 }}>
                    {activeModalEmployee.id} • {activeModalEmployee.email}
                  </div>
                </div>
              </div>
              <button
                type="button"
                className="btn-icon"
                onClick={() => setSelectedEmployee(null)}
                aria-label="Close"
              >
                <FiX />
              </button>
            </div>

            <div className="modal-body">
              <div className="employee-metrics-grid-4" style={{ marginTop: 0 }}>
                <div className="employee-metric">
                  <div className="employee-metric-val">{activeModalEmployee.totalAssigned}</div>
                  <div className="employee-metric-label">Assigned</div>
                </div>
                <div className="employee-metric">
                  <div className="employee-metric-val amber">{activeModalEmployee.pending}</div>
                  <div className="employee-metric-label">Pending</div>
                </div>
                <div className="employee-metric">
                  <div className="employee-metric-val indigo">{activeModalEmployee.inProgress}</div>
                  <div className="employee-metric-label">In Progress</div>
                </div>
                <div className="employee-metric">
                  <div className="employee-metric-val emerald">{activeModalEmployee.completed}</div>
                  <div className="employee-metric-label">Completed</div>
                </div>
              </div>

              {activeModalEmployee.tasks.length === 0 ? (
                <EmptyState
                  icon={<FiInbox />}
                  title="No tasks assigned yet"
                  description={`Assign a task to ${activeModalEmployee.name} from the Create Task page.`}
                  action={
                    <Link
                      to="/manager/create-task"
                      className="btn btn-primary btn-sm"
                      onClick={() => setSelectedEmployee(null)}
                    >
                      <FiPlus /> Create Task
                    </Link>
                  }
                />
              ) : (
                <div className="recent-task-list" style={{ marginTop: 14 }}>
                  {activeModalEmployee.tasks.map((task) => {
                    const overdue = isOverdue(task.dueDate, task.status);
                    return (
                      <div key={task.id} className="recent-task-item" style={{ cursor: 'default' }}>
                        <div className="recent-task-main">
                          <div className="recent-task-title">{task.title}</div>
                          <div className="recent-task-meta">
                            <span className="task-id-pill">{task.id}</span>
                            <span
                              className={overdue ? 'overdue-text' : ''}
                              style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}
                            >
                              <FiCalendar /> {formatDate(task.dueDate)}
                              {overdue && ' (Overdue)'}
                            </span>
                          </div>
                        </div>
                        <div className="recent-task-right">
                          <PriorityBadge priority={task.priority} />
                          <StatusBadge status={task.status} />
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="modal-footer">
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => setSelectedEmployee(null)}
              >
                Close
              </button>
              <Link
                to={`/manager/tasks?employee=${activeModalEmployee.id}`}
                className="btn btn-primary"
                onClick={() => setSelectedEmployee(null)}
              >
                Open in All Tasks
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
