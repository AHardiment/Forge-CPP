import * as monaco from 'monaco-editor';
import EditorWorker from 'monaco-editor/editor/editor.worker?worker';
import { loader } from '@monaco-editor/react';
import { registerCppIntellisense } from './cppIntellisense';

/** Bundle Monaco locally (no CDN) and wire the editor worker. */
(self as unknown as { MonacoEnvironment: { getWorker: () => Worker } }).MonacoEnvironment = {
  getWorker: () => new EditorWorker(),
};

loader.config({ monaco });

export type EditorThemeId = 'forge-dark' | 'forge-light' | 'midnight' | 'graphite';

export const EDITOR_THEMES: { id: EditorThemeId; label: string; description: string }[] = [
  { id: 'forge-dark', label: 'Forge Dark', description: 'Charcoal with electric cyan keywords.' },
  { id: 'forge-light', label: 'Forge Light', description: 'Soft paper background with deep blue keywords.' },
  { id: 'midnight', label: 'Midnight', description: 'Deep navy with violet and lime accents.' },
  { id: 'graphite', label: 'Graphite', description: 'Low-colour neutral theme for long sessions.' },
];

/** Background colour of each editor theme, used while Monaco loads and behind it. */
export const EDITOR_THEME_BACKGROUND: Record<EditorThemeId, string> = {
  'forge-dark': '#0b0f18',
  'forge-light': '#f6f7f9',
  midnight: '#0a1024',
  graphite: '#14161a',
};

/** The editor theme to show for the current app theme and chosen editor theme. */
export function resolveEditorTheme(appTheme: 'dark' | 'light', editorTheme: EditorThemeId): EditorThemeId {
  if (appTheme === 'light' && editorTheme === 'forge-dark') return 'forge-light';
  if (appTheme === 'dark' && editorTheme === 'forge-light') return 'forge-dark';
  return editorTheme;
}

let themesReady = false;

