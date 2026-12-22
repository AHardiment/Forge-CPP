import { Suspense } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, FlaskConical, Lightbulb } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Panel } from '@/components/ui/panel';
import { EmptyState, PageLoader } from '@/components/feedback/EmptyState';
import { ErrorBoundary } from '@/components/feedback/ErrorBoundary';
import { ACCENT_BG_SOFT, ACCENT_TEXT } from '@/lib/content';
import { plainTextForSpeech } from '@/lib/speech';
import { ReadAloudButton } from '@/components/content/ReadAloudButton';
import { cn } from '@/lib/utils';
import { getLab, LABS } from './registry';

/** One lab page: header, the interactive component and experiment prompts. */
export default function LabPage() {
  const { labId } = useParams<{ labId: string }>();
  const navigate = useNavigate();
  const lab = labId ? getLab(labId) : undefined;

  if (!lab) {
    return (
      <EmptyState
        icon={<FlaskConical aria-hidden="true" />}
        title="Lab not found"
        description="This visualisation does not exist. Pick one of the seven labs from the Visual Lab."
        action={
          <Link to="/lab">
            <Button>
              <ArrowLeft className="h-4 w-4" aria-hidden="true" /> All labs
            </Button>
          </Link>
        }
      />
    );
  }

  const LabComponent = lab.component;
  const readAloudText = [
    `${lab.title}. ${lab.description}`,
    'Try this.',
    ...lab.tryThis.map((experiment, i) => `${i + 1}. ${plainTextForSpeech(experiment)}`),
  ].join(' ');
  const index = LABS.findIndex((item) => item.id === lab.id);
  const previous = LABS[(index - 1 + LABS.length) % LABS.length];
  const next = LABS[(index + 1) % LABS.length];

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <Link to="/lab" className="inline-flex items-center gap-1.5 text-xs font-medium text-mist-400 transition-colors hover:text-mist-100">
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" /> Visual Lab
        </Link>
        <span className="text-xs text-mist-500">
          Lab {index + 1} of {LABS.length}
        </span>
      </div>

      <header className="mb-5 flex flex-wrap items-start justify-between gap-4">
        <div className="flex min-w-0 items-start gap-4">
          <span className={cn('flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border', ACCENT_BG_SOFT[lab.accent], ACCENT_TEXT[lab.accent])}>
            <lab.icon className="h-5 w-5" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <h1 className="font-display text-2xl font-semibold leading-tight text-mist-50 sm:text-[32px]">{lab.title}</h1>
            <p className="mt-1 max-w-3xl text-sm leading-6 text-mist-400">{lab.description}</p>
          </div>
        </div>
        <ReadAloudButton text={readAloudText} />
      </header>

      {/* Experiment prompts */}
      <Panel className="mb-5 p-4 sm:p-5">
        <h2 className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-amber-300">
          <Lightbulb className="h-3.5 w-3.5" aria-hidden="true" /> Try this
        </h2>
        <ul className="mt-2 grid gap-2 md:grid-cols-3">
          {lab.tryThis.map((experiment, i) => (
            <li key={experiment} className="flex items-start gap-2 rounded-xl border border-white/[0.06] bg-white/[0.02] px-3.5 py-2.5 text-xs leading-5 text-mist-300">
              <span className="mt-px font-mono text-[11px] font-semibold text-amber-300">{i + 1}.</span>
              {experiment}
            </li>
          ))}
        </ul>
      </Panel>

      <Panel className="p-4 sm:p-6">
        <ErrorBoundary>
          <Suspense fallback={<PageLoader label={`Loading ${lab.title}`} />}>
            <LabComponent />
          </Suspense>
        </ErrorBoundary>
      </Panel>

      <nav className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.07] pt-5" aria-label="Lab navigation">
        <Button variant="secondary" onClick={() => navigate(`/lab/${previous?.id ?? 'memory'}`)}>
          <ArrowLeft className="h-4 w-4" aria-hidden="true" /> {previous?.title ?? 'Previous lab'}
        </Button>
        <Button variant="secondary" onClick={() => navigate(`/lab/${next?.id ?? 'memory'}`)}>
          {next?.title ?? 'Next lab'} <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Button>
      </nav>
    </div>
  );
}
