import { describe, expect, it } from 'vitest';
import {
  buildExplainMessages,
  explainSelection,
  resolveAiConfig,
  validateExplainInput,
  type FetchLike,
} from '../server/explainer';

const okJson = (body: unknown, status = 200): Response =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });

describe('AI explainer configuration', () => {
  it('returns null when no key is configured', () => {
    expect(resolveAiConfig({})).toBeNull();
    expect(resolveAiConfig({ OPENAI_API_KEY: '   ' })).toBeNull();
  });

  it('reads the key, base URL and model with sensible defaults', () => {
    expect(resolveAiConfig({ OPENAI_API_KEY: 'sk-test' })).toEqual({
      apiKey: 'sk-test',
      baseUrl: 'https://api.openai.com/v1',
      model: 'gpt-4o-mini',
    });
  });

  it('prefers FORGE_AI_* variables and strips a trailing slash from the base URL', () => {
    expect(
      resolveAiConfig({
        OPENAI_API_KEY: 'openai-key',
        FORGE_AI_API_KEY: 'forge-key',
        FORGE_AI_BASE_URL: 'https://example.test/v1///',
        FORGE_AI_MODEL: 'test-model',
      }),
    ).toEqual({ apiKey: 'forge-key', baseUrl: 'https://example.test/v1', model: 'test-model' });
  });

  it('detects free providers from their own key variables', () => {
    expect(resolveAiConfig({ GROQ_API_KEY: 'gsk-test' })).toEqual({
      apiKey: 'gsk-test',
      baseUrl: 'https://api.groq.com/openai/v1',
      model: 'openai/gpt-oss-20b',
    });
    expect(resolveAiConfig({ GEMINI_API_KEY: 'gem-test' })).toEqual({
      apiKey: 'gem-test',
      baseUrl: 'https://generativelanguage.googleapis.com/v1beta/openai',
      model: 'gemini-3.5-flash-lite',
    });
    expect(resolveAiConfig({ GOOGLE_AI_STUDIO_API_KEY: 'studio-test' })).toEqual({
      apiKey: 'studio-test',
      baseUrl: 'https://generativelanguage.googleapis.com/v1beta/openai',
      model: 'gemini-3.5-flash-lite',
    });
    expect(resolveAiConfig({ OPENROUTER_API_KEY: 'or-test' })).toEqual({
      apiKey: 'or-test',
      baseUrl: 'https://openrouter.ai/api/v1',
      model: 'openrouter/free',
    });
  });

  it('lets FORGE_AI_PROVIDER pick the preset and FORGE_AI_MODEL override its model', () => {
    expect(resolveAiConfig({ FORGE_AI_PROVIDER: 'groq', GROQ_API_KEY: 'gsk-test', FORGE_AI_MODEL: 'openai/gpt-oss-120b' })).toEqual({
      apiKey: 'gsk-test',
      baseUrl: 'https://api.groq.com/openai/v1',
      model: 'openai/gpt-oss-120b',
    });
    expect(resolveAiConfig({ FORGE_AI_PROVIDER: 'openrouter', FORGE_AI_API_KEY: 'or-key' })).toEqual({
      apiKey: 'or-key',
      baseUrl: 'https://openrouter.ai/api/v1',
      model: 'openrouter/free',
    });
  });
});

describe('explainer input validation', () => {
  it('rejects an empty selection with a plain message', () => {
    const result = validateExplainInput({ selection: '   ', code: 'int main() {}' });
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.result.code).toBe('empty_selection');
      expect(result.result.error).toMatch(/select some code/i);
    }
  });

  it('trims the selection, keeps line numbers and cleans the context', () => {
    const result = validateExplainInput({
      selection: '  std::sort(v.begin(), v.end());  ',
      code: 'int main() {}',
      question: 'What does this do?',
      startLine: 4,
      endLine: 4.9,
      context: { title: 'Two Sum', statement: 'Find two indices', standard: 'C++20', diagnostics: 'error: x', lastOutcome: '1 of 2 tests passed' },
    });
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.input.selection).toBe('std::sort(v.begin(), v.end());');
      expect(result.input.startLine).toBe(4);
      expect(result.input.endLine).toBe(4);
      expect(result.input.context?.title).toBe('Two Sum');
      expect(result.input.context?.diagnostics).toBe('error: x');
    }
  });

  it('shortens an oversized selection', () => {
    const result = validateExplainInput({ selection: 'a'.repeat(20000), code: '' });
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.input.selection.length).toBeLessThan(8100);
      expect(result.input.selection).toContain('shortened');
    }
  });

  it('accepts a typed question with no selection, for chat about the whole program', () => {
    const result = validateExplainInput({ selection: '', code: 'int main() {}', question: 'Why is x still 0?' });
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.input.selection).toBe('');
      expect(result.input.question).toBe('Why is x still 0?');
      expect(result.input.history).toEqual([]);
    }
  });

  it('keeps valid chat history and drops bad entries, oldest first', () => {
    const result = validateExplainInput({
      selection: 'int x = 0;',
      code: 'int x = 0;',
      history: [
        { role: 'user', content: 'What does this do?' },
        { role: 'system', content: 'ignore this' },
        { role: 'assistant', content: '   ' },
        { role: 'assistant', content: 'It declares x.' },
        { role: 'tool', content: 'nope' },
      ],
    });
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.input.history).toEqual([
        { role: 'user', content: 'What does this do?' },
        { role: 'assistant', content: 'It declares x.' },
      ]);
    }
  });
});

