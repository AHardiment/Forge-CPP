import { useMemo, type ReactNode } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Activity,
  ArrowRight,
  BookOpen,
  CalendarDays,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  Code2,
  Flame,
  Info,
  Layers,
  LayoutDashboard,
  Star,
  Target,
  Timer,
  Trophy,
  XCircle,
  Zap,
  type LucideIcon,
} from 'lucide-react';
import type {
  AssessmentAttempt,
  Difficulty,
  MasteryLevel,
  SubmissionRecord,
  SubmissionStatus,
} from '@/types';
import { Badge } from '@/components/ui/badge';
import { buttonVariants } from '@/components/ui/button';
import { PageHeader, Panel, StatBlock } from '@/components/ui/panel';
import { Progress, ProgressRing, type ProgressTone } from '@/components/ui/progress';
import { Segmented } from '@/components/ui/segmented';
import { EmptyState } from '@/components/feedback/EmptyState';
import { MODULES, MODULE_MAP } from '@/data/curriculum/modules';
import { LIBRARY_PROBLEMS, PROBLEM_MAP } from '@/data/curriculum/problems';
import { LESSON_MAP } from '@/data/curriculum/lessons';
import { ASSESSMENT_MAP } from '@/data/curriculum/assessments';
import { flashcardSeeds } from '@/data/flashcards';
import { TOPICS } from '@/data/topics';
import { useForgeStore } from '@/stores/forgeStore';
import { getLevelInfo } from '@/services/progress/scoring';
import {
  MASTERY_META,
  computeMastery,
  isDue,
  strongTopics,
  weakTopics,
  type TopicMastery,
} from '@/services/progress/srs';
import { getRecommendations, type Recommendation } from '@/services/progress/recommendations';
import { dateKey, formatMinutes, lastNDays, relativeTime, shortDate } from '@/lib/date';
import { DIFFICULTY_META, type Tone } from '@/lib/content';
import { cn } from '@/lib/utils';
import { AchievementGrid } from './AchievementGrid';
import { ActivityHeatmap } from './ActivityHeatmap';
import {
  AssessmentScoreChart,
  SkillRadarChart,
  WeeklyXpChart,
  type AssessmentPoint,
  type RadarDatum,
  type WeeklyDatum,
} from './charts';
import { MasteryMatrix } from './MasteryMatrix';

/* ------------------------------------------------------------------ */
/* Static lookup tables                                                */
/* ------------------------------------------------------------------ */

type ProgressView = 'overview' | 'skills' | 'activity' | 'achievements';

const VIEW_VALUES: ProgressView[] = ['overview', 'skills', 'activity', 'achievements'];

const DIFFICULTY_ORDER: Difficulty[] = ['beginner', 'easy', 'intermediate', 'advanced', 'expert'];

const DIFFICULTY_TONE: Record<Difficulty, ProgressTone> = {
  beginner: 'lime',
  easy: 'cyan',
  intermediate: 'amber',
  advanced: 'rose',
  expert: 'violet',
};

const MASTERY_TONE: Record<MasteryLevel, ProgressTone> = {
  unseen: 'sky',
  learning: 'rose',
  familiar: 'amber',
  proficient: 'cyan',
  mastered: 'lime',
};

const SUBMISSION_META: Record<SubmissionStatus, { label: string; tone: Tone }> = {
  passed: { label: 'Accepted', tone: 'lime' },
  failed: { label: 'Wrong answer', tone: 'rose' },
  compile_error: { label: 'Compile error', tone: 'rose' },
  runtime_error: { label: 'Runtime error', tone: 'rose' },
  timeout: { label: 'Time limit', tone: 'amber' },
  internal_error: { label: 'Runner error', tone: 'amber' },
};

const SOURCE_LABEL: Record<SubmissionRecord['source'], string> = {
  challenge: 'Challenge',
  lesson: 'Lesson exercise',
  assessment: 'Assessment',
  arena: 'Arena practice',
};

