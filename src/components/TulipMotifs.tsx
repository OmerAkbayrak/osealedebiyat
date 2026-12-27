import { ReactNode, useMemo } from 'react';

interface TulipOrnamentProps {
  className?: string;
}

/** Delicate single-line botanical tulip blossom SVG matching the card deck aesthetic */
export function TulipBlossom({ className = '' }: TulipOrnamentProps) {
  return (
    <svg viewBox="0 0 64 88" fill="none" aria-hidden="true" className={className}>
      <path
        d="M32 46C22 44 17 34 19 20C23 23 27 28 32 37C37 28 41 23 45 20C47 34 42 44 32 46Z"
        fill="currentColor"
        fillOpacity="0.16"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <path
        d="M32 44C26 35 26 20 32 10C38 20 38 35 32 44Z"
        fill="currentColor"
        fillOpacity="0.22"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <path
        d="M32 46V82"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <path
        d="M32 76C23 72 17 63 14 51C22 54 28 62 32 74Z"
        fill="currentColor"
        fillOpacity="0.1"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
      <path
        d="M32 71C40 67 45 59 48 48C41 51 35 58 32 69Z"
        fill="currentColor"
        fillOpacity="0.1"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** Graceful clean tulip divider with zero star/diamond shapes */
export function TulipDivider({ className = '' }: TulipOrnamentProps) {
  return (
    <svg viewBox="0 0 180 28" fill="none" aria-hidden="true" className={className}>
      <path
        d="M8 14H66M114 14H172"
        stroke="currentColor"
        strokeWidth="1"
        strokeOpacity="0.34"
        strokeLinecap="round"
      />
      <path
        d="M74 17C70 16 67 13 66 10C70 10 73 13 74 17Z"
        fill="currentColor"
        fillOpacity="0.18"
        stroke="currentColor"
        strokeWidth="0.95"
      />
      <path
        d="M106 17C110 16 113 13 114 10C110 10 107 13 106 17Z"
        fill="currentColor"
        fillOpacity="0.18"
        stroke="currentColor"
        strokeWidth="0.95"
      />
      <path
        d="M90 22C83 19 81 13 82 7C85 9 88 12 90 16C92 12 95 9 98 7C99 13 97 19 90 22Z"
        fill="currentColor"
        fillOpacity="0.22"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
      <path
        d="M90 20C87 14 87 8 90 3C93 8 93 14 90 20Z"
        fill="currentColor"
        fillOpacity="0.3"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** Clean parchment panel with hairline border and zero overflowing or overlapping ornaments */
export function FloralPanel({
  children,
  className = '',
  accent = 'claret',
}: {
  children: ReactNode;
  className?: string;
  accent?: 'claret' | 'olive';
}) {
  const borderClass =
    accent === 'olive' ? 'border-olive/25' : 'border-claret/20';
  return (
    <div
      className={`rounded-2xl border ${borderClass} bg-parchment-soft/80 shadow-[0_20px_48px_-28px_rgba(78,28,34,0.34)] backdrop-blur-[2px] ${className}`}
    >
      {children}
    </div>
  );
}

/** Gentle petal shape for drifting and burst particle effects */
function PetalShape({ color, size }: { color: string; size: number }) {
  return (
    <svg
      width={size}
      height={size * 1.45}
      viewBox="0 0 18 26"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M9 25C3 20 1 13 3 6C4.5 2.5 7 1 9 1C11 1 13.5 2.5 15 6C17 13 15 20 9 25Z"
        fill={color}
      />
    </svg>
  );
}

const AMBIENT_PETALS = [
  { left: '6%', duration: '20s', delay: '-2s', driftX: '44px', rot: '220deg', size: 11, color: 'rgba(156, 77, 86, 0.26)' },
  { left: '22%', duration: '25s', delay: '-9s', driftX: '-34px', rot: '-180deg', size: 10, color: 'rgba(117, 120, 80, 0.24)' },
  { left: '42%', duration: '23s', delay: '-14s', driftX: '48px', rot: '240deg', size: 12, color: 'rgba(201, 143, 148, 0.30)' },
  { left: '66%', duration: '22s', delay: '-11s', driftX: '38px', rot: '195deg', size: 11, color: 'rgba(117, 120, 80, 0.22)' },
  { left: '84%', duration: '26s', delay: '-4s', driftX: '-46px', rot: '-220deg', size: 12, color: 'rgba(182, 118, 124, 0.26)' },
];

export function AmbientPetals() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
    >
      {AMBIENT_PETALS.map((petal, idx) => (
        <div
          key={idx}
          className="ambient-petal absolute top-0"
          style={
            {
              left: petal.left,
              '--drift-x': petal.driftX,
              '--drift-rot': petal.rot,
              animation: `driftPetal ${petal.duration} linear ${petal.delay} infinite`,
            } as React.CSSProperties
          }
        >
          <PetalShape color={petal.color} size={petal.size} />
        </div>
      ))}
    </div>
  );
}

export type BurstKind = 'match' | 'correct' | 'celebrate';

interface PetalBurstProps {
  triggerKey: number;
  kind: BurstKind;
}

export function PetalBurst({ triggerKey, kind }: PetalBurstProps) {
  const particles = useMemo(() => {
    if (triggerKey === 0) return [];
    const count = kind === 'celebrate' ? 36 : 18;
    const palette =
      kind === 'correct'
        ? ['#535634', '#757850', '#b5b892', '#d7c89c', '#9c4d56']
        : ['#6b2830', '#9c4d56', '#c98f94', '#535634', '#d8b796'];

    return Array.from({ length: count }, (_, i) => {
      const angle = (Math.PI * 2 * i) / count + ((i * 37) % 10) * 0.05;
      const dist =
        kind === 'celebrate'
          ? 140 + ((i * 53) % 240)
          : 78 + ((i * 29) % 130);
      const bx = Math.cos(angle) * dist;
      const by = Math.sin(angle) * dist - (kind === 'celebrate' ? 115 : 68);
      const rot = (i % 2 === 0 ? 1 : -1) * (160 + ((i * 41) % 230));
      const size = kind === 'celebrate' ? 10 + (i % 6) : 8 + (i % 5);
      const duration = kind === 'celebrate' ? 1480 + (i % 5) * 150 : 900 + (i % 4) * 115;
      const delay = (i % 6) * 26;
      return {
        id: `${triggerKey}-${i}`,
        bx,
        by,
        rot,
        size,
        duration,
        delay,
        color: palette[i % palette.length],
      };
    });
  }, [triggerKey, kind]);

  if (triggerKey === 0) return null;

  return (
    <div
      key={triggerKey}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-40 overflow-hidden"
    >
      <div className="relative h-full w-full">
        {particles.map((p) => (
          <div
            key={p.id}
            className="absolute left-1/2 top-[44%]"
            style={
              {
                '--bx': `${p.bx}px`,
                '--by': `${p.by}px`,
                '--brot': `${p.rot}deg`,
                animation: `burstPetal ${p.duration}ms cubic-bezier(0.16, 1, 0.3, 1) ${p.delay}ms forwards`,
              } as React.CSSProperties
            }
          >
            <PetalShape color={p.color} size={p.size} />
          </div>
        ))}
      </div>
    </div>
  );
}
