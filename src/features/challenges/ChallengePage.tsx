import { useMemo, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Clock,
  Code2,
  Eye,
  History,
  Lightbulb,
  Lock,
  Target,
  Zap,
} from 'lucide-react';
import type { SubmissionRecord } from '@/types';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Panel } from '@/components/ui/panel';
import { Segmented } from '@/components/ui/segmented';
import { CodeBlock } from '@/components/content/code-block';
import { Markdown } from '@/components/content/markdown';
import { EmptyState } from '@/components/feedback/EmptyState';
import { CelebrationOverlay } from '@/components/feedback/CelebrationOverlay';
import { CodingWorkspace, type WorkspaceContext } from '@/features/coding/CodingWorkspace';
import { HintList } from '@/features/coding/HintList';
import { NoteEditor } from '@/features/notes/NoteEditor';
import { getProblem, LIBRARY_PROBLEMS } from '@/data/curriculum/problems';
import { topicTitle } from '@/data/topics';
import { useForgeStore, type RewardResult } from '@/stores/forgeStore';
import { useUiStore } from '@/stores/uiStore';
import { DIFFICULTY_META } from '@/lib/content';
import { relativeTime } from '@/lib/date';
import { cn } from '@/lib/utils';

type LeftTab = 'description' | 'hints' | 'solution' | 'submissions';

const SOURCE_LABEL: Record<SubmissionRecord['source'], string> = {
  challenge: 'Challenge',
  lesson: 'Lesson',
  assessment: 'Assessment',
  arena: 'Arena',
};

function mapSource(param: string | null): { source: SubmissionRecord['source']; label: string } {
  switch (param) {
    case 'arena':
      return { source: 'arena', label: 'Arena pick' };
    case 'daily':
      return { source: 'arena', label: 'Daily challenge' };
    case 'weak':
      return { source: 'arena', label: 'Weakness training' };
    case 'drill':
      return { source: 'arena', label: 'Topic drill' };
    case 'assessment':
      return { source: 'assessment', label: 'From assessment' };
    default:
      return { source: 'challenge', label: 'Problem library' };
  }
}

