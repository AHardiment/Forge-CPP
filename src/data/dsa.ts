/**
 * Data structures and algorithms reference data for the DSA Hub.
 *
 * - `visualisation` values are lab ids served at /lab/<id>.
 * - `problemIds` reference library challenges (src/data/problems).
 * - `topicId` values come from src/data/topics.ts.
 *
 * All complexities describe the standard library type named in each entry.
 */

export interface DsaOperation {
  name: string;
  average: string;
  worst: string;
  note?: string;
}

export interface DsaStructure {
  id: string;
  name: string;
  tagline: string;
  description: string;
  operations: DsaOperation[];
  useWhen: string[];
  avoidWhen: string[];
  visualisation?: string;
  problemIds: string[];
  topicId?: string;
}

export interface DsaAlgorithm {
  id: string;
  name: string;
  category: 'Complexity' | 'Searching' | 'Sorting' | 'Patterns' | 'Graphs' | 'Dynamic Programming';
  idea: string;
  recognise: string[];
  time: string;
  space: string;
  visualisation?: string;
  problemIds: string[];
  topicId?: string;
}

export const DSA_STRUCTURES: DsaStructure[] = [
  {
    id: 'dynamic-array',
    name: 'Dynamic array (std::vector)',
    tagline: 'Contiguous storage that grows on demand',
    description:
      'Elements sit next to each other in one heap block, so index access is a single address calculation and iteration is very CPU-cache friendly. When the block is full, push_back allocates a larger block (typically double) and moves every element. That reallocation is expensive but rare, which makes push_back amortised O(1).',
    operations: [
      { name: 'Access by index a[i]', average: 'O(1)', worst: 'O(1)', note: 'One pointer addition; no bounds check.' },
      { name: 'Search for a value', average: 'O(n)', worst: 'O(n)', note: 'Unsorted: linear scan. Sorted: binary search O(log n).' },
      { name: 'push_back / pop_back', average: 'O(1) amortised', worst: 'O(n)', note: 'Worst case is a reallocation that copies everything.' },
      { name: 'Insert / erase in the middle', average: 'O(n)', worst: 'O(n)', note: 'Elements after the position shift by one.' },
      { name: 'Copy the whole vector', average: 'O(n)', worst: 'O(n)', note: 'Prefer const& or std::span to avoid copies.' },
    ],
    useWhen: [
      'You need index access or iteration in order',
      'You mostly add and remove at the end',
      'Cache-friendly performance matters (it is the default container)',
    ],
    avoidWhen: [
      'You insert and erase at arbitrary positions in a huge collection',
      'You need stable addresses while the size changes (reallocation invalidates pointers and iterators)',
    ],
    visualisation: 'memory',
    problemIds: ['second-largest', 'rotate-array-right', 'container-with-most-water', 'merge-sorted-arrays'],
    topicId: 'vectors',
  },
  {
    id: 'linked-list',
    name: 'Linked list',
    tagline: 'Nodes joined by pointers',
    description:
      'Each node stores a value and a pointer to the next node. Inserting or deleting at a position you already hold is O(1) pointer surgery, but reaching position i requires walking i links (O(n)). Nodes are scattered in memory, so iteration is far less cache-friendly than a vector.',
    operations: [
      { name: 'Access the i-th node', average: 'O(n)', worst: 'O(n)', note: 'No index arithmetic; walk from the head.' },
      { name: 'Search for a value', average: 'O(n)', worst: 'O(n)' },
      { name: 'Insert at head', average: 'O(1)', worst: 'O(1)' },
      { name: 'Insert / delete given a node handle', average: 'O(1)', worst: 'O(1)', note: 'std::list; in a singly linked list, deletion needs the previous node.' },
      { name: 'Insert at the tail (tail pointer kept)', average: 'O(1)', worst: 'O(1)', note: 'Without a tail pointer it is O(n).' },
    ],
    useWhen: [
      'You repeatedly splice or move elements without invalidating other iterators',
      'You need O(1) insertion/removal while holding the exact position',
      'You are implementing a queue, LRU cache or adjacency list',
    ],
    avoidWhen: [
      'You need fast index access or searching',
      'You care about cache performance or memory overhead (each node has a pointer)',
    ],
    visualisation: 'structures',
    problemIds: [],
    topicId: 'linked-lists',
  },
  {
    id: 'stack',
    name: 'Stack (std::stack)',
    tagline: 'Last in, first out',
    description:
      'A stack only lets you add and remove at the top (push / pop / top). That restriction is the point: it models nesting: function calls, undo history, bracket matching and paths that need to be explored depth-first. std::stack is an adapter over std::deque or std::vector.',
    operations: [
      { name: 'push (add to top)', average: 'O(1)', worst: 'O(1)', note: 'O(1) amortised when backed by std::vector.' },
      { name: 'pop (remove top)', average: 'O(1)', worst: 'O(1)' },
      { name: 'top / peek', average: 'O(1)', worst: 'O(1)' },
      { name: 'Search for a value', average: 'O(n)', worst: 'O(n)', note: 'No lookup; inspect and pop, or scan a vector.' },
    ],
    useWhen: [
      'The most recent item must be handled first (LIFO)',
      'You need to match or undo nested structures (brackets, expressions, recursion)',
      'You keep a monotonic stack of candidates (next greater element, daily temperatures)',
    ],
    avoidWhen: [
      'You need first-in, first-out order (use a queue)',
      'You need random access or searching by key',
    ],
    visualisation: 'structures',
    problemIds: ['valid-parentheses', 'reverse-words'],
    topicId: 'stacks',
  },
  {
    id: 'queue',
    name: 'Queue and deque (std::queue, std::deque)',
    tagline: 'First in, first out',
    description:
      'A queue adds at the back and removes from the front, giving fair first-in, first-out order. std::deque is the underlying double-ended container: it supports O(1) push and pop at both ends and is the container behind std::stack and std::queue. Use it for breadth-first search, scheduling and sliding-window algorithms.',
    operations: [
      { name: 'push / enqueue (back)', average: 'O(1)', worst: 'O(1)' },
      { name: 'pop / dequeue (front)', average: 'O(1)', worst: 'O(1)' },
      { name: 'front / back peek', average: 'O(1)', worst: 'O(1)' },
      { name: 'Random access (std::deque only)', average: 'O(1)', worst: 'O(1)', note: 'Indexing is O(1) but slower than std::vector.' },
      { name: 'Insert / erase in the middle', average: 'O(n)', worst: 'O(n)', note: 'Not supported by std::queue; O(n) on std::deque.' },
    ],
    useWhen: [
      'Items must be processed in arrival order',
      'You run BFS or level-by-level traversal',
      'A sliding window needs to push at the back and drop from the front',
    ],
    avoidWhen: [
      'You need last-in, first-out order (use a stack)',
      'You need sorted iteration or fast lookups by value',
    ],
    visualisation: 'structures',
    problemIds: ['number-of-islands'],
    topicId: 'queues',
  },
  {
    id: 'hash-table',
    name: 'Hash table (std::unordered_map / unordered_set)',
    tagline: 'Key to value in constant average time',
    description:
      'A hash function turns each key into a bucket index, so lookup, insertion and deletion take O(1) on average. Multiple keys can land in the same bucket (a collision); buckets are chained and lookup degrades toward O(n) when the table is crowded or the hash is poor. The standard library keeps the load factor in check by rehashing. Iteration order is unspecified and can change on insertion.',
    operations: [
      { name: 'find / contains', average: 'O(1)', worst: 'O(n)', note: 'Worst case: every key collides into one chain.' },
      { name: 'insert / operator[]', average: 'O(1)', worst: 'O(n)', note: 'Occasional O(n) rehash is amortised away.' },
      { name: 'erase by key', average: 'O(1)', worst: 'O(n)' },
      { name: 'Iterate all entries', average: 'O(n)', worst: 'O(n)', note: 'No sorted order.' },
    ],
    useWhen: [
      'You need membership tests, counts or a stored value for each key',
      'You look for a complement or a previous prefix sum while scanning',
      'Order does not matter; only fast lookup by key',
    ],
    avoidWhen: [
      'You need keys in sorted order or range queries (use std::map / std::set)',
      'Keys are adversarial and predictable (hash flooding can force O(n) lookups)',
    ],
    visualisation: 'structures',
    problemIds: ['two-sum', 'most-frequent-element', 'valid-anagram', 'subarray-sum-k'],
    topicId: 'hash-tables',
  },
  {
    id: 'bst',
    name: 'Binary search tree (std::map / std::set)',
    tagline: 'Sorted keys with dynamic updates',
    description:
      'A binary search tree keeps smaller keys in the left subtree and larger keys on the right, so search, insertion and deletion follow one root-to-leaf path: O(log n) when the tree is balanced. std::map and std::set are balanced red-black trees, so their bounds hold in the worst case. In-order traversal visits keys in sorted order.',
    operations: [
      { name: 'find / contains', average: 'O(log n)', worst: 'O(log n)', note: 'std::map and std::set are self-balancing.' },
      { name: 'Insert / erase by key', average: 'O(log n)', worst: 'O(log n)' },
      { name: 'Minimum / maximum', average: 'O(log n)', worst: 'O(log n)' },
      { name: 'lower_bound / upper_bound', average: 'O(log n)', worst: 'O(log n)', note: 'First key not less than (or greater than) a value.' },
      { name: 'In-order traversal (sorted)', average: 'O(n)', worst: 'O(n)' },
    ],
    useWhen: [
      'You need sorted iteration while items keep being inserted and deleted',
      'You need predecessor, successor or range queries',
      'Deterministic O(log n) worst case matters more than average O(1)',
    ],
    avoidWhen: [
      'You only need lookup by key and do not care about order (a hash table is faster)',
      'You write your own unbalanced BST: inserting sorted input degenerates it into a linked list with O(n) operations',
    ],
    visualisation: 'structures',
    problemIds: ['kth-largest'],
    topicId: 'bst',
  },
  {
    id: 'heap',
    name: 'Heap / priority queue (std::priority_queue)',
    tagline: 'Always know the smallest (or largest) element',
    description:
      'A binary heap is a complete binary tree packed into an array where every parent beats its children (min-heap: parent ≤ children; max-heap: parent ≥ children). That single rule gives O(1) access to the best element and O(log n) push and pop. Building a heap from n elements takes O(n) with make_heap. std::priority_queue is a max-heap by default; pass std::greater<int> for a min-heap.',
    operations: [
      { name: 'top / peek', average: 'O(1)', worst: 'O(1)' },
      { name: 'push (insert)', average: 'O(log n)', worst: 'O(log n)', note: 'Sift up from the new leaf.' },
      { name: 'pop (remove best)', average: 'O(log n)', worst: 'O(log n)', note: 'Move the last leaf to the root, then sift down.' },
      { name: 'Build from n elements', average: 'O(n)', worst: 'O(n)', note: 'Heapify bottom-up, not n insertions.' },
      { name: 'Search an arbitrary value', average: 'O(n)', worst: 'O(n)', note: 'Heap order gives no clues about other positions.' },
    ],
    useWhen: [
      'You repeatedly need the current minimum or maximum while data changes',
      'You need the k largest or k smallest elements in a stream (keep a heap of size k)',
      'You implement Dijkstra, Huffman coding or task scheduling by priority',
    ],
    avoidWhen: [
      'You need every element in sorted order at the end (sort once: O(n log n))',
      'You need fast lookup of arbitrary elements',
    ],
    visualisation: 'structures',
    problemIds: ['kth-largest'],
    topicId: 'heaps',
  },
  {
    id: 'graph',
    name: 'Graph (adjacency list)',
    tagline: 'Vertices and the edges between them',
    description:
      'A graph models relationships: roads between cities, friendships, dependencies or neighbours in a grid. An adjacency list stores, for every vertex, the list of its neighbours. It uses O(V + E) memory and lets you inspect a vertex’s neighbours in time proportional to its degree. Both BFS and DFS run in O(V + E) on this representation.',
    operations: [
      { name: 'Add an edge', average: 'O(1)', worst: 'O(1)', note: 'Append to the neighbour list (twice for undirected graphs).' },
      { name: 'Check whether (u, v) exists', average: 'O(deg u)', worst: 'O(V)', note: 'Average O(1) if each neighbour list is a hash set.' },
      { name: 'BFS / DFS traversal', average: 'O(V + E)', worst: 'O(V + E)' },
      { name: 'Shortest path (unweighted, BFS)', average: 'O(V + E)', worst: 'O(V + E)' },
      { name: 'Remove an edge', average: 'O(deg u)', worst: 'O(V)' },
    ],
    useWhen: [
      'The input is a network of connections or a grid with 4/8-directional moves',
      'You need reachability, connected components, shortest unweighted paths or cycle detection',
      'The graph is sparse (E is closer to V than to V²)',
    ],
    avoidWhen: [
      'The graph is dense and you constantly test specific edges: an adjacency matrix gives O(1) edge checks at O(V²) space',
      'You only need a simple count over an unordered collection (arrays and hash maps are simpler)',
    ],
    visualisation: 'graphs',
    problemIds: ['number-of-islands'],
    topicId: 'graphs',
  },
  {
    id: 'trie',
    name: 'Trie (prefix tree)',
    tagline: 'Share prefixes to answer prefix questions fast',
    description:
      'A trie stores strings character by character along tree edges. Words that start with the same prefix share the same path, so lookup and prefix queries take O(L) time where L is the length of the word, independent of how many words are stored. The cost is memory: each node holds links for the next character (for example an array of 26 children for lowercase letters).',
    operations: [
      { name: 'Insert a word', average: 'O(L)', worst: 'O(L)', note: 'L = length of the word.' },
      { name: 'Search for an exact word', average: 'O(L)', worst: 'O(L)' },
      { name: 'Does any word start with prefix p?', average: 'O(|p|)', worst: 'O(|p|)', note: 'Walk the prefix, then check the subtree.' },
      { name: 'Collect all words with a prefix', average: 'O(|p| + k)', worst: 'O(|p| + k)', note: 'k = characters in the matching words.' },
    ],
    useWhen: [
      'You need autocomplete, spell-check or prefix matching',
      'Many strings share long prefixes and you search by prefix',
      'A dictionary is walked character by character (word-break style DP on a trie)',
    ],
    avoidWhen: [
      'You only look up whole keys (a hash set uses less memory and is simpler)',
      'Memory is tight and the alphabet is large (nodes multiply quickly)',
    ],
    visualisation: 'structures',
    problemIds: [],
    topicId: 'tries',
  },
];

