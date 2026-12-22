import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  Flag,
  Maximize2,
  Minimize2,
  X,
} from 'lucide-react';
import type { Lesson, Module } from '@/types';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { EmptyState } from '@/components/feedback/EmptyState';
import { CelebrationOverlay } from '@/components/feedback/CelebrationOverlay';
import { getLesson } from '@/data/curriculum/lessons';
import { MODULE_MAP } from '@/data/curriculum/modules';
import { useForgeStore, type RewardResult } from '@/stores/forgeStore';
import { useUiStore } from '@/stores/uiStore';
import { getNextUp } from '@/services/progress/recommendations';
import { STEP_KIND_LABEL } from '@/lib/content';
import { cn } from '@/lib/utils';
import { NoteEditor } from '@/features/notes/NoteEditor';
import { ReadAloudButton } from '@/components/content/ReadAloudButton';
import { LessonStepView, canAlwaysContinue } from './LessonStepView';
import { stepReadableText } from './readable';

function LessonPlayerPage() {
  const { lessonId } = useParams<{ lessonId: string }>();
  const lesson = lessonId ? getLesson(lessonId) : undefined;

  if (!lesson) {
    return (
      <EmptyState
        icon={<BookOpen aria-hidden="true" />}
        title="Lesson not found"
        description="This lesson does not exist or has moved. Pick another lesson from the library."
        action={
          <Link to="/lessons">
            <Button variant="primary">
              <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Browse lessons
            </Button>
          </Link>
        }
      />
    );
  }

  return <LessonSession key={lesson.id} lesson={lesson} module={MODULE_MAP[lesson.moduleId]} />;
}

