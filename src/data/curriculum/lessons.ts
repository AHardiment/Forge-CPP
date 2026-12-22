import type { Lesson } from '../../types';
import { module1Lessons } from '../lessons/module1';
import { module2Lessons } from '../lessons/module2';
import { module3Lessons } from '../lessons/module3';
import { module4Lessons } from '../lessons/module4';
import { module5Lessons } from '../lessons/module5';
import { module6Lessons } from '../lessons/module6';
import { module7Lessons } from '../lessons/module7';
import { module8Lessons } from '../lessons/module8';
import { module9Lessons } from '../lessons/module9';
import { module10Lessons } from '../lessons/module10';
import { module11Lessons } from '../lessons/module11';
import { module12Lessons } from '../lessons/module12';

export const ALL_LESSONS: Lesson[] = [
  ...module1Lessons,
  ...module2Lessons,
  ...module3Lessons,
  ...module4Lessons,
  ...module5Lessons,
  ...module6Lessons,
  ...module7Lessons,
  ...module8Lessons,
  ...module9Lessons,
  ...module10Lessons,
  ...module11Lessons,
  ...module12Lessons,
];

export const LESSON_MAP: Record<string, Lesson> = Object.fromEntries(ALL_LESSONS.map((l) => [l.id, l]));

export function getLesson(id: string): Lesson | undefined {
  return LESSON_MAP[id];
}

export function getLessonsForModule(moduleId: string): Lesson[] {
  return ALL_LESSONS.filter((l) => l.moduleId === moduleId);
}

/** Ordered lesson list, following the module order in the curriculum map. */
export function getOrderedLessons(moduleOrder: string[]): Lesson[] {
  return moduleOrder.flatMap((moduleId) => getLessonsForModule(moduleId));
}
