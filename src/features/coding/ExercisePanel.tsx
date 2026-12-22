import { useState } from 'react';
import {
  Check,
  CheckCircle2,
  Code2,
  Eye,
  Lightbulb,
  MessageSquareText,
  Play,
  RotateCcw,
  Save,
  Send,
  Star,
} from 'lucide-react';
import type { CppStandard, RunOutcome, TestCase } from '@/types';
import type { RewardResult } from '@/stores/forgeStore';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { CodeBlock } from '@/components/content/code-block';
import { Markdown } from '@/components/content/markdown';
import { Segmented } from '@/components/ui/segmented';
import { Kbd } from '@/components/ui/tooltip';
import { AchievementIcon } from '@/components/feedback/achievementIcons';
import { CodeEditor } from './CodeEditor';
import { ExplainPanel, type ExplainSelection } from './ExplainPanel';
import { HintList } from './HintList';
import { TestResultsPanel } from './TestResultsPanel';
import { useCodeRunner } from './useCodeRunner';

export interface ExercisePanelProps {
  storageKey: string;
  guided?: boolean;
  starterCode: string;
  solution: string;
  explanation: string;
  hints: string[];
  tests: TestCase[];
  standard?: CppStandard;
  xp: number;
  /** True when this exercise was solved in an earlier session. */
  solved?: boolean;
  /** Called when a submission passes. Return the reward to show a banner. */
  onSolved: (info: { hintsUsed: number; code: string }) => RewardResult | void;
}

type PanelTab = 'tests' | 'hints' | 'solution';

function outcomeSummary(outcome: RunOutcome | null): string | undefined {
  if (!outcome) return undefined;
  if (outcome.status === 'passed') return `all ${outcome.totalCount} tests passed`;
  if (outcome.status === 'failed') return `${outcome.passedCount} of ${outcome.totalCount} tests passed`;
  return outcome.status.replace('_', ' ');
}

