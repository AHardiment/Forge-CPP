import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Coffee, Info, Rocket, Trophy, X, Zap } from 'lucide-react';
import { useUiStore, type AppNotification } from '@/stores/uiStore';
import { AchievementIcon } from './achievementIcons';

const KIND_STYLE: Record<AppNotification['kind'], { border: string; iconColor: string; Icon: typeof Zap }> = {
  xp: { border: 'border-l-cyan-400', iconColor: 'text-cyan-300', Icon: Zap },
  achievement: { border: 'border-l-amber-400', iconColor: 'text-amber-300', Icon: Trophy },
  'level-up': { border: 'border-l-lime-400', iconColor: 'text-lime-300', Icon: Rocket },
  info: { border: 'border-l-sky-400', iconColor: 'text-sky-400', Icon: Info },
  break: { border: 'border-l-violet-400', iconColor: 'text-violet-300', Icon: Coffee },
};

function NotificationItem({ notification }: { notification: AppNotification }) {
  const dismiss = useUiStore((s) => s.dismissNotification);
  const reduce = useReducedMotion();
  const style = KIND_STYLE[notification.kind];

  useEffect(() => {
    const timer = setTimeout(() => dismiss(notification.id), 5200);
    return () => clearTimeout(timer);
  }, [notification.id, dismiss]);

  const Icon = style.Icon;

  return (
    <motion.li
      layout={!reduce}
      initial={reduce ? false : { opacity: 0, x: 32, scale: 0.96 }}
      animate={{ opacity: 1, x: 0, scale: 1 }}
      exit={reduce ? { opacity: 0 } : { opacity: 0, x: 24, scale: 0.96 }}
      transition={{ duration: 0.24, ease: [0.2, 0.8, 0.2, 1] }}
      className={`pointer-events-auto flex w-[min(92vw,360px)] items-start gap-3 rounded-xl border border-white/10 border-l-2 ${style.border} bg-ink-800/95 p-3.5 shadow-lift backdrop-blur`}
      role="status"
    >
      <span className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white/[0.06] ${style.iconColor}`}>
        {notification.icon ? (
          <AchievementIcon name={notification.icon} className="h-4 w-4" />
        ) : (
          <Icon className="h-4 w-4" aria-hidden="true" />
        )}
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-sm font-semibold leading-5 text-mist-50">{notification.title}</p>
        {notification.description ? (
          <p className="mt-0.5 text-xs leading-5 text-mist-400">{notification.description}</p>
        ) : null}
        {typeof notification.xp === 'number' && notification.xp > 0 ? (
          <span className="mt-1.5 inline-flex items-center rounded-full bg-lime-400/10 px-2 py-0.5 text-[11px] font-semibold text-lime-300">
            +{notification.xp} XP
          </span>
        ) : null}
      </div>
      <button
        type="button"
        onClick={() => dismiss(notification.id)}
        className="rounded-md p-1 text-mist-500 transition-colors hover:bg-white/[0.06] hover:text-mist-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/70"
        aria-label="Dismiss notification"
      >
        <X className="h-3.5 w-3.5" />
      </button>
    </motion.li>
  );
}

/** Bottom-right stack of XP, achievement and level-up notifications. */
export function NotificationStack() {
  const notifications = useUiStore((s) => s.notifications);
  const [dialogOpen, setDialogOpen] = useState(false);

  // A dialog (such as the lesson reward) already lists new achievements and level-ups.
  // Hide the duplicate toasts while it is open and drop the duplicate reward toasts.
  useEffect(() => {
    const check = () => {
      const open = document.querySelector('[role="dialog"]') !== null;
      setDialogOpen(open);
      if (!open) return;
      const ui = useUiStore.getState();
      for (const notification of ui.notifications) {
        if (notification.kind === 'achievement' || notification.kind === 'level-up') {
          ui.dismissNotification(notification.id);
        }
      }
    };
    const observer = new MutationObserver(check);
    observer.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['role'] });
    check();
    return () => observer.disconnect();
  }, []);

  if (dialogOpen) return null;

  return (
    <ul
      className="pointer-events-none fixed bottom-20 right-3 z-[90] flex flex-col items-end gap-2 sm:bottom-5 sm:right-5"
      aria-live="polite"
      aria-label="Notifications"
    >
      <AnimatePresence initial={false}>
        {notifications.map((n) => (
          <NotificationItem key={n.id} notification={n} />
        ))}
      </AnimatePresence>
    </ul>
  );
}
