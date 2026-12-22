/**
 * Canonical topic taxonomy. Topic ids are used by:
 *  - lessons (concepts)
 *  - problems (topics)
 *  - flashcards (topicIds)
 *  - the mastery matrix and skill tree
 *  - weakness-based practice selection
 *
 * Keep this list stable. Add new topics here first.
 */

export interface Topic {
  id: string;
  title: string;
  moduleId: string;
}

export const TOPICS: Topic[] = [
  // Module 1: C++ Foundations
  { id: 'cpp-basics', title: 'What C++ is and how it runs', moduleId: 'm1' },
  { id: 'compilation', title: 'Compilation and the build pipeline', moduleId: 'm1' },
  { id: 'variables-types', title: 'Variables and primitive types', moduleId: 'm1' },
  { id: 'operators', title: 'Operators and precedence', moduleId: 'm1' },
  { id: 'io', title: 'Input and output streams', moduleId: 'm1' },
  { id: 'conversions', title: 'Type conversions and integer division', moduleId: 'm1' },

  // Module 2: Control Flow
  { id: 'conditionals', title: 'Conditionals', moduleId: 'm2' },
  { id: 'loops', title: 'Loops', moduleId: 'm2' },
  { id: 'loop-patterns', title: 'Nested loops and patterns', moduleId: 'm2' },
  { id: 'switch', title: 'Switch statements', moduleId: 'm2' },
  { id: 'loop-debugging', title: 'Loop boundaries and off-by-one errors', moduleId: 'm2' },

  // Module 3: Functions and Code Organisation
  { id: 'functions', title: 'Functions', moduleId: 'm3' },
  { id: 'references', title: 'References and pass-by semantics', moduleId: 'm3' },
  { id: 'overloading', title: 'Function overloading', moduleId: 'm3' },
  { id: 'scope', title: 'Scope and lifetime', moduleId: 'm3' },
  { id: 'recursion', title: 'Recursion', moduleId: 'm3' },
  { id: 'headers', title: 'Headers and multi-file programs', moduleId: 'm3' },

  // Module 4: Arrays, Strings and Collections
  { id: 'arrays', title: 'Arrays', moduleId: 'm4' },
  { id: 'vectors', title: 'std::vector', moduleId: 'm4' },
  { id: 'strings', title: 'Strings', moduleId: 'm4' },
  { id: 'iterators', title: 'Iterators and range-based loops', moduleId: 'm4' },
  { id: 'sorting-basics', title: 'Searching and sorting collections', moduleId: 'm4' },
  { id: 'frequency-counting', title: 'Frequency counting', moduleId: 'm4' },

  // Module 5: Pointers and Memory
  { id: 'memory-model', title: 'Stack, heap and object lifetimes', moduleId: 'm5' },
  { id: 'pointers', title: 'Pointers', moduleId: 'm5' },
  { id: 'dynamic-memory', title: 'Dynamic allocation', moduleId: 'm5' },
  { id: 'smart-pointers', title: 'Smart pointers', moduleId: 'm5' },
  { id: 'raii', title: 'RAII', moduleId: 'm5' },

  // Module 6: Object-Oriented Programming
  { id: 'classes', title: 'Classes and encapsulation', moduleId: 'm6' },
  { id: 'constructors', title: 'Constructors and destructors', moduleId: 'm6' },
  { id: 'inheritance', title: 'Inheritance', moduleId: 'm6' },
  { id: 'polymorphism', title: 'Polymorphism and virtual functions', moduleId: 'm6' },
  { id: 'operator-overloading', title: 'Operator overloading', moduleId: 'm6' },
  { id: 'rule-of-five', title: 'Copy/move semantics and the Rule of Five', moduleId: 'm6' },

  // Module 7: Modern C++
  { id: 'auto', title: 'Type inference with auto', moduleId: 'm7' },
  { id: 'lambdas', title: 'Lambdas', moduleId: 'm7' },
  { id: 'move-semantics', title: 'Move semantics', moduleId: 'm7' },
  { id: 'optional-variant', title: 'std::optional and std::variant', moduleId: 'm7' },
  { id: 'modern-idioms', title: 'Modern idioms and string_view', moduleId: 'm7' },

  // Module 8: STL
  { id: 'stl-containers', title: 'Sequence containers', moduleId: 'm8' },
  { id: 'associative-containers', title: 'Associative containers', moduleId: 'm8' },
  { id: 'stl-algorithms', title: 'STL algorithms', moduleId: 'm8' },
  { id: 'comparators', title: 'Custom comparators', moduleId: 'm8' },

  // Module 9: Data Structures
  { id: 'linked-lists', title: 'Linked lists', moduleId: 'm9' },
  { id: 'stacks', title: 'Stacks', moduleId: 'm9' },
  { id: 'queues', title: 'Queues and deques', moduleId: 'm9' },
  { id: 'hash-tables', title: 'Hash tables', moduleId: 'm9' },
  { id: 'trees', title: 'Trees and traversals', moduleId: 'm9' },
  { id: 'bst', title: 'Binary search trees', moduleId: 'm9' },
  { id: 'heaps', title: 'Heaps and priority queues', moduleId: 'm9' },
  { id: 'graphs', title: 'Graphs', moduleId: 'm9' },
  { id: 'tries', title: 'Tries', moduleId: 'm9' },

  // Module 10: Algorithms
  { id: 'big-o', title: 'Big-O and complexity', moduleId: 'm10' },
  { id: 'searching', title: 'Searching', moduleId: 'm10' },
  { id: 'sorting', title: 'Sorting algorithms', moduleId: 'm10' },
  { id: 'two-pointers', title: 'Two pointers', moduleId: 'm10' },
  { id: 'sliding-window', title: 'Sliding window', moduleId: 'm10' },
  { id: 'prefix-sums', title: 'Prefix sums', moduleId: 'm10' },
  { id: 'binary-search', title: 'Binary search and binary search on answers', moduleId: 'm10' },
  { id: 'backtracking', title: 'Backtracking', moduleId: 'm10' },
  { id: 'greedy', title: 'Greedy algorithms', moduleId: 'm10' },
  { id: 'dynamic-programming', title: 'Dynamic programming', moduleId: 'm10' },
  { id: 'bfs-dfs', title: 'Breadth-first and depth-first search', moduleId: 'm10' },

  // Module 11: Quality
  { id: 'debugging', title: 'Debugging', moduleId: 'm11' },
  { id: 'testing', title: 'Testing', moduleId: 'm11' },
  { id: 'edge-cases', title: 'Edge cases and boundary conditions', moduleId: 'm11' },
  { id: 'clean-code', title: 'Clean code and refactoring', moduleId: 'm11' },
  { id: 'undefined-behaviour', title: 'Undefined behaviour', moduleId: 'm11' },

  // Module 12: Assessment Preparation
  { id: 'problem-decomposition', title: 'Problem decomposition', moduleId: 'm12' },
  { id: 'assessment-strategy', title: 'Assessment strategy', moduleId: 'm12' },
  { id: 'complexity-analysis', title: 'Complexity analysis', moduleId: 'm12' },
  { id: 'communication', title: 'Communicating reasoning', moduleId: 'm12' },
];

export const TOPIC_MAP: Record<string, Topic> = Object.fromEntries(TOPICS.map((t) => [t.id, t]));

export function topicTitle(id: string): string {
  return TOPIC_MAP[id]?.title ?? id;
}
