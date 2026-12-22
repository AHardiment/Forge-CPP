import { lazy, type ComponentType, type LazyExoticComponent } from 'react';
import {
  ArrowDownUp,
  Boxes,
  Gauge,
  MemoryStick,
  Repeat,
  Search,
  Waypoints,
  type LucideIcon,
} from 'lucide-react';
import type { Accent } from '@/types';

export interface LabDef {
  id: string;
  title: string;
  tagline: string;
  description: string;
  icon: LucideIcon;
  accent: Accent;
  component: LazyExoticComponent<ComponentType>;
  /** Experiments to try. Each one targets a specific misconception. */
  tryThis: string[];
  skills: string[];
}

/** All Visual Learning Laboratory experiences, keyed by route id. */
export const LABS: LabDef[] = [
  {
    id: 'memory',
    title: 'Memory Explorer',
    tagline: 'See the stack, the heap, pointers and ownership',
    description:
      'Step through six scenarios: pointer basics, array addressing, dangling pointers, unique_ptr moves, shared_ptr reference counts and copy versus reference. Watch exactly what lives where, and when it dies.',
    icon: MemoryStick,
    accent: 'violet',
    component: lazy(() => import('./MemoryExplorer').then((m) => ({ default: m.MemoryExplorer }))),
    tryThis: [
      'In “basic”, change *p and notice that x changes too. p does not hold a value; it holds an address.',
      'In “array”, step past the last element: forming the one-past-the-end pointer is allowed, dereferencing it is not.',
      'In “shared”, add the weak_ptr observer: it never changes the strong count, so the object is still freed at 0.',
    ],
    skills: ['Pointers', 'Stack vs heap', 'Smart pointers', 'RAII'],
  },
  {
    id: 'sorting',
    title: 'Sorting Laboratory',
    tagline: 'Six sorting algorithms, every comparison and swap',
    description:
      'Animate bubble, selection, insertion, merge, quick and heap sort on random, nearly sorted and reversed data. Compare swaps, comparisons and step counts to see why O(n²) hurts and why merge sort needs extra memory.',
    icon: ArrowDownUp,
    accent: 'cyan',
    component: lazy(() => import('./SortingLab').then((m) => ({ default: m.SortingLab }))),
    tryThis: [
      'Run insertion sort on a nearly sorted array. It is close to O(n) when the data is almost ordered.',
      'Compare merge sort and quick sort on a reversed array: merge sort is predictable, quick sort depends on pivots.',
      'Count swaps for bubble sort on 30 reversed elements; then do the same with merge sort.',
    ],
    skills: ['Sorting', 'Big-O', 'Stability', 'Divide and conquer'],
  },
  {
    id: 'searching',
    title: 'Searching & Window Lab',
    tagline: 'Binary search, two pointers and sliding windows',
    description:
      'Watch the search interval in binary search shrink by half each step, move two pointers inward on a pair-sum problem, and grow and shrink a sliding window to find the longest substring without repeating characters.',
    icon: Search,
    accent: 'lime',
    component: lazy(() => import('./SearchingLab').then((m) => ({ default: m.SearchingLab }))),
    tryThis: [
      'In binary search, try a target that is not in the array and watch where low and high cross. That is the insertion point.',
      'In two pointers, follow why moving the smaller side can never skip a better answer on a sorted array.',
      'In sliding window, watch left jump forward on a duplicate. Every character enters and leaves the window at most once.',
    ],
    skills: ['Binary search', 'Two pointers', 'Sliding window', 'Invariants'],
  },
  {
    id: 'structures',
    title: 'Data Structure Explorer',
    tagline: 'Build, search, insert and delete by hand',
    description:
      'Insert and delete nodes in a binary search tree, watch a min-heap sift up and down, push and pop a stack, enqueue and dequeue a queue, rewire a linked list and resolve hash collisions with separate chaining.',
    icon: Boxes,
    accent: 'sky',
    component: lazy(() => import('./StructureLab').then((m) => ({ default: m.StructureLab }))),
    tryThis: [
      'Insert 10, 20, 30, 40 into the BST. The tree becomes a chain, which is why balanced trees exist.',
      'Insert into the min-heap and watch each new value bubble up until its parent is smaller.',
      'Insert 9, 17, 1, 25 into the hash table and see which values collide in the same bucket.',
    ],
    skills: ['BST', 'Heaps', 'Stacks & queues', 'Hash tables', 'Linked lists'],
  },
  {
    id: 'graphs',
    title: 'Graph Traversal Lab',
    tagline: 'BFS, DFS and shortest paths on a real graph',
    description:
      'Run breadth-first search with a queue and depth-first search with a stack from any start node. Watch the frontier, the visiting order and the shortest path BFS recovers in an unweighted graph.',
    icon: Waypoints,
    accent: 'amber',
    component: lazy(() => import('./GraphLab').then((m) => ({ default: m.GraphLab }))),
    tryThis: [
      'Run BFS and DFS from A. Same nodes, very different order: BFS explores by distance, DFS dives deep first.',
      'Turn on “shortest path” with BFS and pick a far target. Every edge costs 1, so the first time BFS reaches a node is the shortest path.',
      'Switch to the disconnected preset: notice that a single BFS visits only one component.',
    ],
    skills: ['BFS', 'DFS', 'Graphs', 'Shortest paths'],
  },
  {
    id: 'recursion',
    title: 'Recursion & DP Lab',
    tagline: 'Watch the call stack grow and see why memoisation wins',
    description:
      'Step through factorial, fibonacci and sumTo call by call with live stack frames and a recursion tree. Then fill a dynamic programming table for climbing stairs and grid paths, and compare naive call counts with DP cell counts.',
    icon: Repeat,
    accent: 'lime',
    component: lazy(() => import('./RecursionLab').then((m) => ({ default: m.RecursionLab }))),
    tryThis: [
      'Run fibonacci(7) and look at the call count, then compare it with the number of DP cells for the same n.',
      'In “climbing stairs”, watch dp[i] read exactly two earlier cells: the recurrence is right in front of you.',
      'Run factorial(5) and trace which call returns first. Recursion unwinds from the base case.',
    ],
    skills: ['Recursion', 'Call stack', 'Memoisation', 'Dynamic programming'],
  },
  {
    id: 'complexity',
    title: 'Complexity Playground',
    tagline: 'Feel the difference between n log n and n²',
    description:
      'Change the input size and watch O(1), O(log n), O(n), O(n log n), O(n²) and O(2ⁿ) diverge on a chart. Convert operation counts into real time, and race linear search against binary search.',
    icon: Gauge,
    accent: 'rose',
    component: lazy(() => import('./ComplexityPlayground').then((m) => ({ default: m.ComplexityPlayground }))),
    tryThis: [
      'Set n to 1,000,000 and compare O(n log n) with O(n²) in estimated seconds.',
      'Select O(2ⁿ) and drag n from 10 to 20. That is why exponential algorithms only work for tiny inputs.',
      'Race linear vs binary search at n = 1,000,000: about a million comparisons versus about twenty.',
    ],
    skills: ['Big-O', 'Time complexity', 'Space complexity', 'Growth rates'],
  },
];

export function getLab(id: string): LabDef | undefined {
  return LABS.find((lab) => lab.id === id);
}
