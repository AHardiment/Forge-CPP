import type { ExplainContext, ExplainHistoryMessage, ExplainInput, ExplainResult } from '../src/types/explain';

/**
 * Local `/api/explain` implementation.
 *
 * The browser sends the selected snippet, the whole program and optional
 * context to the Vite dev/preview server. This module forwards that to an
 * OpenAI-compatible chat completions endpoint when a key is configured.
 * The API key stays on the server and never reaches the browser.
 */

export type EnvMap = Record<string, string | undefined>;
export type FetchLike = (
  input: string,
  init?: { method?: string; headers?: Record<string, string>; body?: string; signal?: AbortSignal },
) => Promise<Response>;

export const MAX_SELECTION_CHARS = 8000;
export const MAX_CODE_CHARS = 40000;
export const MAX_QUESTION_CHARS = 600;
export const MAX_HISTORY_MESSAGES = 12;
export const MAX_HISTORY_MESSAGE_CHARS = 4000;
export const REQUEST_TIMEOUT_MS = 45_000;
export const RETRY_DELAY_MS = 700;

const DEFAULT_QUESTION = 'Explain what this selected code does and point out any mistakes or risks.';

const SYSTEM_PROMPT = [
  'You are a patient C++ tutor inside FORGE, a C++ learning platform. You are chatting with a learner about the C++ program in their editor.',
  'The learner may highlight part of their code, or ask about the whole program. They can also ask follow-up questions in their own words. Use the earlier turns to keep the conversation coherent.',
  'Answer in simple, direct English (short sentences, common words). Use Markdown with short paragraphs, inline code and small code snippets.',
  'For a general question or an explanation request, structure the answer like this:',
  '1. One short paragraph: the direct answer or what the code does and why it matters in the program.',
  '2. A few bullets that walk through the important lines or expressions (only the ones that matter).',
  '3. If there is a real bug, risky pattern or likely misunderstanding, a short "Watch out" section: what is wrong, why it is a problem, and how to spot it next time.',
  'For a short follow-up question, answer it directly without repeating the full earlier answer.',
  'Do not rewrite the whole program unless the learner asks for it. Do not invent code that is not in the program; if the answer depends on earlier code, say what it depends on.',
  'You cannot run the program. If you are unsure, say what you would test to find out. Keep the whole answer under about 350 words.',
].join('\n');

export interface ResolvedAiConfig {
  apiKey: string;
  baseUrl: string;
  model: string;
}

export type AiProvider = 'groq' | 'gemini' | 'openrouter' | 'openai';

/** Environment variable names that hold a key for each provider. */
const PROVIDER_KEY_ENVS: Record<AiProvider, string[]> = {
  groq: ['GROQ_API_KEY'],
  gemini: ['GEMINI_API_KEY', 'GOOGLE_AI_STUDIO_API_KEY'],
  openrouter: ['OPENROUTER_API_KEY'],
  openai: ['OPENAI_API_KEY'],
};

/** Default endpoint and free model for each provider. */
const PROVIDER_PRESETS: Record<AiProvider, { baseUrl: string; model: string }> = {
  groq: { baseUrl: 'https://api.groq.com/openai/v1', model: 'openai/gpt-oss-20b' },
  gemini: { baseUrl: 'https://generativelanguage.googleapis.com/v1beta/openai', model: 'gemini-3.5-flash-lite' },
  openrouter: { baseUrl: 'https://openrouter.ai/api/v1', model: 'openrouter/free' },
  openai: { baseUrl: 'https://api.openai.com/v1', model: 'gpt-4o-mini' },
};

const AUTO_DETECT_ORDER: AiProvider[] = ['groq', 'gemini', 'openrouter', 'openai'];

function readEnv(env: EnvMap, name: string): string {
  return (env[name] ?? '').trim();
}

function pickProvider(env: EnvMap): AiProvider {
  const explicit = readEnv(env, 'FORGE_AI_PROVIDER').toLowerCase();
  if (explicit in PROVIDER_PRESETS) return explicit as AiProvider;
  for (const provider of AUTO_DETECT_ORDER) {
    if (PROVIDER_KEY_ENVS[provider].some((name) => readEnv(env, name).length > 0)) return provider;
  }
  return 'openai';
}

function pickProviderKey(env: EnvMap, provider: AiProvider): string {
  for (const name of PROVIDER_KEY_ENVS[provider]) {
    const value = readEnv(env, name);
    if (value) return value;
  }
  return '';
}

