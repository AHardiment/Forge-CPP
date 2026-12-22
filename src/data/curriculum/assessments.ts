import type { Assessment } from '../../types';

/**
 * Timed assessments. Mock assessments simulate real technical tests;
 * module assessments close each authored module.
 */
export const ASSESSMENTS: Assessment[] = [
  {
    id: 'mock-quick-15',
    title: 'Quick Screen (15 minutes)',
    description:
      'Three short problems at a recruiter-screen pace. Designed to check that you can read a specification, write clean loops and handle simple edge cases without hesitation.',
    durationMinutes: 15,
    difficulty: 'beginner',
    kind: 'mock',
    problemIds: ['sum-of-digits', 'valid-anagram', 'binary-search'],
    xp: 60,
    passScore: 60,
  },
  {
    id: 'mock-technical-30',
    title: 'Technical Test (30 minutes)',
    description:
      'Four problems mixing frequency counting, two pointers, dynamic programming and stacks. This is the shape of a typical first-round C++ technical test.',
    durationMinutes: 30,
    difficulty: 'easy',
    kind: 'mock',
    problemIds: ['most-frequent-element', 'move-zeroes', 'climbing-stairs', 'valid-parentheses'],
    xp: 100,
    passScore: 60,
  },
  {
    id: 'mock-coding-45',
    title: 'Coding Assessment (45 minutes)',
    description:
      'Three intermediate problems: binary search on a range, a sliding window over a string and a prefix/suffix array construction. Efficiency counts.',
    durationMinutes: 45,
    difficulty: 'intermediate',
    kind: 'mock',
    problemIds: ['first-and-last-position', 'longest-substring-no-repeat', 'assess-product-except-self'],
    xp: 150,
    passScore: 60,
  },
  {
    id: 'mock-full-60',
    title: 'Full Assessment (60 minutes)',
    description:
      'Four harder problems under real time pressure: hash-set reasoning, interval merging, dynamic programming and a monotonic stack. Hidden tests check performance as well as correctness.',
    durationMinutes: 60,
    difficulty: 'advanced',
    kind: 'mock',
    problemIds: ['assess-longest-consecutive-sequence', 'assess-merge-intervals', 'coin-change', 'assess-daily-temperatures'],
    xp: 250,
    passScore: 60,
  },
  {
    id: 'module-1-assessment',
    title: 'Module 1 Assessment: Foundations',
    description:
      'Close out C++ Foundations: arithmetic and formatting, conditionals and string building, all in one short timed check.',
    durationMinutes: 20,
    difficulty: 'beginner',
    kind: 'module',
    moduleId: 'm1',
    problemIds: ['leap-year', 'temperature-conversion', 'run-length-encode'],
    xp: 80,
    passScore: 60,
  },
  {
    id: 'module-2-assessment',
    title: 'Module 2 Assessment: Control Flow',
    description:
      'Prove your loop fluency: prime counting, digit reversal and nested-loop tables.',
    durationMinutes: 25,
    difficulty: 'easy',
    kind: 'module',
    moduleId: 'm2',
    problemIds: ['count-primes', 'reverse-integer', 'multiplication-table'],
    xp: 100,
    passScore: 60,
  },
  {
    id: 'module-3-assessment',
    title: 'Module 3 Assessment: Functions',
    description:
      'Show that you can decompose a problem into functions: GCD and LCM, recursive powers and the Collatz sequence.',
    durationMinutes: 25,
    difficulty: 'easy',
    kind: 'module',
    moduleId: 'm3',
    problemIds: ['gcd-lcm', 'power-function', 'collatz-steps'],
    xp: 110,
    passScore: 60,
  },
  {
    id: 'module-4-assessment',
    title: 'Module 4 Assessment: Arrays, Strings and Collections',
    description:
      'Close out collections work: a string transform, a rotation check and a median from a vector, all judged by real tests.',
    durationMinutes: 25,
    difficulty: 'easy',
    kind: 'module',
    moduleId: 'm4',
    problemIds: ['missing-number', 'caesar-cipher', 'is-rotation'],
    xp: 110,
    passScore: 60,
  },
  {
    id: 'module-5-assessment',
    title: 'Module 5 Assessment: Pointers and Memory',
    description:
      'Prove you can own memory correctly: in-place removal through pointers, a deep copy of a raw buffer and a small heap-backed counter.',
    durationMinutes: 30,
    difficulty: 'intermediate',
    kind: 'module',
    moduleId: 'm5',
    problemIds: ['pointer-remove-value', 'deep-copy-buffer', 'counting-heap'],
    xp: 120,
    passScore: 60,
  },
  {
    id: 'module-6-assessment',
    title: 'Module 6 Assessment: Object-Oriented Programming',
    description:
      'Show that you can design types: a fraction class with operator overloading, virtual dispatch through a base class and a deep-copying container.',
    durationMinutes: 30,
    difficulty: 'intermediate',
    kind: 'module',
    moduleId: 'm6',
    problemIds: ['oop-fraction-sum', 'oop-shape-areas', 'oop-deep-copy-array'],
    xp: 130,
    passScore: 60,
  },
  {
    id: 'module-7-assessment',
    title: 'Module 7 Assessment: Modern C++',
    description:
      'Check your modern C++ habits: stable ranking with comparators, safe optional handling and moving values instead of copying.',
    durationMinutes: 25,
    difficulty: 'easy',
    kind: 'module',
    moduleId: 'm7',
    problemIds: ['stable-score-ranking', 'optional-safe-divide', 'move-swap-counts'],
    xp: 120,
    passScore: 60,
  },
  {
    id: 'module-8-assessment',
    title: 'Module 8 Assessment: STL and the Standard Library',
    description:
      'Close out the STL: counting words with a map, a monotonic stack for next greater elements and a sliding-window maximum with a deque.',
    durationMinutes: 25,
    difficulty: 'intermediate',
    kind: 'module',
    moduleId: 'm8',
    problemIds: ['most-frequent-word', 'next-greater-element', 'window-maximum'],
    xp: 120,
    passScore: 60,
  },
  {
    id: 'module-9-assessment',
    title: 'Module 9 Assessment: Data Structures',
    description:
      'Build and use structures: reverse a linked list, find the second smallest value in a BST and count prefixes in a trie.',
    durationMinutes: 30,
    difficulty: 'intermediate',
    kind: 'module',
    moduleId: 'm9',
    problemIds: ['ds-reverse-list', 'ds-bst-second-smallest', 'ds-trie-prefix-count'],
    xp: 130,
    passScore: 60,
  },
  {
    id: 'module-10-assessment',
    title: 'Module 10 Assessment: Algorithms',
    description:
      'Pick the right pattern under time pressure: greedy interval selection, a sliding window and dynamic programming for longest common subsequence.',
    durationMinutes: 35,
    difficulty: 'advanced',
    kind: 'module',
    moduleId: 'm10',
    problemIds: ['activity-selection', 'longest-subarray-at-most-k', 'longest-common-subsequence'],
    xp: 150,
    passScore: 60,
  },
  {
    id: 'module-11-assessment',
    title: 'Module 11 Assessment: Quality',
    description:
      'Fix real bugs: an off-by-one range sum, a total that overflows int and a defensive integer parser that rejects bad input.',
    durationMinutes: 25,
    difficulty: 'easy',
    kind: 'module',
    moduleId: 'm11',
    problemIds: ['debug-off-by-one-range', 'overflow-safe-balance', 'defensive-integer-parser'],
    xp: 120,
    passScore: 60,
  },
  {
    id: 'module-12-assessment',
    title: 'Module 12 Assessment: Assessment Preparation',
    description:
      'A final timed check in interview form: matrix spiral order, an RPN expression evaluator and greedy meeting selection.',
    durationMinutes: 35,
    difficulty: 'intermediate',
    kind: 'module',
    moduleId: 'm12',
    problemIds: ['spiral-order', 'eval-rpn', 'max-non-overlapping-meetings'],
    xp: 150,
    passScore: 60,
  },
];

export const ASSESSMENT_MAP: Record<string, Assessment> = Object.fromEntries(ASSESSMENTS.map((a) => [a.id, a]));

export function getAssessment(id: string): Assessment | undefined {
  return ASSESSMENT_MAP[id];
}
