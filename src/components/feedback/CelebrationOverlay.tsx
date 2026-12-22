import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, Star } from 'lucide-react';
import type { AchievementDef } from '@/services/progress/achievements';
import { Button } from '@/components/ui/button';
import { Modal } from '@/components/ui/dialog';
import { AchievementIcon } from './achievementIcons';

export interface CelebrationStat {
  label: string;
  value: string;
}

const SPARKS = Array.from({ length: 14 }, (_, i) => i);

/**
 * Reward moment shown when a lesson is completed, a challenge is solved
 * for the first time or a level is reached.
 */
export function CelebrationOverlay({
  open,
  onClose,
  eyebrow = 'Lesson complete',
  title,
  subtitle,
  xp,
  bonusXp,
  stats = [],
  achievements = [],
  primary,
  secondary,
  hideClose = false,
}: {
  open: boolean;
  onClose: () => void;
  eyebrow?: string;
  title: string;
  subtitle?: string;
  xp?: number;
  bonusXp?: number;
  stats?: CelebrationStat[];
  achievements?: AchievementDef[];
  primary?: { label: string; onClick: () => void };
  secondary?: { label: string; onClick: () => void };
  hideClose?: boolean;
}) {
  const reduce = useReducedMotion();

  return (
    <Modal open={open} onClose={onClose} size="md" hideClose={hideClose} className="overflow-hidden text-center">
      <div className="relative">
        {!reduce && open ? (
          <div className="pointer-events-none absolute inset-0 -top-6 overflow-hidden" aria-hidden="true">
            {SPARKS.map((i) => {
              const angle = (i / SPARKS.length) * Math.PI * 2;
              const distance = 120 + (i % 3) * 34;
              return (
                <motion.span
                  key={i}
                  className={`absolute left-1/2 top-10 h-1.5 w-1.5 rounded-full ${
                    i % 3 === 0 ? 'bg-cyan-300' : i % 3 === 1 ? 'bg-lime-300' : 'bg-amber-300'
                  }`}
                  initial={{ opacity: 0, x: 0, y: 0, scale: 0.4 }}
                  animate={{
                    opacity: [0, 1, 0],
                    x: Math.cos(angle) * distance,
                    y: Math.sin(angle) * distance * 0.7 - 20,
                    scale: [0.4, 1.1, 0.6],
                  }}
                  transition={{ duration: 1.1, delay: 0.05 + (i % 4) * 0.04, ease: 'easeOut' }}
                />
              );
            })}
          </div>
        ) : null}

        <div className="relative flex flex-col items-center">
          <motion.div
            initial={reduce ? false : { scale: 0.6, rotate: -12, opacity: 0 }}
            animate={{ scale: 1, rotate: 0, opacity: 1 }}
            transition={{ type: 'spring', stiffness: 240, damping: 16 }}
            className="flex h-16 w-16 items-center justify-center rounded-2xl border border-lime-400/30 bg-lime-400/10 text-lime-300"
          >
            <Star className="h-7 w-7" aria-hidden="true" />
          </motion.div>

          <p className="mt-4 text-[11px] font-semibold uppercase tracking-[0.2em] text-lime-300">{eyebrow}</p>
          <h2 className="mt-1 font-display text-2xl font-semibold text-mist-50">{title}</h2>
          {subtitle ? <p className="mt-1.5 max-w-md text-sm leading-6 text-mist-400">{subtitle}</p> : null}

          {typeof xp === 'number' ? (
            <div className="mt-5 inline-flex items-center gap-2 rounded-full border border-cyan-400/25 bg-cyan-400/10 px-4 py-1.5">
              <span className="font-display text-lg font-semibold text-cyan-200">+{xp} XP</span>
              {bonusXp && bonusXp > 0 ? (
                <span className="text-xs font-medium text-lime-300">incl. +{bonusXp} bonus</span>
              ) : null}
            </div>
          ) : null}

          {stats.length > 0 ? (
            <dl className="mt-5 grid w-full grid-cols-2 gap-2 sm:grid-cols-3">
              {stats.map((stat) => (
                <div key={stat.label} className="rounded-xl border border-white/[0.07] bg-ink-900/60 px-3 py-2.5">
                  <dt className="text-[10px] font-medium uppercase tracking-[0.14em] text-mist-500">{stat.label}</dt>
                  <dd className="mt-0.5 font-display text-lg font-semibold tabular-nums text-mist-50">{stat.value}</dd>
                </div>
              ))}
            </dl>
          ) : null}

          <AnimatePresence>
            {achievements.length > 0 ? (
              <motion.ul
                initial={reduce ? false : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-4 w-full space-y-2 text-left"
              >
                {achievements.map((achievement) => (
                  <li
                    key={achievement.id}
                    className="flex items-center gap-3 rounded-xl border border-amber-400/25 bg-amber-400/[0.07] px-3 py-2.5"
                  >
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-amber-400/15 text-amber-300">
                      <AchievementIcon name={achievement.icon} className="h-4 w-4" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold text-mist-50">{achievement.title}</p>
                      <p className="text-xs text-mist-400">{achievement.description}</p>
                    </div>
                    {achievement.xp > 0 ? (
                      <span className="shrink-0 text-xs font-semibold text-amber-300">+{achievement.xp} XP</span>
                    ) : null}
                  </li>
                ))}
              </motion.ul>
            ) : null}
          </AnimatePresence>

          <div className="mt-6 flex w-full flex-col gap-2 sm:flex-row-reverse">
            {primary ? (
              <Button variant="lime" size="lg" className="flex-1" onClick={primary.onClick}>
                {primary.label}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Button>
            ) : null}
            {secondary ? (
              <Button variant="secondary" size="lg" className="flex-1" onClick={secondary.onClick}>
                {secondary.label}
              </Button>
            ) : null}
          </div>
        </div>
      </div>
    </Modal>
  );
}