export const DSA_ALGORITHMS: DsaAlgorithm[] = [
  {
    id: 'big-o',
    name: 'Big-O analysis',
    category: 'Complexity',
    idea: 'Big-O describes how the number of operations grows as the input grows, ignoring constants and lower-order terms. Count how many times the work happens as a function of the input size n, keep the fastest-growing term (3n² + 5n + 100 → O(n²)), and do the same for extra memory (including recursion depth).',
    recognise: [
      'A single pass over the input is O(n); nested passes over the same input are O(n²)',
      'Halving the range each step (binary search, divide and conquer) gives a log n factor',
      'Constraints hint at the target: n up to 10^5 suggests O(n log n); n up to 20 suggests exponential or subset DP',
    ],
    time: 'describes growth of running time',
    space: 'describes growth of extra memory',
    visualisation: 'complexity',
    problemIds: ['count-primes', 'integer-sqrt', 'first-and-last-position'],
    topicId: 'big-o',
  },
  {
    id: 'linear-search',
    name: 'Linear search',
    category: 'Searching',
    idea: 'Check elements one by one until you find the target or reach the end. It works on any collection, sorted or not, and needs no extra memory. For unsorted data you cannot do better in the worst case: any element might be the answer.',
    recognise: [
      'The collection is unsorted, or sorting would cost more than the scan',
      'You need the first (or any) element that satisfies a condition',
      'You must compute something over every element (min, max, count)',
    ],
    time: 'O(n)',
    space: 'O(1)',
    visualisation: 'searching',
    problemIds: ['second-largest', 'most-frequent-element'],
    topicId: 'searching',
  },
  {
    id: 'binary-search',
    name: 'Binary search',
    category: 'Searching',
    idea: 'Maintain an interval [low, high] that is guaranteed to contain the answer. Compare the middle element with the target and throw away the half that cannot contain it. The invariant “the answer, if present, is inside [low, high]” is what makes the loop correct; write mid = low + (high - low) / 2 to avoid overflow.',
    recognise: [
      'The input is sorted (or monotonic) and you want a position or existence answer',
      'The search space halves each step: log₂(1,000,000,000) ≈ 30 steps',
      'You want the first or last position of a value (lower_bound / upper_bound)',
    ],
    time: 'O(log n)',
    space: 'O(1)',
    visualisation: 'searching',
    problemIds: ['binary-search', 'first-and-last-position'],
    topicId: 'binary-search',
  },
  {
    id: 'binary-search-on-answers',
    name: 'Binary search on answers',
    category: 'Searching',
    idea: 'Instead of searching an array, search the range of possible answers. If a predicate check(x) is true for every x ≥ answer (or every x ≤ answer), binary search finds the boundary value. Each check costs O(n) or O(log n), so the total is O(check cost × log range).',
    recognise: [
      'The question asks for the minimum or maximum value that still works (capacity, speed, size, time)',
      'You can test a candidate answer in O(n) and the result is monotonic',
      'The range of answers is large (up to 10^9 or more), so trying every value is too slow',
    ],
    time: 'O(n log range)',
    space: 'O(1)',
    visualisation: 'searching',
    problemIds: ['integer-sqrt'],
    topicId: 'binary-search',
  },
  {
    id: 'simple-sorts',
    name: 'Bubble, selection and insertion sort',
    category: 'Sorting',
    idea: 'The three classic O(n²) sorts. Bubble sort swaps adjacent out-of-order pairs until a full pass makes no swaps. Selection sort picks the minimum of the unsorted suffix and puts it in place. Insertion sort grows a sorted prefix by inserting each next element into its correct spot. Insertion sort is stable and runs in O(n) on already-sorted or nearly-sorted data.',
    recognise: [
      'n is small (roughly fewer than 50 elements) so simplicity beats asymptotics',
      'The data is nearly sorted: insertion sort is O(n) in that case',
      'You are learning or proving an invariant: sorted prefix, smallest remaining, fixed suffix',
    ],
    time: 'O(n²) average and worst; insertion sort O(n) best',
    space: 'O(1)',
    visualisation: 'sorting',
    problemIds: ['second-largest', 'kth-largest'],
    topicId: 'sorting',
  },
  {
    id: 'merge-sort',
    name: 'Merge sort',
    category: 'Sorting',
    idea: 'Split the range in half, sort each half recursively, then merge the two sorted halves with two pointers in linear time. The recurrence T(n) = 2T(n/2) + O(n) solves to O(n log n) in every case. It is stable and the merge is sequential, which is why it suits linked lists and external sorting; the price is an O(n) auxiliary buffer.',
    recognise: [
      'You need a stable O(n log n) sort, or a guaranteed worst case',
      'You need to merge sorted halves/ranges (merge two sorted arrays is the merge step itself)',
      'Counting inversions: the split step gives you a divide-and-conquer structure',
    ],
    time: 'O(n log n) in all cases',
    space: 'O(n) for the merge buffer (+ O(log n) stack)',
    visualisation: 'sorting',
    problemIds: ['merge-sorted-arrays', 'kth-largest'],
    topicId: 'sorting',
  },
  {
    id: 'quick-sort',
    name: 'Quick sort',
    category: 'Sorting',
    idea: 'Choose a pivot, partition the range so smaller elements sit left and larger ones right, then sort the two sides recursively. The pivot is already in its final place after each partition. Average time is O(n log n), but always picking the first or last element as pivot gives O(n²) on sorted input. Use random pivots or median-of-three. It sorts in place and is not stable.',
    recognise: [
      'You want a fast general-purpose in-memory sort without extra memory',
      'You need the k-th smallest element without fully sorting (quickselect uses the same partition)',
      'You can choose a good pivot or shuffle to avoid the worst case',
    ],
    time: 'O(n log n) average, O(n²) worst',
    space: 'O(log n) expected recursion stack, O(n) worst',
    visualisation: 'sorting',
    problemIds: ['kth-largest'],
    topicId: 'sorting',
  },
  {
    id: 'heap-sort',
    name: 'Heap sort',
    category: 'Sorting',
    idea: 'Rearrange the array into a max-heap in O(n) (heapify bottom-up), then repeatedly swap the root (the maximum) with the last unsorted element and sift the new root down. Every phase is O(n log n) in total and fully in place. It is not stable, and its memory access pattern is less cache-friendly than quick sort.',
    recognise: [
      'You need O(n log n) worst-case time with O(1) extra memory',
      'You already built a heap and want the elements in sorted order',
      'You need a streaming top-k: a heap of size k, not a full sort',
    ],
    time: 'O(n log n) in all cases',
    space: 'O(1)',
    visualisation: 'sorting',
    problemIds: ['kth-largest'],
    topicId: 'sorting',
  },
  {
    id: 'two-pointers',
    name: 'Two pointers',
    category: 'Patterns',
    idea: 'Walk two indices through the data instead of nesting two loops. They can move toward each other from both ends (pair sum in a sorted array, palindrome check, container with most water, in-place reversal) or move in the same direction (read/write pointer for removing duplicates or moving zeroes). Each pointer only moves forward, so the total work is O(n).',
    recognise: [
      'The array is sorted and you need a pair or triplet with a sum or difference condition',
      'You must modify an array in place and keep a stable order (read pointer vs write pointer)',
      'You compare elements from the two ends (palindrome, reverse, partition, trapped water)',
    ],
    time: 'O(n) per pass; O(n²) if an outer loop adds a third pointer (3-sum)',
    space: 'O(1)',
    visualisation: 'searching',
    problemIds: ['two-sum', 'container-with-most-water', 'remove-duplicates-sorted', 'move-zeroes'],
    topicId: 'two-pointers',
  },
  {
    id: 'sliding-window',
    name: 'Sliding window',
    category: 'Patterns',
    idea: 'Keep a window [left, right] over a contiguous part of the array or string and maintain a running summary (sum, frequency map, count of distinct characters). Advance right to add an element; while the window is invalid, advance left to remove elements. Every index enters and leaves the window at most once, so the scan is O(n).',
    recognise: [
      'The problem asks about contiguous subarrays or substrings: longest, shortest, maximum sum or count',
      'The window condition is monotonic: once [left, right] is invalid, any wider window starting at left is also invalid',
      'A fixed window size k is given (initialise the first k elements, then slide)',
    ],
    time: 'O(n): each element is added and removed once',
    space: 'O(k) for the window state (e.g. a frequency map of distinct characters)',
    visualisation: 'searching',
    problemIds: ['longest-substring-no-repeat', 'max-subarray'],
    topicId: 'sliding-window',
  },
  {
    id: 'prefix-sums',
    name: 'Prefix sums',
    category: 'Patterns',
    idea: 'Precompute prefix[i] = a[0] + … + a[i-1] (with prefix[0] = 0). Any range sum a[l..r] is then prefix[r+1] - prefix[l] in O(1). Two prefix sums are equal exactly when the subarray between them sums to zero; keeping a hash map from prefix sum to how often it has occurred counts subarrays with a target sum in one pass.',
    recognise: [
      'Many range-sum queries on a static array',
      'Count or find subarrays whose sum equals k (values may be negative, so sliding window does not work then)',
      'An equilibrium or balance condition: equal sums left and right, running difference repeating',
    ],
    time: 'O(n) to build; O(1) per range query; O(n) average for subarray sum k with a hash map',
    space: 'O(n)',
    problemIds: ['subarray-sum-k', 'max-subarray'],
    topicId: 'prefix-sums',
  },
  {
    id: 'fast-slow-pointers',
    name: 'Fast and slow pointers',
    category: 'Patterns',
    idea: 'Move two pointers through a sequence at different speeds, usually fast = 2 steps and slow = 1 step. If the sequence has a cycle, fast eventually laps slow and they meet; if not, fast reaches the end and slow is at the middle. An offset variant keeps two pointers exactly k apart to find the k-th node from the end in one pass.',
    recognise: [
      'Cycle detection in a linked list or a functional graph (fast and slow meet)',
      'Find the middle node in one pass',
      'Remove the k-th node from the end, or find the k-th from the end without knowing the length first',
    ],
    time: 'O(n)',
    space: 'O(1)',
    problemIds: ['move-zeroes', 'rotate-array-right'],
    topicId: 'two-pointers',
  },
  {
    id: 'frequency-counting',
    name: 'Frequency counting with hash maps and arrays',
    category: 'Patterns',
    idea: 'Trade a little memory for speed: tally how often each key appears, then answer questions about counts instead of comparing elements pairwise. Use an array of size 26 for lowercase letters or of size maxValue+1 for small bounded integers; use a hash map for arbitrary keys. Two collections are anagrams exactly when their frequency tables match.',
    recognise: [
      'The words “duplicate”, “anagram”, “permutation”, “most frequent” or “how many times” appear',
      'You need to check whether one multiset can be built from another',
      'Character or value ranges are small and known (array beats hash map)',
    ],
    time: 'O(n) to count, O(1) average per lookup',
    space: 'O(k) where k is the number of distinct keys',
    problemIds: ['valid-anagram', 'most-frequent-element', 'two-sum'],
    topicId: 'frequency-counting',
  },
  {
    id: 'recursion',
    name: 'Recursion',
    category: 'Patterns',
    idea: 'Solve a problem by calling the same function on a smaller input. Every recursive function needs a base case that stops the calls and a recursive case that moves strictly toward it. The call stack holds one frame per active call, so depth costs memory, and deep recursion on large inputs can overflow the stack.',
    recognise: [
      'The problem is defined in terms of a smaller instance of itself (factorial, power, GCD)',
      'The input is recursive by nature (trees, nested structures, divide and conquer)',
      'You can describe the answer as “first step + answer for the rest”',
    ],
    time: 'Depends on the recurrence tree: O(n) for a single call per level, O(2^n) for naive Fibonacci',
    space: 'O(depth) for the call stack',
    visualisation: 'recursion',
    problemIds: ['power-function', 'climbing-stairs', 'gcd-lcm'],
    topicId: 'recursion',
  },
  {
    id: 'backtracking',
    name: 'Backtracking',
    category: 'Patterns',
    idea: 'Build a solution one decision at a time: choose a candidate, explore all completions from that choice, then undo the choice (backtrack) and try the next candidate. Prune a branch as soon as it already violates a constraint. The search tree has one level per decision; the cost is proportional to the number of valid and invalid partial states you visit.',
    recognise: [
      'You must enumerate all combinations, permutations, subsets or valid arrangements',
      'The problem states constraints that can be checked on a partial solution (N-Queens, Sudoku, word search)',
      'A greedy choice is not safe, but the state space is small enough to explore with pruning',
    ],
    time: 'O(b^d) worst case (b choices, d decisions), much less with pruning',
    space: 'O(d) recursion depth plus the current partial solution',
    visualisation: 'recursion',
    problemIds: [],
    topicId: 'backtracking',
  },
  {
    id: 'greedy',
    name: 'Greedy algorithms',
    category: 'Patterns',
    idea: 'Make the choice that looks best right now and never reconsider it. A greedy algorithm is correct only when you can prove the greedy choice is safe (an exchange argument shows some optimal solution contains it). Classic wins: “buy low, sell high” in one pass, interval scheduling by earliest finish, and the two-pointer container with most water. Coin change with arbitrary denominations shows where greedy fails.',
    recognise: [
      'A local “best so far” choice works: minimum price so far, earliest finishing interval, largest reachable index',
      'The problem asks for a maximum or minimum where sorting by a key makes the decision obvious',
      'You can argue that taking the best local option never blocks a better global answer',
    ],
    time: 'O(n) for a single pass, O(n log n) when sorting dominates',
    space: 'O(1) extra (or O(1) besides the sort)',
    problemIds: ['best-time-to-buy-sell', 'container-with-most-water'],
    topicId: 'greedy',
  },
  {
    id: 'dynamic-programming',
    name: 'Dynamic programming',
    category: 'Dynamic Programming',
    idea: 'When a recursive solution recomputes the same subproblems, store each subproblem’s answer once. Define the state (what the index means), the transition (how the answer uses smaller states), and the base case. Top-down memoisation keeps the recursion and caches results; bottom-up tabulation fills a table in dependency order and can often shrink to a few rolling variables.',
    recognise: [
      'A recursive solution has overlapping subproblems (naive Fibonacci calls fib(k) many times)',
      'The optimal answer for a prefix or position is built from optimal answers for smaller positions',
      'You count ways, find a minimum/maximum cost, or ask “can this be done” over a sequence with a step size',
    ],
    time: 'O(n) with rolling variables; in general O(states × transitions per state)',
    space: 'O(n); often reducible to O(1) with rolling variables',
    visualisation: 'recursion',
    problemIds: ['climbing-stairs', 'house-robber', 'coin-change', 'max-subarray'],
    topicId: 'dynamic-programming',
  },
  {
    id: 'bfs',
    name: 'Breadth-first search (BFS)',
    category: 'Graphs',
    idea: 'Start at a source, visit all neighbours at distance 1, then distance 2, and so on, using a queue. Because vertices are processed in order of distance, the first time BFS reaches a vertex is via a shortest path (in number of edges). Every vertex and edge is processed once: O(V + E).',
    recognise: [
      'You need the fewest steps or edges from a start to a target in an unweighted graph or grid',
      'The answer explores a graph level by level (minimum minutes to spread, nearest exit)',
      'Multi-source expansion starting from many cells at once (push all sources first)',
    ],
    time: 'O(V + E)',
    space: 'O(V) for the queue and visited set',
    visualisation: 'graphs',
    problemIds: ['number-of-islands'],
    topicId: 'bfs-dfs',
  },
  {
    id: 'dfs',
    name: 'Depth-first search (DFS)',
    category: 'Graphs',
    idea: 'Go as deep as possible along one path before backtracking, using recursion or an explicit stack. Mark a vertex visited as soon as you push it so cycles do not loop forever. DFS naturally computes connected components, flood fills, cycle detection and (on a DAG) topological order, in O(V + E) time.',
    recognise: [
      'You need to visit everything reachable from a start (connected components, flood fill)',
      'The graph can be a grid and you explore neighbours recursively (number of islands)',
      'You need post-order information: topological sort, cycle detection on a directed graph',
    ],
    time: 'O(V + E)',
    space: 'O(V): recursion stack or explicit stack plus the visited set',
    visualisation: 'graphs',
    problemIds: ['number-of-islands'],
    topicId: 'bfs-dfs',
  },
];

