import { useCallback, useEffect, useState } from 'react';
import { AlertTriangle, CheckCircle2, Loader2, RefreshCw, Terminal, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { checkExecutionHealth, type ExecutionHealth } from '@/services/execution/localAdapter';
import { compilerHelp, type CompilerStep } from '@/lib/compilerHelp';
import { cn } from '@/lib/utils';

type HealthState =
  | { phase: 'checking' }
  | { phase: 'ready'; version?: string }
  | { phase: 'missing'; detail: string }
  | { phase: 'unreachable'; detail: string };

function toState(health: ExecutionHealth): HealthState {
  if (health.ok) return { phase: 'ready', version: health.compiler };
  if (health.runnerUnreachable) return { phase: 'unreachable', detail: health.detail };
  return { phase: 'missing', detail: health.detail };
}

function useCompilerHealth() {
  const [state, setState] = useState<HealthState>({ phase: 'checking' });

  const check = useCallback(() => {
    setState({ phase: 'checking' });
    checkExecutionHealth()
      .then((health) => setState(toState(health)))
      .catch(() =>
        setState({ phase: 'unreachable', detail: 'The local runner did not answer. Restart FORGE and try again.' }),
      );
  }, []);

  useEffect(() => {
    let cancelled = false;
    checkExecutionHealth()
      .then((health) => {
        if (!cancelled) setState(toState(health));
      })
      .catch(() => {
        if (!cancelled) {
          setState({ phase: 'unreachable', detail: 'The local runner did not answer. Restart FORGE and try again.' });
        }
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return { state, recheck: check };
}

function StepList({ steps }: { steps: CompilerStep[] }) {
  return (
    <ol className="mt-2.5 space-y-2 text-xs leading-5 text-mist-300">
      {steps.map((step, index) => (
        <li key={step.text} className="flex gap-2">
          <span className="mt-px w-4 shrink-0 text-mist-500">{index + 1}.</span>
          <span className="min-w-0">
            {step.text}
            {step.code ? (
              <code className="mt-1 block w-fit max-w-full break-words rounded-md border border-white/[0.08] bg-ink-950/70 px-2 py-1 font-mono text-[11px] text-mist-100">
                {step.code}
              </code>
            ) : null}
          </span>
        </li>
      ))}
    </ol>
  );
}

function MissingRunner({ state, recheck }: { state: HealthState; recheck: () => void }) {
  const help = compilerHelp();
  const missing = state.phase === 'missing';
  return (
    <div
      role="status"
      className="rounded-xl border border-amber-400/25 bg-amber-400/[0.05] p-4 text-left"
    >
      <div className="flex items-start gap-2.5">
        <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" aria-hidden="true" />
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold text-mist-50">
            {missing ? 'Install a C++ compiler to run code' : 'The local runner did not answer'}
          </p>
          {missing ? (
            <>
              <p className="mt-1 text-xs leading-5 text-mist-300">
                You can read lessons and study now. To compile and run code, FORGE needs a C++ compiler on this
                computer. It is a free one-time install.
              </p>
              <p className="mt-3 text-xs font-semibold text-mist-100">{help.heading}</p>
              <p className="mt-0.5 text-xs leading-5 text-mist-400">{help.intro}</p>
              <StepList steps={help.steps} />
            </>
          ) : (
            <p className="mt-1 text-xs leading-5 text-mist-300">
              Restart FORGE and try again. If the message stays, reinstall the app. Running from source? Start it with{' '}
              <span className="font-mono text-mist-100">npm run dev</span>.
            </p>
          )}
          <Button variant="secondary" size="sm" className="mt-3" onClick={recheck}>
            <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
            Check again
          </Button>
        </div>
      </div>
    </div>
  );
}

/**
 * Onboarding card: shows whether a compiler is ready, or the install steps
 * for this OS.
 */
export function CompilerStatusCard() {
  const { state, recheck } = useCompilerHealth();

  if (state.phase === 'checking') {
    return (
      <div
        role="status"
        className="mt-3 flex items-center gap-2.5 rounded-xl border border-white/[0.08] bg-white/[0.02] px-3.5 py-3 text-xs text-mist-300"
      >
        <Loader2 className="h-4 w-4 animate-spin text-cyan-300" aria-hidden="true" />
        Checking for a C++ compiler on this computer...
      </div>
    );
  }

  if (state.phase === 'ready') {
    return (
      <div
        role="status"
        className="mt-3 flex items-start gap-2.5 rounded-xl border border-lime-400/25 bg-lime-400/[0.05] px-3.5 py-3 text-left"
      >
        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-lime-300" aria-hidden="true" />
        <div className="min-w-0">
          <p className="text-xs font-semibold text-mist-50">C++ compiler ready</p>
          <p className="mt-0.5 break-words text-[11px] leading-4 text-mist-400">
            {state.version ?? 'clang++ or g++ was found on this computer.'} You can run and test code in every lesson.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="mt-3">
      <MissingRunner state={state} recheck={recheck} />
    </div>
  );
}

/**
 * App-wide banner for users who skipped the compiler install. Hidden when the
 * runner is ready.
 */
export function CompilerBanner() {
  const { state, recheck } = useCompilerHealth();
  const [dismissed, setDismissed] = useState(false);

  if (dismissed || state.phase === 'checking' || state.phase === 'ready') return null;

  return (
    <div className={cn('relative mb-6')}>
      <button
        type="button"
        onClick={() => setDismissed(true)}
        aria-label="Hide compiler notice"
        className="absolute right-2.5 top-2.5 rounded-md p-1 text-mist-400 transition-colors hover:bg-white/[0.06] hover:text-mist-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/60"
      >
        <X className="h-3.5 w-3.5" aria-hidden="true" />
      </button>
      <div className="[&>div]:mt-0 [&>div]:pr-9">
        <MissingRunner state={state} recheck={recheck} />
      </div>
    </div>
  );
}

/** Settings block: full runner status with install steps when offline. */
export function CompilerSettingsStatus() {
  const { state, recheck } = useCompilerHealth();

  return (
    <div className="rounded-xl border border-white/[0.07] bg-ink-900/60 p-3">
      <div className="flex items-start gap-2.5">
        <Terminal className="mt-0.5 h-4 w-4 shrink-0 text-cyan-300" aria-hidden="true" />
        <div className="min-w-0 flex-1 text-xs leading-5">
          <p className="font-medium text-mist-100">
            Local C++ runner
            {state.phase === 'ready' ? (
              <span className="ml-2 text-lime-300">ready</span>
            ) : state.phase === 'checking' ? (
              <span className="ml-2 text-mist-400">checking...</span>
            ) : (
              <span className="ml-2 text-rose-300">needs setup</span>
            )}
          </p>
          {state.phase === 'ready' ? (
            <p className="mt-0.5 break-words text-mist-400">
              {state.version ?? 'g++ or clang++ is ready on this computer.'} Code is compiled and run in a temporary
              folder with time and output limits.
            </p>
          ) : null}
          {state.phase === 'checking' ? (
            <p className="mt-0.5 text-mist-400">Checking for g++ or clang++ on this computer...</p>
          ) : null}
        </div>
      </div>
      {state.phase === 'missing' || state.phase === 'unreachable' ? (
        <div className="mt-3">
          <MissingRunner state={state} recheck={recheck} />
        </div>
      ) : null}
    </div>
  );
}
