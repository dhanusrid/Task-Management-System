import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  FiArrowRight,
  FiCalendar,
  FiCheckCircle,
  FiClock,
  FiLayers,
  FiPlus,
  FiUsers,
  FiZap,
} from 'react-icons/fi';
import Avatar from '../../components/Avatar';
import { PriorityBadge, StatusBadge } from '../../components/Badge';
import DeadlinePill from '../../components/DeadlinePill';
import DonutChart from '../../components/DonutChart';
import ProgressBar from '../../components/ProgressBar';
import StatCard from '../../components/StatCard';
import TaskDetailModal from '../../components/TaskDetailModal';
import TaskEditModal from '../../components/TaskEditModal';
import WeeklyBarChart from '../../components/WeeklyBarChart';
import { useTasks } from '../../hooks/useTasks';
import { useToast } from '../../hooks/useToast';
import { TASK_PRIORITY, TASK_STATUS } from '../../utils/constants';
import { formatDate, getDeadlineInfo } from '../../utils/formatters';

export default function ManagerOverviewPage() {
  const { tasks, employees, employeeMap, editTask } = useTasks();
  const { showToast } = useToast();

  const [selectedTask, setSelectedTask] = useState(null);
  const [editingTask, setEditingTask] = useState(null);

  const stats = useMemo(() => {
    const total = tasks.length;
    const pending = tasks.filter((t) => t.status === TASK_STATUS.PENDING).length;
    const inProgress = tasks.filter((t) => t.status === TASK_STATUS.IN_PROGRESS).length;
    const inReview = tasks.filter((t) => t.status === TASK_STATUS.SUBMITTED_FOR_REVIEW).length;
    const completed = tasks.filter((t) => t.status === TASK_STATUS.COMPLETED).length;
    const highPriority = tasks.filter((t) => t.priority === TASK_PRIORITY.HIGH).length;
    const completionRate = total > 0 ? Math.round((completed / total) * 100) : 0;

    return { total, pending, inProgress, inReview, completed, highPriority, completionRate };
  }, [tasks]);

  const urgentDeadlines = useMemo(() => {
    return tasks
      .map((t) => ({ task: t, info: getDeadlineInfo(t.dueDate, t.status) }))
      .filter(({ info }) => info.tone === 'overdue' || info.tone === 'urgent')
      .sort((a, b) => (a.info.daysRemaining ?? 99) - (b.info.daysRemaining ?? 99))
      .slice(0, 4);
  }, [tasks]);

  const donutSegments = useMemo(
    () => [
      { label: 'Completed', value: stats.completed, color: '#10b981' },
      { label: 'In Review', value: stats.inReview, color: '#8b5cf6' },
      { label: 'In Progress', value: stats.inProgress, color: '#6366f1' },
      { label: 'Pending', value: stats.pending, color: '#f59e0b' },
    ],
    [stats]
  );

  // Build weekly / priority progress bars from actual tasks
  const barData = useMemo(() => {
    const priorities = [
      { key: TASK_PRIORITY.HIGH, label: 'High' },
      { key: TASK_PRIORITY.MEDIUM, label: 'Medium' },
      { key: TASK_PRIORITY.LOW, label: 'Low' },
    ];
    const priorityBars = priorities.map(({ key, label }) => {
      const subset = tasks.filter((t) => t.priority === key);
      return {
        label,
        primary: subset.filter((t) => t.status !== TASK_STATUS.COMPLETED).length,
        secondary: subset.filter((t) => t.status === TASK_STATUS.COMPLETED).length,
      };
    });

    const topEmployees = [...employees]
      .map((emp) => {
        const subset = tasks.filter((t) => t.assignedTo === emp.id);
        return {
          label: emp.name.split(' ')[0],
          total: subset.length,
          primary: subset.filter((t) => t.status !== TASK_STATUS.COMPLETED).length,
          secondary: subset.filter((t) => t.status === TASK_STATUS.COMPLETED).length,
        };
      })
      .sort((a, b) => b.total - a.total)
      .slice(0, 4)
      .map(({ label, primary, secondary }) => ({ label, primary, secondary }));

    return [...priorityBars, ...topEmployees];
  }, [tasks, employees]);

  const recentTasks = useMemo(() => {
    return [...tasks]
      .sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt))
      .slice(0, 5);
  }, [tasks]);

  const employeePerformance = useMemo(() => {
    return employees
      .map((emp) => {
        const assigned = tasks.filter((t) => t.assignedTo === emp.id);
        const completed = assigned.filter((t) => t.status === TASK_STATUS.COMPLETED).length;
        const inProgress = assigned.filter((t) => t.status === TASK_STATUS.IN_PROGRESS).length;
        const pending = assigned.filter((t) => t.status === TASK_STATUS.PENDING).length;
        const pct = assigned.length > 0 ? Math.round((completed / assigned.length) * 100) : 0;
        return { ...emp, total: assigned.length, completed, inProgress, pending, pct };
      })
      .sort((a, b) => b.total - a.total || b.pct - a.pct)
      .slice(0, 4);
  }, [employees, tasks]);

  const handleEditSave = (taskId, updates) => {
    editTask(taskId, updates);
    setEditingTask(null);
    showToast({
      title: 'Task updated',
      message: `${taskId} changes saved successfully.`,
      type: 'success',
    });
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h2 className="page-title">Overview Dashboard</h2>
          <p className="page-subtitle">
            Real-time snapshot of team velocity, active workloads, and task completion.
          </p>
        </div>
        <Link to="/manager/create-task" className="btn btn-primary">
          <FiPlus /> Create New Task
        </Link>
      </div>

      {/* 5 KPI Stats */}
      <div className="stats-grid-5">
        <StatCard
          label="Total Tasks"
          value={stats.total}
          icon={<FiLayers />}
          tone="indigo"
          trend={`${stats.highPriority} High`}
          trendType="neutral"
          hint="across team"
          delayClass="stagger-1"
        />
        <StatCard
          label="Pending Tasks"
          value={stats.pending}
          icon={<FiClock />}
          tone="amber"
          trend={stats.pending > 0 ? 'Needs review' : 'All clear'}
          trendType="warn"
          delayClass="stagger-2"
        />
        <StatCard
          label="In Progress"
          value={stats.inProgress}
          icon={<FiZap />}
          tone="violet"
          trend="Active"
          trendType="neutral"
          hint="in sprint"
          delayClass="stagger-3"
        />
        <StatCard
          label="Completed Tasks"
          value={stats.completed}
          icon={<FiCheckCircle />}
          tone="emerald"
          trend={`${stats.completionRate}%`}
          trendType="up"
          hint="done rate"
          delayClass="stagger-4"
        />
        <StatCard
          label="Total Employees"
          value={employees.length}
          icon={<FiUsers />}
          tone="sky"
          trend="Active"
          trendType="up"
          hint="members"
          delayClass="stagger-5"
        />
      </div>

      {/* Deadline Alert Strip */}
      {urgentDeadlines.length > 0 && (
        <div className="card animate-fade-up" style={{ marginBottom: 24 }}>
          <div className="card-header">
            <div>
              <h3 className="card-title">Deadline Alerts</h3>
              <p className="card-subtitle">
                Overdue and due-soon tasks requiring attention
              </p>
            </div>
            <Link to="/manager/tasks" className="btn btn-ghost btn-sm">
              View All <FiArrowRight />
            </Link>
          </div>
          <div className="card-body">
            <div className="alert-strip">
              {urgentDeadlines.map(({ task, info }) => (
                <div
                  key={task.id}
                  className={`alert-tile ${info.tone}`}
                  onClick={() => setSelectedTask(task)}
                >
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontSize: 13, fontWeight: 700, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {task.title}
                    </div>
                    <div style={{ fontSize: 11.5, color: 'var(--text-muted)', marginTop: 2 }}>
                      {task.id} • {task.assignedToName || employeeMap[task.assignedTo]?.name || task.assignedTo}
                    </div>
                  </div>
                  <DeadlinePill dueDate={task.dueDate} status={task.status} />
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Analytics Row */}
      <div className="analytics-grid">
        <div className="card animate-fade-up stagger-2">
          <div className="card-header">
            <div>
              <h3 className="card-title">Task Progress Overview</h3>
              <p className="card-subtitle">Active vs. completed tasks by priority and member</p>
            </div>
            <div className="chart-legend-inline">
              <span>
                <i className="chart-dot" style={{ background: '#6366f1' }} /> Active
              </span>
              <span>
                <i className="chart-dot" style={{ background: '#c7d2fe' }} /> Completed
              </span>
            </div>
          </div>
          <div className="card-body">
            <WeeklyBarChart data={barData} />
            <div style={{ marginTop: 18 }}>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  fontSize: 12.5,
                  fontWeight: 600,
                  marginBottom: 7,
                }}
              >
                <span className="text-secondary">Overall Completion Progress</span>
                <span className="text-primary-accent">{stats.completionRate}%</span>
              </div>
              <ProgressBar value={stats.completionRate} />
            </div>
          </div>
        </div>

        <div className="card animate-fade-up stagger-3">
          <div className="card-header">
            <div>
              <h3 className="card-title">Task Status Distribution</h3>
              <p className="card-subtitle">Breakdown across workflow stages</p>
            </div>
          </div>
          <div className="card-body" style={{ display: 'flex', alignItems: 'center', minHeight: 228 }}>
            <DonutChart segments={donutSegments} centerLabel="Tasks" />
          </div>
        </div>
      </div>

      {/* Lower Row */}
      <div className="lower-grid">
        <div className="card animate-fade-up stagger-3">
          <div className="card-header">
            <div>
              <h3 className="card-title">Recent Tasks</h3>
              <p className="card-subtitle">Latest created or updated items</p>
            </div>
            <Link to="/manager/tasks" className="btn btn-soft-indigo btn-sm">
              View All <FiArrowRight />
            </Link>
          </div>
          <div className="card-body">
            <div className="recent-task-list">
              {recentTasks.map((task) => {
                const emp = employeeMap[task.assignedTo];
                return (
                  <div
                    key={task.id}
                    className="recent-task-item"
                    onClick={() => setSelectedTask(task)}
                  >
                    <div className="recent-task-main">
                      <div className="recent-task-title">{task.title}</div>
                      <div className="recent-task-meta">
                        <span className="task-id-pill">{task.id}</span>
                        <span>{emp ? emp.name : task.assignedTo}</span>
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                          <FiCalendar /> {formatDate(task.dueDate)}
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
          </div>
        </div>

        <div className="card animate-fade-up stagger-4">
          <div className="card-header">
            <div>
              <h3 className="card-title">Employee Performance</h3>
              <p className="card-subtitle">Individual completion velocity</p>
            </div>
            <Link to="/manager/employees" className="btn btn-ghost btn-sm">
              Directory <FiArrowRight />
            </Link>
          </div>
          <div className="card-body">
            <div className="perf-list">
              {employeePerformance.map((emp) => (
                <div className="perf-item" key={emp.id}>
                  <div className="perf-item-top">
                    <div className="perf-user">
                      <Avatar name={emp.name} seed={emp.id} size="md" />
                      <div>
                        <div className="perf-name">{emp.name}</div>
                        <div className="perf-role">
                          {emp.title} • {emp.id}
                        </div>
                      </div>
                    </div>
                    <span className="perf-pct">{emp.pct}%</span>
                  </div>
                  <ProgressBar
                    value={emp.pct}
                    variant={emp.pct >= 70 ? 'emerald' : emp.pct >= 40 ? '' : 'amber'}
                    size="sm"
                  />
                  <div className="perf-stats-row">
                    <span>{emp.total} Assigned</span>
                    <span>{emp.completed} Completed</span>
                    <span>{emp.inProgress} Active</span>
                    <span>{emp.pending} Pending</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <TaskDetailModal
        task={selectedTask}
        employee={selectedTask ? employeeMap[selectedTask.assignedTo] : null}
        onClose={() => setSelectedTask(null)}
        onEdit={(task) => setEditingTask(task)}
      />

      <TaskEditModal
        task={editingTask}
        employees={employees}
        onClose={() => setEditingTask(null)}
        onSave={handleEditSave}
      />
    </div>
  );
}
