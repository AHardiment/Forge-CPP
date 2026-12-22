import type { LessonStep } from '@/types';
import { plainTextForSpeech } from '@/lib/speech';

function join(parts: (string | undefined)[]): string {
  return parts
    .map((part) => (part ? plainTextForSpeech(part) : ''))
    .filter(Boolean)
    .join('. ')
    .replace(/\.\.+/g, '.');
}

/** Plain spoken text for the visible lesson step. Code blocks are left out. */
export function stepReadableText(step: LessonStep): string {
  switch (step.kind) {
    case 'hook':
      return join([step.title, step.body, step.question]);
    case 'concept':
      return join([step.title, step.body, step.callout?.title, step.callout?.body]);
    case 'demo':
      return join([step.title, step.body]);
    case 'predict':
      return join([
        step.title ?? 'What does this program print?',
        step.prompt,
        ...step.options.map((option, index) => `Option ${String.fromCharCode(65 + index)}: ${option}`),
      ]);
    case 'guided':
    case 'challenge':
      return join([step.title, step.prompt]);
    case 'check':
      return join([step.title ?? 'Knowledge check', ...step.questions.map((question) => question.question)]);
    default:
      return '';
  }
}
