import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  Clock,
  Code2,
  FileText,
  Info,
  RotateCcw,
  Swords,
  Target,
  Timer,
  TriangleAlert,
  XCircle,
} from 'lucide-react';
import type { AssessmentQuestionResult } from '@/types';
import { ASSESSMENT_MAP } from '@/data/curriculum/assessments';
import { PROBLEM_MAP } from '@/data/curriculum/problems';
import { topicTitle } from '@/data/topics';
import { useForgeStore } from '@/stores/forgeStore';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ProgressRing } from '@/components/ui/progress';
import { Panel } from '@/components/ui/panel';
import { CodeBlock } from '@/components/content/code-block';
import { EmptyState } from '@/components/feedback/EmptyState';
import { DIFFICULTY_META, type Tone } from '@/lib/content';
import { dateKey, formatClock, longDate, relativeTime } from '@/lib/date';
import { cn } from '@/lib/utils';

const STATUS_META: Record<AssessmentQuestionResult['status'], { label: string; tone: Tone }> = {
  solved: { label: 'Solved', tone: 'lime' },
  partial: { label: 'Partial', tone: 'amber' },
  attempted: { label: 'Attempted', tone: 'rose' },
  skipped: { label: 'Skipped', tone: 'neutral' },
};

const FEEDBACK_META = {
  good: { Icon: CheckCircle2, accent: 'text-lime-300', border: 'border-lime-400/25', bg: 'bg-lime-400/[0.05]' },
  warn: { Icon: TriangleAlert, accent: 'text-amber-300', border: 'border-amber-400/25', bg: 'bg-amber-400/[0.05]' },
  bad: { Icon: XCircle, accent: 'text-rose-300', border: 'border-rose-400/25', bg: 'bg-rose-400/[0.05]' },
  info: { Icon: Info, accent: 'text-sky-400', border: 'border-sky-400/25', bg: 'bg-sky-400/[0.05]' },
} as const;

