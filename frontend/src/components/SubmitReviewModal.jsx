import { useEffect, useState } from 'react';
import { FiAlertCircle, FiSend, FiX } from 'react-icons/fi';

export default function SubmitReviewModal({ task, onClose, onSubmit }) {
  const [note, setNote] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (task) {
      setNote(task.submissionNote || '');
      setError('');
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

  const handleSubmit = (e) => {
    e.preventDefault();
    if (note.trim().length < 8) {
      setError('Please add a brief completion note (at least 8 characters).');
      return;
    }
    onSubmit(task.id, note.trim());
  };

  return (
    <div className="modal-backdrop" onClick={onClose} role="dialog" aria-modal="true">
      <div className="modal-card sm" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div>
            <span className="task-id-pill" style={{ marginBottom: 6, display: 'inline-block' }}>
              {task.id}
            </span>
            <h2 className="modal-title">Submit for Verification</h2>
          </div>
          <button type="button" className="btn-icon" onClick={onClose} aria-label="Close">
            <FiX />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="modal-body" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div style={{ fontSize: 13.5, fontWeight: 600, color: 'var(--text-primary)' }}>
              {task.title}
            </div>
            <p style={{ fontSize: 13, color: 'var(--text-muted)', lineHeight: 1.5 }}>
              Your task will move to <strong>Submitted for Review</strong>. Your manager will
              either approve it as Completed or request changes.
            </p>
            <div className="form-group">
              <label className="form-label" htmlFor="completion-note">
                Completion Note <span className="required">*</span>
              </label>
              <textarea
                id="completion-note"
                rows={4}
                className={`form-control ${error ? 'has-error' : ''}`}
                placeholder="Summarize what you completed, key checks done, or links to review..."
                value={note}
                onChange={(e) => {
                  setNote(e.target.value);
                  if (error) setError('');
                }}
              />
              {error && (
                <span className="form-error">
                  <FiAlertCircle /> {error}
                </span>
              )}
            </div>
          </div>

          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary">
              <FiSend /> Submit for Review
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
