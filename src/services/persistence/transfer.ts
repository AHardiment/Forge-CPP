import type {
  AssessmentAttempt,
  CppStandard,
  DailyChallengeState,
  DayActivity,
  FlashcardProgress,
  FlashcardSeed,
  LessonProgress,
  ProblemProgress,
  ProgressState,
  StudySession,
  SubmissionRecord,
  ThemeMode,
  TopicEvidence,
  UserProfile,
  UserSettings,
} from '@/types';

/**
 * Backup files for local progress.
 *
 * A backup is a plain JSON file: `{ format: 'forge-backup', version, exportedAt, snapshot }`.
 * `parseBackup` also accepts a raw snapshot object (the old localStorage shape), so a file
 * copied out of browser storage can be imported too. Validation never throws: it returns
 * either a complete, default-filled snapshot or a short plain-English error.
 */

export const BACKUP_FORMAT = 'forge-backup';
export const BACKUP_VERSION = 1;

export type BackupFile = {
  format: typeof BACKUP_FORMAT;
  version: number;
  exportedAt: string;
  snapshot: ProgressState;
};

export type ParseBackupResult =
  | { ok: true; snapshot: ProgressState }
  | { ok: false; error: string };

const DEFAULT_SETTINGS: UserSettings = {
  theme: 'dark',
  editorFontSize: 14,
  editorTheme: 'forge-dark',
  defaultStandard: 'cpp20',
  dailyGoalXp: 40,
  soundEnabled: false,
  reduceMotion: false,
};

export function createDefaultSnapshot(): ProgressState {
  return {
    version: 1,
    profile: null,
    xp: 0,
    lessons: {},
    problems: {},
    submissions: [],
    assessments: [],
    flashcards: {},
    customCards: [],
    achievements: {},
    activity: {},
    topicEvidence: {},
    streak: { current: 0, longest: 0, lastActiveDate: null },
    sessions: [],
    settings: { ...DEFAULT_SETTINGS },
    daily: null,
    drafts: {},
    savedCode: {},
    notes: {},
    activeSession: null,
  };
}

type Obj = Record<string, unknown>;

function isRecord(value: unknown): value is Obj {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isFiniteNumber(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value);
}

/** Copy only the known snapshot fields so transient store fields never reach the file. */
function pickSnapshot(state: ProgressState): ProgressState {
  return {
    version: isFiniteNumber(state.version) ? state.version : 1,
    profile: state.profile ? { ...state.profile } : null,
    xp: isFiniteNumber(state.xp) ? state.xp : 0,
    lessons: { ...state.lessons },
    problems: { ...state.problems },
    submissions: [...state.submissions],
    assessments: [...state.assessments],
    flashcards: { ...state.flashcards },
    customCards: [...state.customCards],
    achievements: { ...state.achievements },
    activity: { ...state.activity },
    topicEvidence: { ...state.topicEvidence },
    streak: { ...state.streak },
    sessions: [...state.sessions],
    settings: { ...state.settings },
    daily: state.daily ? { ...state.daily } : null,
    drafts: { ...state.drafts },
    savedCode: { ...state.savedCode },
    notes: { ...(state.notes ?? {}) },
    activeSession: state.activeSession ? { ...state.activeSession } : null,
  };
}

export function exportSnapshot(state: ProgressState, date: Date = new Date()): BackupFile {
  return {
    format: BACKUP_FORMAT,
    version: BACKUP_VERSION,
    exportedAt: date.toISOString(),
    snapshot: pickSnapshot(state),
  };
}

export function serialiseBackup(state: ProgressState, date: Date = new Date()): string {
  return JSON.stringify(exportSnapshot(state, date), null, 2);
}

export function backupFileName(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `forge-backup-${y}-${m}-${d}.json`;
}

/* ------------------------------------------------------------------ */
/* Validation helpers                                                  */
/* ------------------------------------------------------------------ */

type Check<T> = { ok: true; value: T } | { ok: false };

