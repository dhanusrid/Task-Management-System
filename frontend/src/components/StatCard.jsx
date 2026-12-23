export default function StatCard({
  label,
  value,
  icon,
  tone = 'indigo',
  trend,
  trendType = 'neutral',
  hint,
  accent,
  delayClass = '',
}) {
  return (
    <div
      className={`stat-card animate-fade-up ${delayClass}`.trim()}
      style={accent ? { '--stat-accent': accent } : undefined}
    >
      <div className="stat-card-top">
        <div>
          <div className="stat-label">{label}</div>
          <div className="stat-value">{value}</div>
        </div>
        <div className={`stat-icon ${tone}`}>{icon}</div>
      </div>
      {(trend || hint) && (
        <div className="stat-footer">
          {trend && <span className={`stat-trend ${trendType}`}>{trend}</span>}
          {hint && <span>{hint}</span>}
        </div>
      )}
    </div>
  );
}
