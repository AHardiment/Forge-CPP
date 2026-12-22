import { useEffect, useMemo, useState } from 'react';
import type { JSX, ReactNode } from 'react';
import { cn } from '../../lib/utils';

/* ------------------------------------------------------------------ */
/* Graph data                                                          */
/* ------------------------------------------------------------------ */

interface GraphNode {
  id: string;
  x: number;
  y: number;
}

interface GraphPreset {
  id: string;
  label: string;
  hint: string;
  nodes: GraphNode[];
  edges: [string, string][];
}

const PRESETS: GraphPreset[] = [
  {
    id: 'classic',
    label: 'Connected graph',
    hint: 'One connected component with cycles. Try BFS and DFS from A and compare the order.',
    nodes: [
      { id: 'A', x: 55, y: 190 },
      { id: 'B', x: 150, y: 80 },
      { id: 'C', x: 150, y: 300 },
      { id: 'D', x: 265, y: 190 },
      { id: 'E', x: 380, y: 80 },
      { id: 'F', x: 380, y: 300 },
      { id: 'G', x: 495, y: 190 },
      { id: 'H', x: 600, y: 105 },
      { id: 'I', x: 600, y: 285 },
    ],
    edges: [
      ['A', 'B'],
      ['A', 'C'],
      ['B', 'D'],
      ['B', 'E'],
      ['C', 'D'],
      ['C', 'F'],
      ['D', 'E'],
      ['D', 'F'],
      ['E', 'G'],
      ['F', 'G'],
      ['G', 'H'],
      ['G', 'I'],
    ],
  },
  {
    id: 'components',
    label: 'Two components',
    hint: 'A traversal from A never reaches E, F or G. H is isolated, a component of one node.',
    nodes: [
      { id: 'A', x: 70, y: 120 },
      { id: 'B', x: 175, y: 70 },
      { id: 'C', x: 175, y: 180 },
      { id: 'D', x: 285, y: 120 },
      { id: 'E', x: 430, y: 190 },
      { id: 'F', x: 545, y: 110 },
      { id: 'G', x: 545, y: 270 },
      { id: 'H', x: 100, y: 305 },
    ],
    edges: [
      ['A', 'B'],
      ['A', 'C'],
      ['B', 'C'],
      ['B', 'D'],
      ['E', 'F'],
      ['E', 'G'],
      ['F', 'G'],
    ],
  },
];

type Mode = 'bfs' | 'dfs';

interface Step {
  visited: string[];
  frontier: string[];
  current: string | null;
  edge: [string, string] | null;
  order: string[];
  caption: string;
}

function buildAdjacency(nodes: GraphNode[], edges: [string, string][]): Record<string, string[]> {
  const adj: Record<string, string[]> = {};
  for (const n of nodes) adj[n.id] = [];
  for (const [a, b] of edges) {
    adj[a]?.push(b);
    adj[b]?.push(a);
  }
  for (const id of Object.keys(adj)) adj[id]?.sort();
  return adj;
}

function edgeKey(a: string, b: string): string {
  return a < b ? `${a}|${b}` : `${b}|${a}`;
}

function buildBfsSteps(adj: Record<string, string[]>, start: string): Step[] {
  const steps: Step[] = [];
  const visited = new Set<string>([start]);
  const order: string[] = [start];
  const queue: string[] = [start];

  steps.push({
    visited: [...visited],
    frontier: [...queue],
    current: start,
    edge: null,
    order: [...order],
    caption: `Start at ${start}: mark it visited and enqueue it.`,
  });

  while (queue.length > 0) {
    const u = queue.shift();
    if (u === undefined) break;
    const neighbours = adj[u] ?? [];
    steps.push({
      visited: [...visited],
      frontier: [...queue],
      current: u,
      edge: null,
      order: [...order],
      caption:
        neighbours.length > 0
          ? `Dequeue ${u}. The queue is first-in, first-out. Its neighbours are ${neighbours.join(', ')}.`
          : `Dequeue ${u}. It has no neighbours.`,
    });
    for (const v of neighbours) {
      if (visited.has(v)) continue;
      visited.add(v);
      order.push(v);
      queue.push(v);
      steps.push({
        visited: [...visited],
        frontier: [...queue],
        current: u,
        edge: [u, v],
        order: [...order],
        caption: `${v} is unvisited: mark it visited and enqueue it behind the others.`,
      });
    }
  }

  steps.push({
    visited: [...visited],
    frontier: [],
    current: null,
    edge: null,
    order: [...order],
    caption: `Queue is empty. BFS order: ${order.join(' → ')}.`,
  });
  return steps;
}

