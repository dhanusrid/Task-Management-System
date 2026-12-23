import { useEffect, useState } from 'react';
import { FiAlertCircle, FiSave, FiX } from 'react-icons/fi';
import { PRIORITY_OPTIONS, STATUS_OPTIONS } from '../utils/constants';

export default function TaskEditModal({ task, employees, onClose, onSave }) {
  const [form, setForm] = useState({
    title: '',
    description: '',
    assignedTo: '',
    priority: 'MEDIUM',
    dueDate: '',
    status: 'PENDING',
  });
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (task) {
      setForm({
        title: task.title || '',
        description: task.description || '',
        assignedTo: task.assignedTo || '',
        priority: task.priority || 'MEDIUM',
        dueDate: task.dueDate || '',
        status: task.status || 'PENDING',
      });
      setErrors({});
    }
  }, [task]);

  useEffect(() => {
    if (!task) return;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [task, onClose]);

  if (!task) return null;

  const validate = () => {
    const next = {};
    if (!form.title.trim()) next.title = 'Task title is required.';
    if (!form.description.trim()) next.description = 'Description is required.';
    if (!form.assignedTo) next.assignedTo = 'Please assign an employee.';
    if (!form.dueDate) next.dueDate = 'Due date is required.';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;
    const selectedEmp = employees.find((emp) => emp.id === form.assignedTo);
    onSave(task.id, {
      ...form,
      title: form.title.trim(),
      description: form.description.trim(),
      assignedToName: selectedEmp?.name || form.assignedTo,
    });
  };

  return (
    <div className="modal-backdrop" onClick={onClose} role="dialog" aria-modal="true">
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div>
            <span className="task-id-pill" style={{ marginBottom: 6, display: 'inline-block' }}>
              {task.id}
            </span>
            <h2 className="modal-title">Edit Task</h2>
          </div>
          <button type="button" className="btn-icon" onClick={onClose} aria-label="Close">
            <FiX />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="modal-body" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div className="form-group">
              <label className="form-label" htmlFor="edit-title">
                Task Title <span className="required">*</span>
              </label>
              <input
                id="edit-title"
                type="text"
                className={`form-control ${errors.title ? 'has-error' : ''}`}
                value={form.title}
                onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
              />
              {errors.title && (
                <span className="form-error">
                  <FiAlertCircle /> {errors.title}
                </span>
              )}
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="edit-desc">
                Description <span className="required">*</span>
              </label>
              <textarea
                id="edit-desc"
                rows={3}
                className={`form-control ${errors.description ? 'has-error' : ''}`}
                value={form.description}
                onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
              />
              {errors.description && (
                <span className="form-error">
                  <FiAlertCircle /> {errors.description}
                </span>
              )}
            </div>

            <div className="form-grid-2">
              <div className="form-group">
                <label className="form-label" htmlFor="edit-emp">
                  Assign Employee <span className="required">*</span>
                </label>
                <select
                  id="edit-emp"
                  className={`form-control ${errors.assignedTo ? 'has-error' : ''}`}
                  value={form.assignedTo}
                  onChange={(e) => setForm((p) => ({ ...p, assignedTo: e.target.value }))}
                >
                  {employees.map((emp) => (
                    <option key={emp.id} value={emp.id}>
                      {emp.name} ({emp.id})
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="edit-due">
                  Due Date <span className="required">*</span>
                </label>
                <input
                  id="edit-due"
                  type="date"
                  className={`form-control ${errors.dueDate ? 'has-error' : ''}`}
                  value={form.dueDate}
                  onChange={(e) => setForm((p) => ({ ...p, dueDate: e.target.value }))}
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="edit-priority">
                  Priority
                </label>
                <select
                  id="edit-priority"
                  className="form-control"
                  value={form.priority}
                  onChange={(e) => setForm((p) => ({ ...p, priority: e.target.value }))}
                >
                  {PRIORITY_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="edit-status">
                  Status
                </label>
                <select
                  id="edit-status"
                  className="form-control"
                  value={form.status}
                  onChange={(e) => setForm((p) => ({ ...p, status: e.target.value }))}
                >
                  {STATUS_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary">
              <FiSave /> Save Changes
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
