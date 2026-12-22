import { useEffect, useRef, useState } from 'react';
import { Coffee, Pause, Play, Timer } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Modal } from '@/components/ui/dialog';
import { useForgeStore } from '@/stores/forgeStore';
import { useUiStore } from '@/stores/uiStore';
import { formatClock } from '@/lib/date';
import { cn } from '@/lib/utils';

const SESSION_OPTIONS = [
  { minutes: 15, label: '15 min', blurb: 'A short lesson or a quick flashcard review.' },
  { minutes: 25, label: '25 min', blurb: 'One lesson or one challenge.' },
  { minutes: 45, label: '45 min', blurb: 'A full challenge or a mock assessment.' },
];

/** Study session timer: start a 15/25/45-minute focus block, auto-complete and get a break reminder. */
export function SessionControl() {
  const session = useForgeStore((s) => s.activeSession);
  const startSession = useForgeStore((s) => s.startSession);
  const endSession = useForgeStore((s) => s.endSession);
  const [open, setOpen] = useState(false);
  const [now, setNow] = useState(() => Date.now());
  const completing = useRef<string | null>(null);

  useEffect(() => {
    if (!session) return;
    setNow(Date.now());
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, [session]);

  const elapsed = session ? Math.max(0, Math.floor((now - new Date(session.startedAt).getTime()) / 1000)) : 0;
  const remaining = session ? Math.max(0, session.plannedMinutes * 60 - elapsed) : 0;

  useEffect(() => {
    if (!session || remaining > 0 || completing.current === session.id) return;
    completing.current = session.id;
    const reward = endSession(true);
    useUiStore.getState().notify({
      kind: 'break',
      title: reward.xpGained > 0 ? `Focus session complete: +${reward.xpGained} XP` : 'Focus session complete',
      description: 'Take a 5-minute break. Stand up, look away from the screen, then come back.',
    });
  }, [remaining, session, endSession]);

  const finishEarly = () => {
    endSession(false);
    setOpen(false);
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className={cn(
          'inline-flex h-9 items-center gap-2 rounded-xl px-2.5 text-xs font-medium tabular-nums transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/70',
          session
            ? 'bg-lime-400/10 text-lime-200 hover:bg-lime-400/15'
            : 'text-mist-400 hover:bg-white/[0.05] hover:text-mist-100',
        )}
        aria-label={session ? `Focus session, ${formatClock(remaining)} remaining. Open timer.` : 'Start a focus session'}
      >
        <Timer className="h-4 w-4 shrink-0" aria-hidden="true" />
        {/* The label collapses to the icon on small screens; the countdown stays visible. */}
        <span className={session ? '' : 'hidden sm:inline'}>{session ? formatClock(remaining) : 'Focus'}</span>
      </button>

      <Modal open={open} onClose={() => setOpen(false)} title="Focus sessions" size="md">
        {session ? (
          <div className="space-y-4">
            <div className="rounded-2xl border border-lime-400/25 bg-lime-400/[0.05] p-5 text-center">
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-lime-300">
                {session.kind === 'focus' ? 'Focus session in progress' : 'Open study session'}
              </p>
              <p className="mt-2 font-display text-5xl font-semibold tabular-nums text-mist-50">{formatClock(remaining)}</p>
              <p className="mt-1 text-xs text-mist-400">
                {session.plannedMinutes} min planned · {formatClock(elapsed)} elapsed
              </p>
            </div>
            <p className="text-sm leading-6 text-mist-400">
              One task at a time. When the timer ends you get 5 XP and a break reminder. You can end early without
              losing progress. Your code and lesson position are saved automatically.
            </p>
            <div className="flex flex-col gap-2 sm:flex-row">
              <Button variant="secondary" className="flex-1" onClick={finishEarly}>
                <Pause className="h-4 w-4" aria-hidden="true" />
                End session early
              </Button>
              <Button variant="primary" className="flex-1" onClick={() => setOpen(false)}>
                <Play className="h-4 w-4" aria-hidden="true" />
                Keep focusing
              </Button>
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            <p className="text-sm leading-6 text-mist-400">
              Pick a block that fits your schedule. Short sessions most days work better than one long session a week.
            </p>
            <div className="grid gap-2">
              {SESSION_OPTIONS.map((option) => (
                <button
                  key={option.minutes}
                  type="button"
                  onClick={() => {
                    startSession(option.minutes, 'focus');
                    setNow(Date.now());
                    setOpen(false);
                    useUiStore.getState().notify({
                      kind: 'info',
                      title: `${option.minutes}-minute focus session started`,
                      description: 'Choose one task. The timer runs in the top bar.',
                    });
                  }}
                  className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/[0.03] p-3.5 text-left transition-colors hover:border-cyan-400/40 hover:bg-cyan-400/[0.06] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/70"
                >
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-cyan-400/10 font-display text-sm font-semibold text-cyan-300">
                    {option.minutes}
                  </span>
                  <span className="min-w-0">
                    <span className="block text-sm font-semibold text-mist-50">{option.label} focus block</span>
                    <span className="block text-xs leading-5 text-mist-400">{option.blurb}</span>
                  </span>
                </button>
              ))}
            </div>
            <p className="flex items-start gap-2 rounded-xl border border-white/[0.07] bg-ink-900/60 p-3 text-xs leading-5 text-mist-400">
              <Coffee className="mt-0.5 h-4 w-4 shrink-0 text-violet-300" aria-hidden="true" />
              After each block, take 5 minutes away from the screen.
            </p>
          </div>
        )}
      </Modal>
    </>
  );
}
