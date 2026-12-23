export default function WeeklyBarChart({ data = [] }) {
  const maxVal = Math.max(
    1,
    ...data.flatMap((d) => [d.primary || 0, d.secondary || 0])
  );

  return (
    <div>
      <div className="bar-chart-grid">
        {data.map((item) => {
          const primaryHeight = Math.round(((item.primary || 0) / maxVal) * 100);
          const secondaryHeight = Math.round(((item.secondary || 0) / maxVal) * 100);
          return (
            <div className="bar-col" key={item.label} title={`${item.label}: ${item.primary} Active / ${item.secondary} Completed`}>
              <div className="bar-pair">
                <div
                  className="bar-pill primary"
                  style={{ height: `${Math.max(8, primaryHeight)}%` }}
                />
                <div
                  className="bar-pill secondary"
                  style={{ height: `${Math.max(8, secondaryHeight)}%` }}
                />
              </div>
              <span className="bar-label">{item.label}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
