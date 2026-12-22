import { AlertTriangle, Info, Lightbulb, ShieldAlert } from 'lucide-react';
import type { Callout as CalloutData } from '@/types';
import { Markdown } from './markdown';
import { cn } from '@/lib/utils';

const TONE_STYLE: Record<CalloutData['tone'], { border: string; bg: string; text: string; Icon: typeof Info; label: string }> = {
  tip: { border: 'border-white/[0.06]', bg: 'bg-ink-900/60', text: 'text-cyan-300', Icon: Lightbulb, label: 'Tip' },
  warning: { border: 'border-white/[0.06]', bg: 'bg-ink-900/60', text: 'text-amber-300', Icon: AlertTriangle, label: 'Watch out' },
  insight: { border: 'border-white/[0.06]', bg: 'bg-ink-900/60', text: 'text-violet-300', Icon: Info, label: 'Insight' },
  pitfall: { border: 'border-white/[0.06]', bg: 'bg-ink-900/60', text: 'text-rose-300', Icon: ShieldAlert, label: 'Common pitfall' },
};

export function CalloutBox({ callout }: { callout: CalloutData }) {
  const style = TONE_STYLE[callout.tone];
  const Icon = style.Icon;
  return (
    <aside className={cn('rounded-xl border px-4 py-3.5', style.border, style.bg)}>
      <div className={cn('mb-1 flex items-center gap-2 text-xs font-medium', style.text)}>
        <Icon className="h-4 w-4" aria-hidden="true" />
        {callout.title ?? style.label}
      </div>
      <Markdown compact>{callout.body}</Markdown>
    </aside>
  );
}
