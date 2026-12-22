import { cn } from '@/lib/utils';

export type ProgressTone = 'cyan' | 'lime' | 'amber' | 'violet' | 'rose' | 'sky';

const TONE_BAR: Record<ProgressTone, string> = {
  cyan: 'bg-cyan-400',
  lime: 'bg-lime-400',
  amber: 'bg-amber-400',
  violet: 'bg-violet-400',
  rose: 'bg-rose-400',
  sky: 'bg-sky-400',
};

export function Progress({
  value,
  tone = 'cyan',
  className,
  label,
  size = 'md',
}: {
  /** 0–100 */
  value: number;
  tone?: ProgressTone;
  className?: string;
  label?: string;
  size?: 'sm' | 'md' | 'lg';
}) {
  const pct = Math.min(100, Math.max(0, value));
  const height = size === 'sm' ? 'h-1' : size === 'lg' ? 'h-2.5' : 'h-1.5';
  return (
    <div
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(pct)}
      aria-label={label ?? 'Progress'}
      className={cn('w-full overflow-hidden rounded-full bg-white/[0.07]', height, className)}
    >
      <div
        className={cn('h-full rounded-full transition-[width] duration-500 ease-out', TONE_BAR[tone])}
        style={{ width: `${pct}%` }}
      />
    </div>
  );
}

/** Circular progress ring for compact mastery displays. */
export function ProgressRing({
  value,
  size = 56,
  stroke = 5,
  tone = 'cyan',
  children,
  ariaLabel,
}: {
  value: number;
  size?: number;
  stroke?: number;
  tone?: ProgressTone;
  children?: React.ReactNode;
  ariaLabel?: string;
}) {
  const pct = Math.min(100, Math.max(0, value));
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const strokeColor: Record<ProgressTone, string> = {
    cyan: '#22d3ee',
    lime: '#a3e635',
    amber: '#fbbf24',
    violet: '#a78bfa',
    rose: '#fb7185',
    sky: '#38bdf8',
  };
  return (
    <div
      className="relative inline-flex items-center justify-center"
      style={{ width: size, height: size }}
      role="img"
      aria-label={ariaLabel ?? `${Math.round(pct)}% complete`}
    >
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke="rgb(var(--mist-500) / 0.22)" strokeWidth={stroke} />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={strokeColor[tone]}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={circumference * (1 - pct / 100)}
          className="transition-[stroke-dashoffset] duration-700 ease-out"
        />
      </svg>
      <span className="absolute inset-0 flex items-center justify-center">{children}</span>
    </div>
  );
}
