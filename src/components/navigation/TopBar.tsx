import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Flame, Keyboard, Moon, Settings, Sun, Zap } from 'lucide-react';
import { useForgeStore } from '@/stores/forgeStore';
import { dateKey } from '@/lib/date';
import { getLevelInfo } from '@/services/progress/scoring';
import { Progress } from '@/components/ui/progress';
import { APP_STAGE, APP_VERSION } from '@/lib/appInfo';
import { BrandMark } from './NavRail';
import { SessionControl } from './SessionControl';
import { SettingsDialog } from './SettingsDialog';

function DailyGoal() {
  const today = useForgeStore((s) => s.activity[dateKey()]);
  const goal = useForgeStore((s) => Math.max(10, s.settings.dailyGoalXp));
  const xp = today?.xp ?? 0;
  const pct = Math.min(100, Math.round((xp / goal) * 100));
  return (
    <div className="hidden min-w-0 items-center gap-3 md:flex" title={`Daily goal: ${xp} / ${goal} XP`}>
      <div className="min-w-0">
        <p className="text-xs font-medium text-mist-300">
          {xp} <span className="text-mist-500">/ {goal} XP today</span>
        </p>
      </div>
      <Progress value={pct} tone={pct >= 100 ? 'lime' : 'cyan'} size="sm" className="w-20" label="Daily XP goal" />
    </div>
  );
}

export function TopBar({ onOpenShortcuts }: { onOpenShortcuts?: () => void }) {
  const streak = useForgeStore((s) => s.streak.current);
  const xp = useForgeStore((s) => s.xp);
  const profile = useForgeStore((s) => s.profile);
  const theme = useForgeStore((s) => s.settings.theme);
  const updateSettings = useForgeStore((s) => s.updateSettings);
  const level = getLevelInfo(xp);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const isLight = theme === 'light';

  return (
    <>
      <header className="forge-topbar fixed inset-x-0 top-0 z-30 flex h-14 items-center justify-between gap-2 border-b border-white/[0.06] bg-ink-900/90 px-3 backdrop-blur-xl sm:px-5 lg:left-[78px]">
        <div className="flex min-w-0 items-center gap-3">
          <Link to="/" className="flex shrink-0 items-center gap-2 lg:hidden" aria-label="FORGE dashboard">
            <BrandMark className="h-8 w-8 rounded-lg text-base" />
            <span className="hidden font-display text-sm font-semibold tracking-[0.16em] text-mist-50 sm:inline">FORGE</span>
            <span
              className="rounded-md border border-amber-400/25 bg-amber-400/[0.08] px-1.5 py-0.5 text-[9px] font-semibold uppercase tracking-[0.12em] text-amber-300"
              title={`FORGE ${APP_VERSION} ${APP_STAGE}`}
            >
              Beta
            </span>
          </Link>
          <Link
            to="/"
            className="forge-desktop-brand shrink-0 items-center gap-2"
            aria-label="FORGE dashboard"
          >
            <BrandMark className="h-8 w-8 rounded-lg text-base" />
            <span className="font-display text-sm font-semibold tracking-[0.16em] text-mist-50">FORGE</span>
            <span
              className="rounded-md border border-amber-400/25 bg-amber-400/[0.08] px-1.5 py-0.5 text-[9px] font-semibold uppercase tracking-[0.12em] text-amber-300"
              title={`FORGE ${APP_VERSION} ${APP_STAGE}`}
            >
              Beta
            </span>
          </Link>
          <DailyGoal />
        </div>

        <div className="flex min-w-0 items-center gap-1 sm:gap-2">
          <span
            className="inline-flex h-9 items-center gap-1.5 px-2 text-xs font-medium tabular-nums text-mist-400"
            title={`${streak}-day learning streak`}
          >
            <Flame className="h-4 w-4 text-mist-500" aria-hidden="true" />
            {streak}
            <span className="hidden sm:inline">{streak === 1 ? 'day' : 'days'}</span>
          </span>

          <span
            className="inline-flex h-9 items-center gap-1.5 px-2 text-xs font-medium tabular-nums text-mist-400"
            title={`${xp} XP · Level ${level.level}: ${level.title}`}
          >
            <Zap className="h-4 w-4 text-mist-500" aria-hidden="true" />
            {xp.toLocaleString()}
            <span className="hidden sm:inline">XP</span>
          </span>

          <SessionControl />

          {onOpenShortcuts ? (
            <button
              type="button"
              onClick={onOpenShortcuts}
              className="hidden h-9 w-9 items-center justify-center rounded-xl text-mist-400 transition-colors hover:bg-white/[0.05] hover:text-mist-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/70 sm:inline-flex"
              aria-label="Keyboard shortcuts"
              title="Keyboard shortcuts (?)"
            >
              <Keyboard className="h-4 w-4" aria-hidden="true" />
            </button>
          ) : null}

          <button
            type="button"
            onClick={() => updateSettings({ theme: isLight ? 'dark' : 'light' })}
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl text-mist-400 transition-colors hover:bg-white/[0.05] hover:text-mist-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/70"
            aria-label={isLight ? 'Switch to dark theme' : 'Switch to light theme'}
            title={isLight ? 'Switch to dark theme' : 'Switch to light theme'}
          >
            {isLight ? <Moon className="h-4 w-4" aria-hidden="true" /> : <Sun className="h-4 w-4" aria-hidden="true" />}
          </button>

          <button
            type="button"
            onClick={() => setSettingsOpen(true)}
            className="group inline-flex h-9 items-center gap-2 rounded-xl px-2 text-mist-400 transition-colors hover:bg-white/[0.05] hover:text-mist-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/70"
            aria-label="Open settings"
          >
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-white/[0.07] font-display text-[11px] font-semibold text-mist-200">
              {(profile?.displayName ?? 'L').slice(0, 1).toUpperCase()}
            </span>
            <span className="hidden max-w-[120px] truncate text-xs font-medium text-mist-300 xl:inline">{level.title}</span>
            <Settings className="h-3.5 w-3.5 text-mist-500 transition-colors group-hover:text-mist-200" aria-hidden="true" />
          </button>
        </div>
      </header>
      <SettingsDialog open={settingsOpen} onClose={() => setSettingsOpen(false)} />
    </>
  );
}
