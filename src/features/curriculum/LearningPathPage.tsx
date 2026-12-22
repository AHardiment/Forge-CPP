import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ArrowRight, BookOpen, Check, Compass, Flag, FlaskConical, Layers, Lightbulb, Play, Target } from 'lucide-react';
import type { Module } from '@/types';
import { Button } from '@/components/ui/button';
import { Panel, PageHeader } from '@/components/ui/panel';
import { Progress } from '@/components/ui/progress';
import { useForgeStore } from '@/stores/forgeStore';
import { MODULES, MODULE_MAP } from '@/data/curriculum/modules';
import { getLessonsForModule, LESSON_MAP } from '@/data/curriculum/lessons';
import { getNextUp, getOverallLessonProgress } from '@/services/progress/recommendations';
import { getLevelInfo } from '@/services/progress/scoring';
import { MODULE_ICONS } from '@/lib/content';
import { cn } from '@/lib/utils';
import { SkillTree } from './SkillTree';

const JOURNEY = [
  { label: 'Foundations', range: 'Modules 1–3', detail: 'How C++ runs, how to compute, decide, loop, and organise code into functions.' },
  { label: 'Working with data', range: 'Modules 4–8', detail: 'Collections, memory and pointers, objects, modern C++ and the STL.' },
  { label: 'Problem solving', range: 'Modules 9–10', detail: 'Data structures, complexity, and the pattern toolkit for unfamiliar problems.' },
  { label: 'Assessment ready', range: 'Modules 11–12', detail: 'Debugging, tests, undefined behaviour, and performing under a timer.' },
];

