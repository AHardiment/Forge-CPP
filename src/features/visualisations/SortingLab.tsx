import { useEffect, useMemo, useState } from 'react';
import type { JSX } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ChevronLeft, ChevronRight, Pause, Play, RotateCcw, Shuffle } from 'lucide-react';
import { cn } from '../../lib/utils';

/* ------------------------------------------------------------------ */
/* Pure frame generation (no React, no DOM)                            */
/* ------------------------------------------------------------------ */

export type SortId = 'bubble' | 'selection' | 'insertion' | 'merge' | 'quick' | 'heap';
export type ArrayPreset = 'random' | 'nearly' | 'reversed';

export interface SortFrame {
  array: number[];
  /** Indices being compared (amber). */
  comparing: number[];
  /** Indices being swapped or written (cyan). */
  swapping: number[];
  /** Indices in their final position (lime). */
  sorted: number[];
  pivot?: number;
  /** Active sub-range [lo, hi]; indices outside it are dimmed. */
  range?: [number, number];
  /** Merge sort's auxiliary buffer; null for the other algorithms. */
  aux?: (number | null)[];
  /** Buffer indices currently being compared. */
  auxComparing?: number[];
  /** Buffer index whose value is being written into the main array. */
  auxWriting?: number[];
  description: string;
  comparisons: number;
  /** Swaps (or writes, for insertion/merge sort). */
  swaps: number;
}

interface PushOptions {
  comparing?: number[];
  swapping?: number[];
  pivot?: number;
  range?: [number, number];
  auxComparing?: number[];
  auxWriting?: number[];
}

class Tracer {
  array: number[];
  aux: (number | null)[] | null = null;
  comparisons = 0;
  swaps = 0;
  frames: SortFrame[] = [];
  private sortedSet = new Set<number>();

  constructor(input: number[]) {
    this.array = input.slice();
  }

  private sortedList(): number[] {
    return Array.from(this.sortedSet).sort((a, b) => a - b);
  }

  push(description: string, opts: PushOptions = {}): void {
    const frame: SortFrame = {
      array: this.array.slice(),
      comparing: opts.comparing ?? [],
      swapping: opts.swapping ?? [],
      sorted: this.sortedList(),
      description,
      comparisons: this.comparisons,
      swaps: this.swaps,
    };
    if (opts.pivot !== undefined) frame.pivot = opts.pivot;
    if (opts.range !== undefined) frame.range = opts.range;
    if (this.aux !== null) {
      frame.aux = this.aux.slice();
      if (opts.auxComparing !== undefined) frame.auxComparing = opts.auxComparing;
      if (opts.auxWriting !== undefined) frame.auxWriting = opts.auxWriting;
    }
    this.frames.push(frame);
  }

  swap(i: number, j: number): void {
    const a = this.array[i] as number;
    const b = this.array[j] as number;
    this.array[i] = b;
    this.array[j] = a;
    this.swaps += 1;
  }

  markSorted(...indices: number[]): void {
    for (const i of indices) this.sortedSet.add(i);
  }

  markAllSorted(): void {
    for (let i = 0; i < this.array.length; i++) this.sortedSet.add(i);
  }
}

function bubbleFrames(t: Tracer): void {
  const n = t.array.length;
  for (let pass = 0; pass < n - 1; pass++) {
    let swapped = false;
    const last = n - 1 - pass;
    for (let j = 0; j < last; j++) {
      t.comparisons += 1;
      const x = t.array[j] as number;
      const y = t.array[j + 1] as number;
      t.push(`Compare ${x} and ${y}.`, { comparing: [j, j + 1], range: [0, last] });
      if (x > y) {
        t.swap(j, j + 1);
        swapped = true;
        t.push(`${x} > ${y}, so swap them.`, { swapping: [j, j + 1], range: [0, last] });
      }
    }
    t.markSorted(last);
    t.push(`Position ${last} now holds its final value (${t.array[last]}).`, { range: [0, last] });
    if (!swapped) {
      for (let k = 0; k < last; k++) t.markSorted(k);
      t.push('No swaps happened in this pass. The array is already sorted.', {});
      return;
    }
  }
  t.markAllSorted();
  t.push('Every pass is complete. The array is sorted.', {});
}

