import { describe, expect, it } from 'vitest';
import type { ProgressState } from '@/types';
import {
  backupFileName,
  createDefaultSnapshot,
  exportSnapshot,
  parseBackup,
  serialiseBackup,
} from '@/services/persistence/transfer';

function sampleState(): ProgressState {
  const base = createDefaultSnapshot();
  return {
    ...base,
    profile: {
      id: 'local-1',
      displayName: 'Alex',
      createdAt: '2026-12-01T10:00:00.000Z',
      goal: 'Pass a C++ interview',
      dailyGoalMinutes: 30,
    },
    xp: 500,
    lessons: {
      'm1-what-is-cpp': {
        lessonId: 'm1-what-is-cpp',
        startedAt: '2026-12-01T10:00:00.000Z',
        completedAt: '2026-12-01T10:20:00.000Z',
        lastStepIndex: 2,
        completedStepIds: ['s1'],
        solvedStepIds: ['s2'],
        quizCorrect: 2,
        quizTotal: 2,
        hintsUsed: 0,
        exercisesSolved: 1,
        exercisesTotal: 2,
        xpEarned: 100,
      },
    },
    problems: {
      'two-sum': {
        problemId: 'two-sum',
        attempts: 2,
        solved: true,
        solvedAt: '2026-12-02T10:00:00.000Z',
        hintsUsed: 1,
        xpEarned: 25,
      },
    },
    submissions: [],
    assessments: [],
    flashcards: {},
    customCards: [],
    achievements: { first: '2026-12-01T10:20:00.000Z' },
    activity: {
      '2026-12-01': {
        date: '2026-12-01',
        xp: 100,
        minutes: 20,
        lessonsCompleted: 1,
        problemsSolved: 0,
        reviews: 0,
        assessments: 0,
      },
    },
    topicEvidence: {
      'cpp-basics': { topicId: 'cpp-basics', correct: 4, total: 5, hints: 0, lastAt: '2026-12-01T10:20:00.000Z' },
    },
    streak: { current: 3, longest: 5, lastActiveDate: '2026-12-02' },
    sessions: [],
    settings: {
      theme: 'light',
      editorFontSize: 16,
      editorTheme: 'forge-light',
      defaultStandard: 'cpp17',
      dailyGoalXp: 60,
      soundEnabled: true,
      reduceMotion: false,
    },
    daily: { date: '2026-12-02', problemId: 'two-sum', completed: true },
    drafts: { 'problem:two-sum': 'int main() {}' },
    savedCode: { 'problem:two-sum': 'int main() {}' },
    notes: { 'lesson:m1-what-is-cpp': 'Remember: compile then link.' },
    activeSession: null,
  };
}

describe('progress backup', () => {
  it('wraps the snapshot with format and version', () => {
    const date = new Date('2026-12-22T08:00:00.000Z');
    const backup = exportSnapshot(sampleState(), date);
    expect(backup.format).toBe('forge-backup');
    expect(backup.version).toBe(1);
    expect(backup.exportedAt).toBe('2026-12-22T08:00:00.000Z');
    expect(backup.snapshot.profile?.displayName).toBe('Alex');
  });

  it('round-trips serialise then parse', () => {
    const state = sampleState();
    const result = parseBackup(serialiseBackup(state));
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.snapshot).toEqual(state);
    expect(result.snapshot.notes['lesson:m1-what-is-cpp']).toBe('Remember: compile then link.');
  });

  it('accepts a raw snapshot object without notes and fills defaults', () => {
    const raw = { ...sampleState(), notes: undefined } as Record<string, unknown>;
    delete raw.notes;
    delete raw.settings;
    const result = parseBackup(JSON.stringify(raw));
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.snapshot.notes).toEqual({});
    expect(result.snapshot.settings.theme).toBe('dark');
    expect(result.snapshot.settings.editorFontSize).toBe(14);
    expect(result.snapshot.settings.defaultStandard).toBe('cpp20');
  });

  it('falls back to default settings values that are invalid', () => {
    const raw = {
      ...sampleState(),
      settings: { theme: 'neon', editorFontSize: 99, editorTheme: 'unknown', defaultStandard: 'cpp11' },
    };
    const result = parseBackup(JSON.stringify(raw));
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.snapshot.settings.theme).toBe('dark');
    expect(result.snapshot.settings.editorFontSize).toBe(20);
    expect(result.snapshot.settings.editorTheme).toBe('forge-dark');
    expect(result.snapshot.settings.defaultStandard).toBe('cpp20');
  });

  it('rejects invalid JSON', () => {
    expect(parseBackup('not json at all')).toEqual({ ok: false, error: 'This file is not valid JSON.' });
  });

  it('rejects non-object JSON', () => {
    expect(parseBackup('[1,2,3]')).toEqual({ ok: false, error: 'This file is not a FORGE backup.' });
    expect(parseBackup('"hello"')).toEqual({ ok: false, error: 'This file is not a FORGE backup.' });
  });

  it('rejects a file with a different format tag', () => {
    const result = parseBackup(JSON.stringify({ format: 'other-app', snapshot: sampleState() }));
    expect(result).toEqual({ ok: false, error: 'This file is not a FORGE backup.' });
  });

  it('rejects a backup from a newer version', () => {
    const result = parseBackup(JSON.stringify({ format: 'forge-backup', version: 99, snapshot: sampleState() }));
    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.error).toContain('newer version');
  });

  it('rejects a file with no profile', () => {
    const state = { ...sampleState(), profile: null };
    const result = parseBackup(JSON.stringify(state));
    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.error).toContain('profile');
  });

  it('rejects a profile with a wrong type', () => {
    const state = { ...sampleState(), profile: { id: 4, displayName: 'Alex' } };
    expect(parseBackup(JSON.stringify(state)).ok).toBe(false);
  });

  it('names the damaged field in plain words', () => {
    const badLessons = parseBackup(JSON.stringify({ ...sampleState(), lessons: ['oops'] }));
    expect(badLessons).toEqual({ ok: false, error: 'The backup file is damaged: “lessons” is not an object.' });

    const badSubmissions = parseBackup(JSON.stringify({ ...sampleState(), submissions: 'none' }));
    expect(badSubmissions).toEqual({ ok: false, error: 'The backup file is damaged: “submissions” is not a list.' });

    const badStreak = parseBackup(JSON.stringify({ ...sampleState(), streak: 5 }));
    expect(badStreak).toEqual({ ok: false, error: 'The backup file is damaged: “streak” is not an object.' });
  });

  it('builds a dated file name', () => {
    expect(backupFileName(new Date(2026, 11, 22))).toBe('forge-backup-2026-12-22.json');
    expect(backupFileName(new Date(2027, 0, 5))).toBe('forge-backup-2027-01-05.json');
  });

  it('drops extra store fields from the exported snapshot', () => {
    const withExtra = { ...sampleState(), hydrated: true } as unknown as ProgressState;
    const backup = exportSnapshot(withExtra);
    expect('hydrated' in backup.snapshot).toBe(false);
  });
});
