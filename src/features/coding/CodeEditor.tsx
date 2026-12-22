import { useEffect, useRef } from 'react';
import Editor, { type OnMount } from '@monaco-editor/react';
import type { editor } from 'monaco-editor';
import {
  applyMarkers,
  EDITOR_THEME_BACKGROUND,
  ensureEditorThemes,
  resolveEditorTheme,
  type EditorMarker,
} from '@/lib/monaco';
import { registerCppIntellisense } from '@/lib/cppIntellisense';
import { useForgeStore } from '@/stores/forgeStore';
import { cn } from '@/lib/utils';

export interface CodeEditorProps {
  value: string;
  onChange: (value: string) => void;
  onRun?: () => void;
  onSubmit?: () => void;
  /** Called when the highlighted code changes; null when the selection is empty. */
  onSelectionChange?: (selection: { text: string; startLine: number; endLine: number } | null) => void;
  /** Called for Ctrl/Cmd+Shift+E, the "Explain selection" shortcut. */
  onExplain?: () => void;
  markers?: EditorMarker[];
  /** CSS height of the editor wrapper, e.g. "320px" or "100%". */
  height?: string | number;
  readOnly?: boolean;
  ariaLabel?: string;
  className?: string;
}

/**
 * Monaco editor configured as a lightweight C++ IDE:
 * local bundle, Forge themes, font size from settings, compiler markers,
 * and Cmd/Ctrl+Enter (run) / Cmd/Ctrl+Shift+Enter (submit).
 */
export function CodeEditor({
  value,
  onChange,
  onRun,
  onSubmit,
  onSelectionChange,
  onExplain,
  markers = [],
  height = 320,
  readOnly = false,
  ariaLabel = 'C++ code editor',
  className,
}: CodeEditorProps) {
  const fontSize = useForgeStore((s) => s.settings.editorFontSize);
  const appTheme = useForgeStore((s) => s.settings.theme);
  const editorTheme = useForgeStore((s) => s.settings.editorTheme);
  const theme = resolveEditorTheme(appTheme, editorTheme);
  const background = EDITOR_THEME_BACKGROUND[theme];
  const editorRef = useRef<editor.IStandaloneCodeEditor | null>(null);
  const runRef = useRef(onRun);
  const submitRef = useRef(onSubmit);
  const changeRef = useRef(onChange);
  const selectionRef = useRef(onSelectionChange);
  const explainRef = useRef(onExplain);
  runRef.current = onRun;
  submitRef.current = onSubmit;
  changeRef.current = onChange;
  selectionRef.current = onSelectionChange;
  explainRef.current = onExplain;

  const handleMount: OnMount = (instance, monaco) => {
    registerCppIntellisense();
    editorRef.current = instance;
    instance.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.Enter, () => runRef.current?.());
    instance.addCommand(
      monaco.KeyMod.CtrlCmd | monaco.KeyMod.Shift | monaco.KeyCode.Enter,
      () => submitRef.current?.(),
    );
    instance.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyMod.Shift | monaco.KeyCode.KeyE, () =>
      explainRef.current?.(),
    );
    const reportSelection = () => {
      const model = instance.getModel();
      const sel = instance.getSelection();
      if (!model || !sel || sel.isEmpty()) {
        selectionRef.current?.(null);
        return;
      }
      selectionRef.current?.({
        text: model.getValueInRange(sel),
        startLine: sel.startLineNumber,
        endLine: sel.endLineNumber,
      });
    };
    instance.onDidChangeCursorSelection(reportSelection);
    reportSelection();
    applyMarkers(instance, markers);
  };

  useEffect(() => {
    applyMarkers(editorRef.current, markers);
    // Re-apply when the document changes (markers attach to the model).
  }, [markers, value]);

  return (
    <div
      className={cn('relative overflow-hidden', className)}
      style={{ height, background }}
      data-testid="code-editor"
    >
      <Editor
        height="100%"
        defaultLanguage="cpp"
        language="cpp"
        value={value}
        theme={theme}
        beforeMount={() => {
          ensureEditorThemes();
          registerCppIntellisense();
        }}
        onMount={handleMount}
        onChange={(next) => changeRef.current(next ?? '')}
        loading={
          <div className="flex h-full items-center justify-center gap-2 text-xs text-mist-500">
            <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-cyan-400/30 border-t-cyan-400" />
            Loading editor…
          </div>
        }
        options={{
          readOnly,
          fontSize,
          fontFamily: "'JetBrains Mono Variable', 'JetBrains Mono', ui-monospace, monospace",
          fontLigatures: true,
          lineNumbers: 'on',
          lineNumbersMinChars: 3,
          minimap: { enabled: false },
          scrollBeyondLastLine: false,
          smoothScrolling: true,
          cursorBlinking: 'smooth',
          cursorSmoothCaretAnimation: 'on',
          padding: { top: 14, bottom: 14 },
          tabSize: 4,
          insertSpaces: true,
          automaticLayout: true,
          bracketPairColorization: { enabled: true },
          guides: { bracketPairs: true, indentation: true },
          renderLineHighlight: 'all',
          scrollbar: { verticalScrollbarSize: 10, horizontalScrollbarSize: 10, useShadows: false },
          fixedOverflowWidgets: true,
          stickyScroll: { enabled: false },
          wordBasedSuggestions: 'off',
          quickSuggestions: { other: true, comments: false, strings: false },
          suggestOnTriggerCharacters: true,
          snippetSuggestions: 'top',
          tabCompletion: 'on',
          acceptSuggestionOnEnter: 'on',
          parameterHints: { enabled: true, cycle: true },
          suggest: {
            snippetsPreventQuickSuggestions: false,
            showStatusBar: false,
            preview: true,
            shareSuggestSelections: false,
          },
          accessibilitySupport: 'auto',
          ariaLabel,
        }}
      />
    </div>
  );
}