function selectionFrames(t: Tracer): void {
  const n = t.array.length;
  for (let i = 0; i < n - 1; i++) {
    let minIdx = i;
    t.push(`Find the smallest value in positions ${i}..${n - 1}. Start with ${t.array[minIdx]}.`, {
      comparing: [minIdx],
      range: [i, n - 1],
    });
    for (let j = i + 1; j < n; j++) {
      t.comparisons += 1;
      const candidate = t.array[j] as number;
      const current = t.array[minIdx] as number;
      t.push(`Is ${candidate} smaller than the current minimum ${current}?`, {
        comparing: [minIdx, j],
        range: [i, n - 1],
      });
      if (candidate < current) {
        minIdx = j;
        t.push(`Yes, the new minimum is ${candidate} at position ${j}.`, {
          comparing: [minIdx],
          range: [i, n - 1],
        });
      }
    }
    if (minIdx !== i) {
      const v = t.array[i] as number;
      const m = t.array[minIdx] as number;
      t.swap(i, minIdx);
      t.push(`Swap the minimum ${m} into position ${i} (it held ${v}).`, {
        swapping: [i, minIdx],
        range: [i, n - 1],
      });
    } else {
      t.push(`${t.array[i]} is already the smallest remaining value.`, { range: [i, n - 1] });
    }
    t.markSorted(i);
    t.push(`Position ${i} is final.`, { range: [i + 1, n - 1] });
  }
  t.markAllSorted();
  t.push('Every position holds its final value. The array is sorted.', {});
}

function insertionFrames(t: Tracer): void {
  const n = t.array.length;
  t.push('The first element is a sorted prefix of length 1.', { range: [0, 0] });
  for (let i = 1; i < n; i++) {
    const key = t.array[i] as number;
    t.push(`Take ${key} and insert it into the sorted prefix [0..${i - 1}].`, {
      comparing: [i],
      range: [0, i],
    });
    let j = i - 1;
    while (j >= 0) {
      t.comparisons += 1;
      const left = t.array[j] as number;
      t.push(`Is ${left} greater than ${key}?`, { comparing: [j, j + 1], range: [0, i] });
      if (left > key) {
        t.array[j + 1] = left;
        t.swaps += 1;
        t.push(`${left} > ${key}, so shift ${left} one place right.`, { swapping: [j + 1], range: [0, i] });
        j -= 1;
      } else {
        break;
      }
    }
    t.array[j + 1] = key;
    t.swaps += 1;
    t.push(`Place ${key} at position ${j + 1}. The prefix [0..${i}] is sorted.`, {
      swapping: [j + 1],
      range: [0, i],
    });
  }
  t.markAllSorted();
  t.push('Every element has been inserted. The array is sorted.', {});
}

function mergeFrames(t: Tracer): void {
  const n = t.array.length;
  t.aux = new Array<number | null>(n).fill(null);
  t.push('Merge sort splits the array in half, sorts each half, then merges the sorted halves.');

  const merge = (lo: number, mid: number, hi: number): void => {
    for (let k = lo; k <= hi; k++) t.aux![k] = t.array[k] as number;
    t.push(`Copy runs [${lo}..${mid}] and [${mid + 1}..${hi}] into the merge buffer.`, { range: [lo, hi] });

    let i = lo;
    let j = mid + 1;
    let k = lo;
    while (i <= mid && j <= hi) {
      t.comparisons += 1;
      const lv = t.aux![i] as number;
      const rv = t.aux![j] as number;
      t.push(`Compare the front of each run: left ${lv} vs right ${rv}.`, {
        range: [lo, hi],
        auxComparing: [i, j],
      });
      if (lv <= rv) {
        t.array[k] = lv;
        t.swaps += 1;
        t.push(`${lv} <= ${rv}, so write ${lv} to position ${k}.`, {
          swapping: [k],
          range: [lo, hi],
          auxWriting: [i],
        });
        i += 1;
      } else {
        t.array[k] = rv;
        t.swaps += 1;
        t.push(`${rv} < ${lv}, so write ${rv} to position ${k}.`, {
          swapping: [k],
          range: [lo, hi],
          auxWriting: [j],
        });
        j += 1;
      }
      k += 1;
    }
    while (i <= mid) {
      const v = t.aux![i] as number;
      t.array[k] = v;
      t.swaps += 1;
      t.push(`The left run has values left: write ${v} to position ${k}.`, {
        swapping: [k],
        range: [lo, hi],
        auxWriting: [i],
      });
      i += 1;
      k += 1;
    }
    while (j <= hi) {
      const v = t.aux![j] as number;
      t.array[k] = v;
      t.swaps += 1;
      t.push(`The right run has values left: write ${v} to position ${k}.`, {
        swapping: [k],
        range: [lo, hi],
        auxWriting: [j],
      });
      j += 1;
      k += 1;
    }
    for (let c = lo; c <= hi; c++) t.aux![c] = null;
    t.push(`Run [${lo}..${hi}] is now sorted.`, { range: [lo, hi] });
  };

  const sort = (lo: number, hi: number): void => {
    if (lo >= hi) return;
    const mid = Math.floor((lo + hi) / 2);
    t.push(`Split [${lo}..${hi}] into [${lo}..${mid}] and [${mid + 1}..${hi}].`, { range: [lo, hi] });
    sort(lo, mid);
    sort(mid + 1, hi);
    merge(lo, mid, hi);
  };

  sort(0, n - 1);
  t.markAllSorted();
  t.push('Both halves are merged. The array is sorted.');
}