/** Inline guided/challenge exercise used inside lessons. */
export function ExercisePanel({
  storageKey,
  guided = false,
  starterCode,
  solution,
  explanation,
  hints,
  tests,
  standard,
  xp,
  solved: solvedBefore = false,
  onSolved,
}: ExercisePanelProps) {
  const [tab, setTab] = useState<PanelTab>('tests');
  const [reward, setReward] = useState<RewardResult | null>(null);
  const [solvedNow, setSolvedNow] = useState(false);
  const [selection, setSelection] = useState<ExplainSelection | null>(null);
  const [explainOpen, setExplainOpen] = useState(false);

  const runner = useCodeRunner({
    storageKey,
    starterCode,
    tests,
    hints,
    standard,
    onSubmit: (outcome, code, hintsUsed) => {
      if (outcome.status === 'passed') {
        setSolvedNow(true);
        setReward(onSolved({ hintsUsed, code }) ?? null);
      }
    },
  });

  const solved = solvedBefore || solvedNow;
  const solutionUnlocked = runner.solutionUnlocked || (guided && runner.failedSubmits >= 1) || solved;

  return (
    <div className="overflow-hidden rounded-2xl border border-white/[0.06] bg-ink-850 shadow-panel">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.06] px-3 py-2.5">
        <p className="flex flex-wrap items-center gap-2 pl-1 text-xs text-mist-500">
          <span className="font-medium text-mist-300">{guided ? 'Guided practice' : 'Challenge'}</span>
          <span>·</span>
          <span>+{xp} XP</span>
          {solved ? (
            <span className="inline-flex items-center gap-1 font-medium text-lime-300">
              <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
              {solvedBefore && !solvedNow ? 'Solved earlier' : 'Solved'}
            </span>
          ) : null}
        </p>
        <div className="flex items-center gap-1">
          {runner.savedFlash ? (
            <span className="mr-1 inline-flex items-center gap-1 text-[11px] font-medium text-lime-300">
              <Check className="h-3.5 w-3.5" aria-hidden="true" /> Saved
            </span>
          ) : null}
          <Button
            variant="ghost"
            size="xs"
            onClick={() => setExplainOpen(true)}
            title="Explain the selected code (⇧⌘E)"
          >
            <MessageSquareText className="h-3.5 w-3.5" aria-hidden="true" /> Explain
          </Button>
          <Button variant="ghost" size="xs" onClick={runner.save} title="Save code">
            <Save className="h-3.5 w-3.5" aria-hidden="true" /> Save
          </Button>
          <Button variant="ghost" size="xs" onClick={runner.reset} title="Reset to starter code">
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" /> Reset
          </Button>
        </div>
      </div>

      {/* Editor */}
      <CodeEditor
        value={runner.code}
        onChange={runner.setCode}
        onRun={runner.run}
        onSubmit={runner.submit}
        onSelectionChange={setSelection}
        onExplain={() => setExplainOpen(true)}
        markers={runner.diagnostics}
        height={300}
        ariaLabel={guided ? 'Guided practice code editor' : 'Challenge code editor'}
      />

      {/* Action bar */}
      <div className="flex flex-wrap items-center gap-2 border-y border-white/[0.07] bg-ink-900/50 px-3 py-2.5">
        <Button variant="secondary" size="sm" onClick={runner.run} disabled={runner.busy}>
          <Play className="h-3.5 w-3.5" aria-hidden="true" />
          {runner.running ? 'Running…' : 'Run samples'}
        </Button>
        <Button variant="lime" size="sm" onClick={runner.submit} disabled={runner.busy}>
          <Send className="h-3.5 w-3.5" aria-hidden="true" />
          {runner.submitting ? 'Submitting…' : 'Submit'}
        </Button>
        <span className="ml-auto hidden items-center gap-1.5 text-[11px] text-mist-500 sm:flex">
          <Kbd>⌘</Kbd>
          <Kbd>↵</Kbd> run
          <span className="mx-1 text-mist-600">·</span>
          <Kbd>⇧⌘↵</Kbd> submit
        </span>
      </div>

      {/* Reward banner */}
      {solvedNow ? (
        <div className="border-b border-lime-400/20 bg-lime-400/[0.06] px-4 py-3.5" role="status">
          <div className="flex flex-wrap items-center gap-2">
            <CheckCircle2 className="h-5 w-5 text-lime-400" aria-hidden="true" />
            <p className="font-display text-base font-semibold text-lime-200">All tests passed</p>
            {reward ? (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-cyan-400/25 bg-cyan-400/10 px-2.5 py-0.5 text-xs font-semibold text-cyan-200">
                <Star className="h-3.5 w-3.5" aria-hidden="true" />+{reward.xpGained} XP
                {reward.bonusXp > 0 ? <span className="text-lime-300">· +{reward.bonusXp} first-try bonus</span> : null}
              </span>
            ) : null}
            {reward?.leveledUp ? (
              <Badge tone="lime">Level {reward.level.level}: {reward.level.title}</Badge>
            ) : null}
            {reward?.newlyUnlocked.map((achievement) => (
              <span
                key={achievement.id}
                className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/25 bg-amber-400/10 px-2.5 py-0.5 text-xs font-medium text-amber-200"
              >
                <AchievementIcon name={achievement.icon} className="h-3.5 w-3.5" />
                {achievement.title}
              </span>
            ))}
          </div>
          <p className="mt-1.5 text-xs text-lime-100/70">
            Press <span className="font-semibold">Continue</span> below to keep going. Read the explanation first. It
            shows why the solution works.
          </p>
        </div>
      ) : null}

      {/* Tabs */}
      <div className="px-3 pt-3">
        <Segmented<PanelTab>
          ariaLabel="Exercise panels"
          size="sm"
          value={tab}
          onChange={setTab}
          options={[
            {
              value: 'tests',
              label: (
                <span className="inline-flex items-center gap-1.5">
                  <Code2 className="h-3.5 w-3.5" aria-hidden="true" /> Tests
                </span>
              ),
              count: runner.outcome ? runner.outcome.passedCount : undefined,
            },
            {
              value: 'hints',
              label: (
                <span className="inline-flex items-center gap-1.5">
                  <Lightbulb className="h-3.5 w-3.5" aria-hidden="true" /> Hints
                </span>
              ),
              count: `${runner.hintsRevealed}/${runner.hintsTotal}`,
            },
            {
              value: 'solution',
              label: (
                <span className="inline-flex items-center gap-1.5">
                  <Eye className="h-3.5 w-3.5" aria-hidden="true" /> Solution
                </span>
              ),
            },
          ]}
        />
      </div>

      <div className="p-3">
        {tab === 'tests' ? (
          <div className="space-y-3">
            <TestResultsPanel
              outcome={runner.outcome}
              mode={runner.lastAction}
              running={runner.running || runner.submitting}
              totalTests={tests.length}
              publicTestCount={runner.publicTestCount}
            />
            {solved && explanation ? (
              <div className="rounded-xl border border-white/[0.07] bg-ink-900/50 p-4">
                <h3 className="mb-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-cyan-300">
                  Why this works
                </h3>
                <Markdown compact>{explanation}</Markdown>
              </div>
            ) : null}
          </div>
        ) : null}

        {tab === 'hints' ? (
          <HintList hints={hints} revealed={runner.hintsRevealed} onReveal={runner.revealHint} />
        ) : null}

        {tab === 'solution' ? (
          solutionUnlocked ? (
            <div className="space-y-3">
              <CodeBlock code={solution} title="Reference solution · C++20" />
              <div className="rounded-xl border border-white/[0.07] bg-ink-900/50 p-4">
                <h3 className="mb-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-cyan-300">
                  Walkthrough
                </h3>
                <Markdown compact>{explanation}</Markdown>
              </div>
            </div>
          ) : (
            <div className="rounded-xl border border-dashed border-white/10 bg-ink-900/40 px-4 py-6 text-center">
              <Eye className="mx-auto h-5 w-5 text-mist-500" aria-hidden="true" />
              <p className="mt-2 text-sm font-medium text-mist-200">Reference solution locked</p>
              <p className="mx-auto mt-1 max-w-sm text-xs leading-5 text-mist-500">
                Keep trying first: {guided ? 'use the hints, then make one submit attempt' : 'make two submit attempts'}
                {' '}or pass every test to unlock the explained solution.
              </p>
            </div>
          )
        ) : null}
      </div>

      <div className="sr-only" aria-live="polite">
        {solvedNow ? 'All tests passed.' : ''}
      </div>

      <ExplainPanel
        open={explainOpen}
        onClose={() => setExplainOpen(false)}
        selection={selection}
        code={runner.code}
        context={{
          title: guided ? 'Guided practice' : 'Challenge',
          standard,
          diagnostics: runner.compileOutput || undefined,
          lastOutcome: outcomeSummary(runner.outcome),
        }}
      />
    </div>
  );
}