function recordField(raw: Obj, key: string): Check<Obj> {
  const value = raw[key];
  if (value === undefined) return { ok: true, value: {} };
  if (!isRecord(value)) return { ok: false };
  return { ok: true, value };
}

function arrayField(raw: Obj, key: string): Check<unknown[]> {
  const value = raw[key];
  if (value === undefined) return { ok: true, value: [] };
  if (!Array.isArray(value)) return { ok: false };
  return { ok: true, value };
}

function readSettings(raw: unknown): UserSettings {
  const src: Obj = isRecord(raw) ? raw : {};
  const theme: ThemeMode = src.theme === 'light' ? 'light' : 'dark';
  const standard: CppStandard = src.defaultStandard === 'cpp17' ? 'cpp17' : 'cpp20';
  const editorThemes = ['forge-dark', 'forge-light', 'midnight', 'graphite'] as const;
  const editorTheme = editorThemes.find((id) => id === src.editorTheme) ?? DEFAULT_SETTINGS.editorTheme;
  const fontSize = isFiniteNumber(src.editorFontSize)
    ? Math.min(20, Math.max(12, Math.round(src.editorFontSize)))
    : DEFAULT_SETTINGS.editorFontSize;
  return {
    theme,
    editorFontSize: fontSize,
    editorTheme,
    defaultStandard: standard,
    dailyGoalXp: isFiniteNumber(src.dailyGoalXp) ? src.dailyGoalXp : DEFAULT_SETTINGS.dailyGoalXp,
    soundEnabled: typeof src.soundEnabled === 'boolean' ? src.soundEnabled : DEFAULT_SETTINGS.soundEnabled,
    reduceMotion: typeof src.reduceMotion === 'boolean' ? src.reduceMotion : DEFAULT_SETTINGS.reduceMotion,
  };
}

function readProfile(raw: unknown): Check<UserProfile> {
  if (!isRecord(raw)) return { ok: false };
  if (typeof raw.id !== 'string' || raw.id.length === 0) return { ok: false };
  if (typeof raw.displayName !== 'string' || raw.displayName.length === 0) return { ok: false };
  const profile: UserProfile = {
    id: raw.id,
    displayName: raw.displayName,
    createdAt: typeof raw.createdAt === 'string' ? raw.createdAt : new Date().toISOString(),
    dailyGoalMinutes: isFiniteNumber(raw.dailyGoalMinutes) ? raw.dailyGoalMinutes : 30,
  };
  if (typeof raw.goal === 'string') profile.goal = raw.goal;
  return { ok: true, value: profile };
}

function readStreak(raw: unknown): ProgressState['streak'] {
  const src: Obj = isRecord(raw) ? raw : {};
  return {
    current: isFiniteNumber(src.current) ? src.current : 0,
    longest: isFiniteNumber(src.longest) ? src.longest : 0,
    lastActiveDate: typeof src.lastActiveDate === 'string' ? src.lastActiveDate : null,
  };
}

function readDaily(raw: unknown): DailyChallengeState | null {
  if (!isRecord(raw)) return null;
  if (typeof raw.date !== 'string' || typeof raw.problemId !== 'string') return null;
  return { date: raw.date, problemId: raw.problemId, completed: raw.completed === true };
}

function readActiveSession(raw: unknown): StudySession | null {
  if (!isRecord(raw)) return null;
  if (typeof raw.id !== 'string' || typeof raw.startedAt !== 'string') return null;
  const session: StudySession = {
    id: raw.id,
    startedAt: raw.startedAt,
    plannedMinutes: isFiniteNumber(raw.plannedMinutes) ? raw.plannedMinutes : 25,
    kind: raw.kind === 'focus' ? 'focus' : 'free',
    xpEarned: isFiniteNumber(raw.xpEarned) ? raw.xpEarned : 0,
  };
  if (typeof raw.endedAt === 'string') session.endedAt = raw.endedAt;
  return session;
}

function fail(message: string): ParseBackupResult {
  return { ok: false, error: message };
}

