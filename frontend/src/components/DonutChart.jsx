export default function DonutChart({ segments = [], centerLabel = 'Total' }) {
  const total = segments.reduce((sum, s) => sum + s.value, 0);
  const size = 176;
  const strokeWidth = 22;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;

  let cumulativeOffset = 0;

  return (
    <div className="donut-wrap">
      <div className="donut-svg-container">
        <svg viewBox={`0 0 ${size} ${size}`} width={size} height={size}>
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="#EEF2FF"
            strokeWidth={strokeWidth}
          />
          {total > 0 &&
            segments.map((segment) => {
              const fraction = segment.value / total;
              const dashLength = fraction * circumference;
              const dashOffset = -cumulativeOffset;
              cumulativeOffset += dashLength;
              if (segment.value === 0) return null;
              return (
                <circle
                  key={segment.label}
                  cx={size / 2}
                  cy={size / 2}
                  r={radius}
                  fill="none"
                  stroke={segment.color}
                  strokeWidth={strokeWidth}
                  strokeDasharray={`${dashLength} ${circumference}`}
                  strokeDashoffset={dashOffset}
                  strokeLinecap="butt"
                  transform={`rotate(-90 ${size / 2} ${size / 2})`}
                  style={{ transition: 'stroke-dasharray 600ms ease, stroke-dashoffset 600ms ease' }}
                />
              );
            })}
        </svg>
        <div className="donut-center">
          <span className="donut-center-value">{total}</span>
          <span className="donut-center-label">{centerLabel}</span>
        </div>
      </div>

      <div className="donut-legend">
        {segments.map((segment) => {
          const pct = total > 0 ? Math.round((segment.value / total) * 100) : 0;
          return (
            <div className="donut-legend-item" key={segment.label}>
              <div className="donut-legend-left">
                <span className="donut-swatch" style={{ background: segment.color }} />
                <span>{segment.label}</span>
              </div>
              <div>
                <span className="donut-legend-value">{segment.value}</span>
                <span className="donut-legend-pct">({pct}%)</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