export default function ChallengePage() {
  const { problemId } = useParams<{ problemId: string }>();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const problem = problemId ? getProblem(problemId) : undefined;

  const allProblems = useForgeStore((s) => s.problems);
  const submissions = useForgeStore((s) => s.submissions);
  const [tab, setTab] = useState<LeftTab>('description');
  const [reward, setReward] = useState<RewardResult | null>(null);
  const [overlayOpen, setOverlayOpen] = useState(false);
  const [resultInfo, setResultInfo] = useState<{ passedCount: number; totalCount: number; timeMs: number; hints: number } | null>(null);

  const sourceInfo = mapSource(searchParams.get('source'));
  const problemSubmissions = useMemo(
    () => (problem ? submissions.filter((s) => s.problemId === problem.id).slice(0, 12) : []),
    [submissions, problem],
  );

  if (!problem) {
    return (
      <EmptyState
        icon={<Code2 aria-hidden="true" />}
        title="Challenge not found"
        description="This problem does not exist in the library. Browse the full set of challenges instead."
        action={
          <Link to="/challenges">
            <Button>
              <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Back to challenges
            </Button>
          </Link>
        }
      />
    );
  }

  const progress = allProblems[problem.id];
  const solved = Boolean(progress?.solved);
  const meta = DIFFICULTY_META[problem.difficulty];
  const nextProblem = LIBRARY_PROBLEMS.find((p) => p.id !== problem.id && !allProblems[p.id]?.solved);

  const handleSubmitResult = (
    outcome: Parameters<NonNullable<React.ComponentProps<typeof CodingWorkspace>['onSubmitResult']>>[0],
    code: string,
    hintsUsed: number,
    standard: Parameters<NonNullable<React.ComponentProps<typeof CodingWorkspace>['onSubmitResult']>>[3],
  ) => {
    const rewardResult = useForgeStore.getState().recordProblemAttempt({
      problemId: problem.id,
      problemTitle: problem.title,
      topics: problem.topics,
      xp: problem.xp,
      estimatedMinutes: problem.estimatedMinutes,
      source: sourceInfo.source,
      code,
      standard,
      outcome,
      hintsUsed,
    });
    if (outcome.status === 'passed') {
      setResultInfo({ passedCount: outcome.passedCount, totalCount: outcome.totalCount, timeMs: outcome.totalTimeMs, hints: hintsUsed });
      if (rewardResult.firstSolve) {
        setReward(rewardResult);
        setOverlayOpen(true);
      } else {
        useUiStore.getState().notify({
          kind: 'info',
          title: 'Accepted again (no extra XP)',
          description: 'Re-solving is still valuable practice. Try the next challenge or a timed assessment.',
        });
      }
    }
  };

  const renderLeft = (ctx: WorkspaceContext) => {
    const solutionUnlocked = solved || ctx.solutionUnlocked;
    const solutionShown = solved || ctx.solutionRevealed;
    return (
      <Panel className="p-4 sm:p-5">
        <Segmented<LeftTab>
          ariaLabel="Problem panels"
          value={tab}
          onChange={setTab}
          className="mb-4"
          options={[
            { value: 'description', label: 'Problem' },
            { value: 'hints', label: 'Hints', count: `${ctx.hintsRevealed}/${ctx.hintsTotal}` },
            {
              value: 'solution',
              label: (
                <span className="inline-flex items-center gap-1">
                  {!solutionUnlocked ? <Lock className="h-3 w-3" aria-hidden="true" /> : null} Solution
                </span>
              ),
            },
            { value: 'submissions', label: 'History', count: problemSubmissions.length },
          ]}
        />

        {tab === 'description' ? (
          <div className="space-y-4">
            <Markdown>{problem.statement}</Markdown>

            <div className="grid gap-4 border-t border-white/[0.06] pt-4 sm:grid-cols-2">
              <div>
                <p className="text-xs font-medium text-mist-500">Input format</p>
                <p className="mt-1 text-sm leading-6 text-mist-300">{problem.inputFormat}</p>
              </div>
              <div>
                <p className="text-xs font-medium text-mist-500">Output format</p>
                <p className="mt-1 text-sm leading-6 text-mist-300">{problem.outputFormat}</p>
              </div>
            </div>

            <div>
              <h3 className="mb-1.5 text-xs font-medium text-mist-500">Constraints</h3>
              <ul className="space-y-1">
                {problem.constraints.map((constraint) => (
                  <li key={constraint} className="flex items-start gap-2 text-sm leading-6 text-mist-300">
                    <span className="mt-[9px] h-1 w-1 shrink-0 rounded-full bg-mist-500" aria-hidden="true" />
                    <span className="font-mono text-[12.5px]">{constraint}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="mb-2 text-xs font-medium text-mist-500">Examples</h3>
              <div className="space-y-3">
                {problem.examples.map((example, index) => (
                  <div key={index}>
                    <p className="text-xs text-mist-500">Example {index + 1}</p>
                    <div className="mt-1.5 grid gap-2.5 sm:grid-cols-2">
                      <div>
                        <p className="text-xs text-mist-500">Input</p>
                        <pre className="mt-1 overflow-x-auto whitespace-pre rounded-lg border border-white/[0.06] bg-ink-900 px-3 py-2 font-mono text-xs leading-5 text-mist-200">
                          {example.input || '(no input)'}
                        </pre>
                      </div>
                      <div>
                        <p className="text-xs text-mist-500">Output</p>
                        <pre className="mt-1 overflow-x-auto whitespace-pre rounded-lg border border-white/[0.06] bg-ink-900 px-3 py-2 font-mono text-xs leading-5 text-mist-200">
                          {example.output}
                        </pre>
                      </div>
                    </div>
                    {example.explanation ? <p className="mt-2 text-xs leading-5 text-mist-400">{example.explanation}</p> : null}
                  </div>
                ))}
              </div>
            </div>

            <div>
              <h3 className="mb-1.5 text-xs font-medium text-mist-500">Edge cases to think about</h3>
              <ul className="space-y-1">
                {problem.edgeCases.map((edge) => (
                  <li key={edge} className="flex items-start gap-2 text-xs leading-5 text-mist-500">
                    <span className="mt-[7px] h-1 w-1 shrink-0 rounded-full bg-mist-600" aria-hidden="true" />
                    {edge}
                  </li>
                ))}
              </ul>
            </div>

            <p className="border-t border-white/[0.06] pt-4 text-xs leading-5 text-mist-500">
              <span className="font-semibold text-mist-300">Run</span> tests against the sample cases shown here.{' '}
              <span className="font-semibold text-mist-300">Submit</span> compiles and runs all {problem.tests.length} test cases,
              including {problem.tests.filter((t) => t.hidden).length} hidden ones, and records the attempt.
            </p>

            <div className="border-t border-white/[0.06] pt-4">
              <NoteEditor
                noteKey={`problem:${problem.id}`}
                rows={3}
                placeholder="Your approach, invariants, or mistakes to avoid…"
              />
            </div>
          </div>
        ) : null}

        {tab === 'hints' ? (
          <div>
            <p className="mb-3 text-sm leading-6 text-mist-400">
              Hints are progressive: first the idea to think about, then the approach, then the algorithm, then
              pseudocode. Using them is part of learning, but try to explain each step in your own words before you
              reveal the next one.
            </p>
            <HintList hints={problem.hints} revealed={ctx.hintsRevealed} onReveal={ctx.revealHint} />
          </div>
        ) : null}

        {tab === 'solution' ? (
          solutionShown ? (
            <div className="space-y-4">
              <div className="flex flex-wrap gap-2">
                <Badge tone="cyan">Time: {problem.complexity.time}</Badge>
                <Badge tone="violet">Space: {problem.complexity.space}</Badge>
              </div>
              <CodeBlock code={problem.solution} title="Reference solution · C++20" />
              <div>
                <h3 className="mb-2 text-xs font-medium text-mist-500">How to think about it</h3>
                <Markdown>{problem.solutionExplanation}</Markdown>
              </div>
              {!solved ? (
                <p className="border-t border-white/[0.06] pt-4 text-xs leading-5 text-mist-400">
                  You unlocked this walkthrough. Read it, close it, then write the solution again from memory. That is
                  what turns a hint into a skill.
                </p>
              ) : null}
            </div>
          ) : (
            <div className="rounded-xl border border-dashed border-white/10 bg-ink-900/40 px-5 py-8 text-center">
              <Lock className="mx-auto h-6 w-6 text-mist-500" aria-hidden="true" />
              <p className="mt-3 font-display text-base font-semibold text-mist-100">Explained solution locked</p>
              <p className="mx-auto mt-1.5 max-w-sm text-sm leading-6 text-mist-500">
                Solve the problem to unlock the walkthrough. Stuck? Use the hints first. If you have made{' '}
                {Math.max(0, 3 - ctx.failedSubmits)} more submit {3 - ctx.failedSubmits === 1 ? 'attempt' : 'attempts'}, the
                solution unlocks automatically.
              </p>
              <Button variant="secondary" size="sm" className="mt-4" onClick={() => setTab('hints')}>
                <Lightbulb className="h-3.5 w-3.5" aria-hidden="true" /> Open hints
              </Button>
            </div>
          )
        ) : null}

        {tab === 'submissions' ? (
          problemSubmissions.length === 0 ? (
            <div className="rounded-xl border border-dashed border-white/10 bg-ink-900/40 px-5 py-8 text-center">
              <History className="mx-auto h-6 w-6 text-mist-500" aria-hidden="true" />
              <p className="mt-3 text-sm font-medium text-mist-100">No submissions yet</p>
              <p className="mx-auto mt-1 max-w-sm text-xs leading-5 text-mist-500">
                Submit your solution to see the verdict, test results and your attempt history here.
              </p>
            </div>
          ) : (
            <ul className="space-y-2.5">
              {problemSubmissions.map((submission) => (
                <li key={submission.id} className="rounded-xl border border-white/[0.07] bg-ink-900/50 p-3.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge tone={submission.status === 'passed' ? 'lime' : submission.status === 'failed' ? 'rose' : 'amber'}>
                        {submission.status === 'passed' ? 'Accepted' : submission.status.replace('_', ' ')}
                      </Badge>
                      <span className="text-xs tabular-nums text-mist-400">
                        {submission.passedCount}/{submission.totalCount} tests
                      </span>
                      <span className="text-[11px] text-mist-500">{SOURCE_LABEL[submission.source]}</span>
                    </div>
                    <span className="text-[11px] text-mist-500">{relativeTime(submission.createdAt)}</span>
                  </div>
                  <div className="mt-1.5 flex flex-wrap gap-x-3 gap-y-1 text-[11px] text-mist-500">
                    <span className="uppercase">{submission.standard === 'cpp20' ? 'C++20' : 'C++17'}</span>
                    {typeof submission.timeMs === 'number' ? <span>{submission.timeMs} ms total</span> : null}
                    <span>{submission.hintsUsed} hints used</span>
                  </div>
                  {submission.code ? (
                    <details className="group mt-2.5">
                      <summary className="cursor-pointer text-xs font-medium text-cyan-300 hover:text-cyan-200">View submitted code</summary>
                      <CodeBlock code={submission.code} className="mt-2.5" title="Submission" />
                    </details>
                  ) : null}
                </li>
              ))}
            </ul>
          )
        ) : null}
      </Panel>
    );
  };

  return (
    <div>
      {/* Header */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <Link to="/challenges" className="inline-flex items-center gap-1.5 text-xs font-medium text-mist-400 transition-colors hover:text-mist-100">
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" /> Challenge library
        </Link>
        <div className="flex flex-wrap items-center gap-2">
          <Badge tone="neutral">{sourceInfo.label}</Badge>
          {problem.assessmentOnly ? <Badge tone="violet">Assessment problem</Badge> : null}
          <Link to="/arena" className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1 text-xs font-medium text-mist-400 transition-colors hover:bg-white/[0.05] hover:text-mist-100">
            <Target className="h-3.5 w-3.5" aria-hidden="true" /> Arena
          </Link>
        </div>
      </div>

      <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h1 className="font-display text-2xl font-semibold leading-tight text-mist-50 sm:text-[32px]">{problem.title}</h1>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <Badge tone={meta.tone}>{meta.label}</Badge>
            <span className="inline-flex items-center gap-1 text-xs text-mist-400">
              <Clock className="h-3.5 w-3.5" aria-hidden="true" /> ~{problem.estimatedMinutes} min
            </span>
            <span className="inline-flex items-center gap-1 text-xs font-medium text-cyan-300">
              <Zap className="h-3.5 w-3.5" aria-hidden="true" /> +{problem.xp} XP
            </span>
            {solved ? (
              <span className="inline-flex items-center gap-1 text-xs font-medium text-lime-300">
                <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" /> Solved
              </span>
            ) : progress && progress.attempts > 0 ? (
              <span className="text-xs text-amber-300">{progress.attempts} {progress.attempts === 1 ? 'attempt' : 'attempts'} so far</span>
            ) : null}
          </div>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {problem.topics.map((t) => (
              <span key={t} className="rounded-full border border-white/[0.07] bg-white/[0.03] px-2 py-0.5 text-[10px] text-mist-400">
                {topicTitle(t)}
              </span>
            ))}
          </div>
        </div>
        <div className="hidden items-center gap-2 text-xs text-mist-500 lg:flex">
          <BookOpen className="h-3.5 w-3.5 text-cyan-300" aria-hidden="true" />
          Read → plan → code → test → submit
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </div>
      </div>

      <CodingWorkspace
        storageKey={`problem:${problem.id}`}
        starterCode={problem.starterCode}
        tests={problem.tests}
        hints={problem.hints}
        standard={problem.standard}
        timeLimitMs={problem.timeLimitMs}
        memoryLimitMb={problem.memoryLimitMb}
        left={renderLeft}
        onSubmitResult={handleSubmitResult}
        explainContext={{ title: problem.title, statement: problem.statement }}
      />

      <div className={cn('mt-4 flex flex-wrap items-center justify-between gap-2 text-xs text-mist-500')}>
        <span>
          <Eye className="mr-1 inline h-3.5 w-3.5" aria-hidden="true" />
          Your code is saved automatically per problem.
        </span>
        {nextProblem ? (
          <Link to={`/challenges/${nextProblem.id}?source=library`} className="text-cyan-300 hover:text-cyan-200">
            Next unsolved: {nextProblem.title} →
          </Link>
        ) : null}
      </div>

      <CelebrationOverlay
        open={overlayOpen && Boolean(reward)}
        onClose={() => setOverlayOpen(false)}
        eyebrow="Challenge solved"
        title={problem.title}
        subtitle={
          reward && reward.xpGained > 0
            ? 'Every test passed, including the hidden ones. Read the walkthrough once, then try a similar problem from memory.'
            : 'Every test passed.'
        }
        xp={reward?.xpGained}
        bonusXp={reward?.bonusXp}
        stats={resultInfo ? [
          { label: 'Tests passed', value: `${resultInfo.passedCount}/${resultInfo.totalCount}` },
          { label: 'Run time', value: `${(resultInfo.timeMs / 1000).toFixed(2)}s` },
          { label: 'Hints used', value: `${resultInfo.hints}` },
        ] : []}
        achievements={reward?.newlyUnlocked ?? []}
        primary={
          nextProblem
            ? {
                label: 'Next challenge',
                onClick: () => {
                  setOverlayOpen(false);
                  navigate(`/challenges/${nextProblem.id}?source=library`);
                },
              }
            : {
                label: 'Back to challenges',
                onClick: () => {
                  setOverlayOpen(false);
                  navigate('/challenges');
                },
              }
        }
        secondary={{
          label: 'Read the walkthrough',
          onClick: () => {
            setOverlayOpen(false);
          },
        }}
      />

      {reward?.dailyBonus ? (
        <div className="mt-3 rounded-xl border border-amber-400/25 bg-amber-400/[0.06] px-4 py-2.5 text-xs font-medium text-amber-200">
          Daily challenge bonus included: +20 XP.
        </div>
      ) : null}
    </div>
  );
}