function quickFrames(t: Tracer): void {
  const n = t.array.length;

  const sort = (lo: number, hi: number): void => {
    if (lo > hi) return;
    if (lo === hi) {
      t.markSorted(lo);
      t.push(`${t.array[lo]} is alone in its range, so it is in its final position.`, { range: [lo, hi] });
      return;
    }

    // Median-of-three: order a[lo], a[mid], a[hi] so that a[mid] is the median.
    const mid = Math.floor((lo + hi) / 2);
    const orderPair = (a: number, b: number): void => {
      t.comparisons += 1;
      const av = t.array[a] as number;
      const bv = t.array[b] as number;
      t.push(`Order check: compare ${av} and ${bv}.`, { comparing: [a, b], range: [lo, hi] });
      if (av > bv) {
        t.swap(a, b);
        t.push(`${av} > ${bv}, so swap them.`, { swapping: [a, b], range: [lo, hi] });
      }
    };
    orderPair(lo, mid);
    orderPair(mid, hi);
    orderPair(lo, mid);

    t.swap(mid, hi);
    const pivot = t.array[hi] as number;
    t.push(`Median of the first, middle and last values is ${pivot}. Move it to position ${hi} as the pivot.`, {
      swapping: [mid, hi],
      pivot: hi,
      range: [lo, hi],
    });

    let i = lo;
    for (let j = lo; j < hi; j++) {
      t.comparisons += 1;
      const v = t.array[j] as number;
      t.push(`Compare ${v} with the pivot ${pivot}.`, { comparing: [j, hi], pivot: hi, range: [lo, hi] });
      if (v < pivot) {
        if (i !== j) {
          t.swap(i, j);
          t.push(`${v} < ${pivot}, so swap it into the left partition at position ${i}.`, {
            swapping: [i, j],
            pivot: hi,
            range: [lo, hi],
          });
        }
        i += 1;
      }
    }

    t.swap(i, hi);
    t.push(`Put the pivot ${pivot} at position ${i}. Values left of ${i} are smaller; values right of it are larger.`, {
      swapping: [i, hi],
      range: [lo, hi],
    });
    t.markSorted(i);
    t.push(`Pivot ${pivot} is in its final position.`, { range: [lo, hi] });

    sort(lo, i - 1);
    sort(i + 1, hi);
  };

  sort(0, n - 1);
  t.markAllSorted();
  t.push('All pivots are placed. The array is sorted.');
}

function heapFrames(t: Tracer): void {
  const n = t.array.length;

  const siftDown = (start: number, size: number): void => {
    let root = start;
    for (;;) {
      const left = 2 * root + 1;
      const right = 2 * root + 2;
      let largest = root;
      if (left < size) {
        t.comparisons += 1;
        t.push(`Compare node ${root} (${t.array[root]}) with its left child ${left} (${t.array[left]}).`, {
          comparing: [root, left],
          range: [0, size - 1],
        });
        if ((t.array[left] as number) > (t.array[largest] as number)) largest = left;
      }
      if (right < size) {
        t.comparisons += 1;
        t.push(`Compare the largest so far (${t.array[largest]}) with the right child ${right} (${t.array[right]}).`, {
          comparing: [largest, right],
          range: [0, size - 1],
        });
        if ((t.array[right] as number) > (t.array[largest] as number)) largest = right;
      }
      if (largest === root) return;
      const up = t.array[largest] as number;
      const down = t.array[root] as number;
      t.swap(root, largest);
      t.push(`Swap ${up} up to position ${root}; ${down} moves down to ${largest}.`, {
        swapping: [root, largest],
        range: [0, size - 1],
      });
      root = largest;
    }
  };

  t.push('Build a max-heap: every parent must be at least as large as its children.', { range: [0, n - 1] });
  for (let i = Math.floor(n / 2) - 1; i >= 0; i--) {
    t.push(`Sift down node ${i} (${t.array[i]}).`, { range: [0, n - 1] });
    siftDown(i, n);
  }
  t.push('The heap is built. The maximum is now at position 0.', { range: [0, n - 1] });

  for (let end = n - 1; end > 0; end--) {
    const max = t.array[0] as number;
    t.swap(0, end);
    t.push(`Move the maximum ${max} to its final position ${end}.`, {
      swapping: [0, end],
      range: [0, end],
    });
    t.markSorted(end);
    t.push(`Position ${end} is final. Restore the heap on [0..${end - 1}].`, { range: [0, end - 1] });
    siftDown(0, end);
  }
  t.markAllSorted();
  t.push('Every maximum has been extracted. The array is sorted.');
}