function buildDfsSteps(adj: Record<string, string[]>, start: string): Step[] {
  const steps: Step[] = [];
  const visited = new Set<string>();
  const order: string[] = [];
  const stack: string[] = [start];

  steps.push({
    visited: [],
    frontier: [...stack],
    current: start,
    edge: null,
    order: [],
    caption: `Start at ${start}: push it onto the stack.`,
  });

  while (stack.length > 0) {
    const u = stack.pop();
    if (u === undefined) continue;
    if (visited.has(u)) continue;
    visited.add(u);
    order.push(u);
    const unvisited = (adj[u] ?? []).filter((v) => !visited.has(v));
    for (let i = unvisited.length - 1; i >= 0; i--) {
      const v = unvisited[i];
      if (v !== undefined) stack.push(v);
    }
    steps.push({
      visited: [...visited],
      frontier: [...stack],
      current: u,
      edge: null,
      order: [...order],
      caption:
        unvisited.length > 0
          ? `Pop ${u} and visit it. Push its unvisited neighbours so the alphabetically first is explored next: ${[...unvisited].reverse().join(', ')}.`
          : `Pop ${u} and visit it. It has no unvisited neighbours, so the search backtracks.`,
    });
  }

  steps.push({
    visited: [...visited],
    frontier: [],
    current: null,
    edge: null,
    order: [...order],
    caption: `Stack is empty. DFS order: ${order.join(' → ')}.`,
  });
  return steps;
}

function shortestPath(adj: Record<string, string[]>, start: string, target: string): string[] | null {
  if (start === target) return [start];
  const parent = new Map<string, string>();
  const seen = new Set<string>([start]);
  const queue: string[] = [start];
  while (queue.length > 0) {
    const u = queue.shift();
    if (u === undefined) break;
    for (const v of adj[u] ?? []) {
      if (seen.has(v)) continue;
      seen.add(v);
      parent.set(v, u);
      if (v === target) {
        const path: string[] = [v];
        let cur: string = v;
        let p = parent.get(cur);
        while (p !== undefined) {
          path.push(p);
          cur = p;
          p = parent.get(cur);
        }
        return path.reverse();
      }
      queue.push(v);
    }
  }
  return null;
}

/* ------------------------------------------------------------------ */
/* Small presentational helpers                                        */
/* ------------------------------------------------------------------ */