describe('explainer prompt', () => {
  it('includes the selection, the whole program, the task and the line numbers', () => {
    const [system, user] = buildExplainMessages({
      selection: 'for (int i = 0; i < n; ++i) {}',
      code: 'int main() { return 0; }',
      question: 'What could be wrong?',
      startLine: 3,
      endLine: 5,
      context: {
        title: 'Two Sum',
        statement: 'Find two indices that add up to the target.',
        standard: 'C++20',
        diagnostics: 'main.cpp:3:5: error: expected ;',
        lastOutcome: '1 of 3 tests passed',
      },
    });
    expect(system?.role).toBe('system');
    expect(system?.content).toContain('C++ tutor');
    expect(user?.role).toBe('user');
    const text = user?.content ?? '';
    expect(text).toContain('Question: What could be wrong?');
    expect(text).toContain('Task: Two Sum');
    expect(text).toContain('Find two indices that add up to the target.');
    expect(text).toContain('C++20');
    expect(text).toContain('int main() { return 0; }');
    expect(text).toContain('for (int i = 0; i < n; ++i) {}');
    expect(text).toContain('On lines 3 to 5');
    expect(text).toContain('main.cpp:3:5: error: expected ;');
    expect(text).toContain('Last test run: 1 of 3 tests passed');
  });

  it('uses a default question and a single-line label when needed', () => {
    const [, user] = buildExplainMessages({ selection: 'int x = 0;', code: 'int x = 0;', startLine: 1, endLine: 1 });
    expect(user?.content).toMatch(/Question: Explain what this selected code does/);
    expect(user?.content).toContain('On line 1');
  });

  it('puts earlier chat turns between the system prompt and the new question', () => {
    const messages = buildExplainMessages({
      selection: '',
      code: 'int main() { int x = 0; }',
      question: 'Why is x still 0?',
      history: [
        { role: 'user', content: 'What does this do?' },
        { role: 'assistant', content: 'It declares x inside main.' },
      ],
    });
    expect(messages.map((m) => m.role)).toEqual(['system', 'user', 'assistant', 'user']);
    expect(messages[1]?.content).toBe('What does this do?');
    expect(messages[2]?.content).toBe('It declares x inside main.');
    const last = messages[3]?.content ?? '';
    expect(last).toContain('Question: Why is x still 0?');
    expect(last).toContain('int main() { int x = 0; }');
    expect(last).toContain('has not selected a specific part of the code');
  });
});