function LessonSession({ lesson, module }: { lesson: Lesson; module: Module | undefined }) {
  const navigate = useNavigate();
  const reduce = useReducedMotion();
  const progress = useForgeStore((s) => s.lessons[lesson.id]);
  const startLesson = useForgeStore((s) => s.startLesson);
  const setLessonStep = useForgeStore((s) => s.setLessonStep);
  const markStepComplete = useForgeStore((s) => s.markStepComplete);
  const completeLesson = useForgeStore((s) => s.completeLesson);
  const focusMode = useUiStore((s) => s.focusMode);
  const setFocusMode = useUiStore((s) => s.setFocusMode);

  const steps = lesson.steps;
  const totalSteps = steps.length;
  const [index, setIndex] = useState(() => Math.min(progress?.lastStepIndex ?? 0, Math.max(0, totalSteps - 1)));
  const [stepReady, setStepReady] = useState(false);
  const [reward, setReward] = useState<RewardResult | null>(null);
  const [nextLessonId, setNextLessonId] = useState<string | null>(null);

  const completedIds = useMemo(() => progress?.completedStepIds ?? [], [progress?.completedStepIds]);
  const step = steps[index];

  useEffect(() => {
    startLesson(lesson.id);
    setFocusMode(false);
    return () => setFocusMode(false);
  }, [lesson.id, startLesson, setFocusMode]);

  // When the visible step changes, restore its ready state from saved progress.
  const stepId = step?.id;
  useEffect(() => {
    if (!stepId) return;
    setStepReady(useForgeStore.getState().lessons[lesson.id]?.solvedStepIds.includes(stepId) ||
      useForgeStore.getState().lessons[lesson.id]?.completedStepIds.includes(stepId) ||
      false);
  }, [stepId, lesson.id]);

  const goTo = useCallback(
    (next: number) => {
      const clamped = Math.min(totalSteps - 1, Math.max(0, next));
      setIndex(clamped);
      setLessonStep(lesson.id, clamped);
      window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
    },
    [lesson.id, setLessonStep, totalSteps, reduce],
  );

  const onReady = useCallback(() => setStepReady(true), []);

  const handleContinue = () => {
    if (!step) return;
    const current = useForgeStore.getState().lessons[lesson.id];
    const alreadyDone = current?.completedStepIds.includes(step.id) ?? false;
    if (!alreadyDone) markStepComplete(lesson.id, step.id);

    if (index < totalSteps - 1) {
      goTo(index + 1);
      return;
    }

    const result = completeLesson(lesson.id);
    const next = getNextUp(useForgeStore.getState());
    setNextLessonId(next && next.lesson.id !== lesson.id ? next.lesson.id : null);
    setReward(result);
  };

  if (!step) return null;

  const readAloudText = stepReadableText(step);
  const alwaysContinue = canAlwaysContinue(step);
  const canContinue = alwaysContinue || stepReady || completedIds.includes(step.id);
  const isLast = index === totalSteps - 1;
  const completedCount = completedIds.length;
  const percent = totalSteps === 0 ? 0 : Math.round((completedCount / totalSteps) * 100);

  const lockedHint =
    step.kind === 'predict'
      ? 'Choose an answer to continue'
      : step.kind === 'check'
        ? 'Answer every question to continue'
        : 'Pass all tests to continue';

  return (
    <div className={cn('mx-auto', step.kind === 'guided' || step.kind === 'challenge' ? 'max-w-5xl' : 'max-w-3xl')}>
      {/* Top bar */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <Link
          to="/lessons"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-mist-400 transition-colors hover:text-mist-100"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" /> All lessons
        </Link>
        <div className="flex items-center gap-2">
          <ReadAloudButton text={readAloudText} />
          <Button variant={focusMode ? 'primary' : 'ghost'} size="sm" onClick={() => setFocusMode(!focusMode)}>
            {focusMode ? <Minimize2 className="h-3.5 w-3.5" aria-hidden="true" /> : <Maximize2 className="h-3.5 w-3.5" aria-hidden="true" />}
            {focusMode ? 'Exit focus' : 'Focus mode'}
          </Button>
        </div>
      </div>

      {focusMode ? (
        <div className="mb-5 flex items-center justify-between gap-3 rounded-xl border border-cyan-400/20 bg-ink-900/70 px-4 py-2.5">
          <span className="truncate text-xs font-medium text-mist-300">{lesson.title}</span>
          <button
            type="button"
            onClick={() => setFocusMode(false)}
            className="inline-flex items-center gap-1 text-xs text-mist-400 hover:text-mist-100"
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" /> Exit focus
          </button>
        </div>
      ) : null}

      {/* Lesson header */}
      <header className="mb-8">
        <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[13px] text-mist-500">
          {module ? (
            <>
              <span>
                Module {module.number} · {module.title}
              </span>
              <span className="text-mist-700">·</span>
            </>
          ) : null}
          <span>{lesson.estimatedMinutes} min</span>
          <span className="text-mist-700">·</span>
          <span>+{lesson.xp} XP</span>
        </p>
        <h1 className="mt-2 font-display text-[28px] font-semibold leading-tight tracking-[-0.01em] text-mist-50 sm:text-4xl">
          {lesson.title}
        </h1>
        <p className="mt-2 max-w-2xl text-[15px] leading-7 text-mist-400">{lesson.subtitle}</p>

        <div className="mt-6 flex items-center gap-3">
          <Progress value={percent} tone="cyan" size="sm" label="Lesson progress" />
          <span className="shrink-0 text-xs tabular-nums text-mist-500">
            {completedCount}/{totalSteps} steps
          </span>
        </div>

        {/* Step rail */}
        <div className="-mx-2 mt-3 flex flex-wrap items-center gap-0.5 pb-1" role="tablist" aria-label="Lesson steps">
          {steps.map((item, i) => {
            const done = completedIds.includes(item.id);
            const current = i === index;
            return (
              <button
                key={item.id}
                type="button"
                id={`lesson-step-tab-${item.id}`}
                role="tab"
                aria-selected={current}
                aria-controls="lesson-step-panel"
                tabIndex={current ? 0 : -1}
                aria-label={`Step ${i + 1}: ${STEP_KIND_LABEL[item.kind] ?? item.kind}${done ? ' (completed)' : ''}`}
                title={`${i + 1}. ${STEP_KIND_LABEL[item.kind] ?? item.kind}`}
                onClick={() => goTo(i)}
                onKeyDown={(event) => {
                  let next = -1;
                  if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
                    next = (i + 1) % steps.length;
                  } else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
                    next = (i - 1 + steps.length) % steps.length;
                  } else if (event.key === 'Home') {
                    next = 0;
                  } else if (event.key === 'End') {
                    next = steps.length - 1;
                  }
                  if (next < 0) return;
                  event.preventDefault();
                  const target = steps[next];
                  goTo(next);
                  if (target) document.getElementById(`lesson-step-tab-${target.id}`)?.focus();
                }}
                className={cn(
                  'flex h-7 shrink-0 items-center gap-1.5 rounded-lg px-2 text-[11px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/70',
                  current
                    ? 'bg-white/[0.09] text-mist-50'
                    : done
                      ? 'text-mist-400 hover:bg-white/[0.04] hover:text-mist-100'
                      : 'text-mist-500 hover:bg-white/[0.04] hover:text-mist-200',
                )}
              >
                {done ? <Check className="h-3 w-3 text-lime-400" aria-hidden="true" /> : <span className="font-mono">{i + 1}</span>}
                <span className="hidden sm:inline">{STEP_KIND_LABEL[item.kind] ?? item.kind}</span>
              </button>
            );
          })}
        </div>
      </header>

      {/* Step */}
      <div className="mb-4 flex items-center gap-2 text-xs text-mist-500">
        <span>
          Step {index + 1} of {totalSteps}
        </span>
        <span className="text-mist-700">·</span>
        <span className="font-medium text-mist-300">{STEP_KIND_LABEL[step.kind] ?? step.kind}</span>
      </div>

      <AnimatePresence mode="wait" initial={false}>
        <motion.section
          key={step.id}
          id="lesson-step-panel"
          role="tabpanel"
          aria-labelledby={`lesson-step-tab-${step.id}`}
          initial={reduce ? false : { opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={reduce ? { opacity: 0 } : { opacity: 0, y: -6 }}
          transition={{ duration: 0.22, ease: [0.2, 0.8, 0.2, 1] }}
        >
          <LessonStepView lesson={lesson} step={step} completed={completedIds.includes(step.id)} onReady={onReady} />
        </motion.section>
      </AnimatePresence>

      {/* Notes */}
      <section className="mt-6" aria-label="Lesson notes">
        <NoteEditor
          noteKey={`lesson:${lesson.id}`}
          rows={3}
          placeholder="Write what you want to remember from this lesson…"
        />
      </section>

      {/* Footer navigation */}
      <nav className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.06] pt-5" aria-label="Lesson navigation">
        <Button variant="secondary" onClick={() => goTo(index - 1)} disabled={index === 0}>
          <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Previous
        </Button>

        <div className="flex items-center gap-3">
          {!canContinue && !alwaysContinue ? (
            <span className="text-xs text-mist-500" aria-live="polite">
              {lockedHint}
            </span>
          ) : null}
          <Button variant={isLast ? 'lime' : 'primary'} size="lg" onClick={handleContinue} disabled={!canContinue}>
            {isLast ? (
              <>
                <Flag className="h-4 w-4" aria-hidden="true" /> Finish lesson
              </>
            ) : (
              <>
                Continue <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </>
            )}
          </Button>
        </div>
      </nav>

      <p className="mt-4 text-center text-[11px] text-mist-600">
        Your step position and code are saved automatically. You can close this tab and resume later.
      </p>

      <CelebrationOverlay
        open={Boolean(reward)}
        onClose={() => setReward(null)}
        eyebrow={nextLessonId ? 'Lesson complete' : 'Curriculum milestone'}
        title={lesson.title}
        subtitle={
          nextLessonId
            ? `You finished ${totalSteps} steps and earned the full reward. Start the next lesson when you are ready.`
            : 'You completed every authored lesson in the curriculum. Keep your skills sharp with challenges, flashcards and mock assessments.'
        }
        xp={reward?.xpGained}
        bonusXp={reward?.bonusXp}
        stats={[
          { label: 'Steps completed', value: `${totalSteps}` },
          { label: 'Quiz score', value: `${useForgeStore.getState().lessons[lesson.id]?.quizCorrect ?? 0}/${useForgeStore.getState().lessons[lesson.id]?.quizTotal ?? 0}` },
          { label: 'Level', value: `${reward?.level.level ?? 1} · ${reward?.level.title ?? ''}` },
        ]}
        achievements={reward?.newlyUnlocked ?? []}
        primary={{
          label: nextLessonId ? 'Next lesson' : 'Back to learning path',
          onClick: () => {
            setReward(null);
            navigate(nextLessonId ? `/lessons/${nextLessonId}` : '/path');
          },
        }}
        secondary={{
          label: 'Review flashcards',
          onClick: () => {
            setReward(null);
            navigate('/flashcards/review');
          },
        }}
      />
    </div>
  );
}

export default LessonPlayerPage;
