import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, FileText, Play, ShieldCheck, Terminal, Timer, XCircle } from 'lucide-react';
import type { Assessment, AssessmentAttempt } from '@/types';
import { ASSESSMENTS } from '@/data/curriculum/assessments';
import { PROBLEM_MAP } from '@/data/curriculum/problems';
import { topicTitle } from '@/data/topics';
import { useForgeStore } from '@/stores/forgeStore';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { PageHeader, Panel } from '@/components/ui/panel';
import { EmptyState } from '@/components/feedback/EmptyState';
import { DIFFICULTY_META } from '@/lib/content';
import { dateKey, formatClock, relativeTime, shortDate } from '@/lib/date';
import { cn } from '@/lib/utils';

/* ------------------------------------------------------------------ */
/* Hero                                                                */
/* ------------------------------------------------------------------ */

const HERO_FEATURES = [
  { icon: Timer, title: 'Timed conditions', text: 'A countdown that behaves like the real thing. Auto-finish when time runs out.' },
  { icon: ShieldCheck, title: 'No hints, no solutions', text: 'Hints and reference answers are switched off for the whole attempt.' },
  { icon: Terminal, title: 'Real C++ execution', text: 'Every submission is compiled and run for real, with hidden tests evaluated at the end.' },
  { icon: FileText, title: 'A written report', text: 'Correctness, pace, complexity notes and suggested revision after every attempt.' },
];

function AssessmentHero() {
  return (
    <Panel className="mb-8 p-6 sm:p-8">
      <div className="flex flex-col gap-8 lg:flex-row lg:items-start lg:justify-between">
        <div className="max-w-2xl">
          <p className="text-xs font-medium text-mist-500">Real conditions</p>
          <h2 className="mt-2 font-display text-2xl font-semibold leading-tight tracking-[-0.01em] text-mist-50 sm:text-[28px]">
            A full run under test conditions.
          </h2>
          <p className="mt-3 text-[15px] leading-7 text-mist-400">
            Assessments run like a real technical test: a clock, an editor, a problem you have not seen before. No hints
            and no solutions. When you finish, every solution is compiled, run against hidden tests and scored, and you
            get a report that tells you what to revise next.
          </p>
          <p className="mt-4 text-xs text-mist-500">15 to 60 minutes · 3 to 4 questions · XP and a revision plan</p>
        </div>
        <ul className="grid shrink-0 gap-x-8 gap-y-5 sm:grid-cols-2 lg:max-w-lg">
          {HERO_FEATURES.map((feature) => (
            <li key={feature.title}>
              <feature.icon className="h-4 w-4 text-mist-500" aria-hidden="true" />
              <p className="mt-2 text-sm font-medium text-mist-100">{feature.title}</p>
              <p className="mt-1 text-xs leading-5 text-mist-400">{feature.text}</p>
            </li>
          ))}
        </ul>
      </div>
    </Panel>
  );
}

/* ------------------------------------------------------------------ */
/* Sparkline                                                           */
/* ------------------------------------------------------------------ */

