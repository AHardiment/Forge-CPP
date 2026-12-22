import { useMemo, useState, type ReactNode } from 'react';
import { Check, MessageSquareText, Play, RotateCcw, Save, Send } from 'lucide-react';
import type { CppStandard, RunOutcome, TestCase } from '@/types';
import { Button } from '@/components/ui/button';
import { Select } from '@/components/ui/inputs';
import { Segmented } from '@/components/ui/segmented';
import { SplitPane } from '@/components/ui/split-pane';
import { Kbd } from '@/components/ui/tooltip';
import { useForgeStore } from '@/stores/forgeStore';
import { cn } from '@/lib/utils';
import { CodeEditor } from './CodeEditor';
import { ExplainPanel, type ExplainSelection } from './ExplainPanel';
import { TestResultsPanel } from './TestResultsPanel';
import { useCodeRunner, type CodeRunner } from './useCodeRunner';

/** Runner state is spread on the context for convenience; `runner` holds the same object. */
export interface WorkspaceContext extends CodeRunner {
  runner: CodeRunner;
  standard: CppStandard;
}

export interface CodingWorkspaceProps {
  /** Stable key for drafts (e.g. "problem:fizzbuzz"). */
  storageKey: string;
  starterCode: string;
  tests: TestCase[];
  hints?: string[];
  standard?: CppStandard;
  timeLimitMs?: number;
  memoryLimitMb?: number;
  /** Left-hand panel content (problem statement, hints, submissions…). */
  left: (ctx: WorkspaceContext) => ReactNode;
  onSubmitResult?: (outcome: RunOutcome, code: string, hintsUsed: number, standard: CppStandard) => void;
  onRunResult?: (outcome: RunOutcome) => void;
  /** Extra controls rendered in the editor toolbar (e.g. a countdown). */
  toolbarExtra?: ReactNode;
  /** Task details given to the AI explainer for context (never shown to the learner directly). */
  explainContext?: { title?: string; statement?: string };
  /** Assessments set this to false: hints and explanations are disabled there. */
  allowExplain?: boolean;
}

type MobileTab = 'problem' | 'code';

function outcomeSummary(outcome: RunOutcome | null): string | undefined {
  if (!outcome) return undefined;
  if (outcome.status === 'passed') return `all ${outcome.totalCount} tests passed`;
  if (outcome.status === 'failed') return `${outcome.passedCount} of ${outcome.totalCount} tests passed`;
  return outcome.status.replace('_', ' ');
}

/**
 * Full coding workspace: problem pane, Monaco editor, run/submit controls and
 * a results pane. Used by challenges, the arena and the assessment runner.
 */