const THEME_DEFINITIONS: Record<EditorThemeId, monaco.editor.IStandaloneThemeData> = {
  'forge-dark': {
    base: 'vs-dark',
    inherit: true,
    rules: [
      { token: 'comment', foreground: '5b6b82', fontStyle: 'italic' },
      { token: 'keyword', foreground: '4de6f2' },
      { token: 'keyword.control', foreground: '4de6f2' },
      { token: 'string', foreground: 'bff257' },
      { token: 'number', foreground: 'fbbf24' },
      { token: 'type', foreground: 'c4b5fd' },
      { token: 'type.identifier', foreground: 'c4b5fd' },
      { token: 'identifier', foreground: 'e8ecf4' },
      { token: 'delimiter', foreground: '8591a8' },
      { token: 'operator', foreground: 'aab4c8' },
      { token: 'predefined', foreground: 'c4b5fd' },
    ],
    colors: {
      'editor.background': '#0b0f18',
      'editor.foreground': '#e8ecf4',
      'editorLineNumber.foreground': '#3b465c',
      'editorLineNumber.activeForeground': '#7deef8',
      'editor.lineHighlightBackground': '#111827',
      'editor.selectionBackground': '#1e4b5b',
      'editor.inactiveSelectionBackground': '#16313c',
      'editorCursor.foreground': '#4de6f2',
      'editorIndentGuide.background1': '#1b2333',
      'editorIndentGuide.activeBackground1': '#2f3d57',
      'editorBracketMatch.background': '#133543',
      'editorBracketMatch.border': '#22d3ee',
      'editorWidget.background': '#0f1420',
      'editorWidget.border': '#222b3f',
      'editorSuggestWidget.background': '#0f1420',
      'editorSuggestWidget.foreground': '#e8ecf4',
      'editorSuggestWidget.selectedForeground': '#f4f7fb',
      'editorSuggestWidget.selectedIconForeground': '#4de6f2',
      'editorSuggestWidget.highlightForeground': '#4de6f2',
      'editorSuggestWidget.focusHighlightForeground': '#7deef8',
      'scrollbarSlider.background': '#ffffff14',
      'scrollbarSlider.hoverBackground': '#ffffff26',
    },
  },
  'forge-light': {
    base: 'vs',
    inherit: true,
    rules: [
      { token: 'comment', foreground: '7a8699', fontStyle: 'italic' },
      { token: 'keyword', foreground: '0e5fb8' },
      { token: 'keyword.control', foreground: '0e5fb8' },
      { token: 'string', foreground: '16794a' },
      { token: 'number', foreground: 'a15c07' },
      { token: 'type', foreground: '6d3fc4' },
      { token: 'type.identifier', foreground: '6d3fc4' },
      { token: 'identifier', foreground: '1c2432' },
      { token: 'delimiter', foreground: '5a6577' },
      { token: 'operator', foreground: '3c4657' },
      { token: 'predefined', foreground: '6d3fc4' },
    ],
    colors: {
      'editor.background': '#f6f7f9',
      'editor.foreground': '#1c2432',
      'editorLineNumber.foreground': '#9aa4b4',
      'editorLineNumber.activeForeground': '#0e5fb8',
      'editor.lineHighlightBackground': '#eceff3',
      'editor.selectionBackground': '#c9e2f8',
      'editor.inactiveSelectionBackground': '#dde9f4',
      'editorCursor.foreground': '#0e5fb8',
      'editorIndentGuide.background1': '#e1e5ec',
      'editorIndentGuide.activeBackground1': '#b7c0ce',
      'editorBracketMatch.background': '#d6e8f8',
      'editorBracketMatch.border': '#0e5fb8',
      'editorWidget.background': '#ffffff',
      'editorWidget.border': '#d5dae2',
      'editorSuggestWidget.background': '#ffffff',
      'editorSuggestWidget.border': '#d5dae2',
      'editorSuggestWidget.foreground': '#1c2432',
      'editorSuggestWidget.selectedBackground': '#e6f0fa',
      'editorSuggestWidget.selectedForeground': '#1c2432',
      'editorSuggestWidget.selectedIconForeground': '#0e5fb8',
      'editorSuggestWidget.highlightForeground': '#0e5fb8',
      'editorSuggestWidget.focusHighlightForeground': '#0e5fb8',
      'editorSuggestWidget.focusOutline': '#0e5fb8',
      'editorHoverWidget.background': '#ffffff',
      'editorHoverWidget.foreground': '#1c2432',
      'editorWidget.foreground': '#1c2432',
      'editorHoverWidget.border': '#d5dae2',
      'scrollbarSlider.background': '#1c243214',
      'scrollbarSlider.hoverBackground': '#1c243226',
    },
  },
  midnight: {
    base: 'vs-dark',
    inherit: true,
    rules: [
      { token: 'comment', foreground: '60708f', fontStyle: 'italic' },
      { token: 'keyword', foreground: 'a78bfa' },
      { token: 'string', foreground: '7deef8' },
      { token: 'number', foreground: 'fcd34d' },
      { token: 'type', foreground: 'bff257' },
      { token: 'type.identifier', foreground: 'bff257' },
      { token: 'identifier', foreground: 'e8ecf4' },
    ],
    colors: {
      'editor.background': '#0a1024',
      'editor.foreground': '#e8ecf4',
      'editorLineNumber.foreground': '#3a4566',
      'editorLineNumber.activeForeground': '#a78bfa',
      'editor.lineHighlightBackground': '#101a36',
      'editor.selectionBackground': '#2a2f63',
      'editorCursor.foreground': '#a78bfa',
      'editorBracketMatch.background': '#27306a',
      'editorBracketMatch.border': '#a78bfa',
    },
  },
  graphite: {
    base: 'vs-dark',
    inherit: true,
    rules: [
      { token: 'comment', foreground: '6b7280', fontStyle: 'italic' },
      { token: 'keyword', foreground: 'd1d5db' },
      { token: 'string', foreground: '9ca3af' },
      { token: 'number', foreground: 'd1d5db' },
      { token: 'type', foreground: 'e5e7eb' },
      { token: 'identifier', foreground: 'e5e7eb' },
    ],
    colors: {
      'editor.background': '#14161a',
      'editor.foreground': '#e5e7eb',
      'editorLineNumber.foreground': '#4b5563',
      'editorLineNumber.activeForeground': '#e5e7eb',
      'editor.lineHighlightBackground': '#1b1e24',
      'editor.selectionBackground': '#333a45',
      'editorCursor.foreground': '#e5e7eb',
      'editorBracketMatch.background': '#2a3038',
      'editorBracketMatch.border': '#9ca3af',
    },
  },
};

export function ensureEditorThemes(): void {
  if (themesReady) return;
  for (const id of Object.keys(THEME_DEFINITIONS) as EditorThemeId[]) {
    monaco.editor.defineTheme(id, THEME_DEFINITIONS[id]);
  }
  registerCppIntellisense();
  themesReady = true;
}

/** Marker payload set on the editor model to underline compiler errors. */
export interface EditorMarker {
  line: number;
  column?: number;
  severity: 'error' | 'warning';
  message: string;
}

export function applyMarkers(editor: monaco.editor.IStandaloneCodeEditor | null, markers: EditorMarker[]): void {
  if (!editor) return;
  const model = editor.getModel();
  if (!model) return;
  monaco.editor.setModelMarkers(
    model,
    'forge',
    markers.map((m) => ({
      severity: m.severity === 'warning' ? monaco.MarkerSeverity.Warning : monaco.MarkerSeverity.Error,
      message: m.message,
      startLineNumber: m.line,
      startColumn: m.column ?? 1,
      endLineNumber: m.line,
      endColumn: model.getLineMaxColumn(Math.min(Math.max(m.line, 1), model.getLineCount())),
    })),
  );
}
