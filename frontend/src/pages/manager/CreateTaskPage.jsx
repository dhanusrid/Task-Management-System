import { useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  FiAlertCircle,
  FiArrowLeft,
  FiCalendar,
  FiCheckCircle,
  FiFlag,
  FiPlusCircle,
  FiUser,
  FiZap,
} from 'react-icons/fi';
import { useTasks } from '../../hooks/useTasks';
import { useToast } from '../../hooks/useToast';
import {
  PRIORITY_OPTIONS,
  STATUS_OPTIONS,
  TASK_PRIORITY,
  TASK_STATUS,
  WORKLOAD_THRESHOLD_HIGH,
} from '../../utils/constants';
import { getTodayInputValue } from '../../utils/formatters';

export default function CreateTaskPage() {
  const { employees, tasks, addTask } = useTasks();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const initialEmployee = searchParams.get('employee') || employees[0]?.id || '';

  const [form, setForm] = useState({
    title: '',
    description: '',
    assignedTo: initialEmployee,
    priority: TASK_PRIORITY.MEDIUM,
    dueDate: getTodayInputValue(3),
    status: TASK_STATUS.PENDING,
  });
  const [errors, setErrors] = useState({});

  const employeeLoadMap = useMemo(() => {
    const map = {};
    for (const emp of employees) {
      map[emp.id] = tasks.filter(
        (t) => t.assignedTo === emp.id && t.status !== TASK_STATUS.COMPLETED
      ).length;
    }
    return map;
  }, [employees, tasks]);

  const selectedLoad = form.assignedTo ? employeeLoadMap[form.assignedTo] || 0 : 0;
  const loadTone =
    selectedLoad >= WORKLOAD_THRESHOLD_HIGH
      ? 'high'
      : selectedLoad === 0
      ? 'available'
      : 'balanced';

  const lightestEmployee = useMemo(() => {
    if (employees.length === 0) return null;
    return [...employees].sort(
      (a, b) => (employeeLoadMap[a.id] || 0) - (employeeLoadMap[b.id] || 0)
    )[0];
  }, [employees, employeeLoadMap]);

  const updateField = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: '' }));
    }
  };

  const validate = () => {
    const next = {};
    if (!form.title.trim()) {
      next.title = 'Task title is required.';
    } else if (form.title.trim().length < 4) {
      next.title = 'Title must be at least 4 characters.';
    }

    if (!form.description.trim()) {
      next.description = 'Task description is required.';
    } else if (form.description.trim().length < 10) {
      next.description = 'Please provide at least 10 characters of context.';
    }

    if (!form.assignedTo) {
      next.assignedTo = 'Please select an employee.';
    }

    if (!form.dueDate) {
      next.dueDate = 'Please select a due date.';
    }

    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;

    const selectedEmployee = employees.find((emp) => emp.id === form.assignedTo);
    const created = addTask({
      ...form,
      assignedToName: selectedEmployee?.name || form.assignedTo,
    });
    showToast({
      title: 'Task Created Successfully',
      message: `${created.id} — "${created.title}" assigned to ${created.assignedToName}.`,
      type: 'success',
    });

    navigate('/manager/tasks');
  };

  const handleCancel = () => {
    navigate('/manager/overview');
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h2 className="page-title">Create New Task</h2>
          <p className="page-subtitle">
            Define deliverables, set priority and deadline, and assign to a team member.
          </p>
        </div>
        <button type="button" className="btn btn-secondary" onClick={() => navigate('/manager/tasks')}>
          <FiArrowLeft /> Back to All Tasks
        </button>
      </div>

      <div className="create-task-layout">
        <div className="card animate-fade-up">
          <div className="card-header">
            <div>
              <h3 className="card-title">Task Details</h3>
              <p className="card-subtitle">All fields marked with * are required</p>
            </div>
          </div>

          <form className="card-body" onSubmit={handleSubmit} noValidate>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
              <div className="form-group">
                <label className="form-label" htmlFor="task-title">
                  Task Title <span className="required">*</span>
                </label>
                <input
                  id="task-title"
                  type="text"
                  placeholder="e.g. Build Q2 Revenue Forecast Dashboard"
                  className={`form-control ${errors.title ? 'has-error' : ''}`}
                  value={form.title}
                  onChange={(e) => updateField('title', e.target.value)}
                />
                {errors.title && (
                  <span className="form-error">
                    <FiAlertCircle /> {errors.title}
                  </span>
                )}
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="task-desc">
                  Task Description <span className="required">*</span>
                </label>
                <textarea
                  id="task-desc"
                  rows={4}
                  placeholder="Outline the scope, acceptance criteria, and any helpful references..."
                  className={`form-control ${errors.description ? 'has-error' : ''}`}
                  value={form.description}
                  onChange={(e) => updateField('description', e.target.value)}
                />
                {errors.description ? (
                  <span className="form-error">
                    <FiAlertCircle /> {errors.description}
                  </span>
                ) : (
                  <span className="form-hint">
                    {form.description.trim().length} characters
                  </span>
                )}
              </div>

              <div className="form-grid-2">
                <div className="form-group">
                  <label className="form-label" htmlFor="task-employee">
                    <FiUser style={{ color: 'var(--indigo-500)' }} /> Assign Employee{' '}
                    <span className="required">*</span>
                  </label>
                  <select
                    id="task-employee"
                    className={`form-control ${errors.assignedTo ? 'has-error' : ''}`}
                    value={form.assignedTo}
                    onChange={(e) => updateField('assignedTo', e.target.value)}
                  >
                    <option value="">Select an employee</option>
                    {employees.map((emp) => (
                      <option key={emp.id} value={emp.id}>
                        {emp.name} — {emp.id} ({employeeLoadMap[emp.id] || 0} active)
                      </option>
                    ))}
                  </select>
                  {form.assignedTo && (
                    <div className={`workload-hint ${loadTone}`}>
                      <span>
                        <strong>{selectedLoad} active task{selectedLoad === 1 ? '' : 's'}</strong>
                        {loadTone === 'high'
                          ? ' — High workload!'
                          : loadTone === 'available'
                          ? ' — Available capacity'
                          : ' — Balanced load'}
                      </span>
                      {loadTone === 'high' && lightestEmployee && lightestEmployee.id !== form.assignedTo && (
                        <button
                          type="button"
                          className="btn btn-ghost btn-sm"
                          style={{ padding: '2px 6px', fontSize: 11.5, textDecoration: 'underline' }}
                          onClick={() => updateField('assignedTo', lightestEmployee.id)}
                        >
                          Use {lightestEmployee.name} ({employeeLoadMap[lightestEmployee.id] || 0})
                        </button>
                      )}
                    </div>
                  )}
                  {errors.assignedTo && (
                    <span className="form-error">
                      <FiAlertCircle /> {errors.assignedTo}
                    </span>
                  )}
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="task-priority">
                    <FiFlag style={{ color: 'var(--indigo-500)' }} /> Priority
                  </label>
                  <select
                    id="task-priority"
                    className="form-control"
                    value={form.priority}
                    onChange={(e) => updateField('priority', e.target.value)}
                  >
                    {PRIORITY_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="task-due">
                    <FiCalendar style={{ color: 'var(--indigo-500)' }} /> Due Date{' '}
                    <span className="required">*</span>
                  </label>
                  <input
                    id="task-due"
                    type="date"
                    className={`form-control ${errors.dueDate ? 'has-error' : ''}`}
                    value={form.dueDate}
                    onChange={(e) => updateField('dueDate', e.target.value)}
                  />
                  {errors.dueDate && (
                    <span className="form-error">
                      <FiAlertCircle /> {errors.dueDate}
                    </span>
                  )}
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="task-status">
                    <FiCheckCircle style={{ color: 'var(--indigo-500)' }} /> Initial Status
                  </label>
                  <select
                    id="task-status"
                    className="form-control"
                    value={form.status}
                    onChange={(e) => updateField('status', e.target.value)}
                  >
                    {STATUS_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="form-actions">
                <button type="button" className="btn btn-secondary" onClick={handleCancel}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary btn-lg">
                  <FiPlusCircle /> Create Task
                </button>
              </div>
            </div>
          </form>
        </div>

        {/* Side Tips Card */}
        <aside className="card tips-card animate-fade-up stagger-2">
          <div className="card-header">
            <div>
              <h3 className="card-title">Smart Delegation Tips</h3>
              <p className="card-subtitle" style={{ color: '#94a3b8' }}>
                Get faster turnarounds from your team
              </p>
            </div>
          </div>
          <div className="card-body">
            <div className="tips-list">
              <div className="tip-item">
                <span className="tip-icon">
                  <FiZap />
                </span>
                <span>
                  Use action-oriented titles so employees immediately understand the expected outcome.
                </span>
              </div>
              <div className="tip-item">
                <span className="tip-icon">
                  <FiFlag />
                </span>
                <span>
                  Reserve <strong>High</strong> priority for blockers and time-sensitive sprint deliverables.
                </span>
              </div>
              <div className="tip-item">
                <span className="tip-icon">
                  <FiCheckCircle />
                </span>
                <span>
                  Newly created tasks appear immediately in the assigned employee&apos;s workspace via LocalStorage sync.
                </span>
              </div>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
