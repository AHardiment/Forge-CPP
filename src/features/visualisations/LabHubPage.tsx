import { Link } from 'react-router-dom';
import { ArrowRight, FlaskConical } from 'lucide-react';
import { PageHeader, Panel } from '@/components/ui/panel';
import { LABS } from './registry';

/** Visual Learning Laboratory hub: seven interactive simulations. */
export default function LabHubPage() {
  return (
    <div>
      <PageHeader
        eyebrow="Visual Learning Laboratory"
        title="Visual Lab"
        description="Some ideas only click when you can see them move. Step through memory, sorting, searching, data structures, graphs, recursion and algorithmic growth. Change the inputs and watch the consequences."
      />

      <Panel className="mb-8 flex flex-col gap-4 p-6 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-4">
          <FlaskConical className="mt-0.5 h-5 w-5 shrink-0 text-mist-500" aria-hidden="true" />
          <div>
            <h2 className="font-display text-base font-semibold text-mist-50">Step through the idea</h2>
            <p className="mt-1 max-w-2xl text-sm leading-6 text-mist-400">
              Each lab is a step-through simulation. Play it, pause it, step backwards, change the input. The goal is
              to build a mental model you can run in your head during a test, when there is no simulator.
            </p>
          </div>
        </div>
        <p className="shrink-0 text-xs text-mist-500">7 interactive labs</p>
      </Panel>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {LABS.map((lab) => (
          <Link
            key={lab.id}
            to={`/lab/${lab.id}`}
            className="group flex flex-col rounded-2xl border border-white/[0.06] bg-ink-850 p-5 transition-colors hover:border-white/[0.14] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/70"
          >
            <div className="flex items-start justify-between gap-3">
              <lab.icon className="h-5 w-5 text-mist-500" aria-hidden="true" />
              <span className="inline-flex items-center gap-1 text-xs font-medium text-mist-400 transition-colors group-hover:text-mist-50">
                Open lab <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
              </span>
            </div>
            <h2 className="mt-4 font-display text-xl font-semibold text-mist-50">{lab.title}</h2>
            <p className="mt-0.5 text-sm font-medium text-mist-400">{lab.tagline}</p>
            <p className="mt-2.5 flex-1 text-sm leading-6 text-mist-400">{lab.description}</p>
            <p className="mt-4 border-t border-white/[0.06] pt-3.5 text-xs text-mist-500">{lab.skills.join(' · ')}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