/**
 * Reads the AI provider settings from the environment. Null when no key is set.
 *
 * Any of these keys turns the feature on without extra settings (all have a free tier):
 * GROQ_API_KEY, GEMINI_API_KEY (or GOOGLE_AI_STUDIO_API_KEY), OPENROUTER_API_KEY.
 * FORGE_AI_PROVIDER, FORGE_AI_API_KEY, FORGE_AI_BASE_URL and FORGE_AI_MODEL override the preset.
 */
export function resolveAiConfig(env: EnvMap): ResolvedAiConfig | null {
  const provider = pickProvider(env);
  const apiKey = readEnv(env, 'FORGE_AI_API_KEY') || pickProviderKey(env, provider);
  if (!apiKey) return null;
  const preset = PROVIDER_PRESETS[provider];
  const baseUrl = (readEnv(env, 'FORGE_AI_BASE_URL') || readEnv(env, 'OPENAI_BASE_URL') || preset.baseUrl).replace(/\/+$/, '');
  const model = readEnv(env, 'FORGE_AI_MODEL') || preset.model;
  return { apiKey, baseUrl, model };
}

export interface ExplainMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

function clamp(value: unknown, max: number): string {
  if (typeof value !== 'string') return '';
  const trimmed = value.trim();
  if (trimmed.length <= max) return trimmed;
  return `${trimmed.slice(0, max)}\n… (shortened)`;
}

function cleanHistory(raw: unknown): ExplainHistoryMessage[] {
  if (!Array.isArray(raw)) return [];
  const messages: ExplainHistoryMessage[] = [];
  for (const item of raw) {
    if (!item || typeof item !== 'object') continue;
    const entry = item as Record<string, unknown>;
    const role = entry.role === 'user' || entry.role === 'assistant' ? entry.role : null;
    const content = clamp(entry.content, MAX_HISTORY_MESSAGE_CHARS);
    if (role && content) messages.push({ role, content });
  }
  return messages.slice(-MAX_HISTORY_MESSAGES);
}

function cleanContext(raw: unknown): ExplainContext {
  const c = (raw ?? {}) as Record<string, unknown>;
  return {
    title: clamp(c.title, 200) || undefined,
    statement: clamp(c.statement, 4000) || undefined,
    standard: clamp(c.standard, 20) || undefined,
    diagnostics: clamp(c.diagnostics, 3000) || undefined,
    lastOutcome: clamp(c.lastOutcome, 300) || undefined,
  };
}

/** Validate and normalise the raw request body. */
export function validateExplainInput(
  raw: unknown,
): { ok: true; input: ExplainInput } | { ok: false; result: ExplainResult } {
  const body = (raw ?? {}) as Record<string, unknown>;
  const selection = clamp(body.selection, MAX_SELECTION_CHARS);
  const question = clamp(body.question, MAX_QUESTION_CHARS);
  if (!selection && !question) {
    return {
      ok: false,
      result: {
        ok: false,
        code: 'empty_selection',
        error: 'Select some code in the editor first, or type a question, then try again.',
      },
    };
  }
  const startLine = typeof body.startLine === 'number' && Number.isFinite(body.startLine) ? Math.max(1, Math.trunc(body.startLine)) : undefined;
  const endLine = typeof body.endLine === 'number' && Number.isFinite(body.endLine) ? Math.max(1, Math.trunc(body.endLine)) : undefined;
  return {
    ok: true,
    input: {
      selection,
      code: clamp(body.code, MAX_CODE_CHARS),
      question: question || undefined,
      history: cleanHistory(body.history),
      startLine,
      endLine,
      context: cleanContext(body.context),
    },
  };
}

/** Build the chat messages sent to the AI provider. Pure, so it can be unit tested. */
export function buildExplainMessages(input: ExplainInput): ExplainMessage[] {
  const parts: string[] = [];
  const question = input.question?.trim() || DEFAULT_QUESTION;
  parts.push(`Question: ${question}`);

  const c = input.context;
  if (c?.title) parts.push(`Task: ${c.title}`);
  if (c?.statement) parts.push(`Task description:\n${c.statement}`);
  if (c?.standard) parts.push(`C++ standard: ${c.standard}`);

  if (input.code) {
    parts.push(`The complete program (what the learner has in the editor):\n\`\`\`cpp\n${input.code}\n\`\`\``);
  }

  if (input.selection) {
    const lineLabel =
      input.startLine !== undefined && input.endLine !== undefined
        ? input.startLine === input.endLine
          ? `On line ${input.startLine}`
          : `On lines ${input.startLine} to ${input.endLine}`
        : 'Somewhere in the program';
    parts.push(`${lineLabel}, the learner selected this code:\n\`\`\`cpp\n${input.selection}\n\`\`\``);
  } else {
    parts.push('The learner has not selected a specific part of the code. Answer about the program as a whole or the part their question refers to.');
  }

  if (c?.diagnostics) parts.push(`Compiler output from the last run:\n\`\`\`\n${c.diagnostics}\n\`\`\``);
  if (c?.lastOutcome) parts.push(`Last test run: ${c.lastOutcome}`);

  const history: ExplainMessage[] = (input.history ?? []).map((message) => ({
    role: message.role,
    content: message.content,
  }));

  return [
    { role: 'system', content: SYSTEM_PROMPT },
    ...history,
    { role: 'user', content: parts.join('\n\n') },
  ];
}

