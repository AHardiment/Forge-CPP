import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowUp, Loader2, MessageSquareText } from 'lucide-react';
import { Modal } from '@/components/ui/dialog';
import { Markdown } from '@/components/content/markdown';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/inputs';
import { requestExplain } from '@/services/explain';
import { EXPLAIN_QUESTIONS, type ExplainContext, type ExplainHistoryMessage, type ExplainResult } from '@/types';
import { cn } from '@/lib/utils';

export interface ExplainSelection {
  text: string;
  startLine: number;
  endLine: number;
}

export interface ExplainPanelProps {
  open: boolean;
  onClose: () => void;
  /** The highlighted text, or null when nothing is selected. */
  selection: ExplainSelection | null;
  /** The whole program, for context. */
  code: string;
  context?: ExplainContext;
}

interface Turn {
  id: number;
  /** Short label shown above the answer. */
  label: string;
  /** The full question sent to the model. */
  question: string;
  result: ExplainResult | null;
}

function lineLabel(selection: ExplainSelection): string {
  return selection.startLine === selection.endLine
    ? `Line ${selection.startLine}`
    : `Lines ${selection.startLine}–${selection.endLine}`;
}

function historyFrom(turns: Turn[]): ExplainHistoryMessage[] {
  const history: ExplainHistoryMessage[] = [];
  for (const turn of turns) {
    if (turn.result?.ok && turn.result.answer) {
      history.push({ role: 'user', content: turn.question });
      history.push({ role: 'assistant', content: turn.result.answer });
    }
  }
  return history;
}

/**
 * Conversation with the AI tutor about the learner's code. Opening it with a
 * selection starts with an explanation of that selection. The learner can then
 * ask follow-up questions in their own words. Calls the local `/api/explain`
 * endpoint, which forwards the request to the configured AI provider.
 */
