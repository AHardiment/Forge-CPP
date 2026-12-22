import { useCallback, useEffect, useId, useRef, useState } from 'react';
import { Textarea } from '@/components/ui/inputs';
import { useForgeStore } from '@/stores/forgeStore';
import { cn } from '@/lib/utils';

export interface NoteEditorProps {
  /** Stable key for the note, e.g. "lesson:m1-what-is-cpp" or "problem:two-sum". */
  noteKey: string;
  label?: string;
  placeholder?: string;
  rows?: number;
  className?: string;
}

const SAVE_DELAY_MS = 500;

/**
 * Short private note attached to a lesson or problem. Saved locally with the
 * rest of progress (debounced) under `notes[noteKey]`.
 */
export function NoteEditor({
  noteKey,
  label = 'Your notes',
  placeholder = 'Write what you want to remember…',
  rows = 3,
  className,
}: NoteEditorProps) {
  const id = useId();
  const [text, setText] = useState(() => useForgeStore.getState().notes[noteKey] ?? '');
  const [saved, setSaved] = useState(false);

  const pendingRef = useRef<{ key: string; text: string } | null>(null);
  const saveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const savedTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const keyRef = useRef(noteKey);
  keyRef.current = noteKey;

  /** Write any pending text to the store immediately, under the key it was typed for. */
  const flush = useCallback(() => {
    if (saveTimerRef.current) {
      clearTimeout(saveTimerRef.current);
      saveTimerRef.current = null;
    }
    const pending = pendingRef.current;
    if (!pending) return;
    pendingRef.current = null;
    useForgeStore.getState().setNote(pending.key, pending.text);
    // Only show the hint if the learner is still looking at the same note.
    if (pending.key === keyRef.current) {
      setSaved(true);
      if (savedTimerRef.current) clearTimeout(savedTimerRef.current);
      savedTimerRef.current = setTimeout(() => setSaved(false), 1800);
    }
  }, []);

  // Switching to another lesson or problem: finish the previous note, then load the new one.
  useEffect(() => {
    flush();
    setText(useForgeStore.getState().notes[noteKey] ?? '');
    setSaved(false);
  }, [noteKey, flush]);

  // Leaving the page or unmounting: do not lose the last few characters.
  useEffect(() => {
    return () => {
      if (saveTimerRef.current) {
        clearTimeout(saveTimerRef.current);
        saveTimerRef.current = null;
      }
      const pending = pendingRef.current;
      pendingRef.current = null;
      if (pending) useForgeStore.getState().setNote(pending.key, pending.text);
      if (savedTimerRef.current) clearTimeout(savedTimerRef.current);
    };
  }, []);

  const handleChange = (value: string) => {
    setText(value);
    setSaved(false);
    pendingRef.current = { key: noteKey, text: value };
    if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    saveTimerRef.current = setTimeout(flush, SAVE_DELAY_MS);
  };

  const handleClear = () => {
    if (saveTimerRef.current) {
      clearTimeout(saveTimerRef.current);
      saveTimerRef.current = null;
    }
    pendingRef.current = null;
    setText('');
    setSaved(false);
    useForgeStore.getState().removeNote(noteKey);
  };

  return (
    <div className={cn('space-y-1.5', className)}>
      <div className="flex items-center justify-between gap-2">
        <label htmlFor={id} className="text-xs font-medium text-mist-500">
          {label}
        </label>
        <span className="flex items-center gap-2 text-[11px] text-mist-500">
          <span aria-live="polite">{saved ? 'Saved' : ''}</span>
          {text.length > 0 ? (
            <button
              type="button"
              onClick={handleClear}
              className="rounded px-1 text-[11px] text-mist-500 transition-colors hover:text-mist-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/50"
            >
              Clear
            </button>
          ) : null}
        </span>
      </div>
      <Textarea
        id={id}
        rows={rows}
        value={text}
        placeholder={placeholder}
        onChange={(event) => handleChange(event.target.value)}
        className="resize-y text-[13px] leading-6"
      />
    </div>
  );
}