function ModuleCard({ module, active }: { module: Module; active: boolean }) {
  const lessons = useForgeStore((s) => s.lessons);
  const assessments = useForgeStore((s) => s.assessments);
  const navigate = useNavigate();
  const Icon = MODULE_ICONS[module.icon];
  const moduleLessons = getLessonsForModule(module.id);
  const total = module.lessonIds.length;
  const completed = module.lessonIds.filter((id) => Boolean(lessons[id]?.completedAt)).length;
  const started = module.lessonIds.some((id) => Boolean(lessons[id]));
  const percent = total === 0 ? 0 : Math.round((completed / total) * 100);
  const nextLessonId = module.lessonIds.find((id) => !lessons[id]?.completedAt) ?? module.lessonIds[0];
  const nextLesson = nextLessonId ? LESSON_MAP[nextLessonId] : undefined;
  const assessment = module.assessmentId ? assessments.filter((a) => a.assessmentId === module.assessmentId) : [];
  const passedAssessment = assessment.some((a) => a.passed);

  return (
    <section id={`module-${module.id}`} className="scroll-mt-24">
      <Panel className={cn('p-6', active && 'border-cyan-400/25')}>
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex min-w-0 items-start gap-4">
            <Icon className="mt-1 h-5 w-5 shrink-0 text-mist-500" aria-hidden="true" />
            <div className="min-w-0">
              <p className="flex flex-wrap items-center gap-2 text-xs text-mist-500">
                <span>Module {module.number}</span>
                {module.status === 'complete' ? (
                  completed === total ? (
                    <span className="font-medium text-lime-300">· Complete</span>
                  ) : started ? (
                    <span className="font-medium text-cyan-300">· In progress</span>
                  ) : (
                    <span>· Ready to start</span>
                  )
                ) : (
                  <span>· Planned: objectives and topics defined</span>
                )}
                <span>· {module.estimatedHours}h</span>
              </p>
              <h2 className="mt-1 font-display text-xl font-semibold text-mist-50 sm:text-2xl">{module.title}</h2>
              <p className="mt-0.5 text-sm text-mist-400">{module.tagline}</p>
            </div>
          </div>

          {module.status === 'complete' && nextLesson ? (
            <Button variant={started && completed < total ? 'primary' : 'secondary'} onClick={() => navigate(`/lessons/${nextLesson.id}`)}>
              <Play className="h-4 w-4" aria-hidden="true" />
              {started && completed < total ? 'Resume module' : completed === total ? 'Review lessons' : 'Start module'}
            </Button>
          ) : null}
        </div>

        <p className="mt-4 max-w-3xl text-sm leading-6 text-mist-400">{module.description}</p>

        {module.status === 'complete' ? (
          <div className="mt-4 flex items-center gap-3">
            <Progress value={percent} tone={completed === total ? 'lime' : 'cyan'} label={`${module.title} progress`} />
            <span className="shrink-0 text-xs font-medium tabular-nums text-mist-400">
              {completed}/{total} lessons
            </span>
          </div>
        ) : null}

        <div className="mt-5 grid gap-5 lg:grid-cols-[1fr_1fr]">
          <div>
            <h3 className="mb-2 text-xs font-medium text-mist-500">Learning objectives</h3>
            <ul className="space-y-1.5">
              {module.objectives.map((objective) => (
                <li key={objective} className="flex items-start gap-2 text-sm leading-6 text-mist-300">
                  <Check className="mt-1.5 h-3.5 w-3.5 shrink-0 text-lime-400" aria-hidden="true" />
                  {objective}
                </li>
              ))}
            </ul>

            {module.revisionPoints.length > 0 ? (
              <div className="mt-5">
                <h3 className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-mist-500">
                  <Lightbulb className="h-3.5 w-3.5" aria-hidden="true" /> Key ideas to remember
                </h3>
                <ul className="space-y-1 text-xs leading-5 text-mist-400">
                  {module.revisionPoints.map((point) => (
                    <li key={point} className="flex items-start gap-2">
                      <span className="mt-[7px] h-1 w-1 shrink-0 rounded-full bg-mist-500" aria-hidden="true" />
                      {point}
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
          </div>

          <div>
            <h3 className="mb-2 text-xs font-medium text-mist-500">Topics ({module.topics.length})</h3>
            <ul className="grid gap-x-5 gap-y-2.5 sm:grid-cols-2">
              {module.topics.map((topic) => (
                <li key={topic.id}>
                  <p className="text-xs font-medium text-mist-100">{topic.title}</p>
                  <p className="mt-0.5 text-[11px] leading-4 text-mist-500">{topic.summary}</p>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {module.status === 'complete' && moduleLessons.length > 0 ? (
          <div className="mt-5 border-t border-white/[0.06] pt-5">
            <h3 className="mb-1 text-xs font-medium text-mist-500">Lessons</h3>
            <ul className="-mx-2 grid gap-0.5 md:grid-cols-2">
              {moduleLessons.map((lesson) => {
                const lp = lessons[lesson.id];
                const done = Boolean(lp?.completedAt);
                return (
                  <li key={lesson.id}>
                    <Link
                      to={`/lessons/${lesson.id}`}
                      className="group flex items-center gap-3 rounded-xl px-2 py-2.5 transition-colors hover:bg-white/[0.04]"
                    >
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center text-mist-500">
                        {done ? <Check className="h-4 w-4 text-lime-400" aria-hidden="true" /> : <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-medium text-mist-100">{lesson.title}</span>
                        <span className="flex items-center gap-2 text-xs text-mist-500">
                          {lesson.estimatedMinutes} min · {lesson.steps.length} steps · +{lesson.xp} XP
                          {lp && !done ? <span className="text-cyan-300">· in progress</span> : null}
                        </span>
                      </span>
                      {!done ? <ArrowRight className="h-4 w-4 shrink-0 text-mist-600 transition-transform group-hover:translate-x-0.5 group-hover:text-mist-300" aria-hidden="true" /> : null}
                    </Link>
                  </li>
                );
              })}
            </ul>

            <div className="mt-4 flex flex-wrap items-center gap-2">
              {module.assessmentId ? (
                <Link to={`/assessments/${module.assessmentId}`}>
                  <Button variant="secondary" size="sm">
                    <Flag className="h-3.5 w-3.5" aria-hidden="true" />
                    {passedAssessment ? 'Module assessment passed (retake)' : 'Take the module assessment'}
                  </Button>
                </Link>
              ) : null}
              <Link to={`/arena?mode=drill`}>
                <Button variant="ghost" size="sm">
                  <Target className="h-3.5 w-3.5" aria-hidden="true" /> Practise related problems
                </Button>
              </Link>
            </div>
          </div>
        ) : (
          <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-white/[0.07] pt-4">
            <span className="mr-1 text-xs text-mist-500">Lessons for this module are being authored. You can already:</span>
            <Link to="/challenges">
              <Button variant="secondary" size="sm">Solve related challenges</Button>
            </Link>
            <Link to="/lab">
              <Button variant="ghost" size="sm">Explore the Visual Lab</Button>
            </Link>
            <Link to="/reference">
              <Button variant="ghost" size="sm">Read the reference</Button>
            </Link>
          </div>
        )}
      </Panel>
    </section>
  );
}

export default function LearningPathPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const lessons = useForgeStore((s) => s.lessons);
  const xp = useForgeStore((s) => s.xp);
  const state = useForgeStore();
  const [filter, setFilter] = useState<'all' | 'active' | 'planned'>('all');

  const nextUp = getNextUp(state);
  const overall = getOverallLessonProgress(state);
  const level = getLevelInfo(xp);
  const completedModules = MODULES.filter((m) => m.lessonIds.length > 0 && m.lessonIds.every((id) => Boolean(lessons[id]?.completedAt))).length;
  const authoredModules = MODULES.filter((m) => m.lessonIds.length > 0).length;

  useEffect(() => {
    if (!location.hash) return;
    const id = location.hash.slice(1);
    const timer = setTimeout(() => {
      document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 80);
    return () => clearTimeout(timer);
  }, [location.hash]);

  const activeModuleId = nextUp?.module.id;
  const visibleModules = MODULES.filter((m) => {
    if (filter === 'active') return m.status === 'complete';
    if (filter === 'planned') return m.status === 'planned';
    return true;
  });

  return (
    <div>
      <PageHeader
        eyebrow="The forge track"
        title="Learning Path"
        description="A deliberate route from first compile to technical assessment readiness. Each module builds on the last: objectives first, then lessons, guided practice, a challenge and an assessment."
        actions={
          nextUp ? (
            <Button onClick={() => navigate(`/lessons/${nextUp.lesson.id}`)}>
              <Play className="h-4 w-4" aria-hidden="true" />
              {nextUp.started ? 'Resume' : 'Start'} next lesson
            </Button>
          ) : (
            <Button onClick={() => navigate('/challenges')}>
              <Target className="h-4 w-4" aria-hidden="true" /> Practise challenges
            </Button>
          )
        }
      />

      {/* Journey overview */}
      <Panel className="mb-8 p-6">
        <div className="grid gap-8 lg:grid-cols-[1.2fr_1fr]">
          <div>
            <div className="flex flex-wrap items-end justify-between gap-2">
              <div>
                <p className="text-xs font-medium text-mist-500">Your position</p>
                <h2 className="mt-1 font-display text-2xl font-semibold text-mist-50">
                  {overall.completed === overall.total && overall.total > 0 ? 'All authored lessons complete' : `${overall.completed} of ${overall.total} lessons complete`}
                </h2>
              </div>
              <span className="text-xs text-mist-500">
                Level {level.level} · {level.title}
              </span>
            </div>
            <Progress value={overall.percent} tone="cyan" size="sm" className="mt-4" label="Overall curriculum progress" />
            <div className="mt-6 grid grid-cols-3 gap-4">
              <div>
                <p className="text-xs font-medium text-mist-500">Lessons</p>
                <p className="mt-1 font-display text-xl font-semibold tabular-nums text-mist-50">{overall.completed}/{overall.total}</p>
              </div>
              <div>
                <p className="text-xs font-medium text-mist-500">Modules built</p>
                <p className="mt-1 font-display text-xl font-semibold tabular-nums text-mist-50">{completedModules}/{authoredModules}</p>
              </div>
              <div>
                <p className="text-xs font-medium text-mist-500">Curriculum</p>
                <p className="mt-1 font-display text-xl font-semibold tabular-nums text-mist-50">12 modules</p>
              </div>
            </div>
          </div>

          <div className="grid gap-4 content-start">
            {JOURNEY.map((stage, index) => {
              const ranges: Record<number, string[]> = {
                0: ['m1', 'm2', 'm3'],
                1: ['m4', 'm5', 'm6', 'm7', 'm8'],
                2: ['m9', 'm10'],
                3: ['m11', 'm12'],
              };
              const ids = ranges[index] ?? [];
              const doneCount = ids.filter((id) => {
                const m = MODULE_MAP[id];
                return Boolean(m && m.lessonIds.length > 0 && m.lessonIds.every((lid) => lessons[lid]?.completedAt));
              }).length;
              const builtCount = ids.filter((id) => (MODULE_MAP[id]?.lessonIds.length ?? 0) > 0).length;
              return (
                <div key={stage.label} className="flex items-start gap-3">
                  <span
                    className={cn(
                      'mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center font-mono text-xs font-medium',
                      doneCount > 0 && doneCount === builtCount && builtCount > 0
                        ? 'text-lime-300'
                        : doneCount > 0
                          ? 'text-cyan-300'
                          : 'text-mist-500',
                    )}
                  >
                    {index + 1}
                  </span>
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-mist-100">
                      {stage.label} <span className="ml-1 text-xs font-normal text-mist-500">{stage.range}</span>
                    </p>
                    <p className="mt-0.5 text-xs leading-5 text-mist-500">{stage.detail}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </Panel>

      {/* Skill tree */}
      <div className="mb-8 grid gap-5 xl:grid-cols-[1.25fr_1fr]">
        <Panel className="p-5 sm:p-6">
          <div className="mb-4 flex items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-xl font-semibold text-mist-50">Skill tree</h2>
              <p className="mt-0.5 text-xs leading-5 text-mist-500">Unlock modules by completing the ones before them. Click a node to read its plan.</p>
            </div>
          </div>
          <SkillTree />
        </Panel>

        <div className="space-y-5">
          <Panel className="p-6">
            <h2 className="flex items-center gap-2 font-display text-lg font-semibold text-mist-50">
              <Compass className="h-4 w-4 text-mist-500" aria-hidden="true" /> How the path works
            </h2>
            <ol className="mt-4 space-y-4">
              {[
                { title: 'Objectives first', body: 'Every module states what you will be able to do. Read them before you start. They are your checklist.' },
                { title: 'Concepts, then evidence', body: 'Each authored lesson moves from a hook and short explanations to interactive demos, prediction, guided practice and an independent challenge.' },
                { title: 'Mastery is separate from completion', body: 'Finishing a lesson is not mastery. Your skill matrix blends quiz results, independent solutions, hint use, reviews and assessments.' },
                { title: 'Close with an assessment', body: 'Each authored module ends with a timed assessment. Pass it to show you can handle the module under exam conditions.' },
              ].map((item, index) => (
                <li key={item.title} className="flex items-start gap-3">
                  <span className="mt-0.5 w-4 shrink-0 font-mono text-xs font-medium text-mist-500">{index + 1}</span>
                  <div>
                    <p className="text-sm font-medium text-mist-100">{item.title}</p>
                    <p className="mt-1 text-sm leading-6 text-mist-400">{item.body}</p>
                  </div>
                </li>
              ))}
            </ol>
          </Panel>

          <Panel className="p-6">
            <h2 className="flex items-center gap-2 font-display text-lg font-semibold text-mist-50">
              <Layers className="h-4 w-4 text-mist-500" aria-hidden="true" /> Also on the path
            </h2>
            <div className="mt-3 grid gap-0.5">
              {[
                { to: '/challenges', label: 'Coding challenges', detail: '36 problems mapped to the topics you learn.', icon: Target },
                { to: '/lab', label: 'Visual Lab', detail: 'Memory, sorting, structures, graphs and complexity, with interactive demos.', icon: FlaskConical },
                { to: '/assessments', label: 'Mock assessments', detail: '15, 30, 45 and 60 minute timed tests with reports.', icon: Flag },
                { to: '/reference', label: 'Reference library', detail: '63 quick-lookup entries with examples and pitfalls.', icon: BookOpen },
              ].map((item) => (
                <Link
                  key={item.to}
                  to={item.to}
                  className="group -mx-2 flex items-center gap-3 rounded-xl px-2 py-2.5 transition-colors hover:bg-white/[0.04]"
                >
                  <item.icon className="h-4 w-4 shrink-0 text-mist-500" aria-hidden="true" />
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-medium text-mist-100">{item.label}</span>
                    <span className="block text-xs leading-5 text-mist-500">{item.detail}</span>
                  </span>
                  <ArrowRight className="h-4 w-4 shrink-0 text-mist-600 transition-transform group-hover:translate-x-0.5 group-hover:text-mist-300" aria-hidden="true" />
                </Link>
              ))}
            </div>
          </Panel>
        </div>
      </div>

      {/* Module map */}
      <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl font-semibold text-mist-50">Curriculum map</h2>
          <p className="mt-1 text-sm text-mist-400">Objectives, topics and lessons for all twelve modules.</p>
        </div>
        <div className="inline-flex gap-1" role="group" aria-label="Filter modules">
          {([
            { value: 'all', label: 'All 12' },
            { value: 'active', label: 'With lessons' },
            { value: 'planned', label: 'Planned' },
          ] as const).map((option) => (
            <button
              key={option.value}
              type="button"
              aria-pressed={filter === option.value}
              onClick={() => setFilter(option.value)}
              className={cn(
                'rounded-lg px-3 py-1.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/70',
                filter === option.value ? 'bg-white/[0.08] text-mist-50' : 'text-mist-400 hover:bg-white/[0.04] hover:text-mist-100',
              )}
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-5">
        {visibleModules.map((module) => (
          <ModuleCard key={module.id} module={module} active={module.id === activeModuleId} />
        ))}
      </div>
    </div>
  );
}
