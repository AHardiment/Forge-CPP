import { useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { cn } from '@/lib/utils';

/** Read-only C++ code block with a copy button and optional caption. */
export function CodeBlock({
  code,
  language = 'cpp',
  caption,
  title,
  className,
}: {
  code: string;
  language?: string;
  caption?: string;
  title?: string;
  className?: string;
}) {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      // Clipboard permission denied. The code stays selectable.
    }
  };

  return (
    <figure className={cn('overflow-hidden rounded-xl border border-white/10 bg-ink-950/80', className)}>
      <div className="flex items-center justify-between gap-3 border-b border-white/[0.06] bg-white/[0.02] px-3.5 py-2">
        <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-mist-500">{title ?? language}</span>
        <button
          type="button"
          onClick={copy}
          className="inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-[11px] font-medium text-mist-400 transition-colors hover:bg-white/[0.06] hover:text-mist-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/70"
          aria-label="Copy code"
        >
          {copied ? <Check className="h-3.5 w-3.5 text-lime-400" /> : <Copy className="h-3.5 w-3.5" />}
          {copied ? 'Copied' : 'Copy'}
        </button>
      </div>
      <pre className="overflow-x-auto p-4 font-mono text-[13px] leading-6 text-mist-100">
        <code>{code}</code>
      </pre>
      {caption ? (
        <figcaption className="border-t border-white/[0.06] px-3.5 py-2 text-xs text-mist-500">{caption}</figcaption>
      ) : null}
    </figure>
  );
}