function AssessmentReportPage() {
  const { assessmentId, attemptId } = useParams<{ assessmentId: string; attemptId: string }>();
  const attempt = useForgeStore((s) => s.assessments.find((a) => a.id === attemptId));
  const assessment = ASSESSMENT_MAP[assessmentId ?? ''] ?? (attempt ? ASSESSMENT_MAP[attempt.assessmentId] : undefined);

  if (!attempt) {
    return (
      <EmptyState
        icon={<FileText aria-hidden="true" />}
        title="Report not found"
        description="This attempt is not stored in this browser. It may have been removed by a progress reset."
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

  const id = assessment?.id ?? attempt.assessmentId;
  const title = assessment?.title ?? attempt.assessmentId;
  const passScore = assessment?.passScore ?? 60;
  const solvedCount = attempt.results.filter((r) => r.status === 'solved').length;
  const passedTests = attempt.results.reduce((sum, r) => sum + r.passedTests, 0);
  const totalTests = attempt.results.reduce((sum, r) => sum + r.totalTests, 0);
  const completedDate = new Date(attempt.completedAt);
  const usedPercent = attempt.timeLimitSec > 0 ? Math.round((attempt.durationSec / attempt.timeLimitSec) * 100) : 0;

  return (
    <div className="mx-auto max-w-4xl">
      <Link
        to="/assessments"
        className="mb-5 inline-flex items-center gap-1.5 text-xs font-medium text-mist-400 transition-colors hover:text-mist-100"
      >
        <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" /> All assessments
      </Link>

      {/* Header */}
      <header className="mb-5">
        <div className="flex flex-wrap items-center gap-2">
          <Badge tone={attempt.passed ? 'lime' : 'rose'}>
            {attempt.passed ? (
              <>
                <CheckCircle2 className="h-3 w-3" aria-hidden="true" /> Passed
              </>
            ) : (
              <>
                <XCircle className="h-3 w-3" aria-hidden="true" /> Not passed yet
              </>
            )}
          </Badge>
          {assessment ? <Badge tone={DIFFICULTY_META[assessment.difficulty].tone}>{DIFFICULTY_META[assessment.difficulty].label}</Badge> : null}
          <Badge tone="neutral">{assessment?.kind === 'module' ? 'Module assessment' : 'Mock assessment'}</Badge>
        </div>
        <h1 className="mt-3 font-display text-[28px] font-semibold leading-tight text-mist-50 sm:text-4xl">
          {title}
        </h1>
        <p className="mt-1.5 text-sm text-mist-400">
          Attempt report · {longDate(dateKey(completedDate))} · {relativeTime(attempt.completedAt)}
        </p>
      </header>

      {/* Score hero */}
      <Panel className="mb-6 overflow-hidden p-5 sm:p-6">
        <div className="flex flex-col items-center gap-6 sm:flex-row sm:items-center">
          <div className="shrink-0">
            <ProgressRing
              value={attempt.score}
              size={144}
              stroke={10}
              tone={attempt.passed ? 'lime' : 'amber'}
              ariaLabel={`Score ${attempt.score} out of 100`}
            >
              <span className="flex flex-col items-center">
                <span className="font-display text-4xl font-semibold tabular-nums text-mist-50">{attempt.score}</span>
                <span className="text-[11px] font-medium uppercase tracking-[0.14em] text-mist-500">out of 100</span>
              </span>
            </ProgressRing>
          </div>

          <div className="min-w-0 flex-1 text-center sm:text-left">
            <p className={cn('font-display text-xl font-semibold', attempt.passed ? 'text-lime-300' : 'text-amber-300')}>
              {attempt.passed ? 'You passed this assessment.' : `Pass mark is ${passScore}%. You are not there yet.`}
            </p>
            <p className="mt-1.5 text-sm leading-6 text-mist-400">
              You solved <span className="font-semibold text-mist-100">{solvedCount}</span> of{' '}
              <span className="font-semibold text-mist-100">{attempt.results.length}</span> questions and passed{' '}
              <span className="font-semibold text-mist-100">{passedTests}</span> of{' '}
              <span className="font-semibold text-mist-100">{totalTests}</span> test cases, including hidden ones.
              {attempt.passed
                ? ' Use the breakdown below to find anything that was luck rather than skill.'
                : ' Read the feedback below, revise the suggested topics, then retake it.'}
            </p>
            {attempt.xpEarned > 0 ? (
              <p className="mt-2 inline-flex items-center gap-1.5 rounded-full border border-cyan-400/25 bg-cyan-400/10 px-2.5 py-1 text-xs font-semibold text-cyan-200">
                +{attempt.xpEarned} XP earned
              </p>
            ) : null}
          </div>
        </div>

        <dl className="mt-6 grid grid-cols-2 gap-3 border-t border-white/[0.07] pt-5 sm:grid-cols-4">
          <div>
            <dt className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-mist-500">
              <Clock className="h-3 w-3" aria-hidden="true" /> Time taken
            </dt>
            <dd className="mt-1 font-display text-xl font-semibold tabular-nums text-mist-50">
              {formatClock(attempt.durationSec)}
            </dd>
            <dd className="mt-0.5 text-xs text-mist-500">{usedPercent}% of the limit</dd>
          </div>
          <div>
            <dt className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-mist-500">
              <Timer className="h-3 w-3" aria-hidden="true" /> Time limit
            </dt>
            <dd className="mt-1 font-display text-xl font-semibold tabular-nums text-mist-50">
              {formatClock(attempt.timeLimitSec)}
            </dd>
            <dd className="mt-0.5 text-xs text-mist-500">
              {attempt.durationSec > attempt.timeLimitSec ? 'finished after the limit' : 'finished in time'}
            </dd>
          </div>
          <div>
            <dt className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-mist-500">
              <Target className="h-3 w-3" aria-hidden="true" /> Questions solved
            </dt>
            <dd className="mt-1 font-display text-xl font-semibold tabular-nums text-mist-50">
              {solvedCount} <span className="text-base text-mist-500">/ {attempt.results.length}</span>
            </dd>
            <dd className="mt-0.5 text-xs text-mist-500">all tests passed</dd>
          </div>
          <div>
            <dt className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-mist-500">
              <CheckCircle2 className="h-3 w-3" aria-hidden="true" /> Test cases
            </dt>
            <dd className="mt-1 font-display text-xl font-semibold tabular-nums text-mist-50">
              {passedTests} <span className="text-base text-mist-500">/ {totalTests}</span>
            </dd>
            <dd className="mt-0.5 text-xs text-mist-500">public + hidden</dd>
          </div>
        </dl>
      </Panel>

      {/* Per-question breakdown */}
      <section className="mb-6" aria-labelledby="report-questions-heading">
        <h2 id="report-questions-heading" className="mb-3 font-display text-xl font-semibold text-mist-50">
          Question breakdown
        </h2>
        <ol className="space-y-3">
          {attempt.results.map((result, index) => {
            const problem = PROBLEM_MAP[result.problemId];
            const meta = STATUS_META[result.status];
            const ratio = result.totalTests > 0 ? Math.round((result.passedTests / result.totalTests) * 100) : 0;
            return (
              <li key={result.problemId}>
                <Panel className="p-4 sm:p-5">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="flex min-w-0 items-start gap-3">
                      <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-white/[0.04] font-mono text-xs font-semibold text-mist-300">
                        {index + 1}
                      </span>
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="font-display text-base font-semibold text-mist-50">
                            {problem?.title ?? result.problemId}
                          </h3>
                          <Badge tone={meta.tone}>{meta.label}</Badge>
                          {problem ? <Badge tone={DIFFICULTY_META[problem.difficulty].tone}>{DIFFICULTY_META[problem.difficulty].label}</Badge> : null}
                        </div>
                        {problem ? (
                          <div className="mt-1.5 flex flex-wrap gap-1.5">
                            {problem.topics.slice(0, 4).map((topic) => (
                              <span key={topic} className="rounded-full border border-white/[0.07] bg-white/[0.03] px-2 py-0.5 text-[11px] text-mist-400">
                                {topicTitle(topic)}
                              </span>
                            ))}
                          </div>
                        ) : null}
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-4 text-right">
                      <div>
                        <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-mist-500">Tests passed</p>
                        <p className="mt-0.5 font-mono text-sm font-semibold tabular-nums text-mist-100">
                          {result.passedTests}/{result.totalTests}
                        </p>
                      </div>
                      <div>
                        <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-mist-500">Time spent</p>
                        <p className="mt-0.5 font-mono text-sm font-semibold tabular-nums text-mist-100">
                          {result.timeSpentSec > 0 ? formatClock(result.timeSpentSec) : '–'}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-white/[0.07]" aria-hidden="true">
                    <div
                      className={cn(
                        'h-full rounded-full transition-[width] duration-500',
                        result.status === 'solved'
                          ? 'bg-lime-400'
                          : result.status === 'partial'
                            ? 'bg-amber-400'
                            : result.status === 'attempted'
                              ? 'bg-rose-400'
                              : 'bg-white/10',
                      )}
                      style={{ width: `${ratio}%` }}
                    />
                  </div>

                  <p className="mt-2.5 text-xs leading-5 text-mist-400">
                    {result.status === 'solved'
                      ? `All ${result.totalTests} tests passed. Be ready to explain why your solution runs in ${problem?.complexity.time ?? 'the required time'} time.`
                      : result.status === 'partial'
                        ? `Some inputs work, some do not. Re-read the problem statement and test the edge cases yourself, then check the target complexity (${problem?.complexity.time ?? 'see the problem'}).`
                        : result.status === 'attempted'
                          ? `Your program ran but no test passed yet. Compare your output with the sample by hand, starting with the input format.`
                          : 'Not attempted. Getting a simple brute-force solution written down earns partial credit and gives you something to improve.'}
                  </p>

                  {result.status !== 'skipped' && result.code.trim() ? (
                    <details className="group mt-3">
                      <summary className="inline-flex cursor-pointer list-none items-center gap-1.5 rounded-lg px-2 py-1 text-xs font-medium text-cyan-300 transition-colors hover:bg-cyan-400/[0.08] hover:text-cyan-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/70 [&::-webkit-details-marker]:hidden">
                        <Code2 className="h-3.5 w-3.5" aria-hidden="true" />
                        <span className="group-open:hidden">View submitted code</span>
                        <span className="hidden group-open:inline">Hide submitted code</span>
                        <ChevronDown className="h-3.5 w-3.5 transition-transform group-open:rotate-180" aria-hidden="true" />
                      </summary>
                      <CodeBlock code={result.code} title="Your submission · main.cpp" className="mt-2" />
                    </details>
                  ) : null}

                  {problem ? (
                    <div className="mt-3 flex flex-wrap items-center gap-3 border-t border-white/[0.06] pt-3">
                      <Link
                        to={`/challenges/${problem.id}?source=assessment`}
                        className="inline-flex items-center gap-1.5 text-xs font-medium text-cyan-300 hover:text-cyan-200 hover:underline"
                      >
                        Open the problem workspace <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </Link>
                      <span className="text-xs text-mist-500">Revisit it with hints and the explained solution.</span>
                    </div>
                  ) : null}
                </Panel>
              </li>
            );
          })}
        </ol>
      </section>

      {/* Written feedback */}
      <section className="mb-6" aria-labelledby="report-feedback-heading">
        <h2 id="report-feedback-heading" className="mb-3 font-display text-xl font-semibold text-mist-50">
          Feedback
        </h2>
        <ul className="space-y-2.5">
          {attempt.feedback.map((item, index) => {
            const meta = FEEDBACK_META[item.tone];
            return (
              <li key={index} className={cn('flex items-start gap-3 rounded-2xl border p-4', meta.border, meta.bg)}>
                <meta.Icon className={cn('mt-0.5 h-4 w-4 shrink-0', meta.accent)} aria-hidden="true" />
                <div className="min-w-0">
                  <p className={cn('text-sm font-semibold', meta.accent)}>{item.title}</p>
                  <p className="mt-1 text-sm leading-6 text-mist-300">{item.detail}</p>
                </div>
              </li>
            );
          })}
        </ul>
      </section>

      {/* Suggested revision */}
      {attempt.suggestedTopics.length > 0 ? (
        <section className="mb-6" aria-labelledby="report-revision-heading">
          <Panel className="p-5 sm:p-6">
            <h2 id="report-revision-heading" className="font-display text-lg font-semibold text-mist-50">
              Suggested revision
            </h2>
            <p className="mt-1 text-sm leading-6 text-mist-400">
              These topics came up in questions you did not fully solve. A short flashcard session on each one is the
              fastest way to close the gap before a retake.
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              {attempt.suggestedTopics.map((topic) => (
                <Link
                  key={topic}
                  to={`/flashcards/review?topic=${topic}`}
                  className="inline-flex items-center gap-1.5 rounded-full border border-violet-400/30 bg-violet-400/[0.08] px-3 py-1.5 text-xs font-medium text-violet-200 transition-colors hover:border-violet-400/60 hover:bg-violet-400/[0.15]"
                >
                  {topicTitle(topic)}
                  <ArrowRight className="h-3 w-3" aria-hidden="true" />
                </Link>
              ))}
            </div>
            <div className="mt-4 flex flex-wrap gap-3 text-xs font-medium">
              <Link to={`/flashcards/review?topic=${attempt.suggestedTopics[0] ?? ''}`} className="text-cyan-300 hover:underline">
                Revise with flashcards
              </Link>
              <Link to={`/arena?mode=weak&topic=${attempt.suggestedTopics[0] ?? ''}`} className="text-cyan-300 hover:underline">
                Practise weak areas in the arena
              </Link>
            </div>
          </Panel>
        </section>
      ) : attempt.passed ? (
        <section className="mb-6">
          <Panel className="p-5 sm:p-6">
            <h2 className="font-display text-lg font-semibold text-mist-50">Nothing flagged for revision</h2>
            <p className="mt-1 text-sm leading-6 text-mist-400">
              You solved every question fully. Keep the skills sharp: try a longer assessment or a boss challenge next.
            </p>
            <Link
              to="/arena?mode=boss"
              className="mt-3 inline-flex items-center gap-1.5 text-xs font-medium text-cyan-300 hover:underline"
            >
              Open boss challenges <ArrowRight className="h-3 w-3" aria-hidden="true" />
            </Link>
          </Panel>
        </section>
      ) : null}

      {/* Actions */}
      <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap">
        <Link to={`/assessments/${id}/take`}>
          <Button variant="primary" size="lg" className="w-full sm:w-auto">
            <RotateCcw className="h-4 w-4" aria-hidden="true" /> Retake assessment
          </Button>
        </Link>
        <Link to="/arena?mode=weak">
          <Button variant="secondary" size="lg" className="w-full sm:w-auto">
            <Swords className="h-4 w-4" aria-hidden="true" /> Practise weak areas
          </Button>
        </Link>
        <Link to="/assessments">
          <Button variant="ghost" size="lg" className="w-full sm:w-auto">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" /> All assessments
          </Button>
        </Link>
      </div>
    </div>
  );
}

export default AssessmentReportPage;
