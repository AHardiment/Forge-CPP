import { useRef, useState } from 'react';
import { CheckCircle2, HelpCircle, Lightbulb, MessageSquareQuote, XCircle } from 'lucide-react';
import type { Lesson, LessonStep, QuizQuestion } from '@/types';
import { Badge } from '@/components/ui/badge';
import { CalloutBox } from '@/components/content/callout';
import { CodeBlock } from '@/components/content/code-block';
import { Markdown } from '@/components/content/markdown';
import { ExercisePanel } from '@/features/coding/ExercisePanel';
import { useForgeStore } from '@/stores/forgeStore';
import { cn } from '@/lib/utils';
import { DemoRenderer } from '../lesson-engine/DemoRenderer';

export interface StepViewProps {
  lesson: Lesson;
  step: LessonStep;
  completed: boolean;
  onReady: () => void;
}

/* ------------------------------------------------------------------ */
/* Predict                                                             */
/* ------------------------------------------------------------------ */

function PredictView({ step, completed, onReady }: { step: Extract<LessonStep, { kind: 'predict' }>; completed: boolean; onReady: () => void }) {
  const [selected, setSelected] = useState<number | null>(null);
  const answered = selected !== null;
  const correct = selected === step.correctIndex;

  return (
    <div className="space-y-5">
      <div>
        <Badge tone="amber">
          <Lightbulb className="h-3 w-3" aria-hidden="true" /> Predict before revealing
        </Badge>
        <h2 className="mt-3 font-display text-2xl font-semibold text-mist-50">{step.title ?? 'What does this program print?'}</h2>
        {step.prompt ? <p className="mt-1.5 text-sm leading-6 text-mist-400">{step.prompt}</p> : null}
      </div>

      <CodeBlock code={step.code} title="main.cpp" />

      <div role="group" aria-label="Choose the program output" className="grid gap-2">
        {step.options.map((option, index) => {
          const isChosen = selected === index;
          const isCorrect = index === step.correctIndex;
          const showState = answered;
          return (
            <button
              key={index}
              type="button"
              disabled={answered}
              onClick={() => {
                setSelected(index);
                onReady();
              }}
              className={cn(
                'flex items-start gap-3 rounded-xl border px-4 py-3 text-left font-mono text-[13px] leading-6 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/70 disabled:cursor-default',
                !showState && 'border-white/10 bg-white/[0.03] text-mist-200 hover:border-cyan-400/40 hover:bg-cyan-400/[0.06]',
                showState && isCorrect && 'border-lime-400/50 bg-lime-400/[0.08] text-lime-100',
                showState && isChosen && !isCorrect && 'border-rose-400/50 bg-rose-400/[0.08] text-rose-100',
                showState && !isChosen && !isCorrect && 'border-white/[0.06] bg-white/[0.015] text-mist-500',
              )}
            >
              <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border border-white/15 bg-ink-900/70 text-[11px] font-semibold text-mist-400">
                {String.fromCharCode(65 + index)}
              </span>
              <span className="min-w-0 flex-1 whitespace-pre-wrap">{option}</span>
              {showState && isCorrect ? <CheckCircle2 className="mt-1 h-4 w-4 shrink-0 text-lime-400" aria-hidden="true" /> : null}
              {showState && isChosen && !isCorrect ? <XCircle className="mt-1 h-4 w-4 shrink-0 text-rose-400" aria-hidden="true" /> : null}
            </button>
          );
        })}
      </div>

      {answered ? (
        <div
          className={cn(
            'rounded-2xl border p-4 sm:p-5',
            correct ? 'border-lime-400/25 bg-lime-400/[0.05]' : 'border-rose-400/25 bg-rose-400/[0.05]',
          )}
          role="status"
        >
          <p className={cn('flex items-center gap-2 font-display text-base font-semibold', correct ? 'text-lime-200' : 'text-rose-200')}>
            {correct ? <CheckCircle2 className="h-5 w-5" aria-hidden="true" /> : <XCircle className="h-5 w-5" aria-hidden="true" />}
            {correct ? 'Correct. You traced it accurately.' : 'Not quite. Let’s see why.'}
          </p>
          {!correct && selected !== null ? (
            <div className="mt-3 rounded-xl border border-rose-400/20 bg-ink-950/40 p-3.5">
              <p className="mb-1 text-xs font-medium text-rose-300">Why that choice is a trap</p>
              <Markdown compact>
                {step.optionFeedback?.[selected] ??
                  'That output does not match what the program does. Check the types, the operator rules and how many times each loop runs.'}
              </Markdown>
            </div>
          ) : null}
          <div className="mt-3">
            <p className="mb-1 text-xs font-medium text-cyan-300">The reasoning</p>
            <Markdown compact>{step.explanation}</Markdown>
          </div>
          {completed ? <p className="mt-3 text-xs text-mist-500">You have answered this before. Answering again is good retrieval practice.</p> : null}
        </div>
      ) : (
        <p className="text-xs leading-5 text-mist-500">
          Commit to an answer first. Getting it wrong here is useful: the explanation will target the exact misconception.
        </p>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Knowledge check                                                     */
/* ------------------------------------------------------------------ */

function QuizCard({
  question,
  index,
  locked,
  onAnswer,
}: {
  question: QuizQuestion;
  index: number;
  locked: boolean;
  onAnswer: (selected: number, correct: boolean) => void;
}) {
  const [selected, setSelected] = useState<number | null>(null);
  const answered = selected !== null;
  const correct = selected === question.correctIndex;

  return (
    <li className="rounded-2xl border border-white/[0.07] bg-ink-900/50 p-4 sm:p-5">
      <div className="flex items-start gap-3">
        <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center font-mono text-xs font-semibold text-mist-500">
          {index + 1}
        </span>
        <div className="min-w-0 flex-1">
          <Markdown compact className="text-[15px] font-medium leading-6 text-mist-100">
            {question.question}
          </Markdown>
          {question.code ? <CodeBlock code={question.code} className="mt-3" title="main.cpp" /> : null}
          <div role="group" aria-label={`Question ${index + 1} options`} className="mt-3 grid gap-2">
            {question.options.map((option, optionIndex) => {
              const isChosen = selected === optionIndex;
              const isCorrect = optionIndex === question.correctIndex;
              return (
                <button
                  key={optionIndex}
                  type="button"
                  disabled={answered || locked}
                  onClick={() => {
                    setSelected(optionIndex);
                    onAnswer(optionIndex, optionIndex === question.correctIndex);
                  }}
                  className={cn(
                    'flex items-start gap-2.5 rounded-xl border px-3.5 py-2.5 text-left text-sm leading-6 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/70 disabled:cursor-default',
                    !answered && 'border-white/10 bg-white/[0.025] text-mist-200 hover:border-cyan-400/40 hover:bg-cyan-400/[0.06]',
                    answered && isCorrect && 'border-lime-400/45 bg-lime-400/[0.07] text-lime-100',
                    answered && isChosen && !isCorrect && 'border-rose-400/45 bg-rose-400/[0.07] text-rose-100',
                    answered && !isChosen && !isCorrect && 'border-white/[0.05] bg-white/[0.01] text-mist-500',
                  )}
                >
                  <span className="mt-0.5 font-mono text-[11px] font-semibold text-mist-500">{String.fromCharCode(65 + optionIndex)}</span>
                  <div className="min-w-0 flex-1 text-left">
                    <Markdown compact className="text-mist-200">
                      {option}
                    </Markdown>
                  </div>
                  {answered && isCorrect ? <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-lime-400" aria-hidden="true" /> : null}
                  {answered && isChosen && !isCorrect ? <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" aria-hidden="true" /> : null}
                </button>
              );
            })}
          </div>

          {answered ? (
            <div
              className={cn(
                'mt-3 rounded-xl border p-3.5',
                correct ? 'border-lime-400/20 bg-lime-400/[0.04]' : 'border-rose-400/20 bg-rose-400/[0.04]',
              )}
              role="status"
            >
              <p className={cn('text-xs font-medium', correct ? 'text-lime-300' : 'text-rose-300')}>
                {correct ? 'Correct' : 'Not quite'}
              </p>
              {!correct && selected !== null ? (
                <div className="mt-1.5">
                  <p className="mb-1 text-[11px] font-medium text-rose-200/80">What probably happened</p>
                  <Markdown compact>
                    {question.optionFeedback?.[selected] ?? 'That option does not match the rules at work here.'}
                  </Markdown>
                </div>
              ) : null}
              <div className="mt-2">
                <p className="mb-1 text-[11px] font-medium text-mist-400">The correct reasoning</p>
                <Markdown compact>{question.explanation}</Markdown>
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </li>
  );
}

function CheckView({
  lesson,
  step,
  completed,
  onReady,
}: {
  lesson: Lesson;
  step: Extract<LessonStep, { kind: 'check' }>;
  completed: boolean;
  onReady: () => void;
}) {
  const recordQuizAnswer = useForgeStore((s) => s.recordQuizAnswer);
  // A ref, not state, so the side effect runs exactly once per question and
  // survives StrictMode's double render without double-counting the quiz.
  const answeredRef = useRef<Set<string>>(new Set());

  return (
    <div className="space-y-5">
      <div>
        <Badge tone="rose">
          <HelpCircle className="h-3 w-3" aria-hidden="true" /> Knowledge check
        </Badge>
        <h2 className="mt-3 font-display text-2xl font-semibold text-mist-50">{step.title ?? 'Check your understanding'}</h2>
        <p className="mt-1.5 text-sm leading-6 text-mist-400">
          {step.questions.length} quick {step.questions.length === 1 ? 'question' : 'questions'} to lock in the idea.
          {completed ? ' You passed this check before. A second run strengthens recall.' : ' Answer each one to finish the lesson.'}
        </p>
      </div>

      <ol className="space-y-3">
        {step.questions.map((question, index) => (
          <QuizCard
            key={question.id}
            question={question}
            index={index}
            locked={false}
            onAnswer={(_optionIndex, correct) => {
              if (answeredRef.current.has(question.id)) return;
              answeredRef.current.add(question.id);
              if (!completed) recordQuizAnswer(lesson.id, correct);
              if (step.questions.every((q) => answeredRef.current.has(q.id))) onReady();
            }}
          />
        ))}
      </ol>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Exercise (guided / challenge)                                       */
/* ------------------------------------------------------------------ */

function ExerciseView({
  lesson,
  step,
  onReady,
}: {
  lesson: Lesson;
  step: Extract<LessonStep, { kind: 'guided' | 'challenge' }>;
  onReady: () => void;
}) {
  const progress = useForgeStore((s) => s.lessons[lesson.id]);
  const settings = useForgeStore((s) => s.settings);
  const recordExerciseAttempt = useForgeStore((s) => s.recordExerciseAttempt);
  const markStepComplete = useForgeStore((s) => s.markStepComplete);
  const solved = progress?.solvedStepIds.includes(step.id) ?? false;
  const guided = step.kind === 'guided';
  const xp = step.xp ?? (guided ? 20 : 40);

  return (
    <div className="space-y-4">
      <div>
        {solved ? <p className="mb-1 text-xs font-medium text-lime-300">Already solved</p> : null}
        <h2 className="font-display text-2xl font-semibold text-mist-50">{step.title}</h2>
        <Markdown className="mt-2">{step.prompt}</Markdown>
      </div>

      <ExercisePanel
        key={step.id}
        storageKey={`lesson:${lesson.id}:${step.id}`}
        guided={guided}
        starterCode={step.starterCode}
        solution={step.solution}
        explanation={step.explanation}
        hints={step.hints}
        tests={step.tests}
        standard={!guided && 'standard' in step ? (step.standard ?? settings.defaultStandard) : settings.defaultStandard}
        xp={xp}
        solved={solved}
        onSolved={({ hintsUsed, code }) => {
          const reward = recordExerciseAttempt({
            lessonId: lesson.id,
            stepId: step.id,
            title: step.title,
            code,
            standard: settings.defaultStandard,
            outcome: {
              status: 'passed',
              results: [],
              passedCount: step.tests.length,
              totalCount: step.tests.length,
              totalTimeMs: 0,
            },
            hintsUsed,
            xp,
          });
          markStepComplete(lesson.id, step.id);
          onReady();
          return reward;
        }}
      />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Dispatcher                                                          */
/* ------------------------------------------------------------------ */

/** Renders the body of one lesson step. Interactivity state is local to each step. */
export function LessonStepView(props: StepViewProps) {
  const { lesson, step, completed, onReady } = props;

  switch (step.kind) {
    case 'hook':
      return (
        <div className="rounded-2xl border border-white/[0.06] bg-ink-850 p-6 shadow-panel sm:p-8">
          <div className="mb-3 inline-flex items-center gap-2 text-xs font-medium text-mist-500">
            <MessageSquareQuote className="h-4 w-4" aria-hidden="true" /> The hook
          </div>
          {step.title ? <h2 className="font-display text-2xl font-semibold leading-tight text-mist-50 sm:text-3xl">{step.title}</h2> : null}
          <Markdown className="mt-4 text-base">{step.body}</Markdown>
          {step.code ? <CodeBlock code={step.code} className="mt-4" title="main.cpp" /> : null}
          {step.question ? (
            <p className="mt-6 flex items-start gap-2.5 border-t border-white/[0.06] pt-5 text-[15px] font-medium leading-7 text-mist-100">
              <Lightbulb className="mt-1 h-4 w-4 shrink-0 text-mist-500" aria-hidden="true" />
              {step.question}
            </p>
          ) : null}
        </div>
      );

    case 'concept':
      return (
        <article className="rounded-2xl border border-white/[0.06] bg-ink-850 p-6 shadow-panel sm:p-8">
          <div className="mb-3 text-xs font-medium text-mist-500">Concept</div>
          <h2 className="font-display text-2xl font-semibold leading-tight text-mist-50">{step.title}</h2>
          <Markdown className="mt-4">{step.body}</Markdown>
          {step.code ? <CodeBlock code={step.code} caption={step.caption} className="mt-4" title="C++" /> : null}
          {step.callout ? (
            <div className="mt-4">
              <CalloutBox callout={step.callout} />
            </div>
          ) : !step.caption && step.code ? (
            <p className="mt-2 text-xs text-mist-500">{step.caption}</p>
          ) : null}
        </article>
      );

    case 'demo':
      return (
        <div className="rounded-2xl border border-sky-400/20 bg-ink-850/75 p-5 shadow-panel sm:p-6">
          <div className="mb-1 text-[11px] font-semibold uppercase tracking-[0.2em] text-sky-400">Explore</div>
          <h2 className="font-display text-2xl font-semibold leading-tight text-mist-50">{step.title}</h2>
          {step.body ? <Markdown compact className="mt-2">{step.body}</Markdown> : null}
          <div className="mt-4">
            <DemoRenderer demo={step.demo} />
          </div>
        </div>
      );

    case 'predict':
      return <PredictView step={step} completed={completed} onReady={onReady} />;

    case 'check':
      return <CheckView lesson={lesson} step={step} completed={completed} onReady={onReady} />;

    case 'guided':
    case 'challenge':
      return <ExerciseView lesson={lesson} step={step} onReady={onReady} />;

    default:
      return null;
  }
}

/** Reading steps can always be continued. */
export function canAlwaysContinue(step: LessonStep): boolean {
  return step.kind === 'hook' || step.kind === 'concept' || step.kind === 'demo';
}
