import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import {
  ArrowRight,
  BookOpen,
  Code2,
  Eye,
  FlaskConical,
  RefreshCw,
  ShieldCheck,
  Target,
  Timer,
  Trophy,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/inputs';
import { BrandMark } from '@/components/navigation/NavRail';
import { CompilerStatusCard } from '@/components/feedback/CompilerReadiness';
import { APP_STAGE, APP_VERSION } from '@/lib/appInfo';
import { useForgeStore } from '@/stores/forgeStore';
import { cn } from '@/lib/utils';

const GOALS = [
  { id: 'interview', label: 'Ace a C++ interview', detail: 'Technical tests, whiteboard problems and follow-up questions.', icon: Target },
  { id: 'assessment', label: 'Pass a coding assessment', detail: 'Timed online tests with unseen problems and hidden cases.', icon: Timer },
  { id: 'learn', label: 'Learn C++ properly', detail: 'From the memory model to modern C++20 idioms.', icon: BookOpen },
  { id: 'refresh', label: 'Refresh my fundamentals', detail: 'I know programming; I want C++ fluency and pattern recognition.', icon: RefreshCw },
];

const HIGHLIGHTS = [
  { icon: Eye, title: 'Learn by seeing and doing', body: 'Interactive demos, prediction steps and real C++ execution in every lesson.' },
  { icon: Code2, title: 'Real compiler, real tests', body: 'Your code compiles and runs on this computer against public and hidden test cases.' },
  { icon: FlaskConical, title: 'Visual labs and timed tests', body: 'Memory, sorting, graphs and DP simulators, plus a full assessment simulator with reports.' },
  { icon: Trophy, title: 'Progress that means something', body: 'XP, achievements, streaks and a mastery matrix built from your quiz, exercise and review results.' },
];

/** First-run experience: creates the local learner profile. */
export function Onboarding() {
  const createProfile = useForgeStore((s) => s.createProfile);
  const reduce = useReducedMotion();
  const [name, setName] = useState('');
  const [goal, setGoal] = useState('learn');
  const [touched, setTouched] = useState(false);

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    setTouched(true);
    if (!name.trim()) return;
    createProfile(name.trim(), GOALS.find((g) => g.id === goal)?.label);
  };

  return (
    <div className="relative min-h-screen overflow-hidden">
      <main className="mx-auto grid min-h-screen w-full max-w-6xl items-center gap-10 px-5 py-10 lg:grid-cols-[1.1fr_1fr] lg:gap-14 lg:px-8">
        {/* Left: pitch */}
        <motion.div
          initial={reduce ? false : { opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: [0.2, 0.8, 0.2, 1] }}
        >
          <div className="flex items-center gap-3">
            <BrandMark />
            <span className="font-display text-lg font-semibold tracking-[0.22em] text-mist-50">FORGE</span>
            <span className="rounded-md border border-amber-400/25 bg-amber-400/[0.08] px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-amber-300">
              {APP_STAGE} {APP_VERSION}
            </span>
          </div>

          <h1 className="mt-8 font-display text-4xl font-semibold leading-[1.04] tracking-tight text-mist-50 sm:text-5xl lg:text-[56px]">
            Build the mind <br />
            behind the code.
          </h1>
          <p className="mt-5 max-w-xl text-base leading-7 text-mist-300">
            FORGE is a practice space for C++ problem solving. You will not memorise code here. You will learn to break
            down a problem, plan a solution, recognise the pattern, and write the code yourself under a timer.
          </p>

          <ul className="mt-8 grid gap-3 sm:grid-cols-2">
            {HIGHLIGHTS.map((item) => (
              <li key={item.title} className="forge-panel p-4">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-cyan-400/25 bg-cyan-400/[0.08] text-cyan-300">
                  <item.icon className="h-4 w-4" aria-hidden="true" />
                </span>
                <h2 className="mt-3 font-display text-sm font-semibold text-mist-50">{item.title}</h2>
                <p className="mt-1 text-xs leading-5 text-mist-400">{item.body}</p>
              </li>
            ))}
          </ul>

          <CompilerStatusCard />

          <p className="mt-4 flex items-center gap-2 text-xs text-mist-500">
            <ShieldCheck className="h-4 w-4 text-lime-400" aria-hidden="true" />
            No account needed. Your progress stays on this computer.
          </p>
          <p className="mt-2 text-[11px] leading-4 text-mist-500">
            Early beta {APP_VERSION}. Some features and saved progress formats may change before version 1.0.
          </p>
          <p className="mt-4 text-xs text-mist-400">
            <Link to="/accessibility" className="underline underline-offset-2 hover:text-mist-100">
              Accessibility statement
            </Link>
          </p>
        </motion.div>

        {/* Right: profile form */}
        <motion.form
          onSubmit={submit}
          initial={reduce ? false : { opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1, ease: [0.2, 0.8, 0.2, 1] }}
          className="forge-panel relative p-6 sm:p-7"
          noValidate
        >
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-cyan-300">Set up your forge</p>
          <h2 className="mt-1.5 font-display text-2xl font-semibold text-mist-50">Who is learning?</h2>
          <p className="mt-1.5 text-sm leading-6 text-mist-400">
            This name appears on your dashboard. You can change it later in settings.
          </p>

          <label htmlFor="onboarding-name" className="mt-5 block text-xs font-semibold uppercase tracking-[0.14em] text-mist-400">
            Display name
          </label>
          <Input
            id="onboarding-name"
            value={name}
            onChange={(event) => setName(event.target.value)}
            onBlur={() => setTouched(true)}
            placeholder="e.g. Alex"
            maxLength={32}
            autoFocus
            autoComplete="given-name"
            className="mt-2 h-11 text-[15px]"
            aria-invalid={touched && !name.trim()}
            aria-describedby={touched && !name.trim() ? 'onboarding-name-error' : undefined}
          />
          {touched && !name.trim() ? (
            <p id="onboarding-name-error" className="mt-1.5 text-xs text-rose-300">
              Enter a name to continue. It can be a nickname.
            </p>
          ) : null}

          <fieldset className="mt-5">
            <legend className="text-xs font-semibold uppercase tracking-[0.14em] text-mist-400">What brings you here?</legend>
            <div className="mt-2 grid gap-2 sm:grid-cols-2">
              {GOALS.map((option) => {
                const active = goal === option.id;
                return (
                  <button
                    key={option.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setGoal(option.id)}
                    className={cn(
                      'flex items-start gap-2.5 rounded-xl border p-3 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/70',
                      active
                        ? 'border-cyan-400/45 bg-cyan-400/[0.09]'
                        : 'border-white/[0.08] bg-white/[0.02] hover:border-white/20 hover:bg-white/[0.04]',
                    )}
                  >
                    <option.icon className={cn('mt-0.5 h-4 w-4 shrink-0', active ? 'text-cyan-300' : 'text-mist-500')} aria-hidden="true" />
                    <span className="min-w-0">
                      <span className={cn('block text-sm font-semibold leading-5', active ? 'text-mist-50' : 'text-mist-200')}>{option.label}</span>
                      <span className="mt-0.5 block text-[11px] leading-4 text-mist-500">{option.detail}</span>
                    </span>
                  </button>
                );
              })}
            </div>
          </fieldset>

          <Button type="submit" variant="lime" size="lg" className="mt-6 w-full">
            Enter FORGE <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Button>
          <p className="mt-3 text-center text-[11px] leading-4 text-mist-500">
            Progress, settings and code drafts are saved on this computer. Running code needs a C++ compiler; see the
            check on the left.
          </p>
        </motion.form>
      </main>
    </div>
  );
}