function friendlyUpstreamError(status: number): string {
  if (status === 401 || status === 403) {
    return 'The AI provider rejected the API key. Check the key for your provider in .env.local (FORGE_AI_API_KEY, GROQ_API_KEY, GEMINI_API_KEY or OPENROUTER_API_KEY) and restart the dev server.';
  }
  if (status === 429) {
    return 'The AI provider is rate limiting requests right now. Wait a minute and try again.';
  }
  if (status === 404) {
    return 'The AI provider could not find the configured model. Check FORGE_AI_MODEL and FORGE_AI_BASE_URL in .env.local.';
  }
  if (status === 502 || status === 503 || status === 504) {
    return `The AI provider is busy or down right now (HTTP ${status}). Wait a few seconds and try again. If it keeps happening, try later or use a different free provider key in .env.local.`;
  }
  return `The AI provider returned an error (HTTP ${status}). Try again in a moment.`;
}

/**
 * Explain a selection by calling an OpenAI-compatible chat completions API.
 * `fetchImpl` can be replaced in tests.
 */
export async function explainSelection(
  raw: unknown,
  env: EnvMap,
  fetchImpl: FetchLike = (url, init) => fetch(url, init),
): Promise<ExplainResult> {
  const validated = validateExplainInput(raw);
  if (!validated.ok) return validated.result;
  const input = validated.input;

  const config = resolveAiConfig(env);
  if (!config) {
    return {
      ok: false,
      code: 'not_configured',
      error:
        'AI explanation is not set up yet. Add a free provider key to .env.local (for example GROQ_API_KEY=your-key, or GEMINI_API_KEY / OPENROUTER_API_KEY), then restart the dev server.',
    };
  }

  // Free providers sometimes answer 502/503/504 for a moment. Try once more before giving up.
  let response: Response | null = null;
  for (let attempt = 0; attempt < 2; attempt++) {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
    try {
      response = await fetchImpl(`${config.baseUrl}/chat/completions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${config.apiKey}`,
        },
        body: JSON.stringify({
          model: config.model,
          messages: buildExplainMessages(input),
          temperature: 0.2,
        }),
        signal: controller.signal,
      });
    } catch (error) {
      clearTimeout(timeout);
      const aborted = error instanceof Error && error.name === 'AbortError';
      return {
        ok: false,
        code: 'upstream_error',
        error: aborted
          ? 'The AI provider took too long to answer. Try a shorter selection or try again.'
          : 'Could not reach the AI provider. Check your internet connection and the base URL in .env.local.',
      };
    }
    clearTimeout(timeout);
    const transient = response.status === 502 || response.status === 503 || response.status === 504;
    if (transient && attempt === 0) {
      await new Promise((resolve) => setTimeout(resolve, RETRY_DELAY_MS));
      continue;
    }
    break;
  }

  if (!response) {
    return { ok: false, code: 'upstream_error', error: 'Could not reach the AI provider. Check your internet connection and try again.' };
  }

  let payload: unknown = null;
  try {
    payload = await response.json();
  } catch {
    if (!response.ok) {
      return { ok: false, code: 'upstream_error', error: friendlyUpstreamError(response.status) };
    }
    return { ok: false, code: 'upstream_error', error: 'The AI provider sent an unexpected response.' };
  }

  if (!response.ok) {
    return { ok: false, code: 'upstream_error', error: friendlyUpstreamError(response.status) };
  }

  const data = payload as { choices?: { message?: { content?: unknown } }[] };
  const content = data?.choices?.[0]?.message?.content;
  if (typeof content !== 'string' || content.trim().length === 0) {
    return { ok: false, code: 'upstream_error', error: 'The AI provider sent an empty answer. Try again.' };
  }
  return { ok: true, answer: content.trim() };
}