export function generateSortFrames(id: SortId, input: number[]): SortFrame[] {
  const t = new Tracer(input);
  if (input.length === 0) {
    t.push('The array is empty, so there is nothing to sort.');
    return t.frames;
  }
  if (id === 'merge') t.aux = new Array<number | null>(input.length).fill(null);
  t.push(`Start with ${input.length} values. Press Play or Step to watch ${ALGORITHM_INFO[id].name} work.`);
  switch (id) {
    case 'bubble':
      bubbleFrames(t);
      break;
    case 'selection':
      selectionFrames(t);
      break;
    case 'insertion':
      insertionFrames(t);
      break;
    case 'merge':
      mergeFrames(t);
      break;
    case 'quick':
      quickFrames(t);
      break;
    case 'heap':
      heapFrames(t);
      break;
  }
  return t.frames;
}

/* ------------------------------------------------------------------ */
/* Algorithm metadata                                                  */
/* ------------------------------------------------------------------ */

export interface AlgorithmInfo {
  id: SortId;
  name: string;
  tagline: string;
  best: string;
  average: string;
  worst: string;
  space: string;
  stable: string;
  when: string;
  why: string;
}

export const ALGORITHM_INFO: Record<SortId, AlgorithmInfo> = {
  bubble: {
    id: 'bubble',
    name: 'Bubble sort',
    tagline: 'Swap neighbours until nothing is out of order',
    best: 'O(n)',
    average: 'O(n²)',
    worst: 'O(n²)',
    space: 'O(1)',
    stable: 'Yes',
    when: 'Almost never in production. It is a clear teaching tool, works on tiny arrays, and the early-exit version is O(n) on already-sorted data.',
    why: 'Each pass compares every adjacent pair and swaps them when they are out of order. The largest remaining value “bubbles” to the end of the unsorted part, so after n − 1 passes every position is final. If a whole pass makes no swaps, the array is already sorted and we can stop early.',
  },
  selection: {
    id: 'selection',
    name: 'Selection sort',
    tagline: 'Pick the smallest, put it next',
    best: 'O(n²)',
    average: 'O(n²)',
    worst: 'O(n²)',
    space: 'O(1)',
    stable: 'No',
    when: 'Small arrays, or when writing elements is expensive: it always does at most n − 1 swaps, while still comparing O(n²) pairs.',
    why: 'At step i the algorithm scans the unsorted suffix for its minimum and swaps it into position i. The invariant is that positions [0..i] are sorted and hold the i + 1 smallest values. The scan is done even on sorted input, so the best case is still O(n²). Swapping across the array can change the relative order of equal values, which is why it is not stable.',
  },
  insertion: {
    id: 'insertion',
    name: 'Insertion sort',
    tagline: 'Grow a sorted prefix, one value at a time',
    best: 'O(n)',
    average: 'O(n²)',
    worst: 'O(n²)',
    space: 'O(1)',
    stable: 'Yes',
    when: 'Small arrays and nearly sorted data. Real library sorts such as std::sort switch to insertion sort for short sub-ranges.',
    why: 'The prefix [0..i − 1] is kept sorted. To add the value at i, shift every larger value in the prefix one place right and drop the new value into the gap. On an already-sorted array each new value needs one comparison and no shifts, giving O(n). Shifts are writes, so the worst case moves O(n²) values.',
  },
  merge: {
    id: 'merge',
    name: 'Merge sort',
    tagline: 'Divide, sort each half, merge in linear time',
    best: 'O(n log n)',
    average: 'O(n log n)',
    worst: 'O(n log n)',
    space: 'O(n)',
    stable: 'Yes',
    when: 'When you need guaranteed O(n log n) time and stability, when sorting a linked list (merging needs no random access), or when sorting data too large for memory (external sorting).',
    why: 'Merging two sorted runs is linear: repeatedly take the smaller front value. The recursion splits the array into halves until each run has one value, so there are log n levels and each level does O(n) work, giving O(n log n) in every case. It needs an O(n) buffer for the merge, which is the price of that guarantee.',
  },
  quick: {
    id: 'quick',
    name: 'Quick sort',
    tagline: 'Partition around a pivot, then sort each side',
    best: 'O(n log n)',
    average: 'O(n log n)',
    worst: 'O(n²)',
    space: 'O(log n)',
    stable: 'No',
    when: 'Fast in-place sorting of arrays when average-case speed matters most. std::sort usually uses introsort: quick sort that switches to heap sort when the recursion gets too deep, so the O(n²) worst case cannot happen.',
    why: 'After partitioning, the pivot sits in its final position, every value to its left is smaller, and every value to its right is larger. The two sides are then sorted independently. Balanced partitions give log n levels of O(n) work. The median-of-three pivot choice avoids the classic O(n²) case on already-sorted or reversed input, but a deliberately adversarial input can still force O(n²). Space is the recursion stack: O(log n) when partitions are balanced.',
  },
  heap: {
    id: 'heap',
    name: 'Heap sort',
    tagline: 'Build a max-heap, then extract the maximum repeatedly',
    best: 'O(n log n)',
    average: 'O(n log n)',
    worst: 'O(n log n)',
    space: 'O(1)',
    stable: 'No',
    when: 'When you need guaranteed O(n log n) time with O(1) extra space, or when you only need the largest (or smallest) few values. A std::priority_queue is simpler for that.',
    why: 'The array is first rearranged into a max-heap, where each parent is at least as large as its children; building it takes O(n). The maximum is then at index 0. Swapping it to the end and sifting the new root down restores the heap in O(log n). After n − 1 extractions the array is sorted, with no recursion and no extra array.',
  },
};

