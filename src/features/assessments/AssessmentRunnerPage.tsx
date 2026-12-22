import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  Clock,
  FileText,
  Flag,
  ListChecks,
  Loader2,
  Play,
  RotateCcw,
  ShieldOff,
  Target,
  Timer,
  TriangleAlert,
} from 'lucide-react';
import type { Assessment, AssessmentQuestionResult, Problem, RunOutcome } from '@/types';
import { ASSESSMENT_MAP } from '@/data/curriculum/assessments';
import { PROBLEM_MAP } from '@/data/curriculum/problems';
import { topicTitle } from '@/data/topics';
import { useForgeStore } from '@/stores/forgeStore';
import { useUiStore } from '@/stores/uiStore';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Modal } from '@/components/ui/dialog';
import { PageHeader, Panel } from '@/components/ui/panel';
import { Markdown } from '@/components/content/markdown';
import { EmptyState } from '@/components/feedback/EmptyState';
import { CodingWorkspace } from '@/features/coding/CodingWorkspace';
import { evaluateAssessment } from '@/services/assessment/evaluate';
import { runTests } from '@/services/execution/testRunner';
import { DIFFICULTY_META } from '@/lib/content';
import { formatClock, relativeTime } from '@/lib/date';
import { cn } from '@/lib/utils';

/* ------------------------------------------------------------------ */
/* Shared bits                                                         */
/* ------------------------------------------------------------------ */

function SectionLabel({ children }: { children: React.ReactNode }) {
  return <h3 className="mb-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-mist-500">{children}</h3>;
}

