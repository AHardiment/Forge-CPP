import type { FlashcardProgress, ReviewRating, TopicEvidence, ProgressState, MasteryLevel } from '@/types';
import { TOPICS } from '@/data/topics';
import { dateKey } from '@/lib/date';

/* ------------------------------------------------------------------ */
/* Spaced repetition (SM-2 variant)                                    */
/* ------------------------------------------------------------------ */

const DAY_MS = 86_400_000;

export const RATING_LABELS: Record<ReviewRating, string> = {
  again: 'Again',
  hard: 'Hard',
  good: 'Good',
  easy: 'Easy',
};

export const RATING_HINTS: Record<ReviewRating, string> = {
  again: 'Forgot it. Show this card again soon.',
  hard: 'Recalled with effort',
  good: 'Recalled correctly',
  easy: 'Instant, confident recall',
};

/** SM-2: update ease, interval and due date from a self-rating. */
export function scheduleCard(
  previous: FlashcardProgress | undefined,
  cardId: string,
  rating: ReviewRating,
  now: Date = new Date(),
): FlashcardProgress {
  const prev: FlashcardProgress = previous ?? {
    cardId,
    ease: 2.5,
    intervalDays: 0,
    repetitions: 0,
    lapses: 0,
    dueAt: now.toISOString(),
    streak: 0,
  };

  let ease = prev.ease;
  let intervalDays = prev.intervalDays;
  let repetitions = prev.repetitions;
  let lapses = prev.lapses;
  let streak = prev.streak;

  switch (rating) {
    case 'again':
      lapses += 1;
      repetitions = 0;
      streak = 0;
      ease = Math.max(1.3, ease - 0.2);
      intervalDays = 1;
      break;
    case 'hard':
      streak = 0;
      ease = Math.max(1.3, ease - 0.15);
      intervalDays = repetitions === 0 ? 1 : Math.max(1, Math.round(intervalDays * 1.2));
      repetitions += 1;
      break;
    case 'good':
      streak += 1;
      if (repetitions === 0) intervalDays = 1;
      else if (repetitions === 1) intervalDays = 6;
      else intervalDays = Math.max(1, Math.round(intervalDays * ease));
      repetitions += 1;
      break;
    case 'easy':
      streak += 1;
      ease = Math.min(3.0, ease + 0.15);
      if (repetitions === 0) intervalDays = 4;
      else intervalDays = Math.max(intervalDays + 1, Math.round(intervalDays * ease * 1.3));
      repetitions += 1;
      break;
  }

  intervalDays = Math.min(intervalDays, 365);
  const due = new Date(now.getTime() + intervalDays * DAY_MS);
  return {
    cardId,
    ease: Math.round(ease * 100) / 100,
    intervalDays,
    repetitions,
    lapses,
    streak,
    dueAt: due.toISOString(),
    lastReviewedAt: now.toISOString(),
    lastRating: rating,
  };
}

/** Preview of the interval a rating would produce, for the review buttons. */
export function previewIntervalDays(previous: FlashcardProgress | undefined, cardId: string, rating: ReviewRating): number {
  return scheduleCard(previous, cardId, rating).intervalDays;
}

export function formatInterval(days: number): string {
  if (days < 1) return '<1d';
  if (days < 30) return `${days}d`;
  if (days < 365) return `${Math.round(days / 30)}mo`;
  return `${(days / 365).toFixed(1)}y`;
}

export function isDue(progress: FlashcardProgress | undefined, now: Date = new Date()): boolean {
  if (!progress) return true;
  return new Date(progress.dueAt).getTime() <= now.getTime();
}

/* ------------------------------------------------------------------ */
/* Mastery                                                            */
/* ------------------------------------------------------------------ */

export interface TopicMastery {
  topicId: string;
  title: string;
  moduleId: string;
  /** 0–100. Combines accuracy with the amount of evidence. */
  score: number;
  level: MasteryLevel;
  correct: number;
  total: number;
  hints: number;
  lastAt?: string;
}

export const MASTERY_META: Record<MasteryLevel, { label: string; description: string }> = {
  unseen: { label: 'Unseen', description: 'No evidence yet.' },
  learning: { label: 'Learning', description: 'Seen the idea, still building accuracy.' },
  familiar: { label: 'Familiar', description: 'You can use it with some support.' },
  proficient: { label: 'Proficient', description: 'You solve most problems independently.' },
  mastered: { label: 'Mastered', description: 'Accurate, independent and retained.' },
};

function levelFor(score: number, total: number): MasteryLevel {
  if (total < 0.5) return 'unseen';
  if (score >= 85 && total >= 6) return 'mastered';
  if (score >= 68 && total >= 3) return 'proficient';
  if (score >= 45) return 'familiar';
  return 'learning';
}

/**
 * Evidence decays slowly: an old memory is weaker than a fresh one.
 * Applied to both correct and total so that scores drift toward "needs review".
 */
function recencyWeight(lastAt: string | undefined, now: Date): number {
  if (!lastAt) return 1;
  const days = Math.max(0, (now.getTime() - new Date(lastAt).getTime()) / DAY_MS);
  if (days <= 7) return 1;
  if (days <= 21) return 0.9;
  if (days <= 60) return 0.8;
  return 0.7;
}

export function computeMastery(state: ProgressState, now: Date = new Date()): Record<string, TopicMastery> {
  const result: Record<string, TopicMastery> = {};
  for (const topic of TOPICS) {
    const evidence: TopicEvidence | undefined = state.topicEvidence[topic.id];
    const weight = recencyWeight(evidence?.lastAt, now);
    const correct = evidence ? evidence.correct * weight : 0;
    const total = evidence ? evidence.total * weight : 0;
    const score = total < 0.25 ? 0 : Math.round(Math.min(100, Math.max(0, (correct / total) * 100)));
    result[topic.id] = {
      topicId: topic.id,
      title: topic.title,
      moduleId: topic.moduleId,
      score,
      level: levelFor(score, total),
      correct: Math.round(correct * 10) / 10,
      total: Math.round(total * 10) / 10,
      hints: evidence?.hints ?? 0,
      lastAt: evidence?.lastAt,
    };
  }
  return result;
}

/** Topics with evidence that need the most revision, weakest first. */
export function weakTopics(state: ProgressState, limit = 4): TopicMastery[] {
  const mastery = computeMastery(state);
  return Object.values(mastery)
    .filter((m) => m.level !== 'unseen' && m.level !== 'mastered' && m.total >= 0.5)
    .sort((a, b) => a.score - b.score || b.total - a.total)
    .slice(0, limit);
}

/** Topics the learner is strong at (proficient or mastered). */
export function strongTopics(state: ProgressState, limit = 4): TopicMastery[] {
  const mastery = computeMastery(state);
  return Object.values(mastery)
    .filter((m) => m.level === 'proficient' || m.level === 'mastered')
    .sort((a, b) => b.score - a.score || b.total - a.total)
    .slice(0, limit);
}

export function todayActivityDate(): string {
  return dateKey(new Date());
}
