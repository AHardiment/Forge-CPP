import { Link, NavLink } from 'react-router-dom';
import { useForgeStore } from '@/stores/forgeStore';
import { getLevelInfo } from '@/services/progress/scoring';
import { cn } from '@/lib/utils';
import { NAV_ITEMS } from './navItems';

export function BrandMark({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        'relative flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-cyan-400 to-cyan-500 font-display text-lg font-bold text-ink-950',
        className,
      )}
      aria-hidden="true"
    >
      F
    </span>
  );
}

/** Desktop navigation rail: icon + label for every section, always visible. */
export function NavRail() {
  const xp = useForgeStore((s) => s.xp);
  const level = getLevelInfo(xp);

  return (
    <aside className="forge-navrail fixed inset-y-0 left-0 z-40 hidden w-[78px] flex-col border-r border-white/[0.06] bg-ink-950/70 lg:flex">
      <Link
        to="/"
        className="forge-rail-brand flex h-16 shrink-0 items-center justify-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/70"
        aria-label="FORGE dashboard"
      >
        <BrandMark />
      </Link>

      <nav aria-label="Primary" className="no-scrollbar flex flex-1 flex-col items-center gap-0.5 overflow-y-auto px-2 py-1">
        {NAV_ITEMS.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            title={item.description}
            className={({ isActive }) =>
              cn(
                'flex w-full flex-col items-center gap-1 rounded-xl px-1 py-2 text-[10px] font-medium leading-none transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/70',
                isActive
                  ? 'bg-white/[0.07] text-mist-50'
                  : 'text-mist-500 hover:bg-white/[0.04] hover:text-mist-200',
              )
            }
          >
            <item.icon className="h-[18px] w-[18px]" aria-hidden="true" />
            <span>{item.shortLabel}</span>
          </NavLink>
        ))}
      </nav>

      <div className="flex shrink-0 flex-col items-center gap-1 border-t border-white/[0.06] py-3">
        <Link
          to="/progress"
          className="flex flex-col items-center gap-1 rounded-xl px-2 py-1.5 text-center transition-colors hover:bg-white/[0.04] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/70"
        >
          <span className="flex h-7 w-7 items-center justify-center rounded-full border border-white/10 font-display text-xs font-semibold text-mist-200" aria-hidden="true">
            {level.level}
          </span>
          <span className="text-[9px] font-medium uppercase tracking-[0.12em] text-mist-500">Level {level.level}</span>
          <span className="sr-only">: {level.title}. View progress.</span>
        </Link>
      </div>
    </aside>
  );
}