function ProblemBriefing({ problem, index, total }: { problem: Problem; index: number; total: number }) {
  const diff = DIFFICULTY_META[problem.difficulty];
  return (
    <Panel className="p-5 sm:p-6">
      <div className="flex flex-wrap items-center gap-2">
        <Badge tone="violet">
          Question {index + 1} of {total}
        </Badge>
        <Badge tone={diff.tone}>{diff.label}</Badge>
        <Badge tone="neutral">
          <Clock className="h-3 w-3" aria-hidden="true" /> ~{problem.estimatedMinutes} min
        </Badge>
        <Badge tone="neutral">
          <ListChecks className="h-3 w-3" aria-hidden="true" /> {problem.tests.length} tests
        </Badge>
      </div>

      <h2 className="mt-3 font-display text-2xl font-semibold leading-tight text-mist-50">{problem.title}</h2>

      <p className="mt-3 flex items-start gap-2 rounded-xl border border-amber-400/20 bg-amber-400/[0.05] px-3 py-2 text-xs leading-5 text-amber-200/90">
        <ShieldOff className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        Assessment mode: hints and reference solutions are disabled. Run tests sample cases; hidden tests are evaluated
        when you finish.
      </p>

      <div className="mt-4">
        <Markdown>{problem.statement}</Markdown>
      </div>

      <div className="mt-5 space-y-4 rounded-xl border border-white/[0.07] bg-ink-900/50 p-4">
        <div>
          <SectionLabel>Input format</SectionLabel>
          <Markdown compact>{problem.inputFormat}</Markdown>
        </div>
        <div>
          <SectionLabel>Output format</SectionLabel>
          <Markdown compact>{problem.outputFormat}</Markdown>
        </div>
        <div>
          <SectionLabel>Constraints</SectionLabel>
          <ul className="list-disc space-y-1 pl-5 marker:text-cyan-400/70">
            {problem.constraints.map((constraint, i) => (
              <li key={i} className="forge-prose forge-prose-compact">
                <Markdown compact>{constraint}</Markdown>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="mt-5">
        <SectionLabel>Examples</SectionLabel>
        <div className="space-y-3">
          {problem.examples.map((example, i) => (
            <div key={i} className="overflow-hidden rounded-xl border border-white/[0.07]">
              <div className="border-b border-white/[0.06] bg-white/[0.03] px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-mist-400">
                Example {i + 1}
              </div>
              <div className="grid gap-px bg-white/[0.06] sm:grid-cols-2">
                <div className="bg-ink-900/80 p-3">
                  <p className="mb-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-mist-500">Input</p>
                  <pre className="overflow-x-auto whitespace-pre-wrap font-mono text-xs leading-5 text-mist-100">
                    {example.input === '' ? '(no input)' : example.input}
                  </pre>
                </div>
                <div className="bg-ink-900/80 p-3">
                  <p className="mb-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-mist-500">Output</p>
                  <pre className="overflow-x-auto whitespace-pre-wrap font-mono text-xs leading-5 text-lime-200">
                    {example.output}
                  </pre>
                </div>
              </div>
              {example.explanation ? (
                <div className="border-t border-white/[0.06] bg-ink-900/60 p-3">
                  <Markdown compact>{example.explanation}</Markdown>
                </div>
              ) : null}
            </div>
          ))}
        </div>
      </div>

      {problem.edgeCases.length > 0 ? (
        <div className="mt-5">
          <SectionLabel>Edge cases to handle</SectionLabel>
          <ul className="list-disc space-y-1 pl-5 marker:text-amber-400/70">
            {problem.edgeCases.map((edge, i) => (
              <li key={i} className="forge-prose forge-prose-compact">
                <Markdown compact>{edge}</Markdown>
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      <p className="mt-5 text-xs leading-5 text-mist-500">
        You can move between questions freely using the numbers at the top. Your code is saved per question, so nothing
        is lost when you switch.
      </p>
    </Panel>
  );
}

/* ------------------------------------------------------------------ */
/* Intro / briefing screen                                             */
/* ------------------------------------------------------------------ */

const RULES = [
  { icon: Timer, text: 'The countdown starts the moment you press Start. When it reaches zero the assessment finishes automatically.' },
  { icon: ShieldOff, text: 'Hints and reference solutions are disabled for the whole attempt.' },
  { icon: Play, text: 'Run and Submit compile and test against the sample cases only. Hidden tests are evaluated when you finish.' },
  { icon: ListChecks, text: 'Switch between questions freely from the top bar. Each question keeps its own code.' },
  { icon: FileText, text: 'Finish early at any time. Every solution you touched is compiled and run against the full test set.' },
  { icon: Target, text: 'Your score combines test passes across all questions. Partial solutions earn partial credit.' },
];

function AssessmentIntro({ assessment }: { assessment: Assessment }) {
  const attempts = useForgeStore((s) => s.assessments);
  const mine = attempts.filter((a) => a.assessmentId === assessment.id);
  const best = mine.reduce((max, a) => Math.max(max, a.score), 0);
  const passed = mine.some((a) => a.passed);
  const lastAttempt = mine[0];
  const diff = DIFFICULTY_META[assessment.difficulty];
  const passScore = assessment.passScore ?? 60;
  const problems = useMemo(
    () => assessment.problemIds.map((id) => PROBLEM_MAP[id]).filter((p): p is Problem => Boolean(p)),
    [assessment.problemIds],
  );

  return (
    <div className="mx-auto max-w-4xl">
      <Link
        to="/assessments"
        className="mb-5 inline-flex items-center gap-1.5 text-xs font-medium text-mist-400 transition-colors hover:text-mist-100"
      >
        <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" /> All assessments
      </Link>

      <PageHeader
        eyebrow={assessment.kind === 'mock' ? 'Mock assessment' : 'Module assessment'}
        title={assessment.title}
        description={assessment.description}
      />

      <div className="mb-5 flex flex-wrap items-center gap-2">
        <Badge tone={diff.tone}>{diff.label}</Badge>
        <Badge tone="cyan">
          <Clock className="h-3 w-3" aria-hidden="true" /> {assessment.durationMinutes} minutes
        </Badge>
        <Badge tone="neutral">
          <ListChecks className="h-3 w-3" aria-hidden="true" /> {problems.length} questions
        </Badge>
        <Badge tone="neutral">
          <Target className="h-3 w-3" aria-hidden="true" /> Pass mark {passScore}%
        </Badge>
        <Badge tone="lime">Reward +{assessment.xp} XP</Badge>
      </div>

      <div className="grid gap-4 lg:grid-cols-[1.05fr_0.95fr]">
        <Panel className="p-5 sm:p-6">
          <h2 className="font-display text-lg font-semibold text-mist-50">Before you start</h2>
          <ul className="mt-4 space-y-3">
            {RULES.map((rule) => (
              <li key={rule.text} className="flex items-start gap-3">
                <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-cyan-400/20 bg-cyan-400/[0.07] text-cyan-300">
                  <rule.icon className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
                <span className="text-sm leading-6 text-mist-300">{rule.text}</span>
              </li>
            ))}
          </ul>

          {mine.length > 0 ? (
            <div className="mt-5 rounded-xl border border-white/[0.07] bg-ink-900/60 p-4">
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-mist-500">Your history with this assessment</p>
              <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm">
                <span className="text-mist-300">
                  Best score: <span className={cn('font-display text-lg font-semibold', passed ? 'text-lime-300' : 'text-amber-300')}>{best}%</span>
                </span>
                <span className="text-mist-300">
                  Attempts: <span className="font-semibold text-mist-50">{mine.length}</span>
                </span>
                {passed ? (
                  <Badge tone="lime">
                    <CheckCircle2 className="h-3 w-3" aria-hidden="true" /> Passed
                  </Badge>
                ) : (
                  <Badge tone="amber">Not passed yet</Badge>
                )}
              </div>
              {lastAttempt ? (
                <Link
                  to={`/assessments/${assessment.id}/report/${lastAttempt.id}`}
                  className="mt-3 inline-flex items-center gap-1.5 text-xs font-medium text-cyan-300 hover:text-cyan-200 hover:underline"
                >
                  View last report ({relativeTime(lastAttempt.completedAt)}) →
                </Link>
              ) : null}
            </div>
          ) : null}
        </Panel>

        <Panel className="p-5 sm:p-6">
          <h2 className="font-display text-lg font-semibold text-mist-50">Questions</h2>
          <p className="mt-1 text-xs leading-5 text-mist-500">Full statements are shown once the timer starts.</p>
          <ol className="mt-4 space-y-2.5">
            {problems.map((problem, index) => {
              const problemDiff = DIFFICULTY_META[problem.difficulty];
              return (
                <li key={problem.id} className="rounded-xl border border-white/[0.07] bg-ink-900/50 p-3.5">
                  <div className="flex items-start gap-3">
                    <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-white/[0.04] font-mono text-[11px] font-semibold text-mist-300">
                      {index + 1}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="text-sm font-semibold text-mist-50">{problem.title}</p>
                        <Badge tone={problemDiff.tone}>{problemDiff.label}</Badge>
                      </div>
                      <p className="mt-1 text-xs text-mist-500">~{problem.estimatedMinutes} min</p>
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {problem.topics.slice(0, 3).map((topic) => (
                          <span key={topic} className="rounded-full border border-white/[0.07] bg-white/[0.03] px-2 py-0.5 text-[11px] text-mist-400">
                            {topicTitle(topic)}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                </li>
              );
            })}
          </ol>
        </Panel>
      </div>

      <div className="mt-6 flex flex-col-reverse items-stretch gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs leading-5 text-mist-500">
          The clock starts after you press the button. Find a quiet spot first.
        </p>
        <Link to={`/assessments/${assessment.id}/take`} className="shrink-0">
          <Button variant="lime" size="lg" className="w-full sm:w-auto">
            <Play className="h-4 w-4" aria-hidden="true" /> Start assessment
          </Button>
        </Link>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Live assessment session                                             */
/* ------------------------------------------------------------------ */

interface QuestionState {
  touched: boolean;
  publicPassed: number;
  publicTotal: number;
  solvedPublic: boolean;
  timeSpentSec: number;
}

const EMPTY_Q_STATE: QuestionState = {
  touched: false,
  publicPassed: 0,
  publicTotal: 0,
  solvedPublic: false,
  timeSpentSec: 0,
};

function draftKey(assessmentId: string, problemId: string): string {
  return `assessment:${assessmentId}:${problemId}`;
}

function AssessmentSession({ assessment }: { assessment: Assessment }) {
  const navigate = useNavigate();
  const problems = useMemo(
    () => assessment.problemIds.map((id) => PROBLEM_MAP[id]).filter((p): p is Problem => Boolean(p)),
    [assessment.problemIds],
  );

  const startedAtRef = useRef<string>(new Date().toISOString());
  const timeLimitSec = assessment.durationMinutes * 60;
  const [now, setNow] = useState<number>(() => Date.now());
  const [index, setIndex] = useState(0);
  const [finishOpen, setFinishOpen] = useState(false);
  const [phase, setPhase] = useState<'idle' | 'evaluating' | 'error'>('idle');
  const [evalMessage, setEvalMessage] = useState('');
  const [finishError, setFinishError] = useState<string | null>(null);
  const [lastMinuteAnnounced, setLastMinuteAnnounced] = useState(false);

  const qStatesRef = useRef<QuestionState[]>(problems.map(() => ({ ...EMPTY_Q_STATE })));
  const [qStates, setQStates] = useState<QuestionState[]>(() => problems.map(() => ({ ...EMPTY_Q_STATE })));
  const switchStampRef = useRef<number>(Date.now());
  const finishingRef = useRef(false);

  const updateQ = useCallback((i: number, patch: Partial<QuestionState>) => {
    const next = qStatesRef.current.map((state, idx) => (idx === i ? { ...state, ...patch } : state));
    qStatesRef.current = next;
    setQStates(next);
  }, []);

  /* Focus mode + timer */
  useEffect(() => {
    useUiStore.getState().setFocusMode(true);
    return () => useUiStore.getState().setFocusMode(false);
  }, []);

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  const elapsedSec = Math.max(0, Math.floor((now - new Date(startedAtRef.current).getTime()) / 1000));
  const remaining = Math.max(0, timeLimitSec - elapsedSec);

  /* Leaving a question: bank its time and detect whether the draft changed. */
  const switchTo = useCallback(
    (next: number) => {
      if (next === index || next < 0 || next >= problems.length) return;
      const leaving = problems[index];
      const elapsed = Math.floor((Date.now() - switchStampRef.current) / 1000);
      switchStampRef.current = Date.now();
      if (leaving) {
        const draft = useForgeStore.getState().drafts[draftKey(assessment.id, leaving.id)];
        const state = qStatesRef.current[index] ?? EMPTY_Q_STATE;
        updateQ(index, {
          timeSpentSec: state.timeSpentSec + Math.max(0, elapsed),
          touched: state.touched || (draft !== undefined && draft.trim() !== leaving.starterCode.trim()),
        });
      }
      setIndex(next);
    },
    [assessment.id, index, problems, updateQ],
  );

  const handleSubmitResult = useCallback(
    (outcome: RunOutcome) => {
      updateQ(index, {
        touched: true,
        publicPassed: outcome.passedCount,
        publicTotal: outcome.totalCount,
        solvedPublic: outcome.status === 'passed',
      });
    },
    [index, updateQ],
  );

  /* Finish: evaluate every touched question against the full test set. */
  const finish = useCallback(async () => {
    if (finishingRef.current) return;
    finishingRef.current = true;
    setFinishOpen(false);
    setFinishError(null);
    setPhase('evaluating');
    setEvalMessage('Preparing your solutions…');

    try {
      const completedAt = new Date().toISOString();
      const startMs = new Date(startedAtRef.current).getTime();
      const durationSec = Math.max(1, Math.round((Date.now() - startMs) / 1000));
      const leftElapsed = Math.max(0, Math.floor((Date.now() - switchStampRef.current) / 1000));
      const states = qStatesRef.current;
      const results: AssessmentQuestionResult[] = [];
      const drafts = useForgeStore.getState().drafts;

      for (let i = 0; i < problems.length; i++) {
        const problem = problems[i];
        if (!problem) continue;
        setEvalMessage(`Compiling and testing question ${i + 1} of ${problems.length}: ${problem.title}`);
        const key = draftKey(assessment.id, problem.id);
        const code = drafts[key] ?? problem.starterCode;
        const timeSpentSec = (states[i]?.timeSpentSec ?? 0) + (i === index ? leftElapsed : 0);
        const totalTests = problem.tests.length;
        const untouched = code.trim() === problem.starterCode.trim();

        if (untouched) {
          results.push({
            problemId: problem.id,
            status: 'skipped',
            passedTests: 0,
            totalTests,
            code,
            timeSpentSec,
          });
          continue;
        }

        const outcome = await runTests({
          standard: 'cpp20',
          code,
          tests: problem.tests,
          mode: 'submit',
        });
        const passedTests = outcome.status === 'passed' ? totalTests : outcome.passedCount;
        const status: AssessmentQuestionResult['status'] =
          outcome.status === 'passed' && totalTests > 0 ? 'solved' : passedTests > 0 ? 'partial' : 'attempted';
        results.push({
          problemId: problem.id,
          status,
          passedTests,
          totalTests,
          code,
          timeSpentSec,
        });
      }

      setEvalMessage('Scoring your attempt and writing your report…');
      const attempt = evaluateAssessment({
        assessment,
        results,
        startedAt: startedAtRef.current,
        completedAt,
        durationSec,
      });
      useForgeStore.getState().saveAssessmentAttempt(attempt);
      navigate(`/assessments/${assessment.id}/report/${attempt.id}`, { replace: true });
    } catch (error) {
      finishingRef.current = false;
      setPhase('error');
      setFinishError(error instanceof Error ? error.message : 'Something went wrong while evaluating your solutions.');
    }
  }, [assessment, index, navigate, problems]);

  /* Auto-finish when the clock reaches zero. */
  useEffect(() => {
    if (remaining <= 0 && phase === 'idle' && !finishingRef.current) {
      void finish();
    }
  }, [remaining, phase, finish]);

  useEffect(() => {
    if (remaining <= 60 && remaining > 0 && !lastMinuteAnnounced) setLastMinuteAnnounced(true);
  }, [remaining, lastMinuteAnnounced]);

  const current = problems[index];
  if (!current) {
    return (
      <EmptyState
        title="This assessment has no questions"
        description="The assessment definition is empty. Pick another assessment."
        action={
          <Link to="/assessments">
            <Button variant="primary">All assessments</Button>
          </Link>
        }
      />
    );
  }

  const fraction = remaining / Math.max(1, timeLimitSec);
  const timerTone =
    remaining <= 60
      ? 'border-rose-400/50 bg-rose-400/[0.12] text-rose-200'
      : fraction <= 0.2
        ? 'border-amber-400/45 bg-amber-400/[0.1] text-amber-200'
        : 'border-white/10 bg-white/[0.04] text-mist-100';

  const answeredCount = qStates.filter((s) => s.touched).length;
  const unansweredCount = problems.length - answeredCount;

  if (phase === 'evaluating') {
    return (
      <div className="mx-auto flex min-h-[70vh] max-w-xl items-center justify-center">
        <Panel className="w-full p-8 text-center" role="status" aria-live="polite">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-cyan-400/30 bg-cyan-400/10 text-cyan-300">
            <Loader2 className="h-6 w-6 animate-spin" aria-hidden="true" />
          </div>
          <h1 className="mt-5 font-display text-2xl font-semibold text-mist-50">Evaluating your solutions</h1>
          <p className="mt-2 text-sm leading-6 text-mist-400">
            Every question you touched is being compiled and run against the full test set, including hidden tests. Keep
            this tab open. This usually takes a few seconds per question.
          </p>
          <p className="mt-4 rounded-xl border border-white/[0.07] bg-ink-900/60 px-3 py-2.5 font-mono text-xs text-cyan-200">
            {evalMessage}
          </p>
        </Panel>
      </div>
    );
  }

  if (phase === 'error') {
    return (
      <div className="mx-auto flex min-h-[70vh] max-w-xl items-center justify-center">
        <Panel className="w-full p-8 text-center" role="alert">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-rose-400/30 bg-rose-400/10 text-rose-300">
            <AlertTriangle className="h-6 w-6" aria-hidden="true" />
          </div>
          <h1 className="mt-5 font-display text-2xl font-semibold text-mist-50">We could not finish scoring</h1>
          <p className="mt-2 text-sm leading-6 text-mist-400">
            {finishError ?? 'An unexpected error interrupted the evaluation.'} Your code is still saved in this browser
            for each question. Try again, or go back to the assessment list.
          </p>
          <div className="mt-5 flex flex-col justify-center gap-2 sm:flex-row">
            <Button variant="lime" onClick={() => void finish()}>
              <RotateCcw className="h-4 w-4" aria-hidden="true" /> Try again
            </Button>
            <Link to="/assessments">
              <Button variant="secondary" className="w-full sm:w-auto">
                Back to assessments
              </Button>
            </Link>
          </div>
        </Panel>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[1500px]">
      {/* Sticky assessment bar */}
      <div className="sticky top-0 z-30 -mx-4 mb-4 border-b border-white/[0.07] bg-ink-900/92 px-4 py-2.5 backdrop-blur-xl sm:-mx-6 sm:px-6 lg:-mx-8 lg:px-8">
        <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
          <div className="flex min-w-0 items-center gap-2.5">
            <span className="hidden max-w-[260px] truncate font-display text-sm font-semibold text-mist-50 lg:block">
              {assessment.title}
            </span>
            <span
              role="timer"
              aria-label={`Time remaining ${formatClock(remaining)}`}
              className={cn(
                'inline-flex h-8 items-center gap-1.5 rounded-lg border px-2.5 font-mono text-sm font-semibold tabular-nums',
                timerTone,
              )}
            >
              <Timer className="h-4 w-4" aria-hidden="true" />
              {formatClock(remaining)}
            </span>
            <span className="sr-only" aria-live="polite">
              {lastMinuteAnnounced ? 'One minute remaining.' : ''}
            </span>
          </div>

          <div
            className="no-scrollbar order-3 flex w-full items-center gap-1.5 overflow-x-auto sm:order-none sm:w-auto sm:justify-center"
            role="tablist"
            aria-label="Assessment questions"
          >
            {problems.map((problem, i) => {
              const state = qStates[i] ?? EMPTY_Q_STATE;
              const isCurrent = i === index;
              return (
                <button
                  key={problem.id}
                  type="button"
                  role="tab"
                  aria-selected={isCurrent}
                  title={`Question ${i + 1}: ${problem.title}`}
                  aria-label={`Question ${i + 1}: ${problem.title}${
                    state.solvedPublic ? ', sample tests passing' : state.touched ? ', in progress' : ', not started'
                  }`}
                  onClick={() => switchTo(i)}
                  className={cn(
                    'relative flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border text-xs font-semibold tabular-nums transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/70',
                    isCurrent
                      ? 'border-cyan-400/70 bg-cyan-400/[0.16] text-cyan-100 ring-1 ring-cyan-400/40'
                      : state.solvedPublic
                        ? 'border-lime-400/35 bg-lime-400/[0.1] text-lime-300 hover:border-lime-400/60'
                        : state.touched
                          ? 'border-amber-400/35 bg-amber-400/[0.08] text-amber-300 hover:border-amber-400/60'
                          : 'border-white/10 bg-white/[0.03] text-mist-400 hover:border-white/25 hover:text-mist-100',
                  )}
                >
                  {i + 1}
                  {state.solvedPublic ? (
                    <span className="absolute -right-0.5 -top-0.5 h-2 w-2 rounded-full bg-lime-400" aria-hidden="true" />
                  ) : state.touched ? (
                    <span className="absolute -right-0.5 -top-0.5 h-2 w-2 rounded-full bg-amber-400" aria-hidden="true" />
                  ) : null}
                </button>
              );
            })}
          </div>

          <Button variant="lime" size="sm" onClick={() => setFinishOpen(true)}>
            <Flag className="h-3.5 w-3.5" aria-hidden="true" /> Finish
          </Button>
        </div>
      </div>

      {/* Mobile question title */}
      <div className="mb-3 flex items-center justify-between gap-2 lg:hidden">
        <p className="truncate text-xs font-medium text-mist-400">
          Question {index + 1} of {problems.length} · {current.title}
        </p>
        <Link to="/assessments" className="text-xs text-mist-500 hover:text-mist-200">
          Quit
        </Link>
      </div>

      <CodingWorkspace
        key={current.id}
        storageKey={draftKey(assessment.id, current.id)}
        starterCode={current.starterCode}
        tests={current.tests.filter((test) => !test.hidden)}
        hints={[]}
        left={() => <ProblemBriefing problem={current} index={index} total={problems.length} />}
        onSubmitResult={handleSubmitResult}
        allowExplain={false}
      />

      {/* Finish confirmation */}
      <Modal
        open={finishOpen}
        onClose={() => setFinishOpen(false)}
        title="Finish the assessment?"
        size="md"
      >
        <div className="space-y-4">
          <p className="text-sm leading-6 text-mist-300">
            {unansweredCount === 0
              ? 'Every question has been touched. Finishing compiles and runs each solution against the full test set, then writes your report.'
              : `${unansweredCount} of ${problems.length} ${unansweredCount === 1 ? 'question has' : 'questions have'} not been attempted yet. ${
                  unansweredCount === 1 ? 'It' : 'They'
                } will be recorded as skipped.`}
          </p>

          <div className="flex items-center justify-between gap-3 rounded-xl border border-white/[0.07] bg-ink-900/60 px-3.5 py-3">
            <span className="flex items-center gap-2 text-sm text-mist-300">
              <Clock className="h-4 w-4 text-cyan-300" aria-hidden="true" /> Time remaining
            </span>
            <span className="font-mono text-sm font-semibold tabular-nums text-mist-50">{formatClock(remaining)}</span>
          </div>

          <p className="flex items-start gap-2 rounded-xl border border-amber-400/20 bg-amber-400/[0.05] px-3.5 py-2.5 text-xs leading-5 text-amber-200/90">
            <TriangleAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            You cannot edit your code after you finish. Hidden tests are run now, so keep this tab open until the report
            appears.
          </p>

          <div className="flex flex-col gap-2 sm:flex-row sm:justify-end">
            <Button variant="ghost" size="sm" onClick={() => navigate(`/assessments/${assessment.id}`)}>
              Abandon without saving
            </Button>
            <Button variant="secondary" size="sm" onClick={() => setFinishOpen(false)}>
              Keep working
            </Button>
            <Button variant="lime" size="sm" onClick={() => void finish()}>
              <Flag className="h-3.5 w-3.5" aria-hidden="true" /> Finish &amp; evaluate
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Route component                                                     */
/* ------------------------------------------------------------------ */

function AssessmentRunnerPage() {
  const { assessmentId } = useParams<{ assessmentId: string }>();
  const location = useLocation();
  const assessment = assessmentId ? ASSESSMENT_MAP[assessmentId] : undefined;
  const taking = location.pathname.endsWith('/take');

  if (!assessment) {
    return (
      <EmptyState
        icon={<FileText aria-hidden="true" />}
        title="Assessment not found"
        description="This assessment does not exist or has moved. Pick one from the assessment list."
        action={
          <Link to="/assessments">
            <Button variant="primary">
              <ArrowLeft className="h-4 w-4" aria-hidden="true" /> All assessments
            </Button>
          </Link>
        }
      />
    );
  }

  if (taking) {
    return <AssessmentSession key={assessment.id} assessment={assessment} />;
  }

  return <AssessmentIntro assessment={assessment} />;
}

export default AssessmentRunnerPage;