function Segmented<T extends string>({
  options,
  value,
  onChange,
  label,
}: {
  options: { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
  label: string;
}): JSX.Element {
  return (
    <div
      role="group"
      aria-label={label}
      className="inline-flex rounded-xl border border-white/10 bg-ink-900/70 p-1"
    >
      {options.map((opt) => (
        <button
          key={opt.value}
          type="button"
          aria-pressed={value === opt.value}
          onClick={() => onChange(opt.value)}
          className={cn(
            'rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/70',
            value === opt.value
              ? 'bg-cyan-400 text-ink-950 shadow-[0_0_18px_-4px_rgba(55,226,240,0.6)]'
              : 'text-mist-300 hover:bg-white/5 hover:text-mist-100',
          )}
        >
          {opt.label}
        </button>
      ))}
    </div>
  );
}

function SelectField({
  label,
  value,
  onChange,
  children,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  children: ReactNode;
}): JSX.Element {
  return (
    <label className="flex items-center gap-2 text-xs text-mist-300">
      <span className="font-medium uppercase tracking-wider text-mist-400">{label}</span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="rounded-lg border border-white/10 bg-ink-900 px-2.5 py-1.5 text-xs font-medium text-mist-100 outline-none transition-colors focus-visible:ring-2 focus-visible:ring-cyan-400/70"
      >
        {children}
      </select>
    </label>
  );
}

/* ------------------------------------------------------------------ */
/* Graph canvas                                                        */
/* ------------------------------------------------------------------ */

function GraphCanvas({
  preset,
  step,
  mode,
  start,
  path,
  pathNodes,
  onPickStart,
}: {
  preset: GraphPreset;
  step: Step;
  mode: Mode;
  start: string;
  path: string[] | null;
  pathNodes: Set<string>;
  onPickStart: (id: string) => void;
}): JSX.Element {
  const nodeMap = useMemo(() => {
    const map: Record<string, GraphNode> = {};
    for (const n of preset.nodes) map[n.id] = n;
    return map;
  }, [preset]);

  const pathEdges = useMemo(() => {
    const set = new Set<string>();
    if (!path) return set;
    for (let i = 0; i < path.length - 1; i++) {
      const a = path[i];
      const b = path[i + 1];
      if (a !== undefined && b !== undefined) set.add(edgeKey(a, b));
    }
    return set;
  }, [path]);

  const visited = useMemo(() => new Set(step.visited), [step.visited]);
  const explored = step.edge ? edgeKey(step.edge[0], step.edge[1]) : null;
  const showPath = mode === 'bfs' && path !== null && step.frontier.length === 0 && pathEdges.size > 0;

  return (
    <svg
      viewBox="0 0 660 380"
      className="h-auto w-full select-none"
      role="img"
      aria-label={`Graph with ${preset.nodes.length} nodes. Click a node to choose the start node.`}
    >
      <defs>
        <radialGradient id="graphlab-bg" cx="50%" cy="40%" r="70%">
          <stop offset="0%" stopColor="rgba(34,211,238,0.08)" />
          <stop offset="100%" stopColor="rgba(10,13,20,0)" />
        </radialGradient>
      </defs>
      <rect x="0" y="0" width="660" height="380" rx="20" fill="url(#graphlab-bg)" />

      {preset.edges.map(([a, b]) => {
        const na = nodeMap[a];
        const nb = nodeMap[b];
        if (!na || !nb) return null;
        const key = edgeKey(a, b);
        const isExplored = explored === key;
        const isPath = showPath && pathEdges.has(key);
        return (
          <line
            key={key}
            x1={na.x}
            y1={na.y}
            x2={nb.x}
            y2={nb.y}
            stroke={isExplored ? '#fbbf24' : isPath ? '#a78bfa' : 'rgb(var(--c-lab-line) / 0.28)'}
            strokeWidth={isExplored || isPath ? 4 : 1.75}
            strokeLinecap="round"
            className="transition-all duration-300"
          />
        );
      })}

      {preset.nodes.map((n) => {
        const isCurrent = step.current === n.id;
        const isVisited = visited.has(n.id);
        const isStart = n.id === start;
        const onPath = showPath && pathNodes.has(n.id);
        const orderIndex = step.order.indexOf(n.id);
        const fill = isCurrent ? '#22d3ee' : isVisited ? '#a3e635' : onPath ? '#a78bfa' : '#141a28';
        const labelFill = isCurrent || isVisited || onPath ? '#07090f' : '#cfd6e4';
        return (
          <g
            key={n.id}
            role="button"
            tabIndex={0}
            aria-label={`Node ${n.id}${isVisited ? ', visited' : ''}${isStart ? ', start node' : ''}. Press to make it the start node.`}
            onClick={() => onPickStart(n.id)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onPickStart(n.id);
              }
            }}
            className="cursor-pointer outline-none"
          >
            <circle
              cx={n.x}
              cy={n.y}
              r={22}
              fill={fill}
              stroke={isStart ? '#22d3ee' : onPath ? '#c4b5fd' : 'rgb(var(--c-lab-line) / 0.38)'}
              strokeWidth={isStart || onPath ? 2.5 : 1.5}
              className="transition-all duration-300"
            />
            {isCurrent && (
              <circle cx={n.x} cy={n.y} r={29} fill="none" stroke="rgba(34,211,238,0.45)" strokeWidth={1.5} className="animate-pulse-soft" />
            )}
            <text
              x={n.x}
              y={n.y}
              textAnchor="middle"
              dominantBaseline="central"
              fontSize="15"
              fontWeight="700"
              fill={labelFill}
              className="pointer-events-none font-display"
            >
              {n.id}
            </text>
            {orderIndex >= 0 && (
              <g className="pointer-events-none">
                <circle cx={n.x + 18} cy={n.y - 18} r={9} fill="#0a0d14" stroke="#a3e635" strokeWidth={1.5} />
                <text
                  x={n.x + 18}
                  y={n.y - 18}
                  textAnchor="middle"
                  dominantBaseline="central"
                  fontSize="9"
                  fontWeight="700"
                  fill="#d3fa7a"
                  className="font-mono"
                >
                  {orderIndex + 1}
                </text>
              </g>
            )}
          </g>
        );
      })}
    </svg>
  );
}

