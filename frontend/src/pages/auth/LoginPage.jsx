import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import {
  FiAlertCircle,
  FiArrowRight,
  FiBriefcase,
  FiCheckCircle,
  FiClock,
  FiEye,
  FiEyeOff,
  FiLayers,
  FiLock,
  FiShield,
  FiTrendingUp,
  FiUser,
  FiZap,
} from 'react-icons/fi';
import { useAuth } from '../../hooks/useAuth';
import { useToast } from '../../hooks/useToast';
import { ROLES } from '../../utils/constants';

const DEMO_ACCOUNTS = [
  { role: ROLES.MANAGER, label: 'Manager (Aarav Mehta)', id: 'manager01', pwd: 'manager123' },
  { role: ROLES.EMPLOYEE, label: 'Employee 1 (Dhanusri)', id: 'emp01', pwd: 'emp123' },
  { role: ROLES.EMPLOYEE, label: 'Employee 2 (Santhiya)', id: 'emp02', pwd: 'emp123' },
];

export default function LoginPage() {
  const { user, isAuthenticated, login } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [userId, setUserId] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState(ROLES.MANAGER);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});

  if (isAuthenticated) {
    return (
      <Navigate
        to={user.role === ROLES.MANAGER ? '/manager/overview' : '/employee/dashboard'}
        replace
      />
    );
  }

  const validate = () => {
    const next = {};
    if (!userId.trim()) next.userId = 'Please enter your User ID.';
    if (!password) next.password = 'Please enter your password.';
    setFieldErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');
    if (!validate()) return;

    const result = login(userId, password, role);
    if (!result.success) {
      setError(result.error);
      return;
    }

    showToast({
      title: `Welcome back, ${result.user.name}!`,
      message: `Signed in as ${result.user.role === ROLES.MANAGER ? 'Manager' : 'Employee'}.`,
      type: 'success',
    });

    navigate(
      result.user.role === ROLES.MANAGER ? '/manager/overview' : '/employee/dashboard',
      { replace: true }
    );
  };

  const fillDemo = (acc) => {
    setRole(acc.role);
    setUserId(acc.id);
    setPassword(acc.pwd);
    setError('');
    setFieldErrors({});
  };

  return (
    <div className="auth-page">
      {/* Left Brand & Productivity Illustration */}
      <section className="auth-visual">
        <div className="auth-grid-pattern" />

        <div className="auth-brand">
          <div className="auth-brand-mark">
            <FiLayers />
          </div>
          <span className="auth-brand-name">TASKFLOW</span>
          <span className="auth-brand-pill">Smart SaaS</span>
        </div>

        <div className="auth-illustration" aria-hidden="true">
          <div className="scene-card scene-float-top">
            <div className="scene-float-icon">
              <FiTrendingUp />
            </div>
            <div>
              <div className="scene-float-label">Sprint Velocity</div>
              <div className="scene-float-val">+34% Faster</div>
            </div>
          </div>

          <div className="scene-card scene-main">
            <div className="scene-main-header">
              <div className="scene-dots">
                <span />
                <span />
                <span />
              </div>
              <span className="scene-tag">Active Board</span>
            </div>

            <div className="scene-task">
              <div className="scene-task-icon done">
                <FiCheckCircle />
              </div>
              <div className="scene-task-info">
                <div className="scene-task-title">Analytics SVG Widgets</div>
                <div className="scene-task-sub">Assigned to Priya • TF-102</div>
              </div>
              <span className="scene-task-pill done">Done</span>
            </div>

            <div className="scene-task">
              <div className="scene-task-icon prog">
                <FiZap />
              </div>
              <div className="scene-task-info">
                <div className="scene-task-title">Q1 Product Roadmap Deck</div>
                <div className="scene-task-sub">Assigned to Rohan • TF-101</div>
              </div>
              <span className="scene-task-pill prog">Active</span>
            </div>

            <div className="scene-task">
              <div className="scene-task-icon wait">
                <FiClock />
              </div>
              <div className="scene-task-info">
                <div className="scene-task-title">LocalStorage Sync Audit</div>
                <div className="scene-task-sub">Assigned to Priya • TF-106</div>
              </div>
              <span className="scene-task-pill wait">Pending</span>
            </div>
          </div>

          <div className="scene-card scene-float-bottom">
            <div className="scene-avatars">
              <span className="scene-avatar" style={{ background: 'linear-gradient(135deg,#4f46e5,#7c3aed)' }}>
                AM
              </span>
              <span className="scene-avatar" style={{ background: 'linear-gradient(135deg,#0ea5e9,#6366f1)' }}>
                PS
              </span>
              <span className="scene-avatar" style={{ background: 'linear-gradient(135deg,#10b981,#0d9488)' }}>
                RV
              </span>
            </div>
            <div>
              <div className="scene-float-val" style={{ fontSize: 13 }}>Team Synchronized</div>
              <div className="scene-float-label">Real-time status tracking</div>
            </div>
          </div>
        </div>

        <div className="auth-visual-copy">
          <h2 className="auth-tagline">
            Plan Smart. Work Better. <span>Achieve More.</span>
          </h2>
          <p className="auth-description">
            TASKFLOW brings clarity to every sprint. Assign tasks effortlessly, track live progress
            across roles, and empower your team with a refined workspace built for momentum.
          </p>

          <div className="auth-highlights">
            <div className="auth-highlight-item">
              <FiShield /> Role-Based Workspaces
            </div>
            <div className="auth-highlight-item">
              <FiZap /> Instant LocalStorage Sync
            </div>
            <div className="auth-highlight-item">
              <FiCheckCircle /> Priority & Status Insights
            </div>
          </div>
        </div>
      </section>

      {/* Right Login Form */}
      <section className="auth-form-panel">
        <div className="auth-form-card">
          <div className="auth-mobile-brand">
            <div className="brand-icon">
              <FiLayers />
            </div>
            <span className="brand-name" style={{ color: 'var(--text-primary)' }}>
              TASKFLOW
            </span>
          </div>

          <h1 className="auth-heading">Welcome Back</h1>
          <p className="auth-subheading">
            Sign in to your account to continue managing your workflow.
          </p>

          <form className="auth-form" onSubmit={handleSubmit} noValidate>
            {error && (
              <div className="auth-alert" role="alert">
                <FiAlertCircle />
                <span>{error}</span>
              </div>
            )}

            <div className="form-group">
              <span className="form-label">Select Role</span>
              <div className="role-selector" role="radiogroup" aria-label="Select Role">
                <button
                  type="button"
                  role="radio"
                  aria-checked={role === ROLES.MANAGER}
                  className={`role-option ${role === ROLES.MANAGER ? 'active' : ''}`}
                  onClick={() => {
                    setRole(ROLES.MANAGER);
                    setError('');
                  }}
                >
                  <FiBriefcase /> Manager
                </button>
                <button
                  type="button"
                  role="radio"
                  aria-checked={role === ROLES.EMPLOYEE}
                  className={`role-option ${role === ROLES.EMPLOYEE ? 'active' : ''}`}
                  onClick={() => {
                    setRole(ROLES.EMPLOYEE);
                    setError('');
                  }}
                >
                  <FiUser /> Employee
                </button>
              </div>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="login-user-id">
                User ID <span className="required">*</span>
              </label>
              <div className="input-wrapper">
                <span className="input-icon-left">
                  <FiUser />
                </span>
                <input
                  id="login-user-id"
                  type="text"
                  autoComplete="username"
                  placeholder={role === ROLES.MANAGER ? 'e.g. manager01' : 'e.g. emp01'}
                  className={`form-control with-left-icon ${fieldErrors.userId ? 'has-error' : ''}`}
                  value={userId}
                  onChange={(e) => {
                    setUserId(e.target.value);
                    if (fieldErrors.userId) setFieldErrors((p) => ({ ...p, userId: '' }));
                    if (error) setError('');
                  }}
                />
              </div>
              {fieldErrors.userId && (
                <span className="form-error">
                  <FiAlertCircle /> {fieldErrors.userId}
                </span>
              )}
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="login-password">
                Password <span className="required">*</span>
              </label>
              <div className="input-wrapper">
                <span className="input-icon-left">
                  <FiLock />
                </span>
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  placeholder="Enter your password"
                  className={`form-control with-left-icon with-right-icon ${fieldErrors.password ? 'has-error' : ''}`}
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (fieldErrors.password) setFieldErrors((p) => ({ ...p, password: '' }));
                    if (error) setError('');
                  }}
                />
                <button
                  type="button"
                  className="input-action-right"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <FiEyeOff /> : <FiEye />}
                </button>
              </div>
              {fieldErrors.password && (
                <span className="form-error">
                  <FiAlertCircle /> {fieldErrors.password}
                </span>
              )}
            </div>

            <button type="submit" className="btn btn-primary btn-lg" style={{ width: '100%', marginTop: 4 }}>
              Sign In to TASKFLOW <FiArrowRight />
            </button>
          </form>

          <div className="auth-demo-box">
            <div className="auth-demo-title">
              <FiZap /> Quick Demo Access (Click to Autofill)
            </div>
            <div className="demo-chip-list">
              {DEMO_ACCOUNTS.map((acc) => (
                <button
                  key={acc.id}
                  type="button"
                  className="demo-chip"
                  onClick={() => fillDemo(acc)}
                >
                  <div className="demo-chip-left">
                    <span className="demo-chip-role">{acc.label}</span>
                    <span className="demo-chip-creds">
                      {acc.id} / {acc.pwd}
                    </span>
                  </div>
                  <span className="demo-chip-fill">Use</span>
                </button>
              ))}
            </div>
            <p className="form-hint" style={{ marginTop: 10, textAlign: 'center' }}>
              All 25 employees (<strong>emp01</strong>–<strong>emp25</strong>) use password{' '}
              <strong>emp123</strong>
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
