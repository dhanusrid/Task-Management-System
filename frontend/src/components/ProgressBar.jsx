export default function ProgressBar({ value = 0, variant = '', size = 'md' }) {
  const safeVal = Math.max(0, Math.min(100, Math.round(value)));
  return (
    <div
      className={`progress-track ${size === 'sm' ? 'sm' : ''}`}
      role="progressbar"
      aria-valuenow={safeVal}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <div
        className={`progress-fill ${variant}`.trim()}
        style={{ width: `${safeVal}%` }}
      />
    </div>
  );
}