export function ExplainPanel({ open, onClose, selection, code, context }: ExplainPanelProps) {
  const [turns, setTurns] = useState<Turn[]>([]);
  const [pending, setPending] = useState(false);
  const [draft, setDraft] = useState('');
  const [questionId, setQuestionId] = useState(EXPLAIN_QUESTIONS[0]!.id);
  const requestSeq = useRef(0);
  const turnCounter = useRef(0);
  const turnsRef = useRef<Turn[]>([]);
  const endRef = useRef<HTMLDivElement>(null);

  const title = context?.title;
  const statement = context?.statement;
  const standard = context?.standard;
  const diagnostics = context?.diagnostics;
  const lastOutcome = context?.lastOutcome;

  const ask = useCallback(
    (question: string, label: string) => {
      const seq = ++requestSeq.current;
      const turnId = ++turnCounter.current;
      const next: Turn[] = [...turnsRef.current, { id: turnId, label, question, result: null }];
      turnsRef.current = next;
      setTurns(next);
      setPending(true);
      const history = historyFrom(next.slice(0, -1));
      const selected = selection;
      requestExplain({
        selection: selected?.text ?? '',
        code,
        question,
        history,
        startLine: selected?.startLine,
        endLine: selected?.endLine,
        context: { title, statement, standard, diagnostics, lastOutcome },
      })
        .then((response) => {
          if (seq !== requestSeq.current) return;
          const updated = turnsRef.current.map((turn) => (turn.id === turnId ? { ...turn, result: response } : turn));
          turnsRef.current = updated;
          setTurns(updated);
          setPending(false);
        })
        .catch(() => {
          if (seq !== requestSeq.current) return;
          const response: ExplainResult = {
            ok: false,
            code: 'network_error',
            error: 'The explain service is unreachable. Try again in a moment.',
          };
          const updated = turnsRef.current.map((turn) => (turn.id === turnId ? { ...turn, result: response } : turn));
          turnsRef.current = updated;
          setTurns(updated);
          setPending(false);
        });
    },
    [selection, code, title, statement, standard, diagnostics, lastOutcome],
  );

  const selectionKey = selection ? `${selection.startLine}:${selection.endLine}:${selection.text}` : '';

  // A new selection (or opening the panel) starts a fresh conversation.
  useEffect(() => {
    if (!open) return;
    requestSeq.current += 1;
    turnsRef.current = [];
    setTurns([]);
    setPending(false);
    setDraft('');
    setQuestionId(EXPLAIN_QUESTIONS[0]!.id);
    if (selection) {
      ask(EXPLAIN_QUESTIONS[0]!.prompt, EXPLAIN_QUESTIONS[0]!.label);
    }
    // Only react to a new opening or a different selection.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, selectionKey]);

  // Keep the newest answer in view inside the scrolling dialog.
  useEffect(() => {
    if (!open || turns.length === 0) return;
    endRef.current?.scrollIntoView({ block: 'nearest' });
  }, [open, turns.length, pending]);

  const resetAndAsk = (id: string, label: string, prompt: string) => {
    requestSeq.current += 1;
    turnsRef.current = [];
    setTurns([]);
    setQuestionId(id);
    ask(prompt, label);
  };

  const sendDraft = () => {
    const question = draft.trim();
    if (!question || pending) return;
    setDraft('');
    ask(question, question);
  };

  const canAsk = Boolean(selection) || turns.length > 0 || draft.trim().length > 0;

  return (
    <Modal open={open} onClose={onClose} title="Ask about your code" size="lg">
      <div className="space-y-4">
        {selection ? (
          <>
            {/* Selected snippet */}
            <div>
              <p className="mb-1.5 text-xs text-mist-500">Selected code · {lineLabel(selection)}</p>
              <pre className="max-h-40 overflow-auto whitespace-pre-wrap break-words rounded-xl border border-white/[0.07] bg-ink-950/70 px-3.5 py-2.5 font-mono text-xs leading-5 text-mist-100">
                {selection.text}
              </pre>
            </div>

            {/* Quick questions */}
            <div className="flex flex-wrap gap-1.5" role="group" aria-label="What to ask about the selection">
              {EXPLAIN_QUESTIONS.map((question) => {
                const active = question.id === questionId;
                return (
                  <button
                    key={question.id}
                    type="button"
                    onClick={() => resetAndAsk(question.id, question.label, question.prompt)}
                    aria-pressed={active}
                    className={cn(
                      'rounded-full px-3 py-1.5 text-xs transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/60',
                      active
                        ? 'bg-white/[0.09] font-medium text-mist-50'
                        : 'text-mist-400 hover:bg-white/[0.05] hover:text-mist-200',
                    )}
                  >
                    {question.label}
                  </button>
                );
              })}
            </div>
          </>
        ) : (
          <div className="flex items-start gap-3 rounded-xl border border-white/[0.07] bg-ink-900/50 px-4 py-3.5">
            <MessageSquareText className="mt-0.5 h-4 w-4 shrink-0 text-mist-500" aria-hidden="true" />
            <p className="text-sm leading-6 text-mist-300">
              Ask a question about your program below. To ask about specific lines, close this dialog, highlight the
              code and choose <span className="text-mist-100">Explain</span> again.
            </p>
          </div>
        )}

        {/* Conversation */}
        {turns.length > 0 ? (
          <div className="space-y-4" aria-live="polite">
            {turns.map((turn) => (
              <div key={turn.id} className="space-y-2.5">
                <p className="ml-auto w-fit max-w-[88%] rounded-xl bg-white/[0.07] px-3.5 py-2 text-sm leading-6 text-mist-100">
                  {turn.label}
                </p>

                {!turn.result ? (
                  <div className="flex items-center gap-2.5 py-1 text-sm text-mist-300" role="status">
                    <Loader2 className="h-4 w-4 animate-spin text-cyan-300" aria-hidden="true" />
                    Reading your code…
                  </div>
                ) : null}

                {turn.result && !turn.result.ok ? (
                  <div className="rounded-xl border border-rose-400/20 bg-rose-400/[0.04] px-4 py-3.5 text-sm leading-6 text-rose-200">
                    <p>{turn.result.error ?? 'Something went wrong. Try again.'}</p>
                    {turn.result.code === 'not_configured' ? (
                      <div className="mt-3 space-y-1.5 text-xs leading-5 text-mist-400">
                        <p className="font-medium text-mist-300">How to turn it on (free options)</p>
                        <ol className="list-decimal space-y-1 pl-4">
                          <li>
                            Get a free API key (no card needed):
                            <span className="mt-1 flex flex-wrap gap-x-3 gap-y-0.5">
                              <a
                                href="https://console.groq.com/keys"
                                target="_blank"
                                rel="noreferrer"
                                className="text-cyan-300 underline underline-offset-2"
                              >
                                Groq
                              </a>
                              <a
                                href="https://aistudio.google.com/apikey"
                                target="_blank"
                                rel="noreferrer"
                                className="text-cyan-300 underline underline-offset-2"
                              >
                                Google Gemini
                              </a>
                              <a
                                href="https://openrouter.ai/keys"
                                target="_blank"
                                rel="noreferrer"
                                className="text-cyan-300 underline underline-offset-2"
                              >
                                OpenRouter
                              </a>
                            </span>
                          </li>
                          <li>
                            Open <span className="font-mono text-mist-300">.env.local</span> in the project folder (copy
                            it from <span className="font-mono text-mist-300">.env.example</span> if it does not exist
                            yet) and add one line:{' '}
                            <span className="font-mono text-mist-300">GROQ_API_KEY=your-key</span> (or{' '}
                            <span className="font-mono text-mist-300">GEMINI_API_KEY=…</span> /{' '}
                            <span className="font-mono text-mist-300">OPENROUTER_API_KEY=…</span>).
                          </li>
                          <li>
                            Save the file and restart <span className="font-mono text-mist-300">npm run dev</span>.
                          </li>
                        </ol>
                        <p className="pt-1">
                          The code and the task description are sent to the AI provider only when you ask a question.
                        </p>
                      </div>
                    ) : null}
                  </div>
                ) : null}

                {turn.result?.ok && turn.result.answer ? (
                  <Markdown compact className="text-sm">
                    {turn.result.answer}
                  </Markdown>
                ) : null}
              </div>
            ))}
            <div ref={endRef} />
          </div>
        ) : pending ? (
          <div className="flex items-center gap-2.5 py-1 text-sm text-mist-300" role="status" aria-live="polite">
            <Loader2 className="h-4 w-4 animate-spin text-cyan-300" aria-hidden="true" />
            Reading your code…
          </div>
        ) : null}

        {/* Composer */}
        <form
          onSubmit={(event) => {
            event.preventDefault();
            sendDraft();
          }}
          className="border-t border-white/[0.06] pt-3"
        >
          <label htmlFor="explain-follow-up" className="sr-only">
            Ask a question about your code
          </label>
          <div className="flex items-end gap-2">
            <Textarea
              id="explain-follow-up"
              rows={2}
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === 'Enter' && !event.shiftKey) {
                  event.preventDefault();
                  sendDraft();
                }
              }}
              maxLength={600}
              placeholder={selection ? 'Ask a follow-up question about this code…' : 'Ask a question about your code…'}
              className="min-h-[64px] resize-none text-sm"
            />
            <Button type="submit" size="md" disabled={!canAsk || pending || draft.trim().length === 0} aria-label="Send question">
              <ArrowUp className="h-4 w-4" aria-hidden="true" />
              Ask
            </Button>
          </div>
          <p className="mt-2 text-[11px] leading-4 text-mist-500">
            Answers come from an AI provider. Check them against the compiler and the tests.
          </p>
        </form>
      </div>
    </Modal>
  );
}
