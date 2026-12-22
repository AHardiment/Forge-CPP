/** Shared contract between the browser and the local `/api/explain` endpoint. */

export type ExplainErrorCode =
  | 'not_configured'
  | 'empty_selection'
  | 'bad_request'
  | 'upstream_error'
  | 'network_error';

export interface ExplainContext {
  /** Problem or exercise title, e.g. "Two Sum". */
  title?: string;
  /** Problem statement or task brief (markdown is fine). */
  statement?: string;
  /** e.g. "C++20". */
  standard?: string;
  /** Compiler output from the last failed build, if any. */
  diagnostics?: string;
  /** Short summary of the last test run, e.g. "2 of 5 tests passed". */
  lastOutcome?: string;
}

export interface ExplainHistoryMessage {
  role: 'user' | 'assistant';
  content: string;
}

export interface ExplainInput {
  /** The highlighted text from the editor. Empty when the learner asks about the whole program. */
  selection: string;
  /** The whole program, so the answer can talk about context. */
  code: string;
  /** What the learner wants to know. */
  question?: string;
  /** Earlier chat turns, oldest first. */
  history?: ExplainHistoryMessage[];
  /** 1-based line numbers of the selection inside `code`. */
  startLine?: number;
  endLine?: number;
  context?: ExplainContext;
}

export interface ExplainResult {
  ok: boolean;
  /** Markdown answer when `ok` is true. */
  answer?: string;
  /** Machine-readable reason when `ok` is false. */
  code?: ExplainErrorCode;
  /** Plain-English message suitable for showing to the learner. */
  error?: string;
}

/** Quick questions offered in the explain panel. */
export const EXPLAIN_QUESTIONS: { id: string; label: string; prompt: string }[] = [
  {
    id: 'explain',
    label: 'What does this do?',
    prompt:
      'Explain what this selected code does, step by step, and how it fits into the rest of the program. Use simple words and a small example if it helps.',
  },
  {
    id: 'mistakes',
    label: 'What could be wrong?',
    prompt:
      'Look for mistakes, bugs and risky patterns in this selected code (and how it uses the rest of the program). For each one, say what is wrong, why it is a problem, and how the learner can recognise it next time. If it looks correct, say so and explain why.',
  },
  {
    id: 'improve',
    label: 'How can I improve it?',
    prompt:
      'Suggest how to make this selected code clearer, safer or faster in modern C++. Keep the learner\u2019s approach unless it is actually wrong, and mention the trade-offs in one sentence each.',
  },
];
