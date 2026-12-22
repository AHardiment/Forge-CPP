import { useState } from 'react';
import { Lock } from 'lucide-react';
import { ACHIEVEMENTS, type AchievementTier } from '@/services/progress/achievements';
import { AchievementIcon } from '@/components/feedback/achievementIcons';
import { Progress } from '@/components/ui/progress';
import { relativeTime } from '@/lib/date';
import { cn } from '@/lib/utils';

const TIER_STYLE: Record<
  AchievementTier,
  { border: string; iconBox: string; label: string; badgeBorder: string; name: string }
> = {
  bronze: {
    border: 'border-amber-600/35 bg-amber-500/[0.06]',
    iconBox: 'border-amber-600/40 bg-amber-500/15 text-amber-300',
    label: 'text-amber-300/90',
    badgeBorder: 'border-amber-600/40',
    name: 'Bronze',
  },
  silver: {
    border: 'border-mist-300/25 bg-mist-100/[0.05]',
    iconBox: 'border-mist-300/30 bg-mist-100/10 text-mist-100',
    label: 'text-mist-300',
    badgeBorder: 'border-mist-300/30',
    name: 'Silver',
  },
  gold: {
    border: 'border-amber-300/35 bg-amber-300/[0.07]',
    iconBox: 'border-amber-300/40 bg-amber-300/15 text-amber-300',
    label: 'text-amber-300',
    badgeBorder: 'border-amber-300/40',
    name: 'Gold',
  },
};

interface AchievementItem {
  def: (typeof ACHIEVEMENTS)[number];
  unlockedAt?: string;
}

function splitAchievements(unlocked: Record<string, string>): { earned: AchievementItem[]; locked: AchievementItem[] } {
  const withState: AchievementItem[] = ACHIEVEMENTS.map((def) => ({ def, unlockedAt: unlocked[def.id] }));
  const earned = withState
    .filter((item): item is { def: AchievementItem['def']; unlockedAt: string } => Boolean(item.unlockedAt))
    .sort((a, b) => new Date(b.unlockedAt).getTime() - new Date(a.unlockedAt).getTime());
  const locked = withState.filter((item) => !item.unlockedAt);
  return { earned, locked };
}

function AchievementCard({ item }: { item: AchievementItem }) {
  const { def, unlockedAt } = item;
  const isUnlocked = Boolean(unlockedAt);
  const tier = TIER_STYLE[def.tier];
  return (
    <li
      className={cn(
        'flex items-start gap-3 rounded-xl border p-3.5',
        isUnlocked ? tier.border : 'border-white/[0.06] bg-white/[0.015]',
      )}
    >
      <span
        className={cn(
          'flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border',
          isUnlocked ? tier.iconBox : 'border-white/[0.08] bg-white/[0.03] text-mist-600',
        )}
      >
        {isUnlocked ? (
          <AchievementIcon name={def.icon} className="h-5 w-5" />
        ) : (
          <Lock className="h-4 w-4" aria-hidden="true" />
        )}
      </span>
      <div className="min-w-0 flex-1">
        <div className="flex items-start justify-between gap-2">
          <p className={cn('text-sm font-semibold leading-5', isUnlocked ? 'text-mist-50' : 'text-mist-400')}>
            {def.title}
          </p>
          <span
            className={cn(
              'shrink-0 rounded-full border px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.1em]',
              isUnlocked ? cn(tier.badgeBorder, tier.label) : 'border-white/[0.08] text-mist-600',
            )}
          >
            {tier.name}
          </span>
        </div>
        <p className={cn('mt-0.5 text-xs leading-5', isUnlocked ? 'text-mist-400' : 'text-mist-500')}>
          {def.description}
        </p>
        <p className="mt-1.5 text-[11px]">
          {isUnlocked && unlockedAt ? (
            <span className={cn('font-medium', tier.label)}>
              Unlocked {relativeTime(unlockedAt)}
              {def.xp > 0 ? <span className="text-mist-500"> · +{def.xp} XP</span> : null}
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 text-mist-600">
              <Lock className="h-3 w-3" aria-hidden="true" /> Locked
              {def.xp > 0 ? <span>· +{def.xp} XP reward</span> : null}
            </span>
          )}
        </p>
      </div>
    </li>
  );
}

/**
 * All achievements: unlocked ones first (most recent first), locked ones dimmed
 * with their unlock hint. With `collapseLocked`, locked cards stay folded
 * behind a plain toggle so the section stays short.
 */
export function AchievementGrid({
  unlocked,
  collapseLocked = false,
}: {
  unlocked: Record<string, string>;
  collapseLocked?: boolean;
}) {
  const [showLocked, setShowLocked] = useState(false);
  const { earned, locked } = splitAchievements(unlocked);
  const earnedCount = earned.length;
  const percent = ACHIEVEMENTS.length === 0 ? 0 : Math.round((earnedCount / ACHIEVEMENTS.length) * 100);
  const visibleLocked = collapseLocked && !showLocked ? [] : locked;

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm font-medium text-mist-200">
          {earnedCount} of {ACHIEVEMENTS.length} unlocked
        </p>
        <div className="flex w-full max-w-xs items-center gap-2.5">
          <Progress value={percent} tone="amber" label="Achievements unlocked" />
          <span className="shrink-0 font-mono text-xs text-mist-400">{percent}%</span>
        </div>
      </div>

      {earned.length > 0 ? (
        <ul className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 xl:grid-cols-3">
          {earned.map((item) => (
            <AchievementCard key={item.def.id} item={item} />
          ))}
        </ul>
      ) : (
        <p className="rounded-xl border border-white/[0.06] bg-white/[0.02] px-3.5 py-3 text-sm leading-6 text-mist-400">
          No achievements unlocked yet. Complete your first lesson or solve a challenge to earn one.
        </p>
      )}

      {visibleLocked.length > 0 ? (
        <ul className="mt-2.5 grid grid-cols-1 gap-2.5 sm:grid-cols-2 xl:grid-cols-3">
          {visibleLocked.map((item) => (
            <AchievementCard key={item.def.id} item={item} />
          ))}
        </ul>
      ) : null}

      {collapseLocked && locked.length > 0 ? (
        <div className="mt-4">
          <button
            type="button"
            onClick={() => setShowLocked((value) => !value)}
            aria-expanded={showLocked}
            className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium text-mist-400 transition-colors hover:bg-white/[0.04] hover:text-mist-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/70"
          >
            {showLocked
              ? 'Show fewer'
              : `Show ${locked.length} locked ${locked.length === 1 ? 'achievement' : 'achievements'}`}
          </button>
        </div>
      ) : null}
    </div>
  );
}