const RECOMMENDATION_ICON: Record<Recommendation['kind'], LucideIcon> = {
  lesson: BookOpen,
  review: Layers,
  practice: Code2,
  daily: Star,
  assessment: ClipboardCheck,
};

/* ------------------------------------------------------------------ */
/* Small layout helpers                                                */
/* ------------------------------------------------------------------ */

function Section({
  id,
  title,
  description,
  children,
}: {
  id: string;
  title: string;
  description?: string;
  children: ReactNode;
}) {
  return (
    <section aria-labelledby={id} className="mt-8">
      <div className="mb-3">
        <h2 id={id} className="font-display text-lg font-semibold text-mist-50 sm:text-xl">
          {title}
        </h2>
        {description ? <p className="mt-1 max-w-3xl text-xs leading-5 text-mist-500">{description}</p> : null}
      </div>
      {children}
    </section>
  );
}

/** Deep link into the Practice Arena topic drill for a topic that has library problems. */
function practiseLink(topicId: string): string {
  const hasProblems = LIBRARY_PROBLEMS.some((problem) => problem.topics.includes(topicId));
  return hasProblems ? `/arena?mode=drill&topic=${encodeURIComponent(topicId)}` : '/arena?mode=weak';
}

/* ------------------------------------------------------------------ */
/* Page                                                                */
/* ------------------------------------------------------------------ */

