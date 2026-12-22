import { useEffect, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  Code2,
  Flame,
  Layers,
  Play,
  Star,
  Trophy,
  Zap,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Panel, StatBlock } from '@/components/ui/panel';
import { Progress } from '@/components/ui/progress';
import { AchievementIcon } from '@/components/feedback/achievementIcons';
import { useForgeStore } from '@/stores/forgeStore';
import { getLevelInfo } from '@/services/progress/scoring';
import { ACHIEVEMENT_MAP } from '@/services/progress/achievements';
import { isDue, weakTopics } from '@/services/progress/srs';
import { getNextUp, getRecommendations } from '@/services/progress/recommendations';
import { pickDailyProblem } from '@/services/progress/daily';
import { flashcardSeeds } from '@/data/flashcards';
import { LIBRARY_PROBLEMS, PROBLEM_MAP } from '@/data/curriculum/problems';
import { dateKey, lastNDays, relativeTime, todayKey, weekdayLabel } from '@/lib/date';
import { DIFFICULTY_META } from '@/lib/content';
import { cn } from '@/lib/utils';
import { SkillMap } from './SkillMap';

function greeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 18) return 'Good afternoon';
  return 'Good evening';
}

function firstLine(markdown: string, max = 150): string {
  const plain = markdown
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/[#>*`_\-|]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  return plain.length > max ? `${plain.slice(0, max).trimEnd()}…` : plain;
}

const REC_ICON: Record<string, typeof BookOpen> = {
  lesson: BookOpen,
  review: Layers,
  practice: Code2,
  daily: Star,
  assessment: ClipboardCheck,
};

export default function DashboardPage() {
  const navigate = useNavigate();
  const state = useForgeStore();
  const {
    profile,
    xp,
    streak,
    activity,
    lessons,
    problems,
    submissions,
    assessments,
    achievements,
    daily,
    ensureDaily,
  } = state;

  useEffect(() => {
    const today = todayKey();
    const current = useForgeStore.getState().daily;
    if (current && current.date === today) return;
    const solved = new Set(Object.values(useForgeStore.getState().problems).filter((p) => p.solved).map((p) => p.problemId));
    const pick = pickDailyProblem(today, LIBRARY_PROBLEMS, solved);
    if (pick) ensureDaily(pick.id);
  }, [ensureDaily]);

  const today = todayKey();
  const level = getLevelInfo(xp);

  const derived = useMemo(() => {
    const solvedIds = new Set(Object.values(problems).filter((p) => p.solved).map((p) => p.problemId));
    const lessonsCompleted = Object.values(lessons).filter((l) => Boolean(l.completedAt)).length;
    const passedSubs = submissions.filter((s) => s.status === 'passed').length;
    const accuracy = submissions.length > 0 ? Math.round((passedSubs / submissions.length) * 100) : 0;
    const allCards = [...state.customCards, ...flashcardSeeds];
    const dueCount = allCards.filter((c) => isDue(state.flashcards[c.id])).length;
    return {
      solvedIds,
      lessonsCompleted,
      problemsSolved: solvedIds.size,
      accuracy,
      dueCount,
      nextUp: getNextUp(state),
      recommendations: getRecommendations(state, dueCount).slice(0, 4),
      weak: weakTopics(state, 6).filter((topic) => topic.score < 90).slice(0, 3),
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [problems, lessons, submissions, state.flashcards, state.customCards]);

  const dailyProblem = daily ? PROBLEM_MAP[daily.problemId] : undefined;
  const dailyIsToday = daily?.date === today;
  const dailyDone = Boolean(dailyIsToday && daily?.completed);

  const week = lastNDays(7).map((key) => ({
    key,
    xp: activity[key]?.xp ?? 0,
    minutes: activity[key]?.minutes ?? 0,
    isToday: key === today,
  }));
  const weekXp = week.reduce((sum, day) => sum + day.xp, 0);
  const maxWeekXp = Math.max(10, ...week.map((day) => day.xp));
  const todayXp = activity[today]?.xp ?? 0;
  const goal = Math.max(10, state.settings.dailyGoalXp);

  const recentAchievements = Object.entries(achievements)
    .map(([id, at]) => ({ def: ACHIEVEMENT_MAP[id], at }))
    .filter((item): item is { def: NonNullable<typeof item.def>; at: string } => Boolean(item.def))
    .sort((a, b) => new Date(b.at).getTime() - new Date(a.at).getTime())
    .slice(0, 3);

  const { nextUp } = derived;
  const firstName = profile?.displayName?.split(' ')[0] ?? 'Learner';
  const returning = xp > 0 || derived.lessonsCompleted > 0;

  return (
    <div className="space-y-8">
      {/* Hero: one clear next action */}
      <section className="grid gap-8 lg:grid-cols-[1.05fr_1fr] lg:items-center">
        <div className="min-w-0">
          <p className="text-sm text-mist-500">{greeting()}</p>
          <h1 className="mt-1 font-display text-[32px] font-semibold leading-[1.1] tracking-[-0.02em] text-mist-50 sm:text-[40px]">
            {returning ? (
              <>
                Welcome back, {firstName}.
              </>
            ) : (
              <>
                Start with one small program.
              </>
            )}
          </h1>
          <p className="mt-3 max-w-lg text-[15px] leading-7 text-mist-400">
            {returning
              ? 'Pick up where you left off. Everything is saved.'
              : 'You already know how to program. FORGE teaches you to reason in C++, recognise patterns and solve unfamiliar problems with confidence.'}
          </p>

          <p className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-1 text-[13px] text-mist-500">
            <span className="inline-flex items-center gap-1.5">
              <span className="font-medium text-mist-200">Level {level.level}</span> {level.title}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Flame className="h-3.5 w-3.5" aria-hidden="true" />
              {streak.current}-day streak
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Zap className="h-3.5 w-3.5" aria-hidden="true" />
              {todayXp} / {goal} XP today
            </span>
          </p>
          <div className="mt-3 max-w-sm">
            <Progress value={level.progress * 100} tone="cyan" size="sm" label="Level progress" />
            <p className="mt-1.5 text-xs text-mist-500">
              {level.nextXp !== null
                ? `${(level.nextXp - xp).toLocaleString()} XP to ${level.nextTitle}`
                : 'Max level reached'}
            </p>
          </div>
        </div>

        {/* Up next */}
        <Panel className="p-6">
          <p className="text-xs font-medium text-mist-500">Up next</p>
          {nextUp ? (
            <>
              <p className="mt-2 text-xs text-mist-500">
                Module {nextUp.module.number} · {nextUp.module.title}
              </p>
              <h2 className="mt-1 font-display text-2xl font-semibold leading-tight text-mist-50">{nextUp.lesson.title}</h2>
              <p className="mt-2 text-sm leading-6 text-mist-400">{nextUp.lesson.subtitle}</p>
              <div className="mt-4 flex items-center gap-3">
                <Progress value={nextUp.percent} tone="cyan" size="sm" label="Lesson progress" />
                <span className="shrink-0 text-xs tabular-nums text-mist-500">
                  {nextUp.started
                    ? `Step ${nextUp.stepIndex + 1} of ${nextUp.totalSteps}`
                    : `${nextUp.totalSteps} steps · ${nextUp.lesson.estimatedMinutes} min`}
                </span>
              </div>
              <div className="mt-5 flex flex-wrap items-center gap-2">
                <Button onClick={() => navigate(`/lessons/${nextUp.lesson.id}`)}>
                  <Play className="h-4 w-4" aria-hidden="true" />
                  {nextUp.started ? 'Resume lesson' : 'Start lesson'}
                </Button>
                {derived.dueCount > 0 ? (
                  <Button variant="secondary" onClick={() => navigate('/flashcards/review')}>
                    <Layers className="h-4 w-4" aria-hidden="true" />
                    {derived.dueCount} due {derived.dueCount === 1 ? 'card' : 'cards'}
                  </Button>
                ) : null}
              </div>
            </>
          ) : (
            <>
              <h2 className="mt-2 font-display text-2xl font-semibold leading-tight text-mist-50">Every authored lesson is complete</h2>
              <p className="mt-2 text-sm leading-6 text-mist-400">
                Keep the edge sharp: solve challenges, review due flashcards and take a timed mock assessment.
              </p>
              <div className="mt-5 flex flex-wrap gap-2">
                <Button onClick={() => navigate('/challenges')}>
                  <Code2 className="h-4 w-4" aria-hidden="true" /> Open challenges
                </Button>
                <Button variant="secondary" onClick={() => navigate('/assessments')}>
                  <ClipboardCheck className="h-4 w-4" aria-hidden="true" /> Mock assessments
                </Button>
              </div>
            </>
          )}
        </Panel>
      </section>

      {/* Stats strip */}
      <Panel className="grid grid-cols-2 gap-y-6 px-6 py-6 sm:grid-cols-3 lg:grid-cols-6">
        <StatBlock label="Total XP" value={xp.toLocaleString()} hint={`Level ${level.level}`} />
        <StatBlock label="Lessons" value={derived.lessonsCompleted} hint="completed" />
        <StatBlock label="Problems" value={derived.problemsSolved} hint={`of ${LIBRARY_PROBLEMS.length} in the library`} />
        <StatBlock
          label="Accuracy"
          value={submissions.length > 0 ? `${derived.accuracy}%` : '–'}
          hint={
            submissions.length > 0
              ? `${submissions.filter((s) => s.status === 'passed').length}/${submissions.length} submissions passed`
              : 'No submissions yet'
          }
        />
        <StatBlock label="Streak" value={`${streak.current}d`} hint={`Best: ${streak.longest} ${streak.longest === 1 ? 'day' : 'days'}`} />
        <StatBlock label="Assessments" value={assessments.filter((a) => a.passed).length} hint={`${assessments.length} attempted`} />
      </Panel>

      {/* Main grid */}
      <div className="grid gap-8 xl:grid-cols-[1.62fr_1fr]">
        <div className="min-w-0 space-y-8">
          {/* Skill map */}
          <Panel className="p-6">
            <div className="mb-2 flex flex-wrap items-end justify-between gap-2">
              <div>
                <h2 className="font-display text-lg font-semibold text-mist-50">Your skill map</h2>
                <p className="mt-0.5 text-sm text-mist-500">Twelve modules, from first compile to assessment readiness.</p>
              </div>
              <Link to="/path" className="inline-flex items-center gap-1 text-xs font-medium text-cyan-300 hover:text-cyan-200">
                Open learning path <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>
            <SkillMap />
          </Panel>

          <div className="grid gap-8 md:grid-cols-2">
            {/* Recommendations */}
            <Panel className="flex flex-col p-6">
              <h2 className="mb-2 font-display text-base font-semibold text-mist-50">Next best steps</h2>
              <ul className="-mx-2 space-y-0.5">
                {derived.recommendations.map((rec) => {
                  const Icon = REC_ICON[rec.kind] ?? Layers;
                  return (
                    <li key={rec.id}>
                      <Link
                        to={rec.to}
                        className="group flex items-start gap-3 rounded-xl px-2 py-2.5 transition-colors hover:bg-white/[0.04]"
                      >
                        <Icon className="mt-0.5 h-4 w-4 shrink-0 text-mist-500" aria-hidden="true" />
                        <span className="min-w-0 flex-1">
                          <span className="block text-sm font-medium leading-5 text-mist-100">{rec.title}</span>
                          <span className="mt-0.5 block text-xs leading-5 text-mist-500">{rec.description}</span>
                        </span>
                        <ArrowRight
                          className="mt-1 h-4 w-4 shrink-0 text-mist-600 transition-transform group-hover:translate-x-0.5 group-hover:text-mist-300"
                          aria-hidden="true"
                        />
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </Panel>

            {/* Weekly activity */}
            <Panel className="flex flex-col p-6">
              <div className="mb-4 flex items-baseline justify-between gap-2">
                <h2 className="font-display text-base font-semibold text-mist-50">This week</h2>
                <span className="text-xs tabular-nums text-mist-500">
                  {weekXp} XP · {Math.round(week.reduce((sum, day) => sum + day.minutes, 0))} min
                </span>
              </div>
              <div
                className="flex flex-1 items-end gap-2"
                role="img"
                aria-label={`XP earned per day for the last 7 days: ${week.map((d) => `${weekdayLabel(d.key)} ${d.xp}`).join(', ')}`}
              >
                {week.map((day) => {
                  const pct = Math.max(4, Math.round((day.xp / maxWeekXp) * 100));
                  return (
                    <div
                      key={day.key}
                      className="flex min-w-0 flex-1 flex-col items-center gap-1.5"
                      title={`${weekdayLabel(day.key)}: ${day.xp} XP, ${Math.round(day.minutes)} min`}
                    >
                      <div className="flex h-28 w-full items-end justify-center">
                        <div
                          className={cn(
                            'w-full max-w-[26px] rounded-t-[4px] transition-all duration-500',
                            day.isToday ? 'bg-cyan-400' : day.xp > 0 ? 'bg-cyan-400/35' : 'bg-white/[0.06]',
                          )}
                          style={{ height: `${pct}%` }}
                        />
                      </div>
                      <span className={cn('text-[10px] font-medium', day.isToday ? 'text-mist-200' : 'text-mist-500')}>
                        {weekdayLabel(day.key).slice(0, 2)}
                      </span>
                    </div>
                  );
                })}
              </div>
              <details className="mt-3 text-xs text-mist-400">
                <summary className="cursor-pointer rounded py-1 font-medium text-mist-300 hover:text-mist-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/70">
                  View data table: XP per day
                </summary>
                <div className="mt-2 overflow-x-auto">
                  <table className="w-full border-collapse text-left text-xs">
                    <caption className="sr-only">XP and minutes for each day this week</caption>
                    <thead>
                      <tr>
                        <th scope="col" className="border border-white/10 bg-white/[0.04] px-2 py-1.5 font-medium text-mist-200">
                          Day
                        </th>
                        <th scope="col" className="border border-white/10 bg-white/[0.04] px-2 py-1.5 font-medium text-mist-200">
                          XP
                        </th>
                        <th scope="col" className="border border-white/10 bg-white/[0.04] px-2 py-1.5 font-medium text-mist-200">
                          Minutes
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {week.map((day) => (
                        <tr key={day.key}>
                          <th scope="row" className="border border-white/10 px-2 py-1.5 font-normal text-mist-200">
                            {weekdayLabel(day.key)}
                          </th>
                          <td className="border border-white/10 px-2 py-1.5 text-mist-300">{day.xp}</td>
                          <td className="border border-white/10 px-2 py-1.5 text-mist-300">{Math.round(day.minutes)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </details>
              <p className="mt-4 text-xs leading-5 text-mist-500">
                {weekXp === 0
                  ? 'No XP yet this week. One lesson is enough to start the line.'
                  : 'A little each day works better than one long weekend session.'}
              </p>
            </Panel>
          </div>
        </div>

        {/* Right column */}
        <div className="min-w-0 space-y-8">
          {/* Daily challenge */}
          <Panel className="p-6">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-mist-500">
                <Star className="h-3.5 w-3.5" aria-hidden="true" /> Daily challenge
              </span>
              {dailyDone ? (
                <Badge tone="lime">
                  <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                  Complete
                </Badge>
              ) : (
                <span className="text-xs text-mist-500">+20 XP bonus</span>
              )}
            </div>
            {dailyProblem ? (
              <>
                <h2 className="mt-3 font-display text-xl font-semibold leading-tight text-mist-50">{dailyProblem.title}</h2>
                <p className="mt-1.5 flex flex-wrap items-center gap-2 text-xs text-mist-500">
                  <Badge tone={DIFFICULTY_META[dailyProblem.difficulty].tone}>{DIFFICULTY_META[dailyProblem.difficulty].label}</Badge>
                  {dailyProblem.estimatedMinutes} min · +{dailyProblem.xp} XP
                </p>
                <p className="mt-3 text-sm leading-6 text-mist-400">{firstLine(dailyProblem.statement)}</p>
                <div className="mt-5">
                  {dailyDone ? (
                    <p className="text-sm leading-6 text-mist-400">
                      Done for today. A fresh challenge arrives tomorrow. Start a lesson or review when you are ready.
                    </p>
                  ) : (
                    <Button variant="secondary" onClick={() => navigate(`/challenges/${dailyProblem.id}?source=daily`)}>
                      Take the daily challenge <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </Button>
                  )}
                </div>
              </>
            ) : (
              <p className="mt-2 text-sm text-mist-400">Loading today’s challenge…</p>
            )}
          </Panel>

          {/* Weak areas */}
          <Panel className="p-6">
            <div className="mb-4 flex items-center justify-between gap-2">
              <h2 className="font-display text-base font-semibold text-mist-50">Needs revision</h2>
              {derived.weak.length > 0 ? (
                <Link to="/arena?mode=weak" className="text-xs font-medium text-cyan-300 hover:text-cyan-200">
                  Weakness training
                </Link>
              ) : null}
            </div>
            {derived.weak.length > 0 ? (
              <ul className="space-y-4">
                {derived.weak.map((topic) => (
                  <li key={topic.topicId}>
                    <div className="flex items-center justify-between gap-2 text-sm">
                      <span className="font-medium text-mist-200">{topic.title}</span>
                      <span className="text-xs tabular-nums text-mist-500">{topic.score}%</span>
                    </div>
                    <Progress
                      value={topic.score}
                      tone={topic.score < 45 ? 'rose' : 'amber'}
                      size="sm"
                      className="mt-2"
                      label={`${topic.title} mastery`}
                    />
                    <div className="mt-2 flex gap-4 text-xs">
                      <Link to={`/flashcards/review?topic=${topic.topicId}`} className="text-cyan-300 hover:text-cyan-200">
                        Revise cards
                      </Link>
                      <Link to="/arena?mode=weak" className="text-mist-400 hover:text-mist-200">
                        Practise a problem
                      </Link>
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm leading-6 text-mist-400">
                No weak spots detected yet. Complete lessons and solve challenges. FORGE tracks accuracy, hint use and
                reviews, then points you to the topics that need another pass.
              </p>
            )}
          </Panel>

          {/* Achievements */}
          <Panel className="p-6">
            <div className="mb-3 flex items-center justify-between gap-2">
              <h2 className="font-display text-base font-semibold text-mist-50">Recent achievements</h2>
              <Link to="/progress" className="text-xs font-medium text-cyan-300 hover:text-cyan-200">
                View all
              </Link>
            </div>
            {recentAchievements.length > 0 ? (
              <ul className="space-y-1">
                {recentAchievements.map(({ def, at }) => (
                  <li key={def.id} className="flex items-center gap-3 py-2">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white/[0.05] text-amber-300">
                      <AchievementIcon name={def.icon} className="h-4 w-4" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-medium text-mist-100">{def.title}</span>
                      <span className="block text-xs text-mist-500">{relativeTime(at)}</span>
                    </span>
                    {def.xp > 0 ? <span className="shrink-0 text-xs tabular-nums text-mist-500">+{def.xp} XP</span> : null}
                  </li>
                ))}
              </ul>
            ) : (
              <div className="flex items-start gap-2.5 text-sm leading-6 text-mist-400">
                <Trophy className="mt-1 h-4 w-4 shrink-0 text-mist-500" aria-hidden="true" />
                <p>
                  No achievements yet. Compile and run your first program to unlock{' '}
                  <span className="font-medium text-mist-200">First Compilation</span>.
                </p>
              </div>
            )}
          </Panel>
        </div>
      </div>

      {!returning ? (
        <Panel className="p-6">
          <h2 className="font-display text-base font-semibold text-mist-50">How FORGE works</h2>
          <div className="mt-4 grid gap-6 md:grid-cols-3">
            {[
              { step: '1', title: 'Learn by doing', body: 'Every lesson is a loop: a hook, a short explanation, an interactive demo, a prediction, guided practice and an independent challenge with real C++ execution.' },
              { step: '2', title: 'Show what you know', body: 'Quizzes, independent solutions, hint use, reviews and timed assessments all feed your skill matrix.' },
              { step: '3', title: 'Practise under test conditions', body: 'The Practice Arena, spaced-repetition flashcards and timed mock assessments build steady habits for the real test.' },
            ].map((item) => (
              <div key={item.step}>
                <span className="text-xs font-medium text-mist-500">{item.step}</span>
                <h3 className="mt-1 font-display text-sm font-semibold text-mist-50">{item.title}</h3>
                <p className="mt-1.5 text-sm leading-6 text-mist-400">{item.body}</p>
              </div>
            ))}
          </div>
        </Panel>
      ) : null}

      <p className="pb-2 text-center text-[11px] text-mist-600">{dateKey()} · Progress saved in this browser</p>
    </div>
  );
}
