interface TimerRingProps {
  remaining: number;
  total: number;
  size?: number;
  strokeWidth?: number;
  label?: string;
  urgent?: boolean;
}

export function TimerRing({
  remaining,
  total,
  size = 64,
  strokeWidth = 4,
  label,
  urgent = false,
}: TimerRingProps) {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const ratio = total > 0 ? Math.max(0, Math.min(1, remaining / total)) : 0;
  const dashOffset = circumference * (1 - ratio);

  const strokeColor = urgent
    ? '#6b2830'
    : ratio <= 0.35
      ? '#8e4b52'
      : '#535634';

  return (
    <div
      className={`relative inline-flex items-center justify-center shrink-0 ${
        urgent ? 'animate-urgent-pulse' : ''
      }`}
      style={{ width: size, height: size }}
    >
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        className="-rotate-90"
        aria-hidden="true"
      >
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="rgba(216, 201, 182, 0.7)"
          strokeWidth={strokeWidth}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={strokeColor}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={dashOffset}
          style={{
            transition: 'stroke-dashoffset 600ms linear, stroke 300ms ease',
          }}
        />
      </svg>
      <span
        className={`absolute font-serif font-semibold leading-none tabular-nums ${
          size >= 76 ? 'text-2xl' : 'text-xl'
        } ${urgent ? 'text-claret' : 'text-ink'}`}
      >
        {label ?? remaining}
      </span>
    </div>
  );
}