export const SORT_ORDER: SortId[] = ['bubble', 'selection', 'insertion', 'merge', 'quick', 'heap'];

/* ------------------------------------------------------------------ */
/* Array generation                                                    */
/* ------------------------------------------------------------------ */

const MIN_SIZE = 6;
const MAX_SIZE = 40;

export function makeArray(size: number, preset: ArrayPreset): number[] {
  const n = Math.max(MIN_SIZE, Math.min(MAX_SIZE, Math.round(size)));
  if (preset === 'reversed') {
    return Array.from({ length: n }, (_, i) => 10 + (n - 1 - i) * 2);
  }
  if (preset === 'nearly') {
    const arr = Array.from({ length: n }, (_, i) => 12 + i * 2);
    const swaps = Math.max(1, Math.round(n / 6));
    for (let s = 0; s < swaps; s++) {
      const i = Math.floor(Math.random() * (n - 1));
      const a = arr[i] as number;
      const b = arr[i + 1] as number;
      arr[i] = b;
      arr[i + 1] = a;
    }
    return arr;
  }
  return Array.from({ length: n }, () => 8 + Math.floor(Math.random() * 90));
}

/* ------------------------------------------------------------------ */
/* Component                                                           */
/* ------------------------------------------------------------------ */

const BAR_TRANSITION = 'transition-[height,background-color] duration-200 ease-out';

function barClass(index: number, frame: SortFrame): string {
  if (frame.comparing.includes(index)) return 'bg-amber-400';
  if (frame.swapping.includes(index)) return 'bg-cyan-400';
  if (frame.pivot === index) return 'bg-cyan-400 ring-2 ring-cyan-100/70 ring-offset-0';
  if (frame.sorted.includes(index)) return 'bg-lime-500';
  if (frame.range && (index < frame.range[0] || index > frame.range[1])) return 'bg-ink-600';
  return 'bg-mist-500';
}

const LEGEND: { label: string; swatch: string }[] = [
  { label: 'Comparing', swatch: 'bg-amber-400' },
  { label: 'Swap / pivot', swatch: 'bg-cyan-400' },
  { label: 'Sorted', swatch: 'bg-lime-500' },
  { label: 'Outside active range', swatch: 'bg-ink-600' },
  { label: 'Idle', swatch: 'bg-mist-500' },
];

const SPEEDS = [0.5, 1, 2, 4] as const;