export function CodingWorkspace({
  storageKey,
  starterCode,
  tests,
  hints = [],
  standard: initialStandard,
  timeLimitMs,
  memoryLimitMb,
  left,
  onSubmitResult,
  onRunResult,
  toolbarExtra,
  explainContext,
  allowExplain = true,
}: CodingWorkspaceProps) {
  const defaultStandard = useForgeStore((s) => s.settings.defaultStandard);
  const [standard, setStandard] = useState<CppStandard>(initialStandard ?? defaultStandard);
  const [mobileTab, setMobileTab] = useState<MobileTab>('code');
  const [selection, setSelection] = useState<ExplainSelection | null>(null);
  const [explainOpen, setExplainOpen] = useState(false);

  const runner = useCodeRunner({
    storageKey,
    starterCode,
    tests,
    hints,
    standard,
    timeLimitMs,
    memoryLimitMb,
    onRun: onRunResult,
    onSubmit: (outcome, code, hintsUsed) => onSubmitResult?.(outcome, code, hintsUsed, standard),
  });

  const ctx = useMemo<WorkspaceContext>(() => ({ ...runner, runner, standard }), [runner, standard]);

  return (
    <div className="flex flex-col">
      {/* Mobile switch between problem and code */}
      <div className="mb-3 flex justify-center lg:hidden">
        <Segmented<MobileTab>
          ariaLabel="Workspace view"
          value={mobileTab}
          onChange={setMobileTab}
          options={[
            { value: 'problem', label: 'Problem' },
            { value: 'code', label: 'Code & tests' },
          ]}
        />
      </div>

      <SplitPane
        className="lg:h-[calc(100vh-190px)] lg:min-h-[560px]"
        leftClassName={cn('lg:h-full lg:overflow-y-auto lg:pr-1', mobileTab === 'problem' ? 'block' : 'hidden lg:block')}
        rightClassName={cn('flex min-h-0 flex-col', mobileTab === 'code' ? 'flex' : 'hidden lg:flex')}
        left={<div className="pb-4 lg:pb-0">{left(ctx)}</div>}
        right={
          <div className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-2xl border border-white/[0.08] bg-ink-850/80 shadow-panel">
            {/* Editor toolbar */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.07] px-3 py-2">
              <div className="flex items-center gap-2">
                <span className="font-mono text-xs text-mist-500">main.cpp</span>
                <Select
                  aria-label="C++ standard"
                  className="h-7 w-[92px] rounded-lg px-2 text-xs"
                  value={standard}
                  onChange={(event) => setStandard(event.target.value as CppStandard)}
                >
                  <option value="cpp20">C++20</option>
                  <option value="cpp17">C++17</option>
                </Select>
                {toolbarExtra}
              </div>
              <div className="flex items-center gap-1.5">
                {allowExplain ? (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setExplainOpen(true)}
                    title="Explain the selected code (⇧⌘E)"
                  >
                    <MessageSquareText className="h-3.5 w-3.5" aria-hidden="true" />
                    Explain
                  </Button>
                ) : null}
                {runner.savedFlash ? (
                  <span className="mr-1 inline-flex items-center gap-1 text-[11px] font-medium text-lime-300">
                    <Check className="h-3.5 w-3.5" aria-hidden="true" /> Saved
                  </span>
                ) : null}
                <Button variant="secondary" size="sm" onClick={runner.run} disabled={runner.busy}>
                  <Play className="h-3.5 w-3.5" aria-hidden="true" />
                  {runner.running ? 'Running…' : 'Run'}
                </Button>
                <Button variant="lime" size="sm" onClick={runner.submit} disabled={runner.busy}>
                  <Send className="h-3.5 w-3.5" aria-hidden="true" />
                  {runner.submitting ? 'Submitting…' : 'Submit'}
                </Button>
                <Button variant="ghost" size="icon-sm" onClick={runner.reset} aria-label="Reset to starter code" title="Reset to starter code">
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                </Button>
                <Button variant="ghost" size="icon-sm" onClick={runner.save} aria-label="Save code" title="Save code">
                  <Save className="h-3.5 w-3.5" aria-hidden="true" />
                </Button>
              </div>
            </div>

            {/* Editor */}
            <div className="min-h-[300px] flex-1 lg:min-h-[200px]">
              <CodeEditor
                value={runner.code}
                onChange={runner.setCode}
                onRun={runner.run}
                onSubmit={runner.submit}
                onSelectionChange={allowExplain ? setSelection : undefined}
                onExplain={allowExplain ? () => setExplainOpen(true) : undefined}
                markers={runner.diagnostics}
                height="100%"
                ariaLabel="C++ solution editor"
              />
            </div>

            {/* Status strip */}
            <div className="flex items-center justify-between gap-2 border-t border-white/[0.07] bg-ink-900/60 px-3 py-1.5 text-[11px] text-mist-500">
              <span>
                {runner.busy ? 'Compiling and running…' : 'Output appears below the editor.'}
              </span>
              <span className="hidden items-center gap-1.5 sm:flex">
                <Kbd>⌘</Kbd>
                <Kbd>↵</Kbd> run
                <span className="mx-1 text-mist-600">·</span>
                <Kbd>⇧⌘↵</Kbd> submit
              </span>
            </div>

            {/* Results */}
            <div className="max-h-[44vh] shrink-0 overflow-y-auto border-t border-white/[0.07] bg-ink-900/45 p-3 lg:h-[40%] lg:max-h-none">
              <TestResultsPanel
                outcome={runner.outcome}
                mode={runner.lastAction}
                running={runner.running || runner.submitting}
                totalTests={tests.length}
                publicTestCount={runner.publicTestCount}
              />
            </div>
          </div>
        }
      />

      {allowExplain ? (
        <ExplainPanel
          open={explainOpen}
          onClose={() => setExplainOpen(false)}
          selection={selection}
          code={runner.code}
          context={{
            ...explainContext,
            standard,
            diagnostics: runner.compileOutput || undefined,
            lastOutcome: outcomeSummary(runner.outcome),
          }}
        />
      ) : null}
    </div>
  );
}
