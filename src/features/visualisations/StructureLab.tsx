import { Fragment, useEffect, useMemo, useRef, useState } from 'react';
import type { JSX, ReactNode } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { cn } from '../../lib/utils';

/* ================================================================== */
/* Shared presentation primitives                                      */
/* ================================================================== */

type Tone = 'idle' | 'amber' | 'lime' | 'cyan' | 'rose' | 'violet';
type TabId = 'bst' | 'heap' | 'stackqueue' | 'linkedlist' | 'hashtable';

const TONE_STROKE: Record<Tone, string> = {
  idle: 'rgb(var(--c-lab-line) / 0.4)',
  amber: '#fbbf24',
  lime: '#bff257',
  cyan: '#4de6f2',
  rose: '#fb7185',
  violet: '#a78bfa',
};

const TONE_TEXT: Record<Tone, string> = {
  idle: '#e8ecf4',
  amber: '#fcd34d',
  lime: '#d3fa7a',
  cyan: '#7deef8',
  rose: '#fda4af',
  violet: '#c4b5fd',
};

const TONE_FILL: Record<Tone, string> = {
  idle: '#141a28',
  amber: 'rgba(251,191,36,0.20)',
  lime: 'rgba(191,242,87,0.20)',
  cyan: 'rgba(77,230,242,0.20)',
  rose: 'rgba(251,113,133,0.22)',
  violet: 'rgba(167,139,250,0.22)',
};

type ButtonTone = 'default' | 'primary' | 'lime' | 'amber' | 'rose' | 'violet';

const BUTTON_TONES: Record<ButtonTone, string> = {
  default: 'border-white/10 bg-white/[0.04] text-mist-100 hover:border-white/25 hover:bg-white/[0.09]',
  primary: 'border-cyan-400/40 bg-cyan-400/15 text-cyan-300 hover:bg-cyan-400/25',
  lime: 'border-lime-400/40 bg-lime-400/15 text-lime-300 hover:bg-lime-400/25',
  amber: 'border-amber-400/40 bg-amber-400/15 text-amber-300 hover:bg-amber-400/25',
  rose: 'border-rose-400/40 bg-rose-400/15 text-rose-300 hover:bg-rose-400/25',
  violet: 'border-violet-400/40 bg-violet-400/15 text-violet-300 hover:bg-violet-400/25',
};

function Btn({
  children,
  onClick,
  tone = 'default',
  disabled = false,
  type = 'button',
  title,
  className,
}: {
  children: ReactNode;
  onClick?: () => void;
  tone?: ButtonTone;
  disabled?: boolean;
  type?: 'button' | 'submit';
  title?: string;
  className?: string;
}) {
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      title={title}
      className={cn(
        'inline-flex items-center justify-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/70 disabled:cursor-not-allowed disabled:opacity-40',
        BUTTON_TONES[tone],
        className,
      )}
    >
      {children}
    </button>
  );
}

function ValueForm({
  value,
  onChange,
  onSubmit,
  placeholder = 'Value',
  label,
  tone = 'primary',
  disabled = false,
}: {
  value: string;
  onChange: (next: string) => void;
  onSubmit: () => void;
  placeholder?: string;
  label: string;
  tone?: ButtonTone;
  disabled?: boolean;
}) {
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit();
      }}
      className="flex items-center gap-2"
    >
      <input
        type="text"
        inputMode="numeric"
        aria-label="Value"
        value={value}
        disabled={disabled}
        onChange={(e) => onChange(e.target.value.replace(/[^0-9]/g, '').slice(0, 3))}
        placeholder={placeholder}
        className="w-24 rounded-lg border border-white/10 bg-ink-950/70 px-3 py-1.5 font-mono text-sm text-mist-100 placeholder:text-mist-500 focus:border-cyan-400/60 focus:outline-none focus:ring-2 focus:ring-cyan-400/30 disabled:opacity-50"
      />
      <Btn type="submit" tone={tone} disabled={disabled}>
        {label}
      </Btn>
    </form>
  );
}

function parseValue(raw: string, min = 1, max = 999): number | null {
  const trimmed = raw.trim();
  if (!/^\d+$/.test(trimmed)) return null;
  const n = Number(trimmed);
  return Number.isFinite(n) && n >= min && n <= max ? n : null;
}

