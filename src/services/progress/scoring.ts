/** Levels, XP rules and progress helpers. */

export interface LevelDef {
  level: number;
  title: string;
  minXp: number;
  blurb: string;
}

export const LEVELS: LevelDef[] = [
  { level: 1, title: 'Apprentice', minXp: 0, blurb: 'Learning the shape of C++.' },
  { level: 2, title: 'Code Explorer', minXp: 250, blurb: 'Writing and running your first programs.' },
  { level: 3, title: 'Developer', minXp: 700, blurb: 'Building solutions with functions and collections.' },
  { level: 4, title: 'Problem Solver', minXp: 1400, blurb: 'Recognising patterns in unfamiliar problems.' },
  { level: 5, title: 'Algorithm Architect', minXp: 2500, blurb: 'Designing efficient algorithms and data structures.' },
  { level: 6, title: 'C++ Specialist', minXp: 4000, blurb: 'Writing idiomatic, safe modern C++.' },
  { level: 7, title: 'Systems Engineer', minXp: 6000, blurb: 'Mastery across the language and its machine model.' },
];

export const XP_RULES = {
  guided: 20,
  challenge: 40,
  firstTryBonus: 10,
  dailyBonus: 20,
  review: { again: 1, hard: 2, good: 4, easy: 5 } as Record<string, number>,
  sessionComplete: 5,
  stepMinutes: 1,
} as const;

export interface LevelInfo {
  index: number;
  level: number;
  title: string;
  blurb: string;
  minXp: number;
  nextXp: number | null;
  nextTitle: string | null;
  /** Progress through the current level, 0..1. */
  progress: number;
  xpIntoLevel: number;
  xpForNextLevel: number | null;
}

export function getLevelInfo(xp: number): LevelInfo {
  let index = 0;
  for (let i = 0; i < LEVELS.length; i++) {
    const def = LEVELS[i];
    if (def && xp >= def.minXp) index = i;
  }
  const current = LEVELS[index] ?? { level: 1, title: 'Apprentice', minXp: 0, blurb: '' };
  const next = LEVELS[index + 1] ?? null;
  const xpIntoLevel = xp - current.minXp;
  const span = next ? next.minXp - current.minXp : 0;
  return {
    index,
    level: current.level,
    title: current.title,
    blurb: current.blurb,
    minXp: current.minXp,
    nextXp: next ? next.minXp : null,
    nextTitle: next ? next.title : null,
    progress: next ? Math.min(1, Math.max(0, xpIntoLevel / span)) : 1,
    xpIntoLevel,
    xpForNextLevel: next ? span : null,
  };
}