function ScoreTrend({ attempts }: { attempts: AssessmentAttempt[] }) {
  const ordered = [...attempts]
    .sort((a, b) => new Date(a.completedAt).getTime() - new Date(b.completedAt).getTime())
    .slice(-10);
  const width = 180;
  const height = 44;
  const pad = 5;
  const innerH = height - pad * 2;

  const points = ordered.map((attempt, index) => {
    const x = ordered.length === 1 ? width / 2 : pad + (index / (ordered.length - 1)) * (width - pad * 2);
    const score = Math.min(100, Math.max(0, attempt.score));
    const y = height - pad - (score / 100) * innerH;
    return { x, y, attempt };
  });
  const passY = height - pad - 0.6 * innerH;

  return (
    <div className="flex items-center gap-3">
      <svg
        width={width}
        height={height}
        viewBox={`0 0 ${width} ${height}`}
        role="img"
        aria-label={`Score trend across the last ${ordered.length} attempts: ${ordered.map((a) => `${a.score}%`).join(', ')}`}
        className="overflow-visible"
      >
        <line x1={pad} y1={passY} x2={width - pad} y2={passY} stroke="rgb(var(--mist-500) / 0.35)" strokeDasharray="3 3" strokeWidth="1" />
        {points.length > 1 ? (
          <polyline
            points={points.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ')}
            fill="none"
            stroke="#22d3ee"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        ) : null}
        {points.map((p) => (
          <circle key={p.attempt.id} cx={p.x} cy={p.y} r="2.6" fill={p.attempt.passed ? '#a3e635' : '#fbbf24'} />
        ))}
      </svg>
      <div className="min-w-0 text-xs leading-5 text-mist-400">
        <p className="font-medium text-mist-200">
          {ordered[ordered.length - 1]?.score ?? 0}% latest
        </p>
        <p>dashed line = 60% pass mark</p>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Assessment card                                                     */
/* ------------------------------------------------------------------ */

function topicsFor(assessment: Assessment): string[] {
  const seen = new Set<string>();
  for (const id of assessment.problemIds) {
    const problem = PROBLEM_MAP[id];
    if (!problem) continue;
    for (const topic of problem.topics) seen.add(topic);
  }
  return Array.from(seen);
}

function AssessmentCard({ assessment, attempts }: { assessment: Assessment; attempts: AssessmentAttempt[] }) {
  const mine = attempts.filter((a) => a.assessmentId === assessment.id);
  const lastAttempt = mine[0];
  const bestScore = mine.reduce((best, a) => Math.max(best, a.score), 0);
  const hasPassed = mine.some((a) => a.passed);
  const diff = DIFFICULTY_META[assessment.difficulty];
  const topics = topicsFor(assessment);
  const passScore = assessment.passScore ?? 60;

  return (
    <Panel className="flex flex-col p-5 sm:p-6">
      <div className="flex flex-wrap items-center gap-2 text-xs">
        <Badge tone={diff.tone}>{diff.label}</Badge>
        {hasPassed ? (
          <span className="font-medium text-lime-300">Passed</span>
        ) : mine.length > 0 ? (
          <span className="font-medium text-amber-300">Best {bestScore}%</span>
        ) : (
          <span className="text-mist-500">Not attempted</span>
        )}
      </div>

      <h3 className="mt-3 font-display text-xl font-semibold leading-snug text-mist-50">{assessment.title}</h3>
      <p className="mt-2 flex-1 text-sm leading-6 text-mist-400">{assessment.description}</p>

      <p className="mt-4 text-xs text-mist-500">
        {assessment.durationMinutes} min · {assessment.problemIds.length} questions · pass mark {passScore}% · +{assessment.xp} XP
      </p>

      {topics.length > 0 ? (
        <p className="mt-2 text-xs text-mist-500">
          {topics.slice(0, 5).map(topicTitle).join(' · ')}
          {topics.length > 5 ? ` · +${topics.length - 5} more` : ''}
        </p>
      ) : null}

      {lastAttempt ? (
        <p className="mt-4 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-mist-500">
          <span>Last attempt {relativeTime(lastAttempt.completedAt)}</span>
          <span className="text-mist-700">·</span>
          <span className={lastAttempt.passed ? 'text-lime-300' : 'text-amber-300'}>{lastAttempt.score}%</span>
          <span className="text-mist-700">·</span>
          <span>{lastAttempt.results.filter((r) => r.status === 'solved').length}/{lastAttempt.results.length} solved</span>
        </p>
      ) : null}

      <div className="mt-5 flex flex-wrap items-center gap-2">
        <Link to={`/assessments/${assessment.id}`}>
          <Button variant="primary" size="sm">
            <Play className="h-3.5 w-3.5" aria-hidden="true" /> {mine.length > 0 ? 'Retake assessment' : 'Start assessment'}
          </Button>
        </Link>
        {lastAttempt ? (
          <Link
            to={`/assessments/${assessment.id}/report/${lastAttempt.id}`}
            className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium text-cyan-300 transition-colors hover:bg-cyan-400/[0.08] hover:text-cyan-200"
          >
            View last report <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        ) : null}
      </div>
    </Panel>
  );
}

/* ------------------------------------------------------------------ */
/* Page                                                                */
/* ------------------------------------------------------------------ */

function AssessmentListPage() {
  const attempts = useForgeStore((s) => s.assessments);
  const mocks = ASSESSMENTS.filter((a) => a.kind === 'mock');
  const moduleAssessments = ASSESSMENTS.filter((a) => a.kind === 'module');
  const sortedAttempts = [...attempts].sort((a, b) => new Date(b.completedAt).getTime() - new Date(a.completedAt).getTime());
  const passedCount = attempts.filter((a) => a.passed).length;
  const bestOverall = attempts.reduce((best, a) => Math.max(best, a.score), 0);

  return (
    <div>
      <PageHeader
        eyebrow="Assessment simulator"
        title="Mock Assessments"
        description="Timed tests under real conditions: no hints, no solutions, real C++ compilation and hidden tests. Finish with a report that tells you what to fix."
      />

      <AssessmentHero />

      {attempts.length > 0 ? (
        <Panel className="mb-8 grid grid-cols-3 gap-4 px-6 py-5">
          <div>
            <p className="text-xs font-medium text-mist-500">Attempts</p>
            <p className="mt-1 font-display text-xl font-semibold tabular-nums text-mist-50">{attempts.length}</p>
          </div>
          <div>
            <p className="text-xs font-medium text-mist-500">Best score</p>
            <p className="mt-1 font-display text-xl font-semibold tabular-nums text-mist-50">{bestOverall}%</p>
          </div>
          <div>
            <p className="text-xs font-medium text-mist-500">Assessments passed</p>
            <p className="mt-1 font-display text-xl font-semibold tabular-nums text-mist-50">
              {passedCount} <span className="text-base font-normal text-mist-500">/ {ASSESSMENTS.length}</span>
            </p>
          </div>
        </Panel>
      ) : null}

      <section className="mb-10" aria-labelledby="mock-assessments-heading">
        <div className="mb-4 flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2 id="mock-assessments-heading" className="font-display text-xl font-semibold text-mist-50">
              Mock assessments
            </h2>
            <p className="mt-1 text-sm text-mist-400">Four realistic formats, from a 15-minute screen to a full 60-minute test.</p>
          </div>
          <span className="text-xs text-mist-500">15 / 30 / 45 / 60 min</span>
        </div>
        <div className="grid gap-4 lg:grid-cols-2">
          {mocks.map((assessment) => (
            <AssessmentCard key={assessment.id} assessment={assessment} attempts={attempts} />
          ))}
        </div>
      </section>

      <section className="mb-10" aria-labelledby="module-assessments-heading">
        <div className="mb-4">
          <h2 id="module-assessments-heading" className="font-display text-xl font-semibold text-mist-50">
            Module assessments
          </h2>
          <p className="mt-1 text-sm text-mist-400">
            Short checks that close each authored module. Take one when you finish its lessons.
          </p>
        </div>
        <div className="grid gap-4 lg:grid-cols-2 xl:grid-cols-3">
          {moduleAssessments.map((assessment) => (
            <AssessmentCard key={assessment.id} assessment={assessment} attempts={attempts} />
          ))}
        </div>
      </section>

      <section aria-labelledby="assessment-history-heading">
        <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 id="assessment-history-heading" className="font-display text-xl font-semibold text-mist-50">
              Assessment history
            </h2>
            <p className="mt-1 text-sm text-mist-400">Every attempt is kept so you can see progress over time.</p>
          </div>
          {sortedAttempts.length >= 2 ? (
            <div className="rounded-xl border border-white/[0.07] bg-ink-850/70 px-3.5 py-2.5">
              <ScoreTrend attempts={sortedAttempts} />
            </div>
          ) : null}
        </div>

        {sortedAttempts.length === 0 ? (
          <EmptyState
            icon={<FileText aria-hidden="true" />}
            title="No attempts yet"
            description="Your first assessment sets a baseline. Pick the 15-minute Quick Screen if you want a gentle start, or jump straight to a longer format."
            action={
              <Link to={`/assessments/${mocks[0]?.id ?? 'mock-quick-15'}`}>
                <Button variant="primary" size="sm">
                  <Play className="h-3.5 w-3.5" aria-hidden="true" /> Start the Quick Screen
                </Button>
              </Link>
            }
          />
        ) : (
          <Panel className="overflow-hidden">
            <ul className="divide-y divide-white/[0.06]">
              {sortedAttempts.map((attempt) => {
                const assessment = ASSESSMENTS.find((a) => a.id === attempt.assessmentId);
                const solved = attempt.results.filter((r) => r.status === 'solved').length;
                return (
                  <li key={attempt.id} className="flex flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="truncate text-sm font-semibold text-mist-50">{assessment?.title ?? attempt.assessmentId}</p>
                        {attempt.passed ? (
                          <Badge tone="lime">
                            <CheckCircle2 className="h-3 w-3" aria-hidden="true" /> Passed
                          </Badge>
                        ) : (
                          <Badge tone="rose">
                            <XCircle className="h-3 w-3" aria-hidden="true" /> Below pass mark
                          </Badge>
                        )}
                      </div>
                      <p className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-mist-500">
                        <span>{shortDate(dateKey(new Date(attempt.completedAt)))} · {relativeTime(attempt.completedAt)}</span>
                        <span className="text-mist-700">·</span>
                        <span>
                          {solved}/{attempt.results.length} questions solved
                        </span>
                        <span className="text-mist-700">·</span>
                        <span>
                          {formatClock(attempt.durationSec)} of {formatClock(attempt.timeLimitSec)}
                        </span>
                        {attempt.xpEarned > 0 ? (
                          <>
                            <span className="text-mist-700">·</span>
                            <span className="text-cyan-300">+{attempt.xpEarned} XP</span>
                          </>
                        ) : null}
                      </p>
                    </div>
                    <div className="flex shrink-0 items-center gap-3">
                      <span
                        className={cn(
                          'font-display text-2xl font-semibold tabular-nums',
                          attempt.passed ? 'text-lime-300' : 'text-amber-300',
                        )}
                      >
                        {attempt.score}%
                      </span>
                      <Link
                        to={`/assessments/${attempt.assessmentId}/report/${attempt.id}`}
                        className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium text-mist-300 transition-colors hover:bg-white/[0.05] hover:text-mist-50"
                      >
                        Report <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </Link>
                      <Link
                        to={`/assessments/${attempt.assessmentId}`}
                        className="rounded-lg px-2.5 py-1.5 text-xs font-medium text-mist-400 transition-colors hover:bg-white/[0.05] hover:text-mist-100"
                      >
                        Retake
                      </Link>
                    </div>
                  </li>
                );
              })}
            </ul>
          </Panel>
        )}
      </section>
    </div>
  );
}

export default AssessmentListPage;