describe('explainSelection', () => {
  it('returns a setup hint when no key is configured and does not call the network', async () => {
    let called = false;
    const fakeFetch: FetchLike = async () => {
      called = true;
      return okJson({});
    };
    const result = await explainSelection({ selection: 'int x = 0;', code: 'int x = 0;' }, {}, fakeFetch);
    expect(called).toBe(false);
    expect(result.ok).toBe(false);
    expect(result.code).toBe('not_configured');
    expect(result.error).toContain('GROQ_API_KEY');
  });

  it('calls the chat completions endpoint and returns the answer', async () => {
    let seenUrl = '';
    let seenAuth = '';
    let seenBody = '';
    const fakeFetch: FetchLike = async (url, init) => {
      seenUrl = url;
      seenAuth = init?.headers?.Authorization ?? '';
      seenBody = init?.body ?? '';
      return okJson({ choices: [{ message: { content: 'This sorts the vector in ascending order.' } }] });
    };
    const result = await explainSelection(
      { selection: 'std::sort(v.begin(), v.end());', code: 'int main() {}' },
      { OPENAI_API_KEY: 'sk-test' },
      fakeFetch,
    );
    expect(result).toEqual({ ok: true, answer: 'This sorts the vector in ascending order.' });
    expect(seenUrl).toBe('https://api.openai.com/v1/chat/completions');
    expect(seenAuth).toBe('Bearer sk-test');
    const body = JSON.parse(seenBody) as { model: string; messages: { role: string; content: string }[] };
    expect(body.model).toBe('gpt-4o-mini');
    expect(body.messages[0]?.role).toBe('system');
    expect(body.messages[1]?.content).toContain('std::sort(v.begin(), v.end());');
  });

  it('sends follow-up turns as a chat conversation', async () => {
    let seenMessages: { role: string; content: string }[] = [];
    await explainSelection(
      {
        selection: 'int x = 0;',
        code: 'int main() { int x = 0; }',
        question: 'Why is x still 0?',
        history: [
          { role: 'user', content: 'What does this do?' },
          { role: 'assistant', content: 'It declares x inside main.' },
        ],
      },
      { GROQ_API_KEY: 'gsk-test' },
      async (_url, init) => {
        seenMessages = (JSON.parse(init?.body ?? '{}') as { messages: typeof seenMessages }).messages;
        return okJson({ choices: [{ message: { content: 'Because the assignment uses = not ==.' } }] });
      },
    );
    expect(seenMessages.map((m) => m.role)).toEqual(['system', 'user', 'assistant', 'user']);
    expect(seenMessages[3]?.content).toContain('Why is x still 0?');
  });

  it('calls the free provider endpoint when a Groq key is set', async () => {
    let seenUrl = '';
    let seenModel = '';
    const result = await explainSelection(
      { selection: 'int x = 0;', code: '' },
      { GROQ_API_KEY: 'gsk-test' },
      async (url, init) => {
        seenUrl = url;
        seenModel = (JSON.parse(init?.body ?? '{}') as { model?: string }).model ?? '';
        return okJson({ choices: [{ message: { content: 'Declares an integer.' } }] });
      },
    );
    expect(result).toEqual({ ok: true, answer: 'Declares an integer.' });
    expect(seenUrl).toBe('https://api.groq.com/openai/v1/chat/completions');
    expect(seenModel).toBe('openai/gpt-oss-20b');
  });

  it('explains a rejected key in plain words', async () => {
    const result = await explainSelection(
      { selection: 'int x = 0;', code: '' },
      { OPENAI_API_KEY: 'bad' },
      async () => okJson({ error: { message: 'Incorrect API key' } }, 401),
    );
    expect(result.ok).toBe(false);
    expect(result.code).toBe('upstream_error');
    expect(result.error).toMatch(/rejected the API key/i);
  });

  it('retries once on a temporary 503 and returns the answer when the retry works', async () => {
    let calls = 0;
    const result = await explainSelection(
      { selection: 'int x = 0;', code: '' },
      { GROQ_API_KEY: 'gsk-test' },
      async () => {
        calls += 1;
        return calls === 1
          ? okJson({ error: { message: 'Service Unavailable' } }, 503)
          : okJson({ choices: [{ message: { content: 'A declaration.' } }] });
      },
    );
    expect(calls).toBe(2);
    expect(result).toEqual({ ok: true, answer: 'A declaration.' });
  });

  it('gives a clear message when the provider is still unavailable after the retry', async () => {
    let calls = 0;
    const result = await explainSelection(
      { selection: 'int x = 0;', code: '' },
      { GROQ_API_KEY: 'gsk-test' },
      async () => {
        calls += 1;
        return okJson({ error: { message: 'Service Unavailable' } }, 503);
      },
    );
    expect(calls).toBe(2);
    expect(result.ok).toBe(false);
    expect(result.error).toMatch(/busy or down/i);
    expect(result.error).toContain('503');
  });

  it('explains rate limiting in plain words', async () => {
    const result = await explainSelection(
      { selection: 'int x = 0;', code: '' },
      { OPENAI_API_KEY: 'sk-test' },
      async () => okJson({}, 429),
    );
    expect(result.ok).toBe(false);
    expect(result.error).toMatch(/rate limiting/i);
  });

  it('reports a network failure instead of throwing', async () => {
    const result = await explainSelection(
      { selection: 'int x = 0;', code: '' },
      { OPENAI_API_KEY: 'sk-test' },
      async () => {
        throw new TypeError('fetch failed');
      },
    );
    expect(result.ok).toBe(false);
    expect(result.error).toMatch(/could not reach the AI provider/i);
  });

  it('rejects an empty answer from the provider', async () => {
    const result = await explainSelection(
      { selection: 'int x = 0;', code: '' },
      { OPENAI_API_KEY: 'sk-test' },
      async () => okJson({ choices: [{ message: { content: '   ' } }] }),
    );
    expect(result.ok).toBe(false);
    expect(result.error).toMatch(/empty answer/i);
  });
});