function randomValue(used: number[] = [], max = 99): number {
  for (let attempt = 0; attempt < 40; attempt++) {
    const n = 1 + Math.floor(Math.random() * max);
    if (!used.includes(n)) return n;
  }
  return 1 + Math.floor(Math.random() * max);
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function Canvas({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div
      className={cn('relative overflow-hidden rounded-xl border border-white/[0.06] bg-ink-950/70', className)}
      style={{
        backgroundImage: 'radial-gradient(rgb(var(--c-lab-line) / 0.12) 1px, transparent 1px)',
        backgroundSize: '18px 18px',
      }}
    >
      {children}
    </div>
  );
}

function Caption({ text, tone = 'idle' }: { text: string; tone?: Tone }) {
  return (
    <div
      aria-live="polite"
      className="flex min-h-[2.75rem] items-center gap-2.5 rounded-xl border border-white/[0.06] bg-ink-950/60 px-3 py-2 text-sm text-mist-200"
    >
      <span
        className="h-2 w-2 shrink-0 rounded-full"
        style={{ backgroundColor: tone === 'idle' ? '#687389' : TONE_STROKE[tone] }}
        aria-hidden="true"
      />
      <span>{text}</span>
    </div>
  );
}

function StatPill({ children }: { children: ReactNode }) {
  return (
    <span className="inline-flex items-center gap-1 rounded-full border border-white/10 bg-white/[0.03] px-2.5 py-1 font-mono text-[11px] text-mist-300">
      {children}
    </span>
  );
}

function OpLog({ entries }: { entries: string[] }) {
  if (entries.length === 0) return null;
  return (
    <div className="rounded-xl border border-white/[0.06] bg-ink-950/50 px-3 py-2.5">
      <p className="mb-1.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-mist-500">Recent operations</p>
      <ul className="space-y-1">
        {entries.map((entry, i) => (
          <li key={`${i}-${entry}`} className="flex gap-2 text-xs text-mist-400">
            <span className="font-mono text-mist-600">{entries.length - i}.</span>
            <span>{entry}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

interface ComplexityRow {
  op: string;
  time: string;
  note: string;
}

function ComplexityTable({ title = 'Operations', rows }: { title?: string; rows: ComplexityRow[] }) {
  return (
    <div className="overflow-hidden rounded-xl border border-white/[0.06] bg-ink-950/50">
      <p className="border-b border-white/[0.06] px-3 py-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-mist-500">
        {title}
      </p>
      <table className="w-full text-left text-xs">
        <thead>
          <tr className="text-mist-500">
            <th scope="col" className="px-3 py-1.5 font-medium">Operation</th>
            <th scope="col" className="px-3 py-1.5 font-medium">Time</th>
            <th scope="col" className="px-3 py-1.5 font-medium">Why</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.op} className="border-t border-white/[0.04]">
              <td className="whitespace-nowrap px-3 py-1.5 font-mono text-mist-200">{row.op}</td>
              <td className="whitespace-nowrap px-3 py-1.5 font-mono text-cyan-300">{row.time}</td>
              <td className="px-3 py-1.5 text-mist-400">{row.note}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function TabHeading({ title, accent, description, children }: { title: string; accent: string; description: string; children?: ReactNode }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-3">
      <div className="min-w-0">
        <h3 className="font-display text-lg font-semibold text-mist-50">
          <span className="mr-2 inline-block h-2 w-2 rounded-full align-middle" style={{ backgroundColor: accent }} aria-hidden="true" />
          {title}
        </h3>
        <p className="mt-0.5 text-sm text-mist-400">{description}</p>
      </div>
      {children ? <div className="flex flex-wrap items-center gap-2">{children}</div> : null}
    </div>
  );
}

function EmptyHint({ children }: { children: ReactNode }) {
  return (
    <div className="flex h-56 flex-col items-center justify-center gap-2 px-6 text-center">
      <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/[0.03] font-mono text-cyan-300">
        {'{ }'}
      </div>
      <p className="max-w-xs text-sm text-mist-400">{children}</p>
    </div>
  );
}

/* ================================================================== */
/* Binary Search Tree: pure logic                                      */
/* ================================================================== */

interface BstNode {
  id: number;
  value: number;
  left: BstNode | null;
  right: BstNode | null;
}

function bstInsert(root: BstNode | null, value: number, id: number): { root: BstNode; path: number[]; insertedId: number | null } {
  const path: number[] = [];
  const state: { insertedId: number | null } = { insertedId: null };
  function ins(node: BstNode | null): BstNode {
    if (node === null) {
      state.insertedId = id;
      return { id, value, left: null, right: null };
    }
    path.push(node.id);
    if (value === node.value) return node;
    if (value < node.value) return { ...node, left: ins(node.left) };
    return { ...node, right: ins(node.right) };
  }
  const nextRoot = ins(root);
  return { root: nextRoot, path, insertedId: state.insertedId };
}

function bstSearch(root: BstNode | null, value: number): { path: number[]; foundId: number | null } {
  const path: number[] = [];
  const state: { foundId: number | null } = { foundId: null };
  let current = root;
  while (current !== null) {
    path.push(current.id);
    if (value === current.value) {
      state.foundId = current.id;
      break;
    }
    current = value < current.value ? current.left : current.right;
  }
  return { path, foundId: state.foundId };
}

function bstDelete(root: BstNode | null, value: number): { root: BstNode | null; path: number[]; deletedId: number | null } {
  const path: number[] = [];
  const state: { deletedId: number | null } = { deletedId: null };
  function removeMin(node: BstNode): BstNode | null {
    if (node.left === null) return node.right;
    return { ...node, left: removeMin(node.left) };
  }
  function del(node: BstNode | null): BstNode | null {
    if (node === null) return null;
    if (value === node.value) {
      state.deletedId = node.id;
      if (node.left === null) return node.right;
      if (node.right === null) return node.left;
      let successor = node.right;
      while (successor.left !== null) successor = successor.left;
      const nextRight = removeMin(node.right);
      return { ...node, value: successor.value, right: nextRight };
    }
    path.push(node.id);
    if (value < node.value) return { ...node, left: del(node.left) };
    return { ...node, right: del(node.right) };
  }
  const nextRoot = del(root);
  return { root: nextRoot, path, deletedId: state.deletedId };
}

function bstFindValue(root: BstNode | null, id: number): number | null {
  if (root === null) return null;
  if (root.id === id) return root.value;
  return bstFindValue(root.left, id) ?? bstFindValue(root.right, id);
}

function bstSize(root: BstNode | null): number {
  if (root === null) return 0;
  return 1 + bstSize(root.left) + bstSize(root.right);
}

type TraversalKind = 'inorder' | 'preorder' | 'postorder' | 'levelorder';

const TRAVERSAL_LABEL: Record<TraversalKind, string> = {
  inorder: 'Inorder (left → node → right)',
  preorder: 'Preorder (node → left → right)',
  postorder: 'Postorder (left → right → node)',
  levelorder: 'Level-order (breadth first)',
};

function traversalOrder(root: BstNode | null, kind: TraversalKind): { id: number; value: number }[] {
  const out: { id: number; value: number }[] = [];
  if (root === null) return out;
  if (kind === 'levelorder') {
    const queue: BstNode[] = [root];
    let head = 0;
    while (head < queue.length) {
      const node = queue[head];
      head += 1;
      if (!node) continue;
      out.push({ id: node.id, value: node.value });
      if (node.left) queue.push(node.left);
      if (node.right) queue.push(node.right);
    }
    return out;
  }
  function walk(node: BstNode | null): void {
    if (node === null) return;
    if (kind === 'preorder') out.push({ id: node.id, value: node.value });
    walk(node.left);
    if (kind === 'inorder') out.push({ id: node.id, value: node.value });
    walk(node.right);
    if (kind === 'postorder') out.push({ id: node.id, value: node.value });
  }
  walk(root);
  return out;
}

interface LaidBstNode {
  id: number;
  value: number;
  x: number;
  y: number;
  parentId: number | null;
}

function layoutBst(root: BstNode | null): { nodes: LaidBstNode[]; width: number; height: number } {
  const nodes: LaidBstNode[] = [];
  const X_GAP = 60;
  const Y_GAP = 68;
  const PAD = 36;
  let counter = 0;
  let maxDepth = 0;
  function walk(node: BstNode | null, depth: number, parentId: number | null): void {
    if (node === null) return;
    walk(node.left, depth + 1, node.id);
    nodes.push({ id: node.id, value: node.value, x: PAD + counter * X_GAP, y: PAD + depth * Y_GAP, parentId });
    counter += 1;
    if (depth > maxDepth) maxDepth = depth;
    walk(node.right, depth + 1, node.id);
  }
  walk(root, 0, null);
  return {
    nodes,
    width: Math.max(PAD * 2 + Math.max(counter - 1, 0) * X_GAP, 320),
    height: PAD * 2 + maxDepth * Y_GAP + 8,
  };
}

/* ================================================================== */
/* Binary Search Tree: tab                                             */
/* ================================================================== */

const BST_STARTER = [50, 30, 70, 20, 40, 60, 80];

function BstTab(): JSX.Element {
  const reduce = useReducedMotion() ?? false;
  const delay = reduce ? 110 : 420;

  const buildStarter = () => {
    let root: BstNode | null = null;
    let id = 1;
    for (const v of BST_STARTER) {
      root = bstInsert(root, v, id).root;
      id += 1;
    }
    return { root, nextId: id };
  };

  const initial = useMemo(buildStarter, []);
  const [root, setRoot] = useState<BstNode | null>(initial.root);
  const [activeIds, setActiveIds] = useState<number[]>([]);
  const [tone, setTone] = useState<Tone>('idle');
  const [caption, setCaption] = useState('Starter tree loaded. Insert, search, delete or run a traversal.');
  const [log, setLog] = useState<string[]>(['Built a balanced starter tree with 7 keys.']);
  const [input, setInput] = useState('');
  const [output, setOutput] = useState<{ label: string; values: number[] } | null>(null);
  const [busy, setBusy] = useState(false);

  const nextIdRef = useRef(initial.nextId);
  const busyRef = useRef(false);
  const runRef = useRef(0);

  useEffect(() => {
    return () => {
      runRef.current += 1;
    };
  }, []);

  const alive = (run: number) => runRef.current === run;

  async function withRun(task: (run: number) => Promise<void>): Promise<void> {
    if (busyRef.current) return;
    busyRef.current = true;
    setBusy(true);
    const run = ++runRef.current;
    try {
      await task(run);
    } finally {
      if (alive(run)) {
        busyRef.current = false;
        setBusy(false);
      }
    }
  }

  const record = (text: string) => {
    setCaption(text);
    setLog((prev) => [text, ...prev].slice(0, 4));
  };

  const highlight = (ids: number[], nextTone: Tone, text: string) => {
    setActiveIds(ids);
    setTone(nextTone);
    setCaption(text);
  };

  const layout = useMemo(() => layoutBst(root), [root]);
  const nodeCount = useMemo(() => bstSize(root), [root]);
  const height = layout.nodes.reduce((max, n) => Math.max(max, n.y), 0);

  const handleInsert = () =>
    withRun(async (run) => {
      setOutput(null);
      const value = parseValue(input);
      if (value === null) {
        record('Enter a whole number from 1 to 999 first.');
        return;
      }
      const result = bstInsert(root, value, nextIdRef.current);
      for (const id of result.path) {
        if (!alive(run)) return;
        const v = bstFindValue(root, id);
        highlight([id], 'amber', `Insert ${value}: compare ${value} with ${v ?? '?'} → go ${value < (v ?? 0) ? 'left' : 'right'}.`);
        await sleep(delay);
        if (!alive(run)) return;
      }
      if (result.insertedId === null) {
        highlight([], 'idle', '');
        record(`Insert ${value}: key already exists. A BST keeps each key once.`);
        return;
      }
      nextIdRef.current += 1;
      setRoot(result.root);
      highlight([result.insertedId], 'cyan', `Insert ${value}: placed as a new leaf after ${result.path.length} comparison${result.path.length === 1 ? '' : 's'}.`);
      record(`Inserted ${value} as a leaf (${result.path.length} comparisons).`);
      setInput('');
    });

  const handleSearch = () =>
    withRun(async (run) => {
      setOutput(null);
      const value = parseValue(input);
      if (value === null) {
        record('Enter a whole number from 1 to 999 to search for.');
        return;
      }
      const result = bstSearch(root, value);
      const visited: number[] = [];
      for (const id of result.path) {
        if (!alive(run)) return;
        visited.push(id);
        const v = bstFindValue(root, id);
        const next = v === value ? 'found it' : value < (v ?? 0) ? 'go left' : 'go right';
        highlight([...visited], 'amber', `Search ${value}: at ${v ?? '?'} → ${next}.`);
        await sleep(delay);
      }
      if (!alive(run)) return;
      if (result.foundId !== null) {
        highlight([result.foundId], 'lime', `Search ${value}: found after ${result.path.length} comparison${result.path.length === 1 ? '' : 's'}. Every step halved the search range.`);
        record(`Found ${value} in ${result.path.length} comparison${result.path.length === 1 ? '' : 's'}.`);
      } else {
        highlight([], 'idle', '');
        record(`Search ${value}: not present. The path ended at a missing child after ${result.path.length} comparisons.`);
      }
    });

  const handleDelete = () =>
    withRun(async (run) => {
      setOutput(null);
      const value = parseValue(input);
      if (value === null) {
        record('Enter a whole number from 1 to 999 to delete.');
        return;
      }
      const probe = bstSearch(root, value);
      if (probe.foundId === null) {
        for (const id of probe.path) {
          if (!alive(run)) return;
          highlight([id], 'amber', `Delete ${value}: not here. ${value} vs ${bstFindValue(root, id) ?? '?'}, keep looking.`);
          await sleep(delay / 2);
        }
        if (!alive(run)) return;
        highlight([], 'idle', '');
        record(`Delete ${value}: key not found, tree unchanged.`);
        return;
      }
      for (const id of probe.path) {
        if (!alive(run)) return;
        highlight([id], 'amber', `Delete ${value}: compare with ${bstFindValue(root, id) ?? '?'} to locate the node.`);
        await sleep(delay);
      }
      if (!alive(run)) return;
      const result = bstDelete(root, value);
      setRoot(result.root);
      const stillThere = result.deletedId !== null && bstFindValue(result.root, result.deletedId) !== null;
      const nextTone: Tone = 'rose';
      highlight(stillThere && result.deletedId !== null ? [result.deletedId] : [], nextTone, `Delete ${value}: node removed.${stillThere ? ' Two children: the in-order successor replaced its value.' : ''}`);
      record(`Deleted ${value}${stillThere ? ' (replaced by its in-order successor)' : ''}.`);
      setActiveIds(stillThere && result.deletedId !== null ? [result.deletedId] : []);
      setTone(nextTone);
    });

  const handleTraversal = (kind: TraversalKind) =>
    withRun(async (run) => {
      const order = traversalOrder(root, kind);
      const label = TRAVERSAL_LABEL[kind];
      if (order.length === 0) {
        record('The tree is empty. Insert a value first.');
        return;
      }
      const collected: number[] = [];
      setOutput({ label, values: [] });
      setTone('violet');
      for (let i = 0; i < order.length; i++) {
        if (!alive(run)) return;
        const node = order[i];
        if (!node) continue;
        setActiveIds([node.id]);
        setCaption(`${label}: visit ${node.value}.`);
        collected.push(node.value);
        setOutput({ label, values: [...collected] });
        await sleep(Math.max(120, delay * 0.75));
      }
      if (!alive(run)) return;
      setActiveIds([]);
      setTone('idle');
      record(`${label} → ${collected.join(', ')}`);
      if (kind === 'inorder') {
        setCaption(`Inorder finished: ${collected.join(', ')}. Notice it is sorted. That is the BST ordering property.`);
      }
    });

  const handleRandom = () =>
    withRun(async (run) => {
      if (!alive(run)) return;
      setOutput(null);
      const used: number[] = [];
      let nextRoot = root;
      const inserted: number[] = [];
      const ids: number[] = [];
      for (let k = 0; k < 5; k++) {
        const v = randomValue(used);
        used.push(v);
        const res = bstInsert(nextRoot, v, nextIdRef.current);
        if (res.insertedId !== null) {
          nextIdRef.current += 1;
          inserted.push(v);
          ids.push(res.insertedId);
        }
        nextRoot = res.root;
      }
      setRoot(nextRoot);
      if (inserted.length === 0) {
        record('Those random keys were all duplicates, so nothing was inserted.');
        return;
      }
      highlight(ids, 'cyan', '');
      record(`Random insert: added ${inserted.join(', ')}.`);
    });

  const handleClear = () => {
    if (busyRef.current) return;
    runRef.current += 1;
    setRoot(null);
    setActiveIds([]);
    setTone('idle');
    setOutput(null);
    setLog([]);
    record('Tree cleared. Insert a value to start a new tree.');
  };

  const activeSet = useMemo(() => new Set(activeIds), [activeIds]);
  const nodeById = useMemo(() => new Map(layout.nodes.map((n) => [n.id, n])), [layout.nodes]);
  const nodeRadius = 19;
  const motionTransition = reduce ? { duration: 0 } : { type: 'spring' as const, stiffness: 340, damping: 30 };

  return (
    <div className="space-y-4">
      <TabHeading title="Binary Search Tree" accent={TONE_STROKE.cyan} description="Every left subtree is smaller, every right subtree is larger. Watch each comparison steer the search.">
        <StatPill>nodes: {nodeCount}</StatPill>
        <StatPill>height: {nodeCount === 0 ? 0 : Math.round(height / 68) + 1}</StatPill>
      </TabHeading>

      <div className="flex flex-wrap items-center gap-2" aria-busy={busy}>
        <ValueForm value={input} onChange={setInput} onSubmit={handleInsert} label="Insert" tone="primary" disabled={busy} />
        <Btn onClick={handleSearch} tone="lime" disabled={busy}>Search</Btn>
        <Btn onClick={handleDelete} tone="rose" disabled={busy}>Delete</Btn>
        <Btn onClick={handleRandom} tone="violet" disabled={busy}>Random ×5</Btn>
        <Btn onClick={handleClear} disabled={busy}>Clear</Btn>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <span className="text-[11px] uppercase tracking-[0.14em] text-mist-500">Traverse</span>
        {(Object.keys(TRAVERSAL_LABEL) as TraversalKind[]).map((kind) => (
          <Btn key={kind} onClick={() => handleTraversal(kind)} disabled={busy || root === null} className="font-mono normal-case">
            {kind}
          </Btn>
        ))}
      </div>

      <Canvas>
        {root === null ? (
          <EmptyHint>This tree is empty. Type a number and press Insert, or use Random ×5 to grow one.</EmptyHint>
        ) : (
          <div className="overflow-x-auto">
            <svg
              role="img"
              aria-label={`Binary search tree with ${nodeCount} nodes`}
              viewBox={`0 0 ${layout.width} ${layout.height}`}
              width={layout.width}
              height={layout.height}
              className="block max-w-none"
              style={{ minWidth: Math.min(layout.width, 640) }}
            >
              <AnimatePresence>
                {layout.nodes.map((node) => {
                  const parent = node.parentId !== null ? nodeById.get(node.parentId) : undefined;
                  if (!parent) return null;
                  return (
                    <motion.line
                      key={`edge-${node.id}`}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1, x1: parent.x, y1: parent.y + nodeRadius, x2: node.x, y2: node.y - nodeRadius }}
                      exit={{ opacity: 0 }}
                      transition={motionTransition}
                      stroke={activeSet.has(node.id) ? TONE_STROKE[tone] : 'rgb(var(--c-lab-line) / 0.28)'}
                      strokeWidth={activeSet.has(node.id) ? 2 : 1.5}
                    />
                  );
                })}
              </AnimatePresence>
              <AnimatePresence>
                {layout.nodes.map((node) => {
                  const active = activeSet.has(node.id);
                  const nodeTone: Tone = active ? tone : 'idle';
                  return (
                    <motion.g
                      key={node.id}
                      initial={{ opacity: 0, x: node.x, y: node.y }}
                      animate={{ opacity: 1, x: node.x, y: node.y }}
                      exit={{ opacity: 0 }}
                      transition={motionTransition}
                    >
                      <circle r={nodeRadius} fill={TONE_FILL[nodeTone]} stroke={TONE_STROKE[nodeTone]} strokeWidth={active ? 2.5 : 1.5} />
                      <text
                        textAnchor="middle"
                        dominantBaseline="central"
                        fontFamily='"JetBrains Mono Variable", ui-monospace, monospace'
                        fontSize={12}
                        fontWeight={600}
                        fill={TONE_TEXT[nodeTone]}
                      >
                        {node.value}
                      </text>
                    </motion.g>
                  );
                })}
              </AnimatePresence>
            </svg>
          </div>
        )}
      </Canvas>

      {output ? (
        <div className="rounded-xl border border-violet-400/20 bg-violet-400/[0.06] px-3 py-2.5">
          <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-violet-300">{output.label}</p>
          <p className="mt-1 break-words font-mono text-sm text-mist-100">
            {output.values.length > 0 ? output.values.join(' → ') : 'visiting…'}
          </p>
        </div>
      ) : null}

      <Caption text={caption} tone={tone} />

      <div className="grid gap-3 lg:grid-cols-2">
        <ComplexityTable
          title="BST operations"
          rows={[
            { op: 'search', time: 'O(log n) avg · O(n) worst', note: 'One node per level. A balanced tree has log n levels; a skewed tree has n.' },
            { op: 'insert', time: 'O(log n) avg · O(n) worst', note: 'Walk down to an empty child, then attach the leaf.' },
            { op: 'delete', time: 'O(log n) avg · O(n) worst', note: 'Two children: copy the in-order successor, then remove it from the right subtree.' },
            { op: 'traversal', time: 'O(n)', note: 'Every node is visited exactly once.' },
          ]}
        />
        <div className="space-y-3">
          <div className="rounded-xl border border-white/[0.06] bg-ink-950/50 px-3 py-2.5 text-xs text-mist-400">
            <p className="mb-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-mist-500">Invariant</p>
            <p>
              For every node: all keys in the left subtree are smaller, all keys in the right subtree are larger. Inorder traversal prints keys in sorted order.
              Plain BSTs do not rebalance, so inserting sorted keys degrades them to a linked list. That is why the standard library uses balanced trees for{' '}
              <span className="font-mono text-mist-200">std::map</span> and <span className="font-mono text-mist-200">std::set</span>.
            </p>
          </div>
          <OpLog entries={log} />
        </div>
      </div>
    </div>
  );
}

/* ================================================================== */
/* Min-Heap: pure logic                                                */
/* ================================================================== */

const HEAP_CAPACITY = 15;

interface HeapSnap {
  heap: number[];
  marks: number[];
  tone: Tone;
  caption: string;
}

function heapInsertSnaps(input: number[], value: number): HeapSnap[] {
  const snaps: HeapSnap[] = [];
  const a = [...input, value];
  let i = a.length - 1;
  snaps.push({ heap: [...a], marks: [i], tone: 'cyan', caption: `Insert ${value}: place it at index ${i}, the next free leaf.` });
  while (i > 0) {
    const parent = Math.floor((i - 1) / 2);
    const current = a[i] as number;
    const parentValue = a[parent] as number;
    if (parentValue <= current) {
      snaps.push({ heap: [...a], marks: [i, parent], tone: 'amber', caption: `${current} ≥ parent ${parentValue}. Heap order holds, stop bubbling.` });
      return snaps;
    }
    a[i] = parentValue;
    a[parent] = current;
    snaps.push({ heap: [...a], marks: [parent, i], tone: 'amber', caption: `${current} < parent ${parentValue}: swap up to index ${parent}.` });
    i = parent;
  }
  snaps.push({ heap: [...a], marks: [0], tone: 'lime', caption: `${value} reached the root. It is the new minimum. Heap property restored.` });
  return snaps;
}

function heapExtractSnaps(input: number[]): { extracted: number | null; snaps: HeapSnap[] } {
  if (input.length === 0) return { extracted: null, snaps: [] };
  const a = [...input];
  const min = a[0] as number;
  const snaps: HeapSnap[] = [];
  const last = a.pop() as number;
  if (a.length === 0) {
    snaps.push({ heap: [], marks: [], tone: 'rose', caption: `Extract-min: ${min} removed. The heap is now empty.` });
    return { extracted: min, snaps };
  }
  a[0] = last;
  snaps.push({ heap: [...a], marks: [0], tone: 'rose', caption: `Extract-min ${min}: move the last leaf (${last}) to the root, then sift down.` });
  let i = 0;
  for (;;) {
    const left = 2 * i + 1;
    const right = 2 * i + 2;
    let smallest = i;
    if (left < a.length && (a[left] as number) < (a[smallest] as number)) smallest = left;
    if (right < a.length && (a[right] as number) < (a[smallest] as number)) smallest = right;
    if (smallest === i) {
      snaps.push({ heap: [...a], marks: [i], tone: 'lime', caption: `${a[i]} ≥ its children. Heap property restored.` });
      break;
    }
    const current = a[i] as number;
    const child = a[smallest] as number;
    a[i] = child;
    a[smallest] = current;
    snaps.push({ heap: [...a], marks: [i, smallest], tone: 'amber', caption: `Swap ${current} with its smaller child ${child} (index ${smallest}).` });
    i = smallest;
  }
  return { extracted: min, snaps };
}

function buildMinHeap(values: number[]): number[] {
  const a: number[] = [];
  for (const value of values) {
    a.push(value);
    let i = a.length - 1;
    while (i > 0) {
      const parent = Math.floor((i - 1) / 2);
      if ((a[parent] as number) <= (a[i] as number)) break;
      const tmp = a[parent] as number;
      a[parent] = a[i] as number;
      a[i] = tmp;
      i = parent;
    }
  }
  return a;
}

function heapTreeLayout(n: number): { positions: { x: number; y: number }[]; width: number; height: number } {
  const WIDTH = 720;
  const PAD = 30;
  const Y_GAP = 62;
  const positions: { x: number; y: number }[] = [];
  for (let i = 0; i < n; i++) {
    const depth = Math.floor(Math.log2(i + 1));
    const first = 2 ** depth - 1;
    const slots = 2 ** depth;
    const pos = i - first;
    positions.push({ x: PAD + ((pos + 0.5) * (WIDTH - 2 * PAD)) / slots, y: PAD + depth * Y_GAP });
  }
  const levels = n === 0 ? 0 : Math.floor(Math.log2(n)) + 1;
  return { positions, width: WIDTH, height: PAD * 2 + Math.max(levels - 1, 0) * Y_GAP };
}

/* ================================================================== */
/* Min-Heap: tab                                                       */
/* ================================================================== */

const HEAP_STARTER = [3, 9, 4, 12, 10, 7, 8];

function HeapTab(): JSX.Element {
  const reduce = useReducedMotion() ?? false;
  const stepMs = reduce ? 140 : 560;

  const [heap, setHeap] = useState<number[]>(() => buildMinHeap(HEAP_STARTER));
  const [marks, setMarks] = useState<number[]>([]);
  const [tone, setTone] = useState<Tone>('idle');
  const [caption, setCaption] = useState('A valid min-heap: every parent is smaller than or equal to its children.');
  const [log, setLog] = useState<string[]>(['Built a min-heap from 7 values.']);
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);

  const busyRef = useRef(false);
  const runRef = useRef(0);
  useEffect(() => {
    return () => {
      runRef.current += 1;
    };
  }, []);
  const alive = (run: number) => runRef.current === run;

  const record = (text: string) => {
    setCaption(text);
    setLog((prev) => [text, ...prev].slice(0, 4));
  };

  async function playSnaps(snaps: HeapSnap[], run: number, finalLog?: string): Promise<void> {
    for (const snap of snaps) {
      if (!alive(run)) return;
      setHeap(snap.heap);
      setMarks(snap.marks);
      setTone(snap.tone);
      setCaption(snap.caption);
      await sleep(stepMs);
    }
    if (finalLog !== undefined && alive(run)) record(finalLog);
  }

  async function withRun(task: (run: number) => Promise<void>): Promise<void> {
    if (busyRef.current) return;
    busyRef.current = true;
    setBusy(true);
    const run = ++runRef.current;
    try {
      await task(run);
    } finally {
      if (alive(run)) {
        busyRef.current = false;
        setBusy(false);
      }
    }
  }

  const handleInsert = () =>
    withRun(async (run) => {
      const value = parseValue(input, 0, 999);
      if (value === null) {
        record('Enter a whole number from 0 to 999 first.');
        return;
      }
      if (heap.length >= HEAP_CAPACITY) {
        record(`Heap display is capped at ${HEAP_CAPACITY} nodes. Extract the minimum to make room.`);
        return;
      }
      const snaps = heapInsertSnaps(heap, value);
      await playSnaps(snaps, run, `Inserted ${value}: ${snaps.length - 1} comparison${snaps.length - 1 === 1 ? '' : 's'} while bubbling up.`);
      setInput('');
    });

  const handleExtract = () =>
    withRun(async (run) => {
      if (heap.length === 0) {
        record('Heap is empty. Nothing to extract.');
        return;
      }
      const { extracted, snaps } = heapExtractSnaps(heap);
      if (extracted === null) return;
      await playSnaps(snaps, run, `Extracted minimum ${extracted}. The smallest value was at the root, O(log n).`);
    });

  const handleRandom = () => {
    if (busyRef.current) return;
    const used: number[] = [];
    const values = Array.from({ length: 8 }, () => {
      const v = randomValue(used, 99);
      used.push(v);
      return v;
    });
    const next = buildMinHeap(values);
    setHeap(next);
    setMarks([]);
    setTone('cyan');
    record(`New random heap built from ${values.join(', ')}.`);
  };

  const handleClear = () => {
    if (busyRef.current) return;
    runRef.current += 1;
    setHeap([]);
    setMarks([]);
    setTone('idle');
    setLog([]);
    record('Heap cleared. Insert a value to start again.');
  };

  const layout = useMemo(() => heapTreeLayout(heap.length), [heap.length]);
  const markSet = useMemo(() => new Set(marks), [marks]);
  const transition = reduce ? { duration: 0 } : { type: 'spring' as const, stiffness: 340, damping: 28 };

  return (
    <div className="space-y-4">
      <TabHeading title="Min-Heap" accent={TONE_STROKE.lime} description="A complete binary tree stored in an array: the smallest value always sits at the root. Watch new values bubble up and the root sift down.">
        <StatPill>size: {heap.length} / {HEAP_CAPACITY}</StatPill>
        <StatPill>min: {heap.length > 0 ? heap[0] : '–'}</StatPill>
      </TabHeading>

      <div className="flex flex-wrap items-center gap-2" aria-busy={busy}>
        <ValueForm value={input} onChange={setInput} onSubmit={handleInsert} label="Insert" tone="primary" disabled={busy} />
        <Btn onClick={handleExtract} tone="rose" disabled={busy}>Extract min</Btn>
        <Btn onClick={handleRandom} tone="violet" disabled={busy}>Random ×8</Btn>
        <Btn onClick={handleClear} disabled={busy}>Clear</Btn>
      </div>

      <Canvas>
        {heap.length === 0 ? (
          <EmptyHint>The heap is empty. Insert a value and it becomes the root. Extract-min removes the root and lets the last leaf sift down.</EmptyHint>
        ) : (
          <div className="space-y-3 p-2">
            <svg
              role="img"
              aria-label={`Min-heap tree with ${heap.length} nodes`}
              viewBox={`0 0 ${layout.width} ${layout.height}`}
              className="block h-auto w-full"
              style={{ maxHeight: 330 }}
            >
              {heap.map((_, i) => {
                if (i === 0) return null;
                const parent = Math.floor((i - 1) / 2);
                const from = layout.positions[parent];
                const to = layout.positions[i];
                if (!from || !to) return null;
                return (
                  <motion.line
                    key={`h-edge-${i}`}
                    initial={false}
                    animate={{ x1: from.x, y1: from.y + 17, x2: to.x, y2: to.y - 17, opacity: 1 }}
                    transition={transition}
                    stroke={markSet.has(i) && markSet.has(parent) ? TONE_STROKE[tone] : 'rgb(var(--c-lab-line) / 0.28)'}
                    strokeWidth={markSet.has(i) && markSet.has(parent) ? 2 : 1.5}
                  />
                );
              })}
              {heap.map((value, i) => {
                const pos = layout.positions[i];
                if (!pos) return null;
                const marked = markSet.has(i);
                const nodeTone: Tone = marked ? tone : 'idle';
                return (
                  <motion.g key={`h-node-${i}`} initial={false} animate={{ x: pos.x, y: pos.y }} transition={transition}>
                    <circle r={17} fill={TONE_FILL[nodeTone]} stroke={TONE_STROKE[nodeTone]} strokeWidth={marked ? 2.5 : 1.5} />
                    <text
                      textAnchor="middle"
                      dominantBaseline="central"
                      fontFamily='"JetBrains Mono Variable", ui-monospace, monospace'
                      fontSize={11}
                      fontWeight={600}
                      fill={TONE_TEXT[nodeTone]}
                    >
                      {value}
                    </text>
                  </motion.g>
                );
              })}
            </svg>
            <div className="border-t border-white/[0.06] px-2 pt-3">
              <p className="mb-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-mist-500">The same heap as an array. The parent of i is ⌊(i − 1) / 2⌋</p>
              <div className="flex flex-wrap gap-1.5">
                {heap.map((value, i) => {
                  const marked = markSet.has(i);
                  return (
                    <motion.div key={`arr-${i}`} layout initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} transition={reduce ? { duration: 0 } : { duration: 0.2 }} className="flex flex-col items-center gap-1">
                      <div
                        className={cn('flex h-9 min-w-[2.75rem] items-center justify-center rounded-lg border px-1.5 font-mono text-sm', !marked && 'border-white/10 bg-ink-800/80 text-mist-200')}
                        style={marked ? { borderColor: TONE_STROKE[tone], backgroundColor: TONE_FILL[tone], color: TONE_TEXT[tone] } : undefined}
                      >
                        {value}
                      </div>
                      <span className="font-mono text-[10px] text-mist-500">{i}</span>
                    </motion.div>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </Canvas>

      <Caption text={caption} tone={tone} />

      <div className="grid gap-3 lg:grid-cols-2">
        <ComplexityTable
          title="Heap operations"
          rows={[
            { op: 'peek-min', time: 'O(1)', note: 'The minimum is always the root, index 0.' },
            { op: 'insert', time: 'O(log n)', note: 'Append at the end, then bubble up past smaller parents.' },
            { op: 'extract-min', time: 'O(log n)', note: 'Move the last leaf to the root, then sift down the smaller child.' },
            { op: 'search (any value)', time: 'O(n)', note: 'Heaps order parents and children only. They are not search trees.' },
          ]}
        />
        <div className="space-y-3">
          <div className="rounded-xl border border-white/[0.06] bg-ink-950/50 px-3 py-2.5 text-xs text-mist-400">
            <p className="mb-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-mist-500">Heap-order invariant</p>
            <p>
              For every index <span className="font-mono text-mist-200">i</span>:{' '}
              <span className="font-mono text-mist-200">a[parent(i)] ≤ a[i]</span>. There is no ordering between siblings, so the array is not sorted. In C++,{' '}
              <span className="font-mono text-mist-200">std::priority_queue</span> is a max-heap by default; pass{' '}
              <span className="font-mono text-mist-200">std::greater&lt;int&gt;</span> to get a min-heap.
            </p>
          </div>
          <OpLog entries={log} />
        </div>
      </div>
    </div>
  );
}

/* ================================================================== */
/* Stack & Queue: tab                                                  */
/* ================================================================== */

const LINEAR_CAPACITY = 8;

type LinearMode = 'stack' | 'queue';

function StackQueueTab(): JSX.Element {
  const reduce = useReducedMotion() ?? false;
  const [mode, setMode] = useState<LinearMode>('stack');
  const [items, setItems] = useState<number[]>([14, 27, 5]);
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const [tone, setTone] = useState<Tone>('idle');
  const [caption, setCaption] = useState('A stack with three values. The top (last pushed) is the only value you can reach.');
  const [log, setLog] = useState<string[]>([]);
  const [input, setInput] = useState('');

  const isStack = mode === 'stack';
  const name = isStack ? 'Stack' : 'Queue';
  const addName = isStack ? 'push' : 'enqueue';
  const removeName = isStack ? 'pop' : 'dequeue';
  const addTime = isStack ? 'O(1) amortised' : 'O(1)';

  const record = (text: string, nextTone: Tone) => {
    setCaption(text);
    setTone(nextTone);
    setLog((prev) => [text, ...prev].slice(0, 4));
  };

  const switchMode = (next: LinearMode) => {
    if (next === mode) return;
    setMode(next);
    setItems([]);
    setActiveIndex(null);
    setTone('idle');
    setLog([]);
    setCaption(
      next === 'stack'
        ? 'Empty stack. LIFO: the last value pushed is the first one popped.'
        : 'Empty queue. FIFO: the value enqueued first is the one dequeued first.',
    );
  };

  const handleAdd = () => {
    const value = parseValue(input, 0, 999);
    if (value === null) {
      record('Enter a whole number from 0 to 999 first.', 'amber');
      return;
    }
    if (items.length >= LINEAR_CAPACITY) {
      record(`${name} is full (capacity ${LINEAR_CAPACITY}). ${removeName}() something first.`, 'rose');
      return;
    }
    const next = [...items, value];
    setItems(next);
    setActiveIndex(next.length - 1);
    setInput('');
    record(
      isStack
        ? `push(${value}) → placed on top of the stack. ${addTime}.`
        : `enqueue(${value}) → placed at the back of the queue. ${addTime}.`,
      'cyan',
    );
  };

  const handleRemove = () => {
    if (items.length === 0) {
      record(`${name} is empty, so there is nothing to ${removeName}.`, 'amber');
      return;
    }
    const value = isStack ? (items[items.length - 1] as number) : (items[0] as number);
    const next = isStack ? items.slice(0, -1) : items.slice(1);
    setItems(next);
    setActiveIndex(null);
    record(
      isStack
        ? `pop() → ${value}. LIFO: the most recently pushed item leaves first. ${addTime}.`
        : `dequeue() → ${value}. FIFO: the item that waited longest leaves first. ${addTime}.`,
      'rose',
    );
  };

  const handlePeek = () => {
    if (items.length === 0) {
      record(`${name} is empty, so there is nothing to peek at.`, 'amber');
      return;
    }
    const index = isStack ? items.length - 1 : 0;
    setActiveIndex(index);
    record(`peek() → ${items[index]}. O(1). The value stays in place.`, 'amber');
  };

  const handleClear = () => {
    setItems([]);
    setActiveIndex(null);
    record(`${name} cleared.`, 'idle');
  };

  const slotTransition = reduce ? { duration: 0 } : { type: 'spring' as const, stiffness: 420, damping: 32 };

  const slot = (index: number) => {
    const filled = index < items.length;
    const value = filled ? items[index] : undefined;
    const active = activeIndex === index && filled;
    const slotTone: Tone = active ? tone : 'idle';
    return { filled, value, active, slotTone };
  };

  const pointerFor = (index: number): string => {
    if (items.length === 0) return '';
    const labels: string[] = [];
    if (isStack) {
      if (index === items.length - 1) labels.push('top');
      if (index === 0) labels.push('bottom');
    } else {
      if (index === 0) labels.push('front');
      if (index === items.length - 1) labels.push('back');
    }
    return labels.join(' · ');
  };

  return (
    <div className="space-y-4">
      <TabHeading title="Stack & Queue" accent={TONE_STROKE.amber} description="Two ways to restrict where you may add and remove. Pick a discipline and watch the ends change.">
        <StatPill>size: {items.length} / {LINEAR_CAPACITY}</StatPill>
      </TabHeading>

      <div role="tablist" aria-label="Linear structure" className="inline-flex rounded-xl border border-white/10 bg-ink-950/60 p-1">
        {(['stack', 'queue'] as LinearMode[]).map((m) => (
          <button
            key={m}
            type="button"
            role="tab"
            aria-selected={mode === m}
            onClick={() => switchMode(m)}
            className={cn(
              'rounded-lg px-3 py-1.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/70',
              mode === m ? 'bg-cyan-400/15 text-cyan-300' : 'text-mist-400 hover:text-mist-100',
            )}
          >
            {m === 'stack' ? 'Stack · LIFO' : 'Queue · FIFO'}
          </button>
        ))}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <ValueForm value={input} onChange={setInput} onSubmit={handleAdd} label={addName} tone="primary" placeholder="Value" />
        <Btn onClick={handleRemove} tone="rose">{removeName}</Btn>
        <Btn onClick={handlePeek} tone="amber">peek</Btn>
        <Btn onClick={handleClear}>Clear</Btn>
      </div>

      <Canvas>
        <div className="p-3 sm:p-4">
          <p className="mb-3 text-[10px] font-semibold uppercase tracking-[0.16em] text-mist-500">
            {isStack ? 'Top of stack is at the top · fixed capacity of 8 slots' : 'Front is on the left, back on the right · fixed capacity of 8 slots'}
          </p>
          {isStack ? (
            <div className="flex flex-col items-center gap-1.5">
              {Array.from({ length: LINEAR_CAPACITY }, (_, row) => LINEAR_CAPACITY - 1 - row).map((index) => {
                const s = slot(index);
                const pointer = pointerFor(index);
                return (
                  <div key={index} className="flex w-full max-w-xs items-center gap-2">
                    <div className="h-10 flex-1">
                      {s.filled ? (
                        <motion.div
                          layout
                          initial={{ opacity: 0, x: -10 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={slotTransition}
                          className={cn('flex h-10 items-center justify-center rounded-lg border font-mono text-sm', !s.active && 'border-white/10 bg-ink-800/90 text-mist-100')}
                          style={s.active ? { borderColor: TONE_STROKE[s.slotTone], backgroundColor: TONE_FILL[s.slotTone], color: TONE_TEXT[s.slotTone] } : undefined}
                        >
                          {s.value}
                        </motion.div>
                      ) : (
                        <div className="flex h-10 items-center justify-center rounded-lg border border-dashed border-white/[0.07] text-[10px] text-mist-600">empty</div>
                      )}
                    </div>
                    <span className={cn('w-16 shrink-0 text-[10px] font-semibold uppercase tracking-[0.12em]', pointer ? 'text-amber-300' : 'text-transparent')}>{pointer || '·'}</span>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="overflow-x-auto pb-1">
              <div className="flex min-w-max items-start justify-center gap-1.5 px-1">
                {Array.from({ length: LINEAR_CAPACITY }, (_, index) => {
                  const s = slot(index);
                  const pointer = pointerFor(index);
                  return (
                    <div key={index} className="flex w-14 flex-col items-center gap-1.5">
                      <div className="h-11 w-full">
                        {s.filled ? (
                          <motion.div
                            layout
                            initial={{ opacity: 0, scale: 0.85 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={slotTransition}
                            className={cn('flex h-11 items-center justify-center rounded-lg border font-mono text-sm', !s.active && 'border-white/10 bg-ink-800/90 text-mist-100')}
                            style={s.active ? { borderColor: TONE_STROKE[s.slotTone], backgroundColor: TONE_FILL[s.slotTone], color: TONE_TEXT[s.slotTone] } : undefined}
                          >
                            {s.value}
                          </motion.div>
                        ) : (
                          <div className="flex h-11 items-center justify-center rounded-lg border border-dashed border-white/[0.07] text-[10px] text-mist-600">–</div>
                        )}
                      </div>
                      <span className={cn('h-4 text-[10px] font-semibold uppercase tracking-[0.08em]', pointer ? 'text-amber-300' : 'text-mist-600')}>{pointer || '·'}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </Canvas>

      <Caption text={caption} tone={tone} />

      <div className="grid gap-3 lg:grid-cols-2">
        <ComplexityTable
          title={`${name} operations`}
          rows={
            isStack
              ? [
                  { op: 'push', time: 'O(1) amortised', note: 'Add to the back of the underlying vector or deque.' },
                  { op: 'pop', time: 'O(1)', note: 'Remove the most recently added element.' },
                  { op: 'top / peek', time: 'O(1)', note: 'Read the element at the end without removing it.' },
                  { op: 'find an element', time: 'O(n)', note: 'If you need lookup, a stack is the wrong tool.' },
                ]
              : [
                  { op: 'enqueue', time: 'O(1)', note: 'Add to the back (std::deque gives O(1) at both ends).' },
                  { op: 'dequeue', time: 'O(1)', note: 'Remove from the front. std::vector would make this O(n). Avoid it for queues.' },
                  { op: 'front / back', time: 'O(1)', note: 'Read either end without removing it.' },
                  { op: 'find an element', time: 'O(n)', note: 'Queues are for order, not for lookup.' },
                ]
          }
        />
        <div className="space-y-3">
          <div className="rounded-xl border border-white/[0.06] bg-ink-950/50 px-3 py-2.5 text-xs text-mist-400">
            <p className="mb-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-mist-500">In C++</p>
            <p>
              <span className="font-mono text-mist-200">std::stack&lt;T&gt;</span> and <span className="font-mono text-mist-200">std::queue&lt;T&gt;</span> are container adapters over{' '}
              <span className="font-mono text-mist-200">std::deque&lt;T&gt;</span>. They expose only the operations that respect their discipline. A stack powers undo, bracket matching and DFS;
              a queue powers scheduling and BFS.
            </p>
          </div>
          <OpLog entries={log} />
        </div>
      </div>
    </div>
  );
}

/* ================================================================== */
/* Linked List: tab                                                    */
/* ================================================================== */

interface LlNode {
  id: number;
  value: number;
}

const LIST_STARTER: LlNode[] = [
  { id: 1, value: 12 },
  { id: 2, value: 7 },
  { id: 3, value: 25 },
  { id: 4, value: 3 },
];

function LinkedListTab(): JSX.Element {
  const reduce = useReducedMotion() ?? false;
  const delay = reduce ? 110 : 430;

  const [list, setList] = useState<LlNode[]>(LIST_STARTER);
  const [activeId, setActiveId] = useState<number | null>(null);
  const [tone, setTone] = useState<Tone>('idle');
  const [caption, setCaption] = useState('A singly linked list. Each node stores a value and the address of the next node; the last one points to nullptr.');
  const [log, setLog] = useState<string[]>(['Starter list loaded: 12 → 7 → 25 → 3.']);
  const [input, setInput] = useState('');
  const [lastOp, setLastOp] = useState('insertAtHead');
  const [busy, setBusy] = useState(false);

  const nextIdRef = useRef(5);
  const busyRef = useRef(false);
  const runRef = useRef(0);
  useEffect(() => {
    return () => {
      runRef.current += 1;
    };
  }, []);
  const alive = (run: number) => runRef.current === run;

  const record = (text: string) => {
    setCaption(text);
    setLog((prev) => [text, ...prev].slice(0, 4));
  };

  async function withRun(task: (run: number) => Promise<void>): Promise<void> {
    if (busyRef.current) return;
    busyRef.current = true;
    setBusy(true);
    const run = ++runRef.current;
    try {
      await task(run);
    } finally {
      if (alive(run)) {
        busyRef.current = false;
        setBusy(false);
      }
    }
  }

  const handleInsertHead = () =>
    withRun(async (run) => {
      if (!alive(run)) return;
      const value = parseValue(input);
      if (value === null) {
        record('Enter a whole number from 1 to 999 first.');
        return;
      }
      const node: LlNode = { id: nextIdRef.current, value };
      nextIdRef.current += 1;
      setList([node, ...list]);
      setActiveId(node.id);
      setLastOp('insertAtHead');
      record(`insertAtHead(${value}): the new node points to the old head and head moves to it. O(1), because nothing was traversed.`);
      setTone('cyan');
      setInput('');
    });

  const handleInsertTail = () =>
    withRun(async (run) => {
      const value = parseValue(input);
      if (value === null) {
        record('Enter a whole number from 1 to 999 first.');
        return;
      }
      const node: LlNode = { id: nextIdRef.current, value };
      nextIdRef.current += 1;
      setLastOp('insertAtTail');
      if (list.length === 0) {
        setList([node]);
        setActiveId(node.id);
        record(`insertAtTail(${value}) on an empty list: head becomes the new node. O(1).`);
        setTone('cyan');
        setInput('');
        return;
      }
      for (const existing of list) {
        if (!alive(run)) return;
        setActiveId(existing.id);
        setTone('amber');
        setCaption(`insertAtTail(${value}): follow next through ${existing.value}…`);
        await sleep(Math.max(110, delay * 0.6));
      }
      if (!alive(run)) return;
      setList([...list, node]);
      setActiveId(node.id);
      record(`insertAtTail(${value}): walked all ${list.length} node${list.length === 1 ? '' : 's'} before linking the new node → O(n). A tail pointer would make it O(1).`);
      setTone('cyan');
      setInput('');
    });

  const handleSearch = () =>
    withRun(async (run) => {
      const value = parseValue(input);
      if (value === null) {
        record('Enter a whole number from 1 to 999 to search for.');
        return;
      }
      setLastOp('search');
      const index = list.findIndex((n) => n.value === value);
      const stop = index === -1 ? list.length : index;
      for (let i = 0; i < stop; i++) {
        const node = list[i];
        if (!node || !alive(run)) return;
        setActiveId(node.id);
        setTone('amber');
        setCaption(`search(${value}): compare with ${node.value}. Not a match, follow next.`);
        await sleep(delay * 0.7);
      }
      if (!alive(run)) return;
      if (index === -1) {
        setActiveId(null);
        record(`search(${value}): reached nullptr after ${list.length} node${list.length === 1 ? '' : 's'}. Not found. O(n).`);
        setTone('amber');
        return;
      }
      const found = list[index];
      if (!found) return;
      setActiveId(found.id);
      setTone('lime');
      record(`search(${value}): found after ${index + 1} step${index === 0 ? '' : 's'}. O(n). A linked list has no random access, so you must follow next pointers.`);
    });

  const handleDelete = () =>
    withRun(async (run) => {
      const value = parseValue(input);
      if (value === null) {
        record('Enter a whole number from 1 to 999 to delete.');
        return;
      }
      setLastOp('delete');
      const index = list.findIndex((n) => n.value === value);
      const stop = index === -1 ? list.length : index;
      for (let i = 0; i < stop; i++) {
        const node = list[i];
        if (!node || !alive(run)) return;
        setActiveId(node.id);
        setTone('amber');
        setCaption(`delete(${value}): compare with ${node.value}. Not it, follow next.`);
        await sleep(delay * 0.7);
      }
      if (!alive(run)) return;
      if (index === -1) {
        setActiveId(null);
        record(`delete(${value}): reached nullptr without finding it. The list is unchanged. O(n).`);
        setTone('amber');
        return;
      }
      const target = list[index];
      if (target) {
        setActiveId(target.id);
        setTone('amber');
        setCaption(`delete(${value}): found it. Now unlink the node.`);
        await sleep(delay * 0.6);
      }
      if (!alive(run)) return;
      setList(list.filter((_, i) => i !== index));
      setActiveId(null);
      setTone('rose');
      record(
        index === 0
          ? `delete(${value}): head moves to the next node. Finding it took ${index + 1} step, unlinking is O(1).`
          : `delete(${value}): the previous node now points to the next node. Finding it took ${index + 1} steps, unlinking is O(1).`,
      );
    });

  const handleClear = () => {
    if (busyRef.current) return;
    runRef.current += 1;
    setList([]);
    setActiveId(null);
    setTone('idle');
    setLog([]);
    record('List cleared. head = nullptr. Insert a value to start again.');
  };

  const nodeTransition = reduce ? { duration: 0 } : { type: 'spring' as const, stiffness: 420, damping: 32 };

  return (
    <div className="space-y-4">
      <TabHeading title="Singly Linked List" accent={TONE_STROKE.cyan} description="Nodes scattered in memory, connected by next pointers. Insertion at the head is O(1); anything that needs the position of a node is O(n).">
        <StatPill>length: {list.length}</StatPill>
      </TabHeading>

      <div className="flex flex-wrap items-center gap-2" aria-busy={busy}>
        <ValueForm value={input} onChange={setInput} onSubmit={handleInsertHead} label="Insert head" tone="primary" disabled={busy} />
        <Btn onClick={handleInsertTail} tone="violet" disabled={busy}>Insert tail</Btn>
        <Btn onClick={handleSearch} tone="lime" disabled={busy}>Search</Btn>
        <Btn onClick={handleDelete} tone="rose" disabled={busy}>Delete</Btn>
        <Btn onClick={handleClear} disabled={busy}>Clear</Btn>
      </div>

      <Canvas>
        {list.length === 0 ? (
          <EmptyHint>The list is empty: head holds nullptr. Insert a value at the head to create the first node.</EmptyHint>
        ) : (
          <div className="overflow-x-auto px-4 pb-4 pt-8">
            <div className="flex min-w-max items-center gap-1.5">
              {list.map((node, i) => {
                const active = node.id === activeId;
                return (
                  <Fragment key={node.id}>
                    <div className="relative">
                      {i === 0 ? (
                        <span className="absolute -top-6 left-0 whitespace-nowrap text-[10px] font-semibold uppercase tracking-[0.12em] text-cyan-300">head ↓</span>
                      ) : null}
                      <motion.div
                        layout
                        initial={{ opacity: 0, scale: 0.85 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.85 }}
                        transition={nodeTransition}
                        className={cn('flex h-12 w-14 flex-col items-center justify-center rounded-lg border font-mono', !active && 'border-white/10 bg-ink-800/90 text-mist-100')}
                        style={active ? { borderColor: TONE_STROKE[tone], backgroundColor: TONE_FILL[tone], color: TONE_TEXT[tone] } : undefined}
                        aria-label={`Node with value ${node.value}`}
                      >
                        <span className="text-sm font-semibold leading-none">{node.value}</span>
                        <span className="mt-1 text-[9px] leading-none text-mist-500">next</span>
                      </motion.div>
                    </div>
                    <span className="font-mono text-mist-500" aria-hidden="true">→</span>
                  </Fragment>
                );
              })}
              <div className="flex flex-col items-center">
                <div className="flex h-12 w-14 items-center justify-center rounded-lg border border-dashed border-white/10 font-mono text-sm text-mist-500">∅</div>
                <span className="mt-1 text-[9px] uppercase tracking-[0.12em] text-mist-600">nullptr</span>
              </div>
            </div>
          </div>
        )}
      </Canvas>

      <Caption text={caption} tone={tone} />

      <div className="grid gap-3 lg:grid-cols-2">
        <ComplexityTable
          title={`Linked list operations · last: ${lastOp}`}
          rows={[
            { op: 'insertAtHead', time: 'O(1)', note: 'Link the new node to the old head, then move head.' },
            { op: 'insertAtTail', time: 'O(n) · O(1) with tail pointer', note: 'You must walk to the last node unless the list stores a tail pointer.' },
            { op: 'search', time: 'O(n)', note: 'No random access. Follow next from head one node at a time.' },
            { op: 'delete by value', time: 'O(n) search + O(1) unlink', note: 'Find the previous node, then redirect its next pointer.' },
          ]}
        />
        <div className="space-y-3">
          <div className="rounded-xl border border-white/[0.06] bg-ink-950/50 px-3 py-2.5 text-xs text-mist-400">
            <p className="mb-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-mist-500">Why a list?</p>
            <p>
              A linked list gives O(1) insertion and removal when you already hold the node. In C++ interviews it appears constantly as “reverse a list”, “detect a cycle with fast and slow pointers” and “merge two sorted lists”. For everyday storage,{' '}
              <span className="font-mono text-mist-200">std::vector</span> is faster because it is cache-friendly and needs no pointer chasing. Prefer{' '}
              <span className="font-mono text-mist-200">std::list</span> only when stable addresses and O(1) splicing matter.
            </p>
          </div>
          <OpLog entries={log} />
        </div>
      </div>
    </div>
  );
}

/* ================================================================== */
/* Hash Table: tab                                                     */
/* ================================================================== */

const HASH_BUCKETS = 8;

interface HashSnap {
  buckets: number[][];
  bucket: number | null;
  chainIndex: number | null;
  tone: Tone;
  caption: string;
}

function hashOf(value: number): number {
  return ((value % HASH_BUCKETS) + HASH_BUCKETS) % HASH_BUCKETS;
}

function emptyBuckets(): number[][] {
  return Array.from({ length: HASH_BUCKETS }, () => [] as number[]);
}

function hashInsertSnaps(buckets: number[][], value: number): { snaps: HashSnap[]; inserted: boolean } {
  const h = hashOf(value);
  const chain = buckets[h] ?? [];
  const snaps: HashSnap[] = [{ buckets, bucket: h, chainIndex: null, tone: 'cyan', caption: `insert(${value}): hash = ${value} % ${HASH_BUCKETS} = ${h} → go straight to bucket ${h}.` }];
  const existing = chain.indexOf(value);
  if (existing !== -1) {
    snaps.push({ buckets, bucket: h, chainIndex: existing, tone: 'amber', caption: `Key ${value} is already in bucket ${h}. A hash set keeps one copy.` });
    return { snaps, inserted: false };
  }
  const next = buckets.map((c, i) => (i === h ? [...c, value] : c));
  snaps.push({
    buckets: next,
    bucket: h,
    chainIndex: chain.length,
    tone: 'lime',
    caption:
      chain.length === 0
        ? `No collision: bucket ${h} was empty, so ${value} is stored there. Average O(1).`
        : `Collision: bucket ${h} already holds ${chain.length} key${chain.length === 1 ? '' : 's'} (${chain.join(', ')}). ${value} joins the chain, so lookups there compare along the chain: average O(1), worst O(n).`,
  });
  return { snaps, inserted: true };
}

function hashSearchSnaps(buckets: number[][], value: number): HashSnap[] {
  const h = hashOf(value);
  const chain = buckets[h] ?? [];
  const snaps: HashSnap[] = [{ buckets, bucket: h, chainIndex: null, tone: 'cyan', caption: `find(${value}): hash = ${value} % ${HASH_BUCKETS} = ${h} → only bucket ${h} can contain it.` }];
  if (chain.length === 0) {
    snaps.push({ buckets, bucket: h, chainIndex: null, tone: 'amber', caption: `Bucket ${h} is empty. ${value} is not in the set. One probe, O(1).` });
    return snaps;
  }
  for (let i = 0; i < chain.length; i++) {
    const key = chain[i] as number;
    if (key === value) {
      snaps.push({ buckets, bucket: h, chainIndex: i, tone: 'lime', caption: `Compare with ${key}: match. Found after ${i + 1} comparison${i === 0 ? '' : 's'} in bucket ${h}.` });
      return snaps;
    }
    snaps.push({ buckets, bucket: h, chainIndex: i, tone: 'amber', caption: `Compare with ${key}: not ${value}. Follow the chain. A collision costs one extra comparison.` });
  }
  snaps.push({ buckets, bucket: h, chainIndex: null, tone: 'rose', caption: `The chain in bucket ${h} ended. ${value} is not in the set.` });
  return snaps;
}

function hashDeleteSnaps(buckets: number[][], value: number): HashSnap[] {
  const h = hashOf(value);
  const chain = buckets[h] ?? [];
  const snaps: HashSnap[] = [{ buckets, bucket: h, chainIndex: null, tone: 'cyan', caption: `erase(${value}): hash → bucket ${h}.` }];
  const idx = chain.indexOf(value);
  if (idx === -1) {
    snaps.push({ buckets, bucket: h, chainIndex: null, tone: 'amber', caption: `Bucket ${h} does not contain ${value}. Nothing to erase.` });
    return snaps;
  }
  snaps.push({ buckets, bucket: h, chainIndex: idx, tone: 'amber', caption: `Found ${value} at position ${idx + 1} of the chain in bucket ${h}.` });
  const next = buckets.map((c, i) => (i === h ? c.filter((_, j) => j !== idx) : c));
  snaps.push({ buckets: next, bucket: h, chainIndex: null, tone: 'rose', caption: `Unlinked ${value}: the previous node now points past it.` });
  return snaps;
}

function HashTableTab(): JSX.Element {
  const reduce = useReducedMotion() ?? false;
  const delay = reduce ? 150 : 620;

  const [buckets, setBuckets] = useState<number[][]>(() => {
    let b = emptyBuckets();
    for (const value of [12, 20, 5, 28, 33, 44, 7]) {
      const snaps = hashInsertSnaps(b, value).snaps;
      const last = snaps[snaps.length - 1];
      if (last) b = last.buckets;
    }
    return b;
  });
  const [snap, setSnap] = useState<{ bucket: number | null; chainIndex: number | null; tone: Tone }>({ bucket: null, chainIndex: null, tone: 'idle' });
  const [caption, setCaption] = useState('A hash table with 8 buckets. 12, 20, 28 and 44 all hash to bucket 4. That is a collision, handled by chaining.');
  const [log, setLog] = useState<string[]>(['Starter table built from 7 keys: 12, 20, 5, 28, 33, 44, 7.']);
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);

  const busyRef = useRef(false);
  const runRef = useRef(0);
  useEffect(() => {
    return () => {
      runRef.current += 1;
    };
  }, []);
  const alive = (run: number) => runRef.current === run;

  const record = (text: string, nextTone: Tone) => {
    setCaption(text);
    setLog((prev) => [text, ...prev].slice(0, 4));
    setSnap((prev) => ({ ...prev, tone: nextTone }));
  };

  async function playSnaps(snaps: HashSnap[], run: number, finalLog?: string): Promise<void> {
    for (const s of snaps) {
      if (!alive(run)) return;
      setBuckets(s.buckets);
      setSnap({ bucket: s.bucket, chainIndex: s.chainIndex, tone: s.tone });
      setCaption(s.caption);
      await sleep(delay);
    }
    if (finalLog !== undefined && alive(run)) record(finalLog, snaps[snaps.length - 1]?.tone ?? 'idle');
  }

  async function withRun(task: (run: number) => Promise<void>): Promise<void> {
    if (busyRef.current) return;
    busyRef.current = true;
    setBusy(true);
    const run = ++runRef.current;
    try {
      await task(run);
    } finally {
      if (alive(run)) {
        busyRef.current = false;
        setBusy(false);
      }
    }
  }

  const handleInsert = () =>
    withRun(async (run) => {
      const value = parseValue(input, 0, 999);
      if (value === null) {
        record('Enter a whole number from 0 to 999 first.', 'amber');
        return;
      }
      const { snaps, inserted } = hashInsertSnaps(buckets, value);
      await playSnaps(snaps, run, inserted ? `inserted ${value} into bucket ${hashOf(value)}.` : `${value} is already present. Nothing changed.`);
      if (inserted) setInput('');
    });

  const handleSearch = () =>
    withRun(async (run) => {
      const value = parseValue(input, 0, 999);
      if (value === null) {
        record('Enter a whole number from 0 to 999 to search for.', 'amber');
        return;
      }
      await playSnaps(hashSearchSnaps(buckets, value), run);
    });

  const handleDelete = () =>
    withRun(async (run) => {
      const value = parseValue(input, 0, 999);
      if (value === null) {
        record('Enter a whole number from 0 to 999 to delete.', 'amber');
        return;
      }
      await playSnaps(hashDeleteSnaps(buckets, value), run);
      setInput('');
    });

  const handleClear = () => {
    if (busyRef.current) return;
    runRef.current += 1;
    const fresh = emptyBuckets();
    setBuckets(fresh);
    setSnap({ bucket: null, chainIndex: null, tone: 'idle' });
    setLog([]);
    record('Table cleared: all 8 buckets are empty.', 'idle');
  };

  const count = useMemo(() => buckets.reduce((sum, chain) => sum + chain.length, 0), [buckets]);
  const loadFactor = count / HASH_BUCKETS;
  const transition = reduce ? { duration: 0 } : { type: 'spring' as const, stiffness: 420, damping: 32 };

  return (
    <div className="space-y-4">
      <TabHeading title="Hash Table (chaining)" accent={TONE_STROKE.violet} description="Hash the key, jump straight to its bucket, then compare along a short chain. Simple hash here: value % 8.">
        <StatPill>keys: {count}</StatPill>
        <StatPill>load factor: {loadFactor.toFixed(2)}</StatPill>
      </TabHeading>

      <div className="flex flex-wrap items-center gap-2" aria-busy={busy}>
        <ValueForm value={input} onChange={setInput} onSubmit={handleInsert} label="Insert" tone="primary" disabled={busy} />
        <Btn onClick={handleSearch} tone="lime" disabled={busy}>Search</Btn>
        <Btn onClick={handleDelete} tone="rose" disabled={busy}>Delete</Btn>
        <Btn onClick={handleClear} disabled={busy}>Clear</Btn>
      </div>

      <Canvas>
        <div className="space-y-1.5 p-3">
          {buckets.map((chain, b) => {
            const bucketActive = snap.bucket === b && snap.chainIndex === null;
            const rowTone: Tone = bucketActive ? snap.tone : 'idle';
            return (
              <div
                key={b}
                className={cn('flex items-center gap-1.5 rounded-lg border px-2 py-1.5 transition-colors', !bucketActive && 'border-transparent')}
                style={bucketActive ? { borderColor: TONE_STROKE[rowTone], backgroundColor: TONE_FILL[rowTone] } : undefined}
              >
                <span className="w-12 shrink-0 font-mono text-[11px] text-mist-500">[{b}]</span>
                <div className="flex min-h-[2rem] flex-1 items-center gap-1 overflow-x-auto">
                  {chain.length === 0 ? (
                    <span className="text-[11px] text-mist-600">empty</span>
                  ) : (
                    chain.map((value, i) => {
                      const cellActive = snap.bucket === b && snap.chainIndex === i;
                      const cellTone: Tone = cellActive ? snap.tone : 'idle';
                      return (
                        <Fragment key={`${b}-${i}-${value}`}>
                          {i > 0 ? <span className="font-mono text-xs text-mist-600" aria-hidden="true">→</span> : null}
                          <motion.span
                            layout
                            initial={{ opacity: 0, scale: 0.8 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.8 }}
                            transition={transition}
                            className={cn('inline-flex h-8 min-w-[2.5rem] items-center justify-center rounded-md border px-1.5 font-mono text-xs', !cellActive && 'border-white/10 bg-ink-800/90 text-mist-100')}
                            style={cellActive ? { borderColor: TONE_STROKE[cellTone], backgroundColor: TONE_FILL[cellTone], color: TONE_TEXT[cellTone] } : undefined}
                          >
                            {value}
                          </motion.span>
                        </Fragment>
                      );
                    })
                  )}
                </div>
                {chain.length > 0 ? <span className="shrink-0 font-mono text-[11px] text-mist-600" aria-hidden="true">∅</span> : null}
              </div>
            );
          })}
        </div>
      </Canvas>

      <Caption text={caption} tone={snap.tone} />

      <div className="grid gap-3 lg:grid-cols-2">
        <ComplexityTable
          title="Hash table operations (separate chaining)"
          rows={[
            { op: 'insert', time: 'O(1) average · O(n) worst', note: 'Hash to a bucket, append to its chain. All keys colliding is the worst case.' },
            { op: 'search', time: 'O(1) average · O(n) worst', note: 'One bucket lookup plus a short chain scan.' },
            { op: 'delete', time: 'O(1) average · O(n) worst', note: 'Unlink the node from its chain.' },
            { op: 'resize / rehash', time: 'O(n)', note: 'When the load factor grows too high, allocate more buckets and reinsert every key.' },
          ]}
        />
        <div className="space-y-3">
          <div className="rounded-xl border border-white/[0.06] bg-ink-950/50 px-3 py-2.5 text-xs text-mist-400">
            <p className="mb-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-mist-500">Load factor and collisions</p>
            <p>
              Load factor = keys ÷ buckets = {count} ÷ {HASH_BUCKETS} = <span className="font-mono text-mist-200">{loadFactor.toFixed(2)}</span>. As it grows, chains get longer and lookups slow down.{' '}
              <span className="font-mono text-mist-200">std::unordered_map</span> keeps the average near O(1) by rehashing; it does not keep keys in order.{' '}
              <span className="font-mono text-mist-200">std::map</span> is O(log n) but ordered.
            </p>
          </div>
          <OpLog entries={log} />
        </div>
      </div>
    </div>
  );
}

/* ================================================================== */
/* Data Structure Explorer: shell                                      */
/* ================================================================== */

const STRUCTURE_TABS: { id: TabId; label: string }[] = [
  { id: 'bst', label: 'Binary Search Tree' },
  { id: 'heap', label: 'Min-Heap' },
  { id: 'stackqueue', label: 'Stack & Queue' },
  { id: 'linkedlist', label: 'Linked List' },
  { id: 'hashtable', label: 'Hash Table' },
];

export function StructureLab(): JSX.Element {
  const [tab, setTab] = useState<TabId>('bst');

  return (
    <div className="space-y-4">
      <div role="tablist" aria-label="Data structures" className="flex gap-1 overflow-x-auto rounded-xl border border-white/10 bg-ink-900/60 p-1">
        {STRUCTURE_TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            role="tab"
            id={`structure-tab-${t.id}`}
            aria-selected={tab === t.id}
            aria-controls={`structure-panel-${t.id}`}
            onClick={() => setTab(t.id)}
            className={cn(
              'whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/70',
              tab === t.id
                ? 'bg-cyan-400/15 text-cyan-300 shadow-[inset_0_0_0_1px_rgba(77,230,242,0.25)]'
                : 'text-mist-400 hover:bg-white/[0.04] hover:text-mist-100',
            )}
          >
            {t.label}
          </button>
        ))}
      </div>
      <div
        role="tabpanel"
        id={`structure-panel-${tab}`}
        aria-labelledby={`structure-tab-${tab}`}
        className="rounded-2xl border border-white/10 bg-ink-850/80 p-4 sm:p-5"
      >
        {tab === 'bst' ? <BstTab /> : null}
        {tab === 'heap' ? <HeapTab /> : null}
        {tab === 'stackqueue' ? <StackQueueTab /> : null}
        {tab === 'linkedlist' ? <LinkedListTab /> : null}
        {tab === 'hashtable' ? <HashTableTab /> : null}
      </div>
    </div>
  );
}