export default function ProgressPage() {
  const state = useForgeStore();
  const [searchParams, setSearchParams] = useSearchParams();

  const rawView = searchParams.get('view');
  const view: ProgressView = (VIEW_VALUES as string[]).includes(rawView ?? '')
    ? (rawView as ProgressView)
    : 'overview';

  const setView = (next: ProgressView) => {
    const params = new URLSearchParams(searchParams);
    if (next === 'overview') params.delete('view');
    else params.set('view', next);
    setSearchParams(params, { replace: true });
  };

  /* ------------------------- derived data ------------------------- */
  const mastery = useMemo(() => computeMastery(state), [state]);
  const weak = useMemo(() => weakTopics(state, 5), [state]);
  const strong = useMemo(() => strongTopics(state, 4), [state]);
  const level = getLevelInfo(state.xp);

  const totalMinutes = Object.values(state.activity).reduce((sum, day) => sum + day.minutes, 0);
  const lessonsTotal = Object.keys(LESSON_MAP).length;
  const lessonsCompleted = Object.values(state.lessons).filter((lesson) => Boolean(lesson.completedAt)).length;
  const solvedLibrary = LIBRARY_PROBLEMS.filter((problem) => state.problems[problem.id]?.solved).length;

  const submissions = state.submissions;
  const passedSubmissions = submissions.filter((submission) => submission.status === 'passed');
  const accuracy = submissions.length > 0 ? Math.round((passedSubmissions.length / submissions.length) * 100) : null;
  const averageRunMs =
    passedSubmissions.length > 0
      ? Math.round(
          passedSubmissions.reduce((sum, submission) => sum + (submission.timeMs ?? 0), 0) /
            passedSubmissions.length,
        )
      : null;

  const passedAssessments = state.assessments.filter((attempt) => attempt.passed).length;

  const allCards = useMemo(() => [...flashcardSeeds, ...state.customCards], [state.customCards]);
  const dueCount = allCards.filter((card) => isDue(state.flashcards[card.id])).length;
  const recommendations = useMemo(() => getRecommendations(state, dueCount), [state, dueCount]);

  const moduleMastery = useMemo(
    () =>
      MODULES.map((module) => {
        const topics = TOPICS.filter((topic) => topic.moduleId === module.id);
        const scored: TopicMastery[] = [];
        for (const topic of topics) {
          const item = mastery[topic.id];
          if (item && item.total >= 0.5) scored.push(item);
        }
        const avg =
          scored.length > 0 ? Math.round(scored.reduce((sum, item) => sum + item.score, 0) / scored.length) : 0;
        return { module, total: topics.length, scoredCount: scored.length, avg };
      }),
    [mastery],
  );

  const radarData: RadarDatum[] = moduleMastery.map(({ module, avg }) => ({
    subject: `M${module.number}`,
    score: avg,
  }));
  const radarLabels = useMemo(
    () => Object.fromEntries(MODULES.map((module) => [`M${module.number}`, `Module ${module.number} · ${module.title}`])),
    [],
  );
  const hasAnyEvidence = moduleMastery.some((entry) => entry.scoredCount > 0);

  const weeklyData: WeeklyDatum[] = useMemo(() => {
    const days = lastNDays(56);
    const weeks: WeeklyDatum[] = [];
    for (let week = 0; week < 8; week++) {
      const chunk = days.slice(week * 7, week * 7 + 7);
      let xp = 0;
      let minutes = 0;
      for (const key of chunk) {
        const day = state.activity[key];
        if (day) {
          xp += day.xp;
          minutes += day.minutes;
        }
      }
      weeks.push({ label: shortDate(chunk[0] ?? ''), xp: Math.round(xp), minutes: Math.round(minutes) });
    }
    return weeks;
  }, [state.activity]);

  const difficultyStats = DIFFICULTY_ORDER.map((difficulty) => {
    const available = LIBRARY_PROBLEMS.filter((problem) => problem.difficulty === difficulty);
    const solved = available.filter((problem) => state.problems[problem.id]?.solved).length;
    return { difficulty, available: available.length, solved };
  });

  const assessmentPoints: AssessmentPoint[] = useMemo(
    () =>
      [...state.assessments]
        .sort((a, b) => new Date(a.completedAt).getTime() - new Date(b.completedAt).getTime())
        .map((attempt) => ({
          label: shortDate(dateKey(new Date(attempt.completedAt))),
          score: attempt.score,
          title: ASSESSMENT_MAP[attempt.assessmentId]?.title ?? attempt.assessmentId,
        })),
    [state.assessments],
  );
  const recentAttempts: AssessmentAttempt[] = state.assessments.slice(0, 5);
  const recentSubmissions = state.submissions.slice(0, 4);

  const viewLabel: Record<ProgressView, string> = {
    overview: 'Overview',
    skills: 'Skills',
    activity: 'Activity',
    achievements: 'Achievements',
  };

  return (
    <div>
      <PageHeader
        eyebrow="Progress & Analytics"
        title="Your growth, measured honestly"
        description="Mastery comes from evidence: quizzes, independent exercises, hint-free solves, reviews and timed assessments. Finishing lessons alone does not count."
      />

      {/* View switcher: each view is short, so the page keeps its context. */}
      <div className="mt-6 border-b border-white/[0.07] pb-3">
        <Segmented<ProgressView>
          ariaLabel="Progress sections"
          value={view}
          onChange={setView}
          options={[
            { value: 'overview', label: 'Overview', icon: <LayoutDashboard /> },
            { value: 'skills', label: 'Skills', icon: <Target /> },
            { value: 'activity', label: 'Activity', icon: <CalendarDays /> },
            { value: 'achievements', label: 'Achievements', icon: <Trophy /> },
          ]}
        />
      </div>

      {view === 'overview' ? (
        <div>
          {/* ------------------------- Level + stats ------------------------- */}
          <Panel className="mt-6 grid overflow-hidden lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.55fr)]">
            <div className="relative border-b border-white/[0.06] p-5 sm:p-6 lg:border-b-0 lg:border-r">
              <div className="flex items-center gap-4">
                <ProgressRing
                  value={level.progress * 100}
                  size={88}
                  stroke={6}
                  tone="cyan"
                  ariaLabel={`Level ${level.level} progress: ${Math.round(level.progress * 100)} percent`}
                >
                  <span className="flex flex-col items-center leading-none">
                    <span className="font-display text-2xl font-semibold text-mist-50">{level.level}</span>
                    <span className="mt-1 text-[10px] font-medium text-mist-500">level</span>
                  </span>
                </ProgressRing>
                <div className="min-w-0">
                  <p className="text-xs font-medium text-mist-500">Current rank</p>
                  <h2 className="mt-0.5 font-display text-2xl font-semibold text-mist-50">{level.title}</h2>
                  <p className="mt-1 text-sm leading-6 text-mist-400">{level.blurb}</p>
                </div>
              </div>

              <div className="mt-6">
                <div className="mb-1.5 flex items-center justify-between gap-2 text-xs">
                  <span className="font-medium text-mist-300">
                    {level.nextTitle ? `Next: ${level.nextTitle}` : 'Top rank reached'}
                  </span>
                  <span className="tabular-nums text-mist-500">
                    {level.nextXp !== null
                      ? `${state.xp.toLocaleString()} / ${level.nextXp.toLocaleString()} XP`
                      : `${state.xp.toLocaleString()} XP`}
                  </span>
                </div>
                <Progress value={level.progress * 100} tone="cyan" label="Progress to next level" />
                <p className="mt-2 text-xs leading-5 text-mist-500">
                  {level.nextXp !== null
                    ? `${(level.nextXp - state.xp).toLocaleString()} XP to go. About ${Math.max(1, Math.ceil((level.nextXp - state.xp) / 40))} more challenges at about 40 XP each, or a mix of lessons and reviews.`
                    : 'You reached the highest FORGE rank. Keep it sharp with spaced reviews, boss challenges and full mock assessments.'}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 content-center gap-x-5 gap-y-6 p-5 sm:grid-cols-3 sm:p-6 xl:grid-cols-4">
              <StatBlock
                label="Learning time"
                value={formatMinutes(totalMinutes)}
                hint={`${Math.round(totalMinutes)} minutes logged`}
                icon={<Clock />}
                tone="cyan"
              />
              <StatBlock
                label="Lessons"
                value={`${lessonsCompleted} / ${lessonsTotal}`}
                hint="authored lessons completed"
                icon={<BookOpen />}
                tone="lime"
              />
              <StatBlock
                label="Problems solved"
                value={`${solvedLibrary} / ${LIBRARY_PROBLEMS.length}`}
                hint="library challenges solved"
                icon={<Code2 />}
              />
              <StatBlock
                label="Accuracy"
                value={accuracy === null ? '–' : `${accuracy}%`}
                hint={
                  submissions.length === 0
                    ? 'no submissions yet'
                    : `${passedSubmissions.length} of ${submissions.length} submissions passed`
                }
                icon={<CheckCircle2 />}
                tone={accuracy !== null && accuracy >= 70 ? 'lime' : 'amber'}
              />
              <StatBlock
                label="Avg run time"
                value={averageRunMs === null ? '–' : `${averageRunMs.toLocaleString()} ms`}
                hint="mean per passed test batch"
                icon={<Timer />}
              />
              <StatBlock
                label="Assessments"
                value={`${passedAssessments} / ${state.assessments.length}`}
                hint="passed / taken"
                icon={<ClipboardCheck />}
                tone={passedAssessments > 0 ? 'lime' : 'default'}
              />
              <StatBlock
                label="Current streak"
                value={`${state.streak.current}d`}
                hint={`Longest: ${state.streak.longest} ${state.streak.longest === 1 ? 'day' : 'days'}`}
                icon={<Flame />}
                tone="amber"
              />
              <StatBlock
                label="Total XP"
                value={state.xp.toLocaleString()}
                hint={`Level ${level.level} · ${level.title}`}
                icon={<Zap />}
                tone="cyan"
              />
            </div>
          </Panel>

          {/* ------------------------- Weak areas ------------------------- */}
          <Section
            id="weak-areas"
            title="Weakest areas"
            description="Lowest-scoring topics that already have evidence. Start a topic drill or revise the cards to bring the score up."
          >
            <Panel className="p-4 sm:p-5">
              {!hasAnyEvidence ? (
                <EmptyState
                  className="border-0 bg-transparent px-2 py-8"
                  icon={<Activity aria-hidden="true" />}
                  title="No mastery evidence yet"
                  description="Answer a knowledge-check question, solve a guided exercise or review a flashcard. FORGE builds mastery from evidence like quiz answers, independent solutions, hint usage, reviews and assessments."
                  action={
                    <Link to="/lessons" className={buttonVariants({ variant: 'primary', size: 'sm' })}>
                      Start your first lesson <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </Link>
                  }
                />
              ) : (
                <>
                  {weak.length > 0 ? (
                    <ul className="grid gap-2.5 lg:grid-cols-2">
                      {weak.map((topic) => (
                        <li
                          key={topic.topicId}
                          className="rounded-xl border border-white/[0.06] bg-ink-900/50 p-3"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0">
                              <p className="text-sm font-medium leading-5 text-mist-100">{topic.title}</p>
                              <p className="mt-0.5 text-[11px] text-mist-500">
                                Module {MODULE_MAP[topic.moduleId]?.number ?? '–'} · {MASTERY_META[topic.level].label}
                                {topic.hints > 0 ? ` · ${topic.hints} hint${topic.hints === 1 ? '' : 's'} used` : ''}
                              </p>
                            </div>
                            <span className="shrink-0 font-mono text-sm font-semibold tabular-nums text-mist-50">
                              {topic.score}%
                            </span>
                          </div>
                          <Progress
                            value={topic.score}
                            tone={MASTERY_TONE[topic.level]}
                            size="sm"
                            className="mt-2.5"
                            label={`${topic.title} mastery`}
                          />
                          <div className="mt-2.5 flex flex-wrap items-center gap-2">
                            <Link
                              to={practiseLink(topic.topicId)}
                              className={buttonVariants({ variant: 'secondary', size: 'xs' })}
                            >
                              <Code2 className="h-3 w-3" aria-hidden="true" /> Practise this topic
                            </Link>
                            <Link
                              to={`/flashcards/review?topic=${topic.topicId}`}
                              className={buttonVariants({ variant: 'ghost', size: 'xs' })}
                            >
                              <Layers className="h-3 w-3" aria-hidden="true" /> Revise
                            </Link>
                          </div>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="rounded-xl border border-lime-400/20 bg-lime-400/[0.05] px-3.5 py-3 text-sm leading-6 text-lime-100">
                      No weak areas right now. Every topic with evidence is at proficient or mastered level. Keep
                      reviewing to hold onto it.
                    </p>
                  )}

                  {strong.length > 0 ? (
                    <div className="mt-4">
                      <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-mist-500">
                        Strengths
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {strong.map((topic) => (
                          <Badge key={topic.topicId} tone="lime">
                            {topic.title} · {topic.score}%
                          </Badge>
                        ))}
                      </div>
                    </div>
                  ) : null}
                </>
              )}
            </Panel>
          </Section>

          {/* ------------------------ Recommended next steps ------------------------ */}
          <Section
            id="next-steps"
            title="Recommended next steps"
            description="Chosen from your mastery, due reviews, daily challenge and assessment results."
          >
            {recommendations.length === 0 ? (
              <EmptyState
                icon={<Star aria-hidden="true" />}
                title="Nothing queued right now"
                description="Explore the challenge library or take a mock assessment to generate new recommendations."
                action={
                  <Link to="/challenges" className={buttonVariants({ variant: 'primary', size: 'sm' })}>
                    Open challenges <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                }
              />
            ) : (
              <Panel className="divide-y divide-white/[0.05] p-1.5">
                {recommendations.map((rec) => {
                  const Icon = RECOMMENDATION_ICON[rec.kind];
                  return (
                    <Link
                      key={rec.id}
                      to={rec.to}
                      className="group flex items-center gap-3 rounded-xl px-3 py-3 transition-colors hover:bg-white/[0.04] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/70"
                    >
                      <Icon className="h-4 w-4 shrink-0 text-mist-500" aria-hidden="true" />
                      <span className="min-w-0 flex-1">
                        <span className="block text-sm font-medium text-mist-100">{rec.title}</span>
                        <span className="mt-0.5 block text-xs leading-5 text-mist-400">{rec.description}</span>
                      </span>
                      <span className="hidden shrink-0 items-center gap-1 text-xs font-medium text-mist-400 group-hover:text-mist-100 sm:inline-flex">
                        {rec.cta}
                        <ArrowRight
                          className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5"
                          aria-hidden="true"
                        />
                      </span>
                    </Link>
                  );
                })}
              </Panel>
            )}
          </Section>

          {/* -------------------------- Recent submissions -------------------------- */}
          <Section
            id="submissions"
            title="Recent submissions"
            description="The latest compiled and tested runs across lessons, challenges, the arena and assessments."
          >
            {recentSubmissions.length === 0 ? (
              <EmptyState
                icon={<Code2 aria-hidden="true" />}
                title="No submissions yet"
                description="Write and run your first C++ program. Start with FizzBuzz, or try the guided exercise in the first lesson."
                action={
                  <Link to="/challenges" className={buttonVariants({ variant: 'primary', size: 'sm' })}>
                    Find a challenge <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                }
              />
            ) : (
              <Panel className="overflow-hidden">
                <ul className="divide-y divide-white/[0.05]">
                  {recentSubmissions.map((submission) => {
                    const meta = SUBMISSION_META[submission.status];
                    const problem = PROBLEM_MAP[submission.problemId];
                    const row = (
                      <>
                        <div className="min-w-0">
                          <p className="truncate text-sm font-medium text-mist-100">{submission.problemTitle}</p>
                          <p className="mt-0.5 text-[11px] text-mist-500">
                            {SOURCE_LABEL[submission.source]} · {relativeTime(submission.createdAt)}
                          </p>
                        </div>
                        <div className="flex shrink-0 items-center gap-2.5">
                          {submission.status === 'passed' ? (
                            <CheckCircle2 className="h-4 w-4 text-lime-400" aria-hidden="true" />
                          ) : (
                            <XCircle className="h-4 w-4 text-rose-400" aria-hidden="true" />
                          )}
                          <Badge tone={meta.tone}>{meta.label}</Badge>
                          <span className="w-12 text-right font-mono text-xs tabular-nums text-mist-400">
                            {submission.passedCount}/{submission.totalCount}
                          </span>
                        </div>
                      </>
                    );

                    return (
                      <li key={submission.id}>
                        {problem ? (
                          <Link
                            to={`/challenges/${submission.problemId}`}
                            className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2 px-4 py-3 transition-colors hover:bg-white/[0.03] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/70 sm:px-5"
                          >
                            {row}
                          </Link>
                        ) : (
                          <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2 px-4 py-3 sm:px-5">
                            {row}
                          </div>
                        )}
                      </li>
                    );
                  })}
                </ul>
              </Panel>
            )}
          </Section>
        </div>
      ) : null}

      {view === 'skills' ? (
        <div>
          {/* ---------------------- Skill radar ---------------------- */}
          <Section
            id="skill-radar"
            title="Skill radar"
            description="Average mastery across each module. Modules without evidence show 0 until you practise them."
          >
            <Panel className="p-4 sm:p-5">
              <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] lg:items-center">
                <SkillRadarChart data={radarData} labels={radarLabels} />
                <ul className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                  {moduleMastery.map(({ module, avg, scoredCount }) => (
                    <li
                      key={module.id}
                      className="flex items-center justify-between gap-2 rounded-lg border border-white/[0.05] bg-white/[0.02] px-2.5 py-1.5 text-xs"
                    >
                      <span className="min-w-0 truncate text-mist-300">
                        <span className="mr-1 font-mono text-mist-500">M{module.number}</span>
                        {module.title}
                      </span>
                      <span
                        className={cn(
                          'shrink-0 font-mono font-semibold tabular-nums',
                          avg >= 68 ? 'text-lime-300' : avg > 0 ? 'text-amber-300' : 'text-mist-600',
                        )}
                      >
                        {scoredCount > 0 ? `${avg}%` : '–'}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </Panel>
          </Section>

          {/* ------------------------- Mastery matrix ------------------------- */}
          <Section
            id="mastery"
            title="Skill mastery matrix"
            description="Every topic in the curriculum, scored from evidence. A finished lesson alone does not make a topic mastered."
          >
            <Panel className="p-4 sm:p-6">
              <div className="mb-5 flex items-start gap-2.5 rounded-xl border border-white/[0.07] bg-ink-900/60 p-3.5">
                <Info className="mt-0.5 h-4 w-4 shrink-0 text-cyan-300" aria-hidden="true" />
                <p className="text-xs leading-5 text-mist-400">
                  <span className="font-medium text-mist-200">How the score works: </span>
                  FORGE adds weighted evidence for each topic: quiz answers (1 pt), guided and independent exercises
                  (2 pts, reduced when hints are used), flashcard reviews (1.5 pts, where only “good” or “easy” count
                  as correct), solved assessment questions (up to 3 pts) and a small amount for completing the lesson
                  itself (up to 2.5 pts). The score is the correct share of that evidence; old evidence loses a little
                  weight over time. Levels: {MASTERY_META.learning.label} (below 45%),{' '}
                  {MASTERY_META.familiar.label} (45–67%), {MASTERY_META.proficient.label} (68%+ with at least 3 pts),{' '}
                  {MASTERY_META.mastered.label} (85%+ with at least 6 pts). Select a topic to revise it.
                </p>
              </div>
              <MasteryMatrix mastery={mastery} collapseEmpty />
            </Panel>
          </Section>
        </div>
      ) : null}

      {view === 'activity' ? (
        <div>
          {/* ---------------------------- Activity ---------------------------- */}
          <Section
            id="activity"
            title="Activity"
            description="Consistency beats cramming. Each square is one day; brighter means more XP earned that day."
          >
            <div className="grid gap-4 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
              <Panel className="p-4 sm:p-5">
                <h3 className="mb-3 text-sm font-semibold text-mist-100">Last 12 weeks</h3>
                <ActivityHeatmap activity={state.activity} weeks={12} />
              </Panel>
              <Panel className="p-4 sm:p-5">
                <h3 className="text-sm font-semibold text-mist-100">Weekly rhythm</h3>
                <p className="mb-2 mt-0.5 text-xs text-mist-500">
                  XP earned per week over the last 8 weeks. Hover or focus a bar to see minutes studied.
                </p>
                <WeeklyXpChart data={weeklyData} />
              </Panel>
            </div>
          </Section>

          {/* ---------------------- Difficulty progression ---------------------- */}
          <Section
            id="difficulty"
            title="Difficulty progression"
            description="How far you have climbed through the challenge library, from beginner to expert."
          >
            <Panel className="p-4 sm:p-6">
              <ul className="space-y-4">
                {difficultyStats.map(({ difficulty, available, solved }) => {
                  const meta = DIFFICULTY_META[difficulty];
                  const percent = available === 0 ? 0 : (solved / available) * 100;
                  return (
                    <li key={difficulty}>
                      <div className="mb-1.5 flex items-center justify-between gap-3">
                        <Badge tone={meta.tone}>{meta.label}</Badge>
                        <span className="font-mono text-xs tabular-nums text-mist-400">
                          <span className="font-semibold text-mist-100">{solved}</span> / {available} solved
                        </span>
                      </div>
                      <Progress
                        value={percent}
                        tone={DIFFICULTY_TONE[difficulty]}
                        size="lg"
                        label={`${meta.label} problems solved`}
                      />
                    </li>
                  );
                })}
              </ul>
              <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-white/[0.06] pt-4">
                <p className="text-xs leading-5 text-mist-500">
                  Solved {solvedLibrary} of {LIBRARY_PROBLEMS.length} library challenges. Mixed practice and boss
                  challenges in the Practice Arena are the fastest way to move the harder rows.
                </p>
                <Link to="/arena" className={buttonVariants({ variant: 'ghost', size: 'xs' })}>
                  Open Practice Arena <ArrowRight className="h-3 w-3" aria-hidden="true" />
                </Link>
              </div>
            </Panel>
          </Section>

          {/* ------------------------ Assessment history ------------------------ */}
          <Section
            id="assessments"
            title="Assessment history"
            description="Timed mock and module assessments over time. The dashed line marks the pass mark."
          >
            {state.assessments.length === 0 ? (
              <EmptyState
                icon={<ClipboardCheck aria-hidden="true" />}
                title="No assessment attempts yet"
                description="Mock assessments reproduce real technical tests: a countdown, several problems and no hints. Take the 15-minute screen first to get a baseline."
                action={
                  <Link to="/assessments" className={buttonVariants({ variant: 'primary', size: 'sm' })}>
                    Browse assessments <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                }
              />
            ) : (
              <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_minmax(0,1.25fr)]">
                <Panel className="p-4 sm:p-5">
                  <h3 className="text-sm font-semibold text-mist-100">Score over time</h3>
                  <p className="mb-2 mt-0.5 text-xs text-mist-500">
                    {passedAssessments} of {state.assessments.length} attempts passed
                  </p>
                  <AssessmentScoreChart data={assessmentPoints} />
                </Panel>

                <Panel className="overflow-hidden">
                  <div className="flex items-center justify-between gap-2 px-4 pb-2 pt-4 sm:px-5">
                    <h3 className="text-sm font-semibold text-mist-100">Latest attempts</h3>
                    <Link to="/assessments" className="text-xs font-medium text-cyan-300 hover:text-cyan-200">
                      All assessments →
                    </Link>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full min-w-[560px] text-left text-sm">
                      <thead className="text-[10px] uppercase tracking-[0.14em] text-mist-500">
                        <tr className="border-b border-white/[0.06]">
                          <th className="px-4 py-2 font-medium sm:px-5">Assessment</th>
                          <th className="px-3 py-2 font-medium">Date</th>
                          <th className="px-3 py-2 font-medium">Score</th>
                          <th className="px-3 py-2 font-medium">Result</th>
                          <th className="px-3 py-2 font-medium">Time</th>
                          <th className="px-4 py-2 font-medium sm:px-5">
                            <span className="sr-only">Report</span>
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {recentAttempts.map((attempt) => (
                          <tr key={attempt.id} className="border-b border-white/[0.04] last:border-0">
                            <td className="px-4 py-2.5 sm:px-5">
                              <span className="block max-w-[240px] truncate font-medium text-mist-100">
                                {ASSESSMENT_MAP[attempt.assessmentId]?.title ?? attempt.assessmentId}
                              </span>
                            </td>
                            <td className="whitespace-nowrap px-3 py-2.5 text-xs text-mist-400">
                              {shortDate(dateKey(new Date(attempt.completedAt)))}
                            </td>
                            <td className="px-3 py-2.5 font-mono text-xs font-semibold tabular-nums text-mist-100">
                              {attempt.score}%
                            </td>
                            <td className="px-3 py-2.5">
                              <Badge tone={attempt.passed ? 'lime' : 'rose'}>
                                {attempt.passed ? 'Passed' : 'Not yet'}
                              </Badge>
                            </td>
                            <td className="whitespace-nowrap px-3 py-2.5 text-xs text-mist-400">
                              {formatMinutes(Math.max(1, Math.round(attempt.durationSec / 60)))}
                            </td>
                            <td className="px-4 py-2.5 text-right sm:px-5">
                              <Link
                                to={`/assessments/${attempt.assessmentId}/report/${attempt.id}`}
                                className="inline-flex items-center gap-1 text-xs font-semibold text-cyan-300 hover:text-cyan-200"
                              >
                                Report <ArrowRight className="h-3 w-3" aria-hidden="true" />
                              </Link>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </Panel>
              </div>
            )}
          </Section>
        </div>
      ) : null}

      {view === 'achievements' ? (
        <Section
          id="achievements"
          title="Achievements"
          description="Milestones that mark real progress. Locked achievements show exactly what it takes to earn them."
        >
          <Panel className="p-4 sm:p-6">
            <AchievementGrid unlocked={state.achievements} collapseLocked />
          </Panel>
        </Section>
      ) : null}

      <span className="sr-only" aria-live="polite">
        Showing {viewLabel[view]}.
      </span>
    </div>
  );
}