/* ------------------------------------------------------------------ */
/* Main component                                                      */
/* ------------------------------------------------------------------ */

export function GraphLab(): JSX.Element {
  const [presetId, setPresetId] = useState<string>('classic');
  const [mode, setMode] = useState<Mode>('bfs');
  const [start, setStart] = useState<string>('A');
  const [stepIndex, setStepIndex] = useState<number>(0);
  const [playing, setPlaying] = useState<boolean>(false);
  const [speed, setSpeed] = useState<number>(700);
  const [showPath, setShowPath] = useState<boolean>(false);
  const [target, setTarget] = useState<string>('H');

  const preset = useMemo(() => PRESETS.find((p) => p.id === presetId) ?? PRESETS[0]!, [presetId]);
  const adj = useMemo(() => buildAdjacency(preset.nodes, preset.edges), [preset]);
  const steps = useMemo(
    () => (mode === 'bfs' ? buildBfsSteps(adj, start) : buildDfsSteps(adj, start)),
    [adj, mode, start],
  );

  const safeIndex = Math.min(stepIndex, steps.length - 1);
  const step = steps[safeIndex] ?? steps[0]!;
  const atEnd = safeIndex >= steps.length - 1;

  useEffect(() => {
    if (!playing) return;
    if (atEnd) {
      setPlaying(false);
      return;
    }
    const id = window.setTimeout(() => {
      setStepIndex((i) => Math.min(i + 1, steps.length - 1));
    }, speed);
    return () => window.clearTimeout(id);
  }, [playing, safeIndex, atEnd, speed, steps.length]);

  // Reset playback when the simulation changes.
  useEffect(() => {
    setStepIndex(0);
    setPlaying(false);
  }, [presetId, mode, start]);

  const handlePreset = (id: string): void => {
    const next = PRESETS.find((p) => p.id === id) ?? PRESETS[0]!;
    setPresetId(next.id);
    setStart(next.nodes[0]?.id ?? 'A');
    setTarget(next.nodes[next.nodes.length - 1]?.id ?? 'H');
    setShowPath(false);
  };

  const handlePickStart = (id: string): void => {
    setStart(id);
    if (id === target) {
      const next = preset.nodes.find((n) => n.id !== id);
      if (next) setTarget(next.id);
    }
  };

  const path = useMemo(() => {
    if (mode !== 'bfs') return null;
    return shortestPath(adj, start, target);
  }, [adj, mode, start, target]);

  const pathNodes = useMemo(() => {
    const set = new Set<string>();
    if (path && showPath && atEnd) for (const id of path) set.add(id);
    return set;
  }, [path, showPath, atEnd]);

  const frontierLabel = mode === 'bfs' ? 'Queue' : 'Stack';
  const frontierOrder = mode === 'bfs' ? step.frontier : [...step.frontier].reverse();

  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_340px]">
      {/* Canvas + controls */}
      <div className="min-w-0 space-y-4">
        <div className="flex flex-wrap items-center gap-3">
          <Segmented
            label="Graph preset"
            value={preset.id}
            onChange={handlePreset}
            options={PRESETS.map((p) => ({ value: p.id, label: p.label }))}
          />
          <Segmented
            label="Traversal algorithm"
            value={mode}
            onChange={(m) => setMode(m)}
            options={[
              { value: 'bfs', label: 'BFS' },
              { value: 'dfs', label: 'DFS' },
            ]}
          />
        </div>

        <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-ink-900/70 shadow-panel">
          <GraphCanvas
            preset={preset}
            step={step}
            mode={mode}
            start={start}
            path={path}
            pathNodes={pathNodes}
            onPickStart={handlePickStart}
          />
        </div>

        {/* Controls */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              if (atEnd) setStepIndex(0);
              setPlaying((p) => !p);
            }}
            className="inline-flex items-center gap-2 rounded-xl bg-cyan-400 px-4 py-2 text-sm font-semibold text-ink-950 shadow-[0_0_24px_-6px_rgba(55,226,240,0.7)] transition-transform hover:scale-[1.02] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300 active:scale-95"
          >
            {playing ? (
              <>
                <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true">
                  <rect x="1" y="1" width="3.5" height="10" rx="1" fill="currentColor" />
                  <rect x="7.5" y="1" width="3.5" height="10" rx="1" fill="currentColor" />
                </svg>
                Pause
              </>
            ) : (
              <>
                <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true">
                  <path d="M2 1.2v9.6a.6.6 0 0 0 .92.5l7.6-4.8a.6.6 0 0 0 0-1L2.92.7A.6.6 0 0 0 2 1.2Z" fill="currentColor" />
                </svg>
                {atEnd ? 'Replay' : 'Play'}
              </>
            )}
          </button>
          <button
            type="button"
            onClick={() => {
              setPlaying(false);
              setStepIndex((i) => Math.min(i + 1, steps.length - 1));
            }}
            disabled={atEnd}
            className="rounded-xl border border-white/10 bg-white/5 px-4 py-2 text-sm font-semibold text-mist-100 transition-colors hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/70 disabled:cursor-not-allowed disabled:opacity-40"
          >
            Step
          </button>
          <button
            type="button"
            onClick={() => {
              setPlaying(false);
              setStepIndex(0);
            }}
            className="rounded-xl border border-white/10 bg-white/5 px-4 py-2 text-sm font-semibold text-mist-100 transition-colors hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/70"
          >
            Reset
          </button>
          <span className="ml-auto font-mono text-xs text-mist-400">
            step {safeIndex + 1} / {steps.length}
          </span>
        </div>

        {/* Caption + live state */}
        <div className="space-y-3 rounded-2xl border border-white/10 bg-ink-850/80 p-4">
          <p aria-live="polite" className="min-h-[2.5rem] text-sm leading-relaxed text-mist-100">
            {step.caption}
          </p>
          <div className="flex flex-wrap items-center gap-3">
            <span className="text-2xs font-semibold uppercase tracking-wider text-mist-500">{frontierLabel}</span>
            <div className="flex min-h-[1.75rem] flex-wrap items-center gap-1.5">
              {frontierOrder.length === 0 ? (
                <span className="font-mono text-xs text-mist-500">empty</span>
              ) : (
                frontierOrder.map((id, i) => (
                  <span
                    key={`${id}-${i}`}
                    className={cn(
                      'inline-flex h-7 min-w-7 items-center justify-center rounded-lg border px-1.5 font-mono text-xs font-bold transition-colors',
                      mode === 'bfs'
                        ? 'border-cyan-400/30 bg-cyan-400/10 text-cyan-300'
                        : i === frontierOrder.length - 1
                          ? 'border-cyan-400/60 bg-cyan-400/20 text-cyan-300'
                          : 'border-white/10 bg-white/5 text-mist-200',
                    )}
                  >
                    {id}
                  </span>
                ))
              )}
            </div>
            {mode === 'dfs' && step.frontier.length > 1 && (
              <span className="text-2xs text-mist-500">top of stack on the right</span>
            )}
          </div>
          <div className="flex flex-wrap items-center gap-2 text-2xs text-mist-400">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-cyan-400" /> current
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-lime-400" /> visited
            </span>
            {mode === 'bfs' && (
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-amber-400" /> edge just explored
              </span>
            )}
            {showPath && (
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-violet-400" /> shortest path
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Side panel */}
      <aside className="min-w-0 space-y-4">
        <section className="rounded-2xl border border-white/10 bg-ink-850/80 p-4">
          <h3 className="font-display text-sm font-semibold text-mist-100">Controls</h3>
          <div className="mt-3 flex flex-wrap items-center gap-3">
            <SelectField label="Start" value={start} onChange={setStart}>
              {preset.nodes.map((n) => (
                <option key={n.id} value={n.id}>
                  {n.id}
                </option>
              ))}
            </SelectField>
            <SelectField label="Speed" value={String(speed)} onChange={(v) => setSpeed(Number(v))}>
              <option value="1100">Slow</option>
              <option value="700">Normal</option>
              <option value="300">Fast</option>
            </SelectField>
          </div>
          <p className="mt-3 text-xs leading-relaxed text-mist-400">
            Tip: click any node in the graph to make it the start node. {preset.hint}
          </p>
        </section>

        {mode === 'bfs' && (
          <section className="rounded-2xl border border-white/10 bg-ink-850/80 p-4">
            <div className="flex items-center justify-between gap-3">
              <h3 className="font-display text-sm font-semibold text-mist-100">Shortest path</h3>
              <button
                type="button"
                role="switch"
                aria-checked={showPath}
                onClick={() => setShowPath((v) => !v)}
                className={cn(
                  'relative h-6 w-11 rounded-full border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/70',
                  showPath ? 'border-cyan-400/60 bg-cyan-400/80' : 'border-white/15 bg-white/10',
                )}
              >
                <span
                  className={cn(
                    'absolute top-0.5 h-[18px] w-[18px] rounded-full bg-ink-950 transition-transform',
                    showPath ? 'left-0.5 translate-x-5' : 'left-0.5',
                  )}
                />
                <span className="sr-only">Highlight shortest path</span>
              </button>
            </div>
            {showPath && (
              <div className="mt-3 space-y-3">
                <SelectField label="Target" value={target} onChange={setTarget}>
                  {preset.nodes
                    .filter((n) => n.id !== start)
                    .map((n) => (
                      <option key={n.id} value={n.id}>
                        {n.id}
                      </option>
                    ))}
                </SelectField>
                {!atEnd ? (
                  <p className="text-xs leading-relaxed text-mist-400">
                    Finish the BFS run (or press Play) to reveal the shortest path.
                  </p>
                ) : path ? (
                  <div className="space-y-2">
                    <p className="font-mono text-sm font-semibold text-violet-300">{path.join(' → ')}</p>
                    <p className="text-xs leading-relaxed text-mist-400">
                      {path.length - 1} edge{path.length - 1 === 1 ? '' : 's'} from {start} to {target}. BFS explores nodes in
                      order of distance, so the first time it reaches {target} it has used the fewest possible edges. That
                      guarantee only holds for unweighted graphs.
                    </p>
                  </div>
                ) : (
                  <p className="text-xs leading-relaxed text-amber-300">
                    No path exists from {start} to {target}: they are in different connected components.
                  </p>
                )}
              </div>
            )}
            {!showPath && (
              <p className="mt-2 text-xs leading-relaxed text-mist-400">
                Turn this on to highlight the fewest-edge route from the start node to a target node.
              </p>
            )}
          </section>
        )}

        <section className="rounded-2xl border border-white/10 bg-ink-850/80 p-4">
          <h3 className="font-display text-sm font-semibold text-mist-100">BFS or DFS?</h3>
          <div className="mt-3 space-y-3 text-xs leading-relaxed">
            <div className="rounded-xl border border-cyan-400/20 bg-cyan-400/5 p-3">
              <p className="font-semibold text-cyan-300">Breadth-first search (queue)</p>
              <p className="mt-1 text-mist-300">
                Explores level by level. Use it for shortest paths in unweighted graphs, minimum steps, and level-order
                traversal. Space is O(V) for the queue, since the frontier can hold many nodes.
              </p>
            </div>
            <div className="rounded-xl border border-lime-400/20 bg-lime-400/5 p-3">
              <p className="font-semibold text-lime-300">Depth-first search (stack)</p>
              <p className="mt-1 text-mist-300">
                Follows one path as far as it can, then backtracks. Use it for connectivity, cycle detection, topological
                sorting, backtracking and exploring every reachable state. Does not find shortest paths in general.
              </p>
            </div>
            <p className="text-mist-400">
              Both visit every vertex once and check every edge once with an adjacency list:{' '}
              <span className="font-mono text-mist-200">O(V + E)</span> time, <span className="font-mono text-mist-200">O(V)</span>{' '}
              extra space.
            </p>
          </div>
        </section>

        <section className="rounded-2xl border border-white/10 bg-ink-850/80 p-4">
          <h3 className="font-display text-sm font-semibold text-mist-100">Adjacency list</h3>
          <p className="mt-1 text-xs text-mist-400">The representation the traversals read from.</p>
          <pre className="mt-3 overflow-x-auto rounded-xl border border-white/5 bg-ink-950/80 p-3 font-mono text-xs leading-relaxed text-mist-200">
            {preset.nodes.map((n) => {
              const neighbours = adj[n.id] ?? [];
              return (
                <div key={n.id}>
                  <span className="text-cyan-300">{n.id}</span>
                  <span className="text-mist-500"> → </span>
                  {neighbours.length === 0 ? (
                    <span className="text-mist-500">(none)</span>
                  ) : (
                    neighbours.map((v, i) => (
                      <span key={v}>
                        {i > 0 && <span className="text-mist-500">, </span>}
                        <span className="text-lime-300">{v}</span>
                      </span>
                    ))
                  )}
                </div>
              );
            })}
          </pre>
        </section>
      </aside>
    </div>
  );
}