export function SortingLab(): JSX.Element {
  const prefersReduced = useReducedMotion() ?? false;
  const [algorithm, setAlgorithm] = useState<SortId>('bubble');
  const [size, setSize] = useState(14);
  const [preset, setPreset] = useState<ArrayPreset>('random');
  const [source, setSource] = useState<number[]>(() => makeArray(14, 'random'));
  const [frameIndex, setFrameIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState<number>(1);

  const frames = useMemo(() => generateSortFrames(algorithm, source), [algorithm, source]);
  const total = frames.length;
  const safeIndex = Math.min(frameIndex, Math.max(0, total - 1));
  const frame = frames[safeIndex] as SortFrame;
  const info = ALGORITHM_INFO[algorithm];
  const atEnd = safeIndex >= total - 1;
  const maxValue = Math.max(1, ...frame.array);
  const showValues = frame.array.length <= 20;
  const barMotion = prefersReduced ? '' : BAR_TRANSITION;

  // Reset playback when the algorithm or the data changes.
  useEffect(() => {
    setFrameIndex(0);
    setPlaying(false);
  }, [algorithm, source]);

  // Playback timer.
  useEffect(() => {
    if (!playing) return;
    if (safeIndex >= total - 1) {
      setPlaying(false);
      return;
    }
    const delay = Math.max(40, Math.round(650 / speed));
    const timer = window.setTimeout(() => {
      setFrameIndex((i) => Math.min(i + 1, total - 1));
    }, delay);
    return () => window.clearTimeout(timer);
  }, [playing, safeIndex, speed, total]);

  const regenerate = (nextSize: number, nextPreset: ArrayPreset): void => {
    setSize(nextSize);
    setPreset(nextPreset);
    setSource(makeArray(nextSize, nextPreset));
  };

  const stepBack = (): void => {
    setPlaying(false);
    setFrameIndex((i) => Math.max(0, Math.min(i, total - 1) - 1));
  };

  const stepForward = (): void => {
    setPlaying(false);
    setFrameIndex((i) => Math.min(Math.min(i, total - 1) + 1, total - 1));
  };

  const togglePlay = (): void => {
    if (prefersReduced) return;
    if (atEnd) {
      setFrameIndex(0);
      setPlaying(true);
      return;
    }
    setPlaying((p) => !p);
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <header className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="text-2xs font-medium uppercase tracking-[0.22em] text-cyan-300/80">Algorithm laboratory</p>
          <h2 className="mt-1 font-display text-2xl font-semibold tracking-tight text-mist-50 sm:text-3xl">
            Sorting Laboratory
          </h2>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-mist-300">
            Pick an algorithm and step through every comparison and swap. Watch how the sorted region grows, where the
            pivot lands, and how many operations each approach costs.
          </p>
        </div>
        <ul className="flex flex-wrap gap-x-4 gap-y-2 text-2xs text-mist-300" aria-label="Colour legend">
          {LEGEND.map((item) => (
            <li key={item.label} className="inline-flex items-center gap-1.5">
              <span className={cn('h-2.5 w-2.5 rounded-sm', item.swatch)} aria-hidden="true" />
              {item.label}
            </li>
          ))}
        </ul>
      </header>

      {/* Controls */}
      <section
        className="space-y-4 rounded-2xl border border-white/10 bg-ink-850/70 p-4 shadow-panel sm:p-5"
        aria-label="Sorting controls"
      >
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6" role="group" aria-label="Choose an algorithm">
          {SORT_ORDER.map((id) => {
            const active = algorithm === id;
            return (
              <button
                key={id}
                type="button"
                aria-pressed={active}
                onClick={() => setAlgorithm(id)}
                className={cn(
                  'rounded-xl border px-3 py-2.5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300',
                  active
                    ? 'border-cyan-400/60 bg-cyan-400/10 text-cyan-100'
                    : 'border-white/10 bg-ink-800/60 text-mist-300 hover:border-cyan-400/30 hover:text-mist-100',
                )}
              >
                {ALGORITHM_INFO[id].name}
              </button>
            );
          })}
        </div>

        <div className="flex flex-col gap-4 border-t border-white/5 pt-4 md:flex-row md:items-center md:justify-between">
          <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Array preset">
            <span className="mr-1 text-2xs font-medium uppercase tracking-wider text-mist-500">Data</span>
            {(
              [
                ['random', 'Random'],
                ['nearly', 'Nearly sorted'],
                ['reversed', 'Reversed'],
              ] as [ArrayPreset, string][]
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                aria-pressed={preset === id}
                onClick={() => regenerate(size, id)}
                className={cn(
                  'rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300',
                  preset === id
                    ? 'border-cyan-400/50 bg-cyan-400/10 text-cyan-100'
                    : 'border-white/10 bg-ink-800/50 text-mist-300 hover:border-white/20 hover:text-mist-100',
                )}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-5">
            <label className="flex items-center gap-3 text-xs text-mist-300">
              <span className="whitespace-nowrap">
                Size <span className="font-mono text-mist-100">{size}</span>
              </span>
              <input
                type="range"
                min={MIN_SIZE}
                max={MAX_SIZE}
                step={1}
                value={size}
                onChange={(e) => regenerate(Number(e.target.value), preset)}
                aria-label="Array size"
                className="h-1.5 w-32 cursor-pointer appearance-none rounded-full bg-ink-600 accent-cyan-400 sm:w-40"
              />
            </label>
            <button
              type="button"
              onClick={() => regenerate(size, preset)}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-cyan-400/40 bg-cyan-400/10 px-3.5 py-2 text-xs font-medium text-cyan-100 transition-colors hover:bg-cyan-400/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300"
            >
              <Shuffle className="h-3.5 w-3.5" aria-hidden="true" />
              New array
            </button>
          </div>
        </div>
      </section>

      {/* Visualisation */}
      <section className="rounded-2xl border border-white/10 bg-ink-850/70 p-4 shadow-panel sm:p-5">
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-mist-400">
          <span>
            Step <span className="font-mono text-mist-100">{safeIndex + 1}</span>
            <span className="text-mist-600"> / {total}</span>
          </span>
          <span>
            Comparisons <span className="font-mono text-amber-300">{frame.comparisons}</span>
          </span>
          <span>
            Swaps / writes <span className="font-mono text-cyan-300">{frame.swaps}</span>
          </span>
          <span className="ml-auto hidden font-mono text-2xs text-mist-500 sm:inline">
            n = {frame.array.length}
          </span>
        </div>

        <div className="mt-2 min-h-[2.5rem]" aria-live="polite">
          <AnimatePresence mode="wait" initial={false}>
            <motion.p
              key={`${algorithm}-${safeIndex}`}
              initial={prefersReduced ? false : { opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={prefersReduced ? undefined : { opacity: 0 }}
              transition={{ duration: prefersReduced ? 0 : 0.15 }}
              className="text-sm leading-relaxed text-mist-200 sm:text-[0.95rem]"
            >
              {frame.description}
            </motion.p>
          </AnimatePresence>
        </div>

        {/* Bars */}
        <div
          role="img"
          aria-label={`Array of ${frame.array.length} values: ${frame.array.join(', ')}. ${frame.description}`}
          className="mt-3 flex h-52 items-stretch gap-[2px] rounded-xl border border-white/5 bg-ink-900/60 px-2 pb-2 pt-4 sm:h-72 sm:gap-1 sm:px-3"
        >
          {frame.array.map((value, index) => {
            const pct = Math.max(5, Math.round((value / maxValue) * 90));
            return (
              <div key={index} className="flex min-w-0 flex-1 flex-col items-center justify-end gap-1">
                <div
                  title={`index ${index}: value ${value}`}
                  className={cn('w-full rounded-t-[3px]', barClass(index, frame), barMotion)}
                  style={{ height: `${pct}%` }}
                />
                {showValues ? (
                  <span
                    className={cn(
                      'font-mono text-[9px] leading-none sm:text-[10px]',
                      frame.comparing.includes(index)
                        ? 'text-amber-200'
                        : frame.swapping.includes(index) || frame.pivot === index
                          ? 'text-cyan-200'
                          : frame.sorted.includes(index)
                            ? 'text-lime-300'
                            : 'text-mist-400',
                    )}
                  >
                    {value}
                  </span>
                ) : null}
              </div>
            );
          })}
        </div>

        {/* Merge buffer */}
        {frame.aux ? (
          <div className="mt-4 border-t border-white/5 pt-3">
            <div className="flex items-center justify-between text-2xs text-mist-400">
              <span className="font-medium uppercase tracking-wider">Merge buffer</span>
              <span>Copies of the two active runs</span>
            </div>
            <div className="mt-2 flex gap-[2px] sm:gap-1" aria-hidden="true">
              {frame.aux.map((value, index) => {
                const inRange = frame.range ? index >= frame.range[0] && index <= frame.range[1] : false;
                const comparing = frame.auxComparing?.includes(index) ?? false;
                const writing = frame.auxWriting?.includes(index) ?? false;
                return (
                  <div
                    key={index}
                    className={cn(
                      'flex h-9 min-w-0 flex-1 items-center justify-center rounded-md border font-mono text-[9px] sm:text-[11px]',
                      value === null
                        ? 'border-white/5 bg-ink-900/40 text-mist-600'
                        : comparing
                          ? 'border-amber-400/70 bg-amber-400/15 text-amber-200'
                          : writing
                            ? 'border-cyan-400/70 bg-cyan-400/15 text-cyan-200'
                            : inRange
                              ? 'border-white/15 bg-ink-700 text-mist-100'
                              : 'border-white/5 bg-ink-800/50 text-mist-400',
                    )}
                  >
                    {value === null ? '·' : value}
                  </div>
                );
              })}
            </div>
          </div>
        ) : null}

        {/* Playback */}
        <div className="mt-5 flex flex-col gap-3 border-t border-white/5 pt-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setPlaying(false);
                setFrameIndex(0);
              }}
              disabled={safeIndex === 0 && !playing}
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-ink-800/60 px-3 py-2 text-xs font-medium text-mist-200 transition-colors hover:border-white/20 hover:text-mist-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              Reset
            </button>
            <button
              type="button"
              onClick={stepBack}
              disabled={safeIndex === 0}
              aria-label="Step backward"
              className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 bg-ink-800/60 text-mist-200 transition-colors hover:border-white/20 hover:text-mist-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={togglePlay}
              disabled={prefersReduced}
              aria-label={playing ? 'Pause' : atEnd ? 'Replay' : 'Play'}
              title={prefersReduced ? 'Reduced motion is on. Use Step forward instead' : undefined}
              className="inline-flex items-center gap-2 rounded-xl border border-cyan-400/60 bg-cyan-400/15 px-4 py-2 text-sm font-medium text-cyan-100 transition-colors hover:bg-cyan-400/25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300 disabled:cursor-not-allowed disabled:opacity-40"
            >
              {playing ? (
                <Pause className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Play className="h-4 w-4" aria-hidden="true" />
              )}
              {playing ? 'Pause' : atEnd ? 'Replay' : 'Play'}
            </button>
            <button
              type="button"
              onClick={stepForward}
              disabled={atEnd}
              aria-label="Step forward"
              className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 bg-ink-800/60 text-mist-200 transition-colors hover:border-white/20 hover:text-mist-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <div className="flex items-center gap-3">
            {prefersReduced ? (
              <span className="text-2xs text-mist-500">Reduced motion is on. Step through manually.</span>
            ) : null}
            <div
              className="inline-flex items-center rounded-xl border border-white/10 bg-ink-800/50 p-1"
              role="group"
              aria-label="Playback speed"
            >
              {SPEEDS.map((s) => (
                <button
                  key={s}
                  type="button"
                  aria-pressed={speed === s}
                  onClick={() => setSpeed(s)}
                  className={cn(
                    'rounded-lg px-2.5 py-1 font-mono text-2xs transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300',
                    speed === s ? 'bg-cyan-400/15 text-cyan-100' : 'text-mist-400 hover:text-mist-100',
                  )}
                >
                  {s}×
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Algorithm notes */}
      <section className="grid gap-4 lg:grid-cols-2">
        <article className="rounded-2xl border border-white/10 bg-ink-850/70 p-4 shadow-panel sm:p-5">
          <div className="flex items-baseline justify-between gap-3">
            <h3 className="font-display text-lg font-semibold text-mist-50">{info.name}</h3>
            <span className="font-mono text-2xs text-cyan-300">{info.tagline}</span>
          </div>
          <dl className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
            {(
              [
                ['Best', info.best, 'text-lime-300'],
                ['Average', info.average, 'text-amber-300'],
                ['Worst', info.worst, 'text-rose-300'],
                ['Space', info.space, 'text-violet-300'],
              ] as [string, string, string][]
            ).map(([label, value, tone]) => (
              <div key={label} className="rounded-xl border border-white/5 bg-ink-900/50 px-3 py-2">
                <dt className="text-2xs uppercase tracking-wider text-mist-500">{label}</dt>
                <dd className={cn('mt-0.5 font-mono text-sm font-medium', tone)}>{value}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-3 text-xs text-mist-400">
            <span className="font-medium text-mist-200">Stable:</span> {info.stable}
          </p>
          <p className="mt-3 text-sm leading-relaxed text-mist-300">{info.when}</p>
        </article>

        <article className="rounded-2xl border border-cyan-400/15 bg-ink-850 p-4 shadow-panel sm:p-5">
          <h3 className="font-display text-lg font-semibold text-mist-50">Why it works</h3>
          <p className="mt-2 text-sm leading-relaxed text-mist-300">{info.why}</p>
          <div className="mt-4 rounded-xl border border-amber-400/20 bg-amber-400/5 p-3 text-xs leading-relaxed text-amber-100/90">
            <span className="font-semibold text-amber-200">In real C++:</span> call{' '}
            <code className="rounded bg-ink-900/70 px-1 py-0.5 font-mono text-[0.7rem] text-amber-200">std::sort</code>. It is
            an introsort (quick sort + heap sort fallback + insertion sort for small runs) and beats hand-written sorts
            in practice. Interviews still ask you to reason about these algorithms and their trade-offs.
          </div>
        </article>
      </section>
    </div>
  );
}
