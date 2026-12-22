import { beforeEach, describe, expect, it, vi } from 'vitest';

/**
 * The C++ intellisense providers are registration-only in Monaco. This test
 * mocks the `monaco-editor` module, captures the registered providers and
 * calls them with a small fake text model.
 */

const captured: {
  completion?: {
    triggerCharacters?: string[];
    provideCompletionItems: (model: unknown, position: unknown) => { suggestions: { label: string; insertText?: string; kind?: number }[] } | null;
  };
  hover?: { provideHover: (model: unknown, position: unknown) => { contents: { value: string }[] } | null };
  signature?: {
    signatureHelpTriggerCharacters?: string[];
    provideSignatureHelp: (model: unknown, position: unknown) => { value: { signatures: unknown[]; activeParameter: number } } | null;
  };
} = {};

vi.mock('monaco-editor', () => {
  class Range {
    constructor(
      public startLineNumber: number,
      public startColumn: number,
      public endLineNumber: number,
      public endColumn: number,
    ) {}
  }
  return {
    Range,
    languages: {
      CompletionItemKind: { Keyword: 0, Class: 1, Function: 2, Method: 3, Snippet: 4 },
      CompletionItemInsertTextRule: { InsertAsSnippet: 4 },
      registerCompletionItemProvider: (_lang: string, provider: typeof captured.completion) => {
        captured.completion = provider;
      },
      registerHoverProvider: (_lang: string, provider: typeof captured.hover) => {
        captured.hover = provider;
      },
      registerSignatureHelpProvider: (_lang: string, provider: typeof captured.signature) => {
        captured.signature = provider;
      },
    },
  };
});

function fakeModel(lineText: string) {
  return {
    getLineContent: () => lineText,
    getWordUntilPosition: (position: { column: number }) => {
      const before = lineText.slice(0, position.column - 1);
      const match = /([A-Za-z_][A-Za-z0-9_]*)?$/.exec(before);
      const word = match?.[1] ?? '';
      return { word, startColumn: position.column - word.length, endColumn: position.column };
    },
    getWordAtPosition: (position: { lineNumber: number; column: number }) => {
      const word = /[A-Za-z_][A-Za-z0-9_]*/g;
      let m: RegExpExecArray | null;
      while ((m = word.exec(lineText))) {
        const start = m.index + 1;
        const end = m.index + m[0].length;
        if (position.column >= start && position.column <= end + 1) {
          return { word: m[0], startColumn: start, endColumn: end };
        }
      }
      return null;
    },
  };
}

beforeEach(async () => {
  const mod = await import('@/lib/cppIntellisense');
  mod.registerCppIntellisense();
});

describe('C++ intellisense', () => {
  it('registers completion, hover and signature providers for cpp', () => {
    expect(captured.completion).toBeDefined();
    expect(captured.hover).toBeDefined();
    expect(captured.signature).toBeDefined();
    expect(captured.completion?.triggerCharacters).toEqual(expect.arrayContaining(['.', '>', ':']));
    expect(captured.signature?.signatureHelpTriggerCharacters).toEqual(expect.arrayContaining(['(', ',']));
  });

  it('offers container methods after a dot or arrow', () => {
    const model = fakeModel('    v.');
    const result = captured.completion?.provideCompletionItems(model, { lineNumber: 1, column: 7 });
    const labels = result?.suggestions.map((s) => s.label) ?? [];
    expect(labels).toContain('push_back');
    expect(labels).toContain('size');
    expect(labels).toContain('begin');
  });

  it('offers keywords, std types, functions and snippets in normal code', () => {
    const model = fakeModel('    std::sor');
    const result = captured.completion?.provideCompletionItems(model, { lineNumber: 1, column: 13 });
    const labels = result?.suggestions.map((s) => s.label) ?? [];
    expect(labels).toContain('sort');
    expect(labels).toContain('vector');
    expect(labels).toContain('for');
    expect(labels.some((l) => l.toLowerCase().includes('for'))).toBe(true);
  });

  it('does not double the std:: prefix when completing inside the std namespace', () => {
    const typed = fakeModel('    std::setp');
    const result = captured.completion?.provideCompletionItems(typed, { lineNumber: 1, column: 14 });
    const setprecision = result?.suggestions.find((s) => s.label === 'setprecision');
    expect(setprecision).toBeDefined();
    expect(setprecision?.insertText).toBe('setprecision');
  });

  it('shows hover docs for standard names', () => {
    const model = fakeModel('std::vector<int> v;');
    const hover = captured.hover?.provideHover(model, { lineNumber: 1, column: 8 });
    expect(hover, 'hover for vector should exist').not.toBeNull();
    expect(hover?.contents[0]?.value).toContain('vector');
  });

  it('shows signature help and tracks the active parameter', () => {
    const first = captured.signature?.provideSignatureHelp(fakeModel('    std::sort('), { lineNumber: 1, column: 15 });
    expect(first?.value.signatures.length).toBeGreaterThan(0);
    expect(first?.value.activeParameter).toBe(0);

    const second = captured.signature?.provideSignatureHelp(fakeModel('    std::sort(a, '), { lineNumber: 1, column: 18 });
    expect(second?.value.activeParameter).toBe(1);
  });

  it('does not offer signature help for unknown functions', () => {
    const result = captured.signature?.provideSignatureHelp(fakeModel('    myFunction('), { lineNumber: 1, column: 16 });
    expect(result).toBeNull();
  });
});