/** Validate an unknown value as a FORGE backup or raw snapshot. */
export function parseBackup(text: string): ParseBackupResult {
  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    return fail('This file is not valid JSON.');
  }
  if (!isRecord(parsed)) return fail('This file is not a FORGE backup.');

  if ('format' in parsed && parsed.format !== undefined) {
    if (parsed.format !== BACKUP_FORMAT) return fail('This file is not a FORGE backup.');
    if (isFiniteNumber(parsed.version) && parsed.version > BACKUP_VERSION) {
      return fail('This backup was made by a newer version of FORGE. Update the app and try again.');
    }
    if (!isRecord(parsed.snapshot)) return fail('The backup file is damaged: it has no progress snapshot.');
    parsed = parsed.snapshot;
  }
  const raw = parsed as Obj;

  if (raw.profile === null || raw.profile === undefined) {
    return fail('The backup file has no learner profile.');
  }
  const profile = readProfile(raw.profile);
  if (!profile.ok) return fail('The backup file has an invalid profile.');

  const records: [string, string][] = [
    ['lessons', 'lessons'],
    ['problems', 'problems'],
    ['flashcards', 'flashcards'],
    ['achievements', 'achievements'],
    ['activity', 'activity'],
    ['topicEvidence', 'topicEvidence'],
    ['drafts', 'drafts'],
    ['savedCode', 'savedCode'],
    ['notes', 'notes'],
  ];
  const recordValues: Record<string, Obj> = {};
  for (const [key, label] of records) {
    const result = recordField(raw, key);
    if (!result.ok) return fail(`The backup file is damaged: “${label}” is not an object.`);
    recordValues[key] = result.value;
  }

  const arrays: [string, string][] = [
    ['submissions', 'submissions'],
    ['assessments', 'assessments'],
    ['customCards', 'customCards'],
    ['sessions', 'sessions'],
  ];
  const arrayValues: Record<string, unknown[]> = {};
  for (const [key, label] of arrays) {
    const result = arrayField(raw, key);
    if (!result.ok) return fail(`The backup file is damaged: “${label}” is not a list.`);
    arrayValues[key] = result.value;
  }

  if (raw.streak !== undefined && !isRecord(raw.streak)) {
    return fail('The backup file is damaged: “streak” is not an object.');
  }
  if (raw.settings !== undefined && !isRecord(raw.settings)) {
    return fail('The backup file is damaged: “settings” is not an object.');
  }
  if (raw.daily !== undefined && raw.daily !== null && !isRecord(raw.daily)) {
    return fail('The backup file is damaged: “daily” is not an object.');
  }
  if (raw.activeSession !== undefined && raw.activeSession !== null && !isRecord(raw.activeSession)) {
    return fail('The backup file is damaged: “activeSession” is not an object.');
  }

  const snapshot: ProgressState = {
    version: isFiniteNumber(raw.version) ? raw.version : 1,
    profile: profile.value,
    xp: isFiniteNumber(raw.xp) ? Math.max(0, raw.xp) : 0,
    lessons: recordValues.lessons as Record<string, LessonProgress>,
    problems: recordValues.problems as Record<string, ProblemProgress>,
    submissions: arrayValues.submissions as SubmissionRecord[],
    assessments: arrayValues.assessments as AssessmentAttempt[],
    flashcards: recordValues.flashcards as Record<string, FlashcardProgress>,
    customCards: arrayValues.customCards as FlashcardSeed[],
    achievements: recordValues.achievements as Record<string, string>,
    activity: recordValues.activity as Record<string, DayActivity>,
    topicEvidence: recordValues.topicEvidence as Record<string, TopicEvidence>,
    streak: readStreak(raw.streak),
    sessions: arrayValues.sessions as StudySession[],
    settings: readSettings(raw.settings),
    daily: readDaily(raw.daily),
    drafts: recordValues.drafts as Record<string, string>,
    savedCode: recordValues.savedCode as Record<string, string>,
    notes: recordValues.notes as Record<string, string>,
    activeSession: readActiveSession(raw.activeSession),
  };

  return { ok: true, snapshot };
}