/** Growth-rate cheat sheet used by the Complexity tab. */
export const DSA_COMPLEXITY_TABLE: { name: string; growth: string; example: string }[] = [
  {
    name: 'O(1)',
    growth: 'Constant: the work does not depend on n',
    example: 'Hash table lookup, array access a[i], push_back on a vector (amortised)',
  },
  {
    name: 'O(log n)',
    growth: 'Logarithmic: each step halves the problem',
    example: 'Binary search on a sorted array: 30 steps for 1 billion elements',
  },
  {
    name: 'O(n)',
    growth: 'Linear: touch each element a constant number of times',
    example: 'Linear search, one pass to find a maximum, BFS/DFS on a graph is O(V + E)',
  },
  {
    name: 'O(n log n)',
    growth: 'Linearithmic: a log n factor on top of a linear pass',
    example: 'Merge sort, heap sort, std::sort; usually the best possible for comparison sorting',
  },
  {
    name: 'O(n²)',
    growth: 'Quadratic: every pair of elements',
    example: 'Bubble/selection/insertion sort, checking all pairs; fine for n ≈ 1000, too slow for n = 10^5',
  },
  {
    name: 'O(V + E)',
    growth: 'Linear in graph size: once per vertex and once per edge',
    example: 'BFS, DFS, connected components, topological sort (V vertices, E edges)',
  },
  {
    name: 'O(2^n)',
    growth: 'Exponential: every element included or excluded',
    example: 'Listing all subsets, naive recursive Fibonacci; only feasible for n up to about 20–25',
  },
  {
    name: 'O(n!)',
    growth: 'Factorial: every ordering of n items',
    example: 'Brute-force travelling salesman, generating all permutations; only feasible for n ≤ 10',
  },
];
