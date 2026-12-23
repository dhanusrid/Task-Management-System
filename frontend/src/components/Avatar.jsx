import { getAvatarGradient, getInitials } from '../utils/formatters';

export default function Avatar({ name = '', seed = '', size = 'md', className = '' }) {
  const initials = getInitials(name);
  const bg = getAvatarGradient(seed || name);

  return (
    <span
      className={`avatar avatar-${size} ${className}`.trim()}
      style={{ background: bg }}
      title={name}
      aria-hidden="true"
    >
      {initials}
    </span>
  );
}
