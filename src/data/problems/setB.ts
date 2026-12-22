import type { Problem } from '../../types';

/** Join a generated sequence with single spaces (used for large hidden tests). */
function list(n: number, f: (i: number) => number | string): string {
  const out: string[] = [];
  for (let i = 0; i < n; i++) out.push(String(f(i)));
  return out.join(' ');
}

function checkerboard(rows: number, cols: number): string {
  const lines: string[] = [];
  for (let r = 0; r < rows; r++) {
    let line = '';
    for (let c = 0; c < cols; c++) line += (r + c) % 2 === 0 ? '1' : '0';
    lines.push(line);
  }
  return lines.join('\n');
}

export const setBProblems: Problem[] = [
  /* ------------------------------------------------------------------ */
  /* 1. Two Sum                                                          */
  /* ------------------------------------------------------------------ */
  {
    id: 'two-sum',
    title: 'Two Sum',
    difficulty: 'easy',
    topics: ['hash-tables', 'vectors'],
    techniques: ['hash map', 'single pass'],
    estimatedMinutes: 15,
    xp: 25,
    statement:
      "You are given `n` integers and a **target** value. Exactly one pair of different positions adds up to the target.\n\nFind the two positions. Checking every pair takes O(n²) time, which is too slow when `n` is 100,000. Find the answer in a single pass.",
    inputFormat: 'Line 1: `n` and `target`.\nLine 2: `n` space-separated integers `a[0] ... a[n-1]`.',
    outputFormat: 'Two space-separated 0-based indices `i j` with `i < j`.',
    constraints: [
      '2 <= n <= 100000',
      '-1000000000 <= a[i], target <= 1000000000',
      'Exactly one valid pair (i, j) with i != j exists',
    ],
    examples: [
      { input: '4 9\n2 7 11 15', output: '0 1', explanation: '`a[0] + a[1] = 2 + 7 = 9`.' },
      {
        input: '3 6\n3 2 4',
        output: '1 2',
        explanation: '`a[1] + a[2] = 2 + 4 = 6`. An index cannot be paired with itself.',
      },
    ],
    edgeCases: [
      'The pair is the last two elements',
      'Negative numbers',
      'The same value appears twice (3 + 3 = 6)',
      'Only two elements',
    ],
    starterCode: `#include <iostream>
#include <vector>

int main() {
    std::ios::sync_with_stdio(false);
    std::cin.tie(nullptr);

    int n;
    long long target;
    std::cin >> n >> target;
    std::vector<long long> a(n);
    for (long long& x : a) std::cin >> x;

    // TODO: find the indices i < j with a[i] + a[j] == target.
    // A nested loop is too slow for n = 100000.
    std::cout << "0 1\\n";
    return 0;
}
`,
    solution: `#include <iostream>
#include <unordered_map>
#include <vector>

int main() {
    std::ios::sync_with_stdio(false);
    std::cin.tie(nullptr);

    int n;
    long long target;
    std::cin >> n >> target;

    // value -> earliest index where it appeared
    std::unordered_map<long long, int> seen;
    seen.reserve(static_cast<std::size_t>(n) * 2);

    for (int i = 0; i < n; ++i) {
        long long x;
        std::cin >> x;
        auto it = seen.find(target - x);
        if (it != seen.end()) {
            // The stored index is always smaller than i.
            std::cout << it->second << ' ' << i << '\\n';
            return 0;
        }
        seen.emplace(x, i);
    }
    return 0;
}
`,
    solutionExplanation:
      '**Intuition.** While scanning left to right, when we stand on `a[i]` we need to know whether `target - a[i]` has already appeared. A hash map answers that lookup in average O(1) time.\n\n' +
      '**Approach.** Keep a map from value to the earliest index where it was seen. For each position `i`, look up `target - a[i]`. If it is in the map, the stored index `j` is smaller than `i`, so print `j i` and stop. Otherwise store `a[i] -> i`. Keep only the first index for each value so the printed `j` is always the smallest one.\n\n' +
      '**Why it works.** If a pair `(p, q)` with `p < q` sums to the target, then when the loop reaches `q`, a value equal to `target - a[q]` is already in the map. So the pair is found. The code only prints when the two values really add up to the target.\n\n' +
      '**Complexity.** Time O(n) on average: one lookup and one insertion per element. Space O(n) for the map.\n\n' +
      '**Common mistakes.** Inserting the current element before the lookup allows pairing an element with itself (`3 + 3 = 6` at one index). Use `long long` for the values: `target - x` can overflow `int` when both are near 1e9.\n\n' +
      '**Alternative.** Sorting `(value, index)` pairs and using two pointers gives O(n log n) time and O(n) space. It is a good fallback when you may not use a hash map.',
    complexity: { time: 'O(n) average', space: 'O(n)' },
    hints: [
      'For each number `x`, what other number do you need? Can you look it up instead of scanning the rest of the array?',
      'Store information about numbers you have already passed. For each new number, first ask whether its complement has been seen.',
      '1. Create an empty map from value to index.\n2. For each index `i`: compute `need = target - a[i]`.\n3. If `need` is in the map, print its index and `i`.\n4. Otherwise, store `a[i] -> i`.',
      '```\nseen = {}\nfor i in 0..n-1:\n    need = target - a[i]\n    if need in seen: print seen[need], i; stop\n    if a[i] not in seen: seen[a[i]] = i\n```',
    ],
    tests: [
      { id: 't1', name: 'Example 1', input: '4 9\n2 7 11 15', expectedOutput: '0 1' },
      { id: 't2', name: 'Example 2', input: '3 6\n3 2 4', expectedOutput: '1 2' },
      { id: 't3', name: 'Two equal values', input: '2 6\n3 3', expectedOutput: '0 1', hidden: true },
      { id: 't4', name: 'Negative target', input: '5 -8\n-3 4 3 90 -5', expectedOutput: '0 4', hidden: true },
      {
        id: 't5',
        name: 'Large input, pair at the end',
        input: `100000 199999\n${list(100000, (i) => i + 1)}`,
        expectedOutput: '99998 99999',
        hidden: true,
      },
    ],
  },

  /* ------------------------------------------------------------------ */
  /* 2. Most Frequent Element                                            */
  /* ------------------------------------------------------------------ */
  {
    id: 'most-frequent-element',
    title: 'Most Frequent Element',
    difficulty: 'easy',
    topics: ['hash-tables', 'frequency-counting'],
    techniques: ['frequency map'],
    estimatedMinutes: 12,
    xp: 25,
    statement:
      'Given `n` integers, find the value that appears most often.\n\nIf several values share the highest frequency, print the **smallest** of them.',
    inputFormat: 'Line 1: `n`.\nLine 2: `n` space-separated integers `a[0] ... a[n-1]`.',
    outputFormat: 'One integer: the most frequent value (smallest on a tie).',
    constraints: [
      '1 <= n <= 100000',
      '-1000000000 <= a[i] <= 1000000000',
      'The answer is the smallest value among those with the maximum count',
    ],
    examples: [
      {
        input: '7\n1 3 2 3 2 1 3',
        output: '3',
        explanation: '`3` appears three times; `1` and `2` appear twice.',
      },
      {
        input: '5\n4 4 5 5 6',
        output: '4',
        explanation: '`4` and `5` both appear twice. The smaller value wins.',
      },
    ],
    edgeCases: [
      'A single element',
      'All elements have the same frequency: the smallest must win',
      'Negative values are smaller than positive ones',
      'Large n with many distinct values',
    ],
    starterCode: `#include <iostream>
#include <vector>

int main() {
    std::ios::sync_with_stdio(false);
    std::cin.tie(nullptr);

    int n;
    std::cin >> n;
    std::vector<long long> a(n);
    for (long long& x : a) std::cin >> x;

    // TODO: count how often each value appears, then pick the most frequent.
    // On a tie, pick the smallest value.
    std::cout << a[0] << '\\n';
    return 0;
}
`,
    solution: `#include <iostream>
#include <unordered_map>

int main() {
    std::ios::sync_with_stdio(false);
    std::cin.tie(nullptr);

    int n;
    std::cin >> n;

    std::unordered_map<long long, int> freq;
    freq.reserve(static_cast<std::size_t>(n) * 2);
    for (int i = 0; i < n; ++i) {
        long long x;
        std::cin >> x;
        ++freq[x];
    }

    long long bestValue = 0;
    int bestCount = -1;
    for (const auto& [value, count] : freq) {
        if (count > bestCount || (count == bestCount && value < bestValue)) {
            bestCount = count;
            bestValue = value;
        }
    }

    std::cout << bestValue << '\\n';
    return 0;
}
`,
    solutionExplanation:
      '**Intuition.** We need the count of every distinct value. A hash map from value to count collects all counts in one pass.\n\n' +
      '**Approach.** Read the input and increment `freq[x]` for each number. Then scan the map and keep the best `(count, value)` pair. Replace the best when the count is larger, or when the count is equal and the value is smaller.\n\n' +
      '**Why it works.** After the first loop, `freq[v]` is exactly the number of occurrences of `v`. The second loop visits every distinct value, so the maximum frequency is found. The tie-break condition compares values, so the smallest value with the maximum count wins.\n\n' +
      '**Complexity.** Time O(n) on average. Space O(d), where `d` is the number of distinct values (at most `n`).\n\n' +
      '**Common mistakes.** Starting `bestCount` at `0` and updating only on `count > bestCount` works, but starting the tie-break with `value < bestValue` when `bestValue = 0` would break for a single negative value. Initialise the first candidate from the first map entry, or start `bestCount` at `-1` as shown. Another trap is using `<algorithm>` `max_element` on the map values: it gives the maximum count, not the value that owns it.\n\n' +
      '**Alternative.** A `std::map` keeps keys sorted, so iterating it and updating only on a strictly larger count automatically keeps the smallest value on ties. It costs O(n log n) time but needs no explicit tie-break logic.',
    complexity: { time: 'O(n) average', space: 'O(d) where d is the number of distinct values' },
    hints: [
      'You need to know how many times each value occurs. What data structure maps a value to a count?',
      'Count all values in a hash map first. Then make a second pass over the distinct values to choose the winner.',
      '1. Build `freq[value] = count`.\n2. For each entry, compare the pair `(count, -value)` with the best pair so far.\n3. Print the value of the best entry.',
      '```\nfor x in a: freq[x] += 1\nbest = none\nfor (v, c) in freq:\n    if best is none or c > best.count or (c == best.count and v < best.value):\n        best = (v, c)\nprint best.value\n```',
    ],
    tests: [
      { id: 't1', name: 'Example 1', input: '7\n1 3 2 3 2 1 3', expectedOutput: '3' },
      { id: 't2', name: 'Example 2 (tie)', input: '5\n4 4 5 5 6', expectedOutput: '4' },
      { id: 't3', name: 'Single negative value', input: '1\n-7', expectedOutput: '-7', hidden: true },
      {
        id: 't4',
        name: 'Tie with negative values',
        input: '6\n-5 -5 10 10 10 -5',
        expectedOutput: '-5',
        hidden: true,
      },
      {
        id: 't5',
        name: 'Large input, 1000 values with equal counts',
        input: `100000\n${list(100000, (i) => (i * 37) % 1000)}`,
        expectedOutput: '0',
        hidden: true,
      },
    ],
  },

  /* ------------------------------------------------------------------ */
  /* 3. Remove Duplicates from a Sorted Array                            */
  /* ------------------------------------------------------------------ */
  {
    id: 'remove-duplicates-sorted',
    title: 'Remove Duplicates from a Sorted Array',
    difficulty: 'easy',
    topics: ['two-pointers', 'arrays'],
    techniques: ['two pointers', 'in-place compaction'],
    estimatedMinutes: 12,
    xp: 25,
    statement:
      'You are given a sorted array of `n` integers in non-decreasing order.\n\nRemove the duplicates so that each value appears once. Print the number of unique values, then the unique values in sorted order.',
    inputFormat: 'Line 1: `n`.\nLine 2: `n` sorted space-separated integers `a[0] ... a[n-1]`.',
    outputFormat: 'Line 1: `k`, the number of unique values.\nLine 2: the `k` unique values, space-separated, in order.',
    constraints: ['1 <= n <= 200000', '-1000000000 <= a[i] <= 1000000000', 'a is sorted in non-decreasing order'],
    examples: [
      {
        input: '6\n1 1 2 2 3 3',
        output: '3\n1 2 3',
        explanation: 'Only `1`, `2` and `3` remain.',
      },
      {
        input: '5\n1 2 3 4 5',
        output: '5\n1 2 3 4 5',
        explanation: 'Nothing is repeated, so all five values remain.',
      },
    ],
    edgeCases: ['Single element', 'All elements equal', 'Only negative duplicates', 'Already unique array'],
    starterCode: `#include <iostream>
#include <vector>

int main() {
    std::ios::sync_with_stdio(false);
    std::cin.tie(nullptr);

    int n;
    std::cin >> n;
    std::vector<long long> a(n);
    for (long long& x : a) std::cin >> x;

    // TODO: print the number of unique values, then the unique values.
    std::cout << n << '\\n';
    for (int i = 0; i < n; ++i) std::cout << a[i] << (i + 1 < n ? ' ' : '\\n');
    return 0;
}
`,
    solution: `#include <iostream>
#include <vector>

int main() {
    std::ios::sync_with_stdio(false);
    std::cin.tie(nullptr);

    int n;
    std::cin >> n;
    std::vector<long long> a(n);
    for (long long& x : a) std::cin >> x;

    // Compact unique values into the front of a (classic two-pointer technique).
    std::size_t k = 0;
    for (int i = 0; i < n; ++i) {
        if (k == 0 || a[i] != a[k - 1]) {
            a[k] = a[i];
            ++k;
        }
    }

    std::cout << k << '\\n';
    for (std::size_t i = 0; i < k; ++i) {
        if (i) std::cout << ' ';
        std::cout << a[i];
    }
    std::cout << '\\n';
    return 0;
}
`,
    solutionExplanation:
      '**Intuition.** Because the array is sorted, equal values sit next to each other. A value is a duplicate exactly when it equals the last unique value we kept.\n\n' +
      '**Approach (two pointers).** `k` is the length of the unique prefix built so far. `i` scans every element. When `a[i]` differs from `a[k - 1]` (the last kept value), copy it to `a[k]` and advance `k`. Because `k <= i` always holds, writing to `a[k]` never destroys an element that `i` has not read yet.\n\n' +
      '**Why it works.** The prefix `a[0..k-1]` always contains the distinct values of the processed part in sorted order, with no duplicates. Sorted input guarantees that a new duplicate can only equal the last kept value, so comparing with `a[k - 1]` is enough.\n\n' +
      '**Complexity.** Time O(n). One pass. Space O(1) extra (the array is modified in place).\n\n' +
      '**Common mistakes.** Checking `a[i] != a[i + 1]` and then reading `a[n]` on the last iteration reads out of bounds. Initialising `k = 1` fails when `n = 0`, so the general guard `k == 0` is safer even when constraints say `n >= 1`.\n\n' +
      '**Alternative.** Building a new `std::vector` of unique values is simpler to read and uses O(n) extra space. `std::unique` followed by `erase` does the same in-place compaction for you.',
    complexity: { time: 'O(n)', space: 'O(1) extra' },
    hints: [
      'The array is sorted. Where do duplicates sit?',
      'Keep the unique values in the front of the array and use a second index to scan the whole array.',
      '1. Let `k = 0`.\n2. For each `i` from `0` to `n - 1`: if `k == 0` or `a[i] != a[k - 1]`, set `a[k] = a[i]` and increment `k`.\n3. Print `k` and then `a[0..k-1]`.',
      '```\nk = 0\nfor i in 0..n-1:\n    if k == 0 or a[i] != a[k-1]:\n        a[k] = a[i]\n        k += 1\nprint k\nprint a[0..k-1]\n```',
    ],
    tests: [
      { id: 't1', name: 'Example 1', input: '6\n1 1 2 2 3 3', expectedOutput: '3\n1 2 3' },
      { id: 't2', name: 'Example 2', input: '5\n1 2 3 4 5', expectedOutput: '5\n1 2 3 4 5' },
      { id: 't3', name: 'Negative duplicates', input: '5\n-2 -2 -2 0 0', expectedOutput: '2\n-2 0', hidden: true },
      { id: 't4', name: 'Single element', input: '1\n42', expectedOutput: '1\n42', hidden: true },
      {
        id: 't5',
        name: 'Large input, every value twice',
        input: `40000\n${list(40000, (i) => i >> 1)}`,
        expectedOutput: `20000\n${list(20000, (i) => i)}`,
        hidden: true,
      },
    ],
  },

  /* ------------------------------------------------------------------ */
  /* 4. Move Zeroes                                                      */
  /* ------------------------------------------------------------------ */
  {
    id: 'move-zeroes',
    title: 'Move Zeroes',
    difficulty: 'easy',
    topics: ['two-pointers', 'arrays'],
    techniques: ['two pointers', 'stable partition'],
    estimatedMinutes: 12,
    xp: 25,
    statement:
      'Given an array of `n` integers, move every zero to the end while keeping the relative order of all non-zero values.\n\nDo this without making a copy of the array: overwrite the array in place.',
    inputFormat: 'Line 1: `n`.\nLine 2: `n` space-separated integers `a[0] ... a[n-1]`.',
    outputFormat: 'One line with the `n` resulting integers, space-separated.',
    constraints: [
      '1 <= n <= 100000',
      '-1000000000 <= a[i] <= 1000000000',
      'The relative order of non-zero values must not change',
    ],
    examples: [
      {
        input: '5\n0 1 0 3 12',
        output: '1 3 12 0 0',
        explanation: 'The non-zero values `1 3 12` keep their order and the two zeros move to the end.',
      },
      { input: '4\n0 0 0 5', output: '5 0 0 0', explanation: '`5` moves to the front; the zeros follow.' },
    ],
    edgeCases: [
      'All zeros',
      'No zeros',
      'Zeros and negative numbers mixed',
      'Single element',
      'Trailing zeros already in place',
    ],
    starterCode: `#include <iostream>
#include <vector>

int main() {
    std::ios::sync_with_stdio(false);
    std::cin.tie(nullptr);

    int n;
    std::cin >> n;
    std::vector<long long> a(n);
    for (long long& x : a) std::cin >> x;

    // TODO: move all zeros to the end while keeping the order of non-zero values.
    // Try to do it in place with a write index.
    for (int i = 0; i < n; ++i) std::cout << a[i] << (i + 1 < n ? ' ' : '\\n');
    return 0;
}
`,
    solution: `#include <iostream>
#include <vector>

int main() {
    std::ios::sync_with_stdio(false);
    std::cin.tie(nullptr);

    int n;
    std::cin >> n;
    std::vector<long long> a(n);
    for (long long& x : a) std::cin >> x;

    // write = position where the next non-zero value belongs.
    std::size_t write = 0;
    for (int i = 0; i < n; ++i) {
        if (a[i] != 0) {
            a[write] = a[i];
            ++write;
        }
    }
    // Everything after the last non-zero value becomes zero.
    while (write < a.size()) {
        a[write] = 0;
        ++write;
    }

    for (int i = 0; i < n; ++i) {
        std::cout << a[i] << (i + 1 < n ? ' ' : '\\n');
    }
    return 0;
}
`,
    solutionExplanation:
      '**Intuition.** We want a stable partition: all non-zero values first (in order), then all zeros. Feeding non-zero values into a write position does exactly that.\n\n' +
      '**Approach.** Keep an index `write` that points to the next free slot for a non-zero value. Scan `i` from left to right. When `a[i]` is not zero, copy it to `a[write]` and increment `write`. After the scan, every slot from `write` to `n - 1` is filled with `0`.\n\n' +
      '**Why it works.** `write` only grows when a non-zero value is copied, so the non-zero values land in the same order as in the input. Since `write <= i` at all times, the write never overwrites an element that has not been scanned yet. All remaining positions are exactly the zeros.\n\n' +
      '**Complexity.** Time O(n). Space O(1) extra.\n\n' +
      '**Common mistakes.** Using `erase` and `push_back` inside the loop is O(n²) and changes the array size. Swapping elements via `std::swap(a[i], a[j])` with a second pointer is also correct and stable, but it is easier to get the pointer updates wrong; the write-index version is simpler to reason about.\n\n' +
      '**Alternative.** `std::stable_partition(a.begin(), a.end(), [](long long x) { return x != 0; })` expresses the intent in one line and is O(n log n) in the general case (it may allocate). The two-pointer loop is faster and needs no extra memory.',
    complexity: { time: 'O(n)', space: 'O(1) extra' },
    hints: [
      'You need to keep the order of the non-zero values. Which two groups are you separating?',
      'Imagine a write position that points to the next slot for a non-zero value. Walk through the array once.',
      '1. Set `write = 0`.\n2. For each element: if it is not zero, copy it to `a[write]` and increment `write`.\n3. Fill the remaining positions up to `n` with zeros.',
      '```\nwrite = 0\nfor i in 0..n-1:\n    if a[i] != 0:\n        a[write] = a[i]\n        write += 1\nfor j in write..n-1:\n    a[j] = 0\n```',
    ],
    tests: [
      { id: 't1', name: 'Example 1', input: '5\n0 1 0 3 12', expectedOutput: '1 3 12 0 0' },
      { id: 't2', name: 'All zeros followed by one value', input: '4\n0 0 0 5', expectedOutput: '5 0 0 0' },
      { id: 't3', name: 'Single zero', input: '1\n0', expectedOutput: '0', hidden: true },
      { id: 't4', name: 'Negative values and zeros', input: '4\n-1 0 -2 0', expectedOutput: '-1 -2 0 0', hidden: true },
      {
        id: 't5',
        name: 'Large input, alternating zeros',
        input: `100000\n${list(100000, (i) => (i % 2 === 0 ? 0 : (i % 97) + 1))}`,
        expectedOutput: `${list(50000, (i) => ((2 * i + 1) % 97) + 1)} ${list(50000, () => 0)}`,
        hidden: true,
      },
    ],
  },

  /* ------------------------------------------------------------------ */
  /* 5. Container With Most Water                                        */
  /* ------------------------------------------------------------------ */
  {
    id: 'container-with-most-water',
    title: 'Container With Most Water',
    difficulty: 'intermediate',
    topics: ['two-pointers', 'greedy'],
    techniques: ['two pointers', 'shrink the smaller side'],
    estimatedMinutes: 20,
    xp: 45,
    statement:
      'You are given `n` non-negative integers `h[0] ... h[n-1]`. Each one is the height of a vertical wall standing at position `i` on a line.\n\nPick two walls `i < j`. Together with the ground they hold water up to height `min(h[i], h[j])` and width `j - i`. The area is `min(h[i], h[j]) * (j - i)`.\n\nFind the **maximum** area you can hold.',
    inputFormat: 'Line 1: `n`.\nLine 2: `n` non-negative space-separated integers `h[0] ... h[n-1]`.',
    outputFormat: 'One integer: the maximum area.',
    constraints: [
      '2 <= n <= 100000',
      '0 <= h[i] <= 100000',
      'The area can be as large as 2,500,000,000; use a 64-bit integer',
    ],
    examples: [
      {
        input: '9\n1 8 6 2 5 4 8 3 7',
        output: '49',
        explanation: 'Choose walls at index 1 (height 8) and index 8 (height 7): `min(8, 7) * (8 - 1) = 7 * 7 = 49`.',
      },
      { input: '2\n1 1', output: '1', explanation: 'The only pair has area `1 * 1 = 1`.' },
    ],
    edgeCases: [
      'n = 2',
      'A zero-height wall at either end',
      'Strictly increasing heights',
      'All heights equal',
      'Largest area appears in the middle, not at the ends',
    ],
    starterCode: `#include <iostream>
#include <vector>

int main() {
    std::ios::sync_with_stdio(false);
    std::cin.tie(nullptr);

    int n;
    std::cin >> n;
    std::vector<long long> h(n);
    for (long long& x : h) std::cin >> x;

    // TODO: maximise min(h[i], h[j]) * (j - i) over all i < j.
    // Checking every pair is O(n^2). Use two pointers from the ends.
    long long best = 0;
    std::cout << best << '\\n';
    return 0;
}
`,
    solution: `#include <algorithm>
#include <iostream>
#include <vector>

int main() {
    std::ios::sync_with_stdio(false);
    std::cin.tie(nullptr);

    int n;
    std::cin >> n;
    std::vector<long long> h(n);
    for (long long& x : h) std::cin >> x;

    int left = 0;
    int right = n - 1;
    long long best = 0;

    while (left < right) {
        long long height = std::min(h[left], h[right]);
        best = std::max(best, height * (right - left));
        // The shorter wall limits the area. Moving it is the only move that
        // can possibly improve the result, because the width only shrinks.
        if (h[left] < h[right]) {
            ++left;
        } else {
            --right;
        }
    }

    std::cout << best << '\\n';
    return 0;
}
`,
    solutionExplanation:
      '**Intuition.** The widest possible container uses the first and last wall. Its height is limited by the shorter of the two walls. If we keep the shorter wall and move the other one inward, the width shrinks and the height can never grow past the shorter wall. So every such pair is no better, and we can drop the shorter wall.\n\n' +
      '**Approach.** Place one pointer at each end. Compute the area for the current pair and update the best. Move the pointer that stands on the shorter wall (if heights are equal, move either). Repeat until the pointers meet.\n\n' +
      '**Why it works.** The argument above proves that when `h[left] <= h[right]`, no pair `(left, j)` with `left < j < right` beats `(left, right)`. So all pairs that use `left` as the left wall are dominated, and `left` can be discarded. The same reasoning applies symmetrically to `right`. Every discarded pair is dominated by a pair we already evaluated, so the maximum is never lost.\n\n' +
      '**Complexity.** Time O(n): each step moves one pointer and the pointers never cross. Space O(1) extra beyond the input.\n\n' +
      '**Common mistakes.** Multiplying two `int` values: `100000 * 99999` fits in `int` here, but the stated maximum area of 2.5e9 does not, so a 64-bit accumulator is required. Another mistake is moving the taller wall: that leaves the limiting wall in place and skips candidates that could be larger.\n\n' +
      '**Alternative.** For small `n`, a double loop is easy to write and hard to get wrong. Use it as a brute-force check against the two-pointer version in your own tests.',
    complexity: { time: 'O(n)', space: 'O(1) extra' },
    hints: [
      'The widest pair is the two ends. What limits its height?',
      'Start with pointers at both ends. After computing the area, which pointer should move inward so that a better pair can still appear?',
      '1. Set `left = 0`, `right = n - 1`.\n2. While `left < right`: compute `area = min(h[left], h[right]) * (right - left)` and update the best.\n3. Move the pointer at the shorter wall toward the centre.\n4. Return the best area.',
      '```\nbest = 0; l = 0; r = n - 1\nwhile l < r:\n    best = max(best, min(h[l], h[r]) * (r - l))\n    if h[l] < h[r]: l += 1\n    else: r -= 1\nprint best\n```',
    ],
    tests: [
      { id: 't1', name: 'Example 1', input: '9\n1 8 6 2 5 4 8 3 7', expectedOutput: '49' },
      { id: 't2', name: 'Example 2', input: '2\n1 1', expectedOutput: '1' },
      { id: 't3', name: 'Tall walls at the ends', input: '5\n4 3 2 1 4', expectedOutput: '16', hidden: true },
      { id: 't4', name: 'Peak in the middle', input: '3\n1 2 1', expectedOutput: '2', hidden: true },
      {
        id: 't5',
        name: 'Large increasing input (needs 64-bit area)',
        input: `100000\n${list(100000, (i) => i + 1)}`,
        expectedOutput: '2500000000',
        hidden: true,
      },
      { id: 't6', name: 'Zero height wall', input: '4\n0 5 5 0', expectedOutput: '5', hidden: true },
    ],
  },

  /* ------------------------------------------------------------------ */
  /* 6. Longest Substring Without Repeating Characters                   */
  /* ------------------------------------------------------------------ */
  {
    id: 'longest-substring-no-repeat',
    title: 'Longest Substring Without Repeating Characters',
    difficulty: 'intermediate',
    topics: ['sliding-window', 'hash-tables', 'strings'],
    techniques: ['sliding window', 'last seen index'],
    estimatedMinutes: 22,
    xp: 40,
    statement:
      'Given a string `s` made of lowercase English letters, find the length of the longest **substring** that contains no character twice.\n\nA substring is a contiguous part of the string. For example, in `abcabcbb` the longest valid substrings are `abc`, `bca` and `cab`, each of length 3.',
    inputFormat: 'One line: the string `s` (no spaces).',
    outputFormat: 'One integer: the length of the longest substring without repeating characters.',
    constraints: ['1 <= |s| <= 100000', 's contains only lowercase English letters a-z'],
    examples: [
      { input: 'abcabcbb', output: '3', explanation: '`abc`, `bca` and `cab` all have length 3. Any longer substring repeats a letter.' },
      { input: 'bbbbb', output: '1', explanation: 'Every substring of length 2 or more is `bb`, which repeats `b`.' },
    ],
    edgeCases: [
      'All characters the same',
      'The whole string has no repeats',
      'A repeat that forces the window to jump more than one position',
      'Single character',
      'The best window sits at the very end',
    ],
    starterCode: `#include <iostream>
#include <string>

int main() {
    std::ios::sync_with_stdio(false);
    std::cin.tie(nullptr);

    std::string s;
    std::cin >> s;

    // TODO: find the length of the longest substring with all distinct characters.
    // Try a sliding window with the last position of each letter.
    std::cout << 1 << '\\n';
    return 0;
}
`,
    solution: `#include <algorithm>
#include <array>
#include <iostream>
#include <string>

int main() {
    std::ios::sync_with_stdio(false);
    std::cin.tie(nullptr);

    std::string s;
    std::cin >> s;

    std::array<int, 26> last;
    last.fill(-1);

    int start = 0;   // left end of the current window
    int best = 0;
    for (int i = 0; i < static_cast<int>(s.size()); ++i) {
        int c = s[i] - 'a';
        // If this letter is already inside the window, shrink from the left.
        if (last[c] >= start) {
            start = last[c] + 1;
        }
        last[c] = i;
        best = std::max(best, i - start + 1);
    }

    std::cout << best << '\\n';
    return 0;
}
`,
    solutionExplanation:
      '**Intuition.** Grow a window to the right. The moment the new character is already inside the window, the window is no longer valid, and the only way to keep the new character is to move the left edge just past its previous position.\n\n' +
      '**Approach.** Keep `last[c]`, the most recent index of each letter, and `start`, the left edge of a window with no repeats. For each position `i`: if the current letter was last seen at or after `start`, move `start` to `last[c] + 1`. Then record `last[c] = i` and update the best length `i - start + 1`.\n\n' +
      '**Why it works.** After the update, no character appears twice in `[start, i]`: every earlier duplicate of `s[i]` lies before `start`, and other characters were already unique in the previous window. The window never shrinks further than necessary. Any valid substring ending at `i` must start after the previous occurrence of `s[i]`, so the window starting at `start` is the longest valid one ending at `i`. Taking the maximum over all `i` therefore finds the global best.\n\n' +
      '**Complexity.** Time O(n). Each index is touched a constant number of times. Space O(1) extra: 26 counters for the alphabet (O(Σ) for a general alphabet).\n\n' +
      '**Common mistakes.** Using `start = last[c] + 1` even when `last[c] < start` moves the left edge **backwards** and counts characters that are no longer in the window. Also, forgetting `last.fill(-1)` leaves garbage values in a local `std::array` (it is not zero-initialised).\n\n' +
      '**Alternative.** A classic variation keeps a frequency map and shrinks with a `while` loop until the new character has count 1. It is easier to generalise to at most `k` repeats, but does more work per step.',
    complexity: { time: 'O(n)', space: 'O(1) extra (26 letters)' },
    hints: [
      'Think of a window that always contains distinct characters. What happens when the next character is already inside it?',
      'Remember the last index where each letter appeared. When a letter repeats inside the window, jump the left edge past its previous index.',
      '1. Store `last[c] = -1` for every letter and `start = 0`.\n2. For each index `i`: if `last[s[i]] >= start`, set `start = last[s[i]] + 1`.\n3. Set `last[s[i]] = i` and update the best length with `i - start + 1`.',
      '```\nlast = array of -1 for each letter\nstart = 0; best = 0\nfor i in 0..n-1:\n    c = s[i]\n    if last[c] >= start: start = last[c] + 1\n    last[c] = i\n    best = max(best, i - start + 1)\nprint best\n```',
    ],
    tests: [
      { id: 't1', name: 'Example 1', input: 'abcabcbb', expectedOutput: '3' },
      { id: 't2', name: 'All same letter', input: 'bbbbb', expectedOutput: '1' },
      { id: 't3', name: 'Repeat forces a jump', input: 'pwwkew', expectedOutput: '3', hidden: true },
      { id: 't4', name: 'All 26 letters', input: 'abcdefghijklmnopqrstuvwxyz', expectedOutput: '26', hidden: true },
      { id: 't5', name: 'Window at the end', input: 'abcbdeafg', expectedOutput: '7', hidden: true },
      {
        id: 't6',
        name: 'Large input',
        input: 'abcdefghij'.repeat(10000),
        expectedOutput: '10',
        hidden: true,
      },
    ],
  },

  /* ------------------------------------------------------------------ */
  /* 7. Subarray Sum Equals K                                            */
  /* ------------------------------------------------------------------ */
  {
    id: 'subarray-sum-k',
    title: 'Subarray Sum Equals K',
    difficulty: 'intermediate',
    topics: ['prefix-sums', 'hash-tables'],
    techniques: ['prefix sums', 'hash map of prefix counts'],
    estimatedMinutes: 25,
    xp: 45,
    statement:
      'You are given `n` integers (they may be negative) and a value `k`. Count how many **contiguous subarrays** have a sum equal to `k`.\n\nTwo subarrays count as different when their start or end index differs, even if their elements are the same.',
    inputFormat: 'Line 1: `n` and `k`.\nLine 2: `n` space-separated integers `a[0] ... a[n-1]`.',
    outputFormat: 'One integer: the number of contiguous subarrays whose sum is `k`.',
    constraints: [
      '1 <= n <= 100000',
      '-1000000000 <= a[i] <= 1000000000',
      '-1000000000000 <= k <= 1000000000000',
      'The count can exceed 32-bit range; use a 64-bit integer',
    ],
    examples: [
      { input: '3 2\n1 1 1', output: '2', explanation: 'The subarrays `[1, 1]` at indices 0..1 and 1..2 both sum to 2.' },
      {
        input: '4 0\n1 -1 0 0',
        output: '6',
        explanation: '`[1, -1]`, `[0]`, `[0]`, `[1, -1, 0]`, `[1, -1, 0, 0]` and `[0, 0]` all sum to 0.',
      },
    ],
    edgeCases: [
      'Negative numbers and negative k',
      'k = 0 with zeros in the array',
      'A single element equal to k',
      'All zeros: the answer is n * (n + 1) / 2',
      'The whole array sums to k',
    ],
    starterCode: `#include <iostream>
#include <vector>

int main() {
    std::ios::sync_with_stdio(false);
    std::cin.tie(nullptr);

    int n;
    long long k;
    std::cin >> n >> k;
    std::vector<long long> a(n);
    for (long long& x : a) std::cin >> x;

    // TODO: count the contiguous subarrays whose sum is exactly k.
    // Checking every start and end is O(n^2). Use prefix sums and a hash map.
    long long count = 0;
    std::cout << count << '\\n';
    return 0;
}
`,
    solution: `#include <iostream>
#include <unordered_map>
#include <vector>

int main() {
    std::ios::sync_with_stdio(false);
    std::cin.tie(nullptr);

    int n;
    long long k;
    std::cin >> n >> k;

    // prefix -> how many times this prefix sum has occurred so far
    std::unordered_map<long long, long long> seen;
    seen.reserve(static_cast<std::size_t>(n) * 2);
    seen[0] = 1;  // the empty prefix

    long long prefix = 0;
    long long count = 0;
    for (int i = 0; i < n; ++i) {
        long long x;
        std::cin >> x;
        prefix += x;
        auto it = seen.find(prefix - k);
        if (it != seen.end()) count += it->second;
        ++seen[prefix];
    }

    std::cout << count << '\\n';
    return 0;
}
`,
    solutionExplanation:
      '**Intuition.** Let `P[i]` be the sum of the first `i` elements (`P[0] = 0`). The subarray `a[l..r]` has sum `P[r + 1] - P[l]`. We want this to equal `k`, which means `P[l] = P[r + 1] - k`. So for every prefix sum we compute, we only need to know how many earlier prefix sums equal `current - k`.\n\n' +
      '**Approach.** Keep a hash map `seen` from prefix value to the number of times it has appeared. Start with `seen[0] = 1` for the empty prefix. Running through the array, add each element to `prefix`, add `seen[prefix - k]` (if present) to the answer, then increment `seen[prefix]`.\n\n' +
      '**Why it works.** Each earlier prefix `P[l]` with `P[l] = P[r + 1] - k` corresponds to exactly one subarray `l..r` summing to `k`. Storing counts instead of single indices matters: several different `l` can share the same prefix sum, and each is a different subarray. The empty prefix handles subarrays that start at index 0.\n\n' +
      '**Complexity.** Time O(n) on average: one lookup and one update per element. Space O(n) for the map.\n\n' +
      '**Common mistakes.** Forgetting `seen[0] = 1` misses every subarray that starts at index 0. Sliding window does **not** work here: with negative numbers, moving the left edge can make the sum larger as well as smaller, so you cannot decide which side to move. Using `int` for the count overflows when the array is all zeros and `n = 100000` (the answer is about 5e9).\n\n' +
      '**Alternative.** For `n` up to a few thousand, fixing each start and extending the end (O(n²)) is simpler. Prefix sums plus a sorted array with `std::equal_range` gives O(n log n) time and uses less memory.',
    complexity: { time: 'O(n) average', space: 'O(n)' },
    hints: [
      'Can you express the sum of a subarray using two prefix sums?',
      'For each prefix sum `p`, count how many earlier prefix sums equal `p - k`. A hash map of prefix counts answers this quickly.',
      '1. Initialise the map with `{0: 1}` and `prefix = 0`, `count = 0`.\n2. For each element: `prefix += x`; `count += map[prefix - k]`; `map[prefix] += 1`.\n3. Print `count`.',
      '```\ncounts = {0: 1}\nprefix = 0; answer = 0\nfor x in a:\n    prefix += x\n    answer += counts.get(prefix - k, 0)\n    counts[prefix] = counts.get(prefix, 0) + 1\nprint answer\n```',
    ],
    tests: [
      { id: 't1', name: 'Example 1', input: '3 2\n1 1 1', expectedOutput: '2' },
      { id: 't2', name: 'Example 2 (zeros and cancellation)', input: '4 0\n1 -1 0 0', expectedOutput: '6' },
      { id: 't3', name: 'Negative values in the array', input: '5 3\n1 2 3 -3 3', expectedOutput: '5', hidden: true },
      { id: 't4', name: 'Single element equal to k', input: '1 -5\n-5', expectedOutput: '1', hidden: true },
      { id: 't5', name: 'Negative k', input: '4 -1\n1 -1 0 -1', expectedOutput: '5', hidden: true },
      {
        id: 't6',
        name: 'Large all-zero input (64-bit count)',
        input: `100000 0\n${list(100000, () => 0)}`,
        expectedOutput: '5000050000',
        hidden: true,
      },
    ],
  },

  /* ------------------------------------------------------------------ */
  /* 8. Binary Search                                                    */
  /* ------------------------------------------------------------------ */
  {
    id: 'binary-search',
    title: 'Binary Search',
    difficulty: 'easy',
    topics: ['binary-search', 'searching'],
    techniques: ['binary search', 'sorted input'],
    estimatedMinutes: 12,
    xp: 20,
    statement:
      'Given a sorted array of `n` distinct integers and a `target`, find the index of the target.\n\nThe array is strictly increasing. If the target is not present, print `-1`. Your search must take O(log n) time. Scanning the whole array works for small tests but is too slow for the hidden large ones.',
    inputFormat: 'Line 1: `n` and `target`.\nLine 2: `n` strictly increasing space-separated integers.',
    outputFormat: 'One integer: a 0-based index of `target`, or `-1` if it is not present.',
    constraints: [
      '1 <= n <= 200000',
      '-1000000000 <= a[i], target <= 1000000000',
      'a[0] < a[1] < ... < a[n-1]',
      'Required time: O(log n) per query',
    ],
    examples: [
      { input: '6 9\n-1 0 3 5 9 12', output: '4', explanation: '`9` sits at index 4.' },
      { input: '6 2\n-1 0 3 5 9 12', output: '-1', explanation: '`2` is not in the array.' },
    ],
    edgeCases: ['Single element found or not found', 'Target smaller than every element', 'Target larger than every element', 'Target at the first or last index', 'Negative values'],
    starterCode: `#include <iostream>
#include <vector>

int main() {
    std::ios::sync_with_stdio(false);
    std::cin.tie(nullptr);

    int n;
    long long target;
    std::cin >> n >> target;
    std::vector<long long> a(n);
    for (long long& x : a) std::cin >> x;

    // TODO: find the index of target using binary search.
    int answer = -1;
    for (int i = 0; i < n; ++i) {
        if (a[i] == target) answer = i;
    }
    std::cout << answer << '\\n';
    return 0;
}
`,
    solution: `#include <iostream>
#include <vector>

int main() {
    std::ios::sync_with_stdio(false);
    std::cin.tie(nullptr);

    int n;
    long long target;
    std::cin >> n >> target;
    std::vector<long long> a(n);
    for (long long& x : a) std::cin >> x;

    int lo = 0;
    int hi = n - 1;
    int answer = -1;
    while (lo <= hi) {
        int mid = lo + (hi - lo) / 2;  // avoids overflow of lo + hi
        if (a[mid] == target) {
            answer = mid;
            break;
        }
        if (a[mid] < target) {
            lo = mid + 1;   // target must be to the right
        } else {
            hi = mid - 1;   // target must be to the left
        }
    }

    std::cout << answer << '\\n';
    return 0;
}
`,
    solutionExplanation:
      '**Intuition.** In a sorted array, comparing the target with the middle element tells us which half cannot contain it. Half of the remaining range disappears on every step, so n = 200,000 needs at most 18 comparisons.\n\n' +
      '**Approach.** Keep an inclusive range `[lo, hi]`. Look at `mid`. If `a[mid] == target`, we are done. If `a[mid] < target`, every index up to `mid` is too small, so set `lo = mid + 1`. Otherwise set `hi = mid - 1`. Stop when `lo > hi`.\n\n' +
      '**Why it works.** The invariant is that if the target is in the array, its index lies in `[lo, hi]`. Each step preserves the invariant while shrinking the range, so when the loop ends without finding it, the target is absent. Because the array is strictly increasing, each comparison rules out an entire side.\n\n' +
      '**Complexity.** Time O(log n). Space O(1) extra.\n\n' +
      '**Common mistakes.** Using `while (lo < hi)` with `hi = mid - 1` skips the case where `lo == hi` is the answer. Writing `lo = mid` instead of `mid + 1` causes an infinite loop when `mid == lo`. `(lo + hi) / 2` can overflow for very large indices; `lo + (hi - lo) / 2` does not. Returning the position after the loop without checking `a[lo] == target` reports an index for missing values.\n\n' +
      '**Alternative.** `std::lower_bound(a.begin(), a.end(), target)` does the same search. It returns an iterator; compare `*it == target` and subtract `a.begin()` to get the index. Using the standard algorithm avoids boundary bugs, but you should be able to write the loop yourself in an interview.',
    complexity: { time: 'O(log n)', space: 'O(1) extra' },
    hints: [
      'The array is sorted. What does the middle element tell you about where the target can be?',
      'Keep a range `[lo, hi]`. Compare `target` with the middle value and throw away the half that cannot contain it.',
      '1. Set `lo = 0`, `hi = n - 1`.\n2. While `lo <= hi`: compute `mid = lo + (hi - lo) / 2`.\n3. If `a[mid] == target`, return `mid`. If `a[mid] < target`, set `lo = mid + 1`; otherwise set `hi = mid - 1`.\n4. Return `-1` if the loop ends.',
      '```\nlo = 0; hi = n - 1\nwhile lo <= hi:\n    mid = lo + (hi - lo) / 2\n    if a[mid] == target: return mid\n    if a[mid] < target: lo = mid + 1\n    else: hi = mid - 1\nreturn -1\n```',
    ],
    tests: [
      { id: 't1', name: 'Example 1', input: '6 9\n-1 0 3 5 9 12', expectedOutput: '4' },
      { id: 't2', name: 'Example 2 (missing)', input: '6 2\n-1 0 3 5 9 12', expectedOutput: '-1' },
      { id: 't3', name: 'Single element found', input: '1 5\n5', expectedOutput: '0', hidden: true },
      { id: 't4', name: 'Negative target', input: '5 -3\n-10 -5 -3 0 8', expectedOutput: '2', hidden: true },
      { id: 't5', name: 'Larger than everything', input: '4 100\n1 2 3 4', expectedOutput: '-1', hidden: true },
      {
        id: 't6',
        name: 'Large input',
        input: `200000 299998\n${list(200000, (i) => 2 * i)}`,
        expectedOutput: '149999',
        hidden: true,
      },
    ],
  },

  /* ------------------------------------------------------------------ */
  /* 9. First and Last Position in a Sorted Array                        */
  /* ------------------------------------------------------------------ */
  {
    id: 'first-and-last-position',
    title: 'First and Last Position',
    difficulty: 'intermediate',
    topics: ['binary-search', 'searching'],
    techniques: ['binary search', 'lower bound', 'upper bound'],
    estimatedMinutes: 25,
    xp: 45,
    statement:
      'Given a sorted array of `n` integers (duplicates allowed) and a `target`, find the first and the last index where the target appears.\n\nIf the target is not in the array, print `-1 -1`. The array can be large, so your solution must run in O(log n) time.',
    inputFormat: 'Line 1: `n` and `target`.\nLine 2: `n` non-decreasing space-separated integers.',
    outputFormat: 'Two integers `first last`, or `-1 -1` if `target` does not appear.',
    constraints: [
      '1 <= n <= 200000',
      '-1000000000 <= a[i], target <= 1000000000',
      'a[0] <= a[1] <= ... <= a[n-1]',
      'Required time: O(log n)',
    ],
    examples: [
      { input: '6 5\n5 7 7 8 8 10', output: '0 0', explanation: '`5` appears once, at index 0.' },
      { input: '8 7\n1 3 7 7 7 7 9 10', output: '2 5', explanation: '`7` fills indices 2, 3, 4 and 5.' },
    ],
    edgeCases: [
      'Target not present',
      'Target appears once',
      'Every element equals the target',
      'Target repeated at the very start or the very end',
      'Single-element array',
    ],
    starterCode: `#include <iostream>
#include <vector>

int main() {
    std::ios::sync_with_stdio(false);
    std::cin.tie(nullptr);

    int n;
    long long target;
    std::cin >> n >> target;
    std::vector<long long> a(n);
    for (long long& x : a) std::cin >> x;

    // TODO: find the first and last index of target in O(log n) time.
    int first = -1;
    int last = -1;
    std::cout << first << ' ' << last << '\\n';
    return 0;
}
`,
    solution: `#include <iostream>
#include <vector>

// First index i with a[i] >= target.
int lowerBound(const std::vector<long long>& a, long long target) {
    int lo = 0;
    int hi = static_cast<int>(a.size());
    while (lo < hi) {
        int mid = lo + (hi - lo) / 2;
        if (a[mid] < target) {
            lo = mid + 1;
        } else {
            hi = mid;
        }
    }
    return lo;
}

// First index i with a[i] > target.
int upperBound(const std::vector<long long>& a, long long target) {
    int lo = 0;
    int hi = static_cast<int>(a.size());
    while (lo < hi) {
        int mid = lo + (hi - lo) / 2;
        if (a[mid] <= target) {
            lo = mid + 1;
        } else {
            hi = mid;
        }
    }
    return lo;
}

int main() {
    std::ios::sync_with_stdio(false);
    std::cin.tie(nullptr);

    int n;
    long long target;
    std::cin >> n >> target;
    std::vector<long long> a(n);
    for (long long& x : a) std::cin >> x;

    int first = lowerBound(a, target);
    int after = upperBound(a, target);
    if (first == n || a[first] != target) {
        std::cout << "-1 -1\\n";
    } else {
        std::cout << first << ' ' << after - 1 << '\\n';
    }
    return 0;
}
`,
    solutionExplanation:
      '**Intuition.** Plain binary search finds *some* occurrence of the target, not the first or last one. But the array has a useful shape: all elements before the target are smaller, all elements after it are larger. So we can binary search for two boundaries instead.\n\n' +
      '**Approach.** `lowerBound` returns the first index where `a[i] >= target`. If that index is `n` or holds a different value, the target is missing. `upperBound` returns the first index where `a[i] > target`, which is one past the last occurrence. The answer is `lowerBound` and `upperBound - 1`. Both functions keep a half-open range `[lo, hi)` and shrink it to one element.\n\n' +
      '**Why it works.** For `lowerBound`, every index `< lo` is known to hold a value smaller than the target, and every index `>= hi` holds a value `>= target`. The loop ends with `lo == hi`, the single boundary that satisfies both facts. `upperBound` is the same argument with `<=` instead of `<`. Since the array is sorted, all target values form one contiguous block, so the two boundaries bracket exactly that block.\n\n' +
      '**Complexity.** Time O(log n). Two independent binary searches. Space O(1) extra.\n\n' +
      '**Common mistakes.** After finding one occurrence, scanning left and right to expand it is O(n) in the worst case (for example when the whole array is equal) and fails the time requirement. Writing the `lo` update as `lo = mid` inside a half-open loop causes an infinite loop when `hi == lo + 1`. Do not forget to check that `lowerBound` actually points at the target.\n\n' +
      '**Alternative.** `std::equal_range(a.begin(), a.end(), target)` returns exactly these two boundaries as a pair of iterators. `std::lower_bound` and `std::upper_bound` are the two halves separately. In an interview, write the helpers yourself first, then mention the standard versions.',
    complexity: { time: 'O(log n)', space: 'O(1) extra' },
    hints: [
      'One binary search finds *an* occurrence. How could you search for a boundary instead of a value?',
      'Find the first index where the value is at least the target, and the first index where it is strictly greater than the target.',
      '1. Write `lowerBound(target)`: find the smallest index `i` with `a[i] >= target` (answer `n` if none).\n2. Write `upperBound(target)`: find the smallest index `i` with `a[i] > target`.\n3. If `lowerBound == n` or `a[lowerBound] != target`, print `-1 -1`; otherwise print `lowerBound` and `upperBound - 1`.',
      '```\nlo = 0; hi = n\nwhile lo < hi:\n    mid = (lo + hi) / 2\n    if a[mid] < target: lo = mid + 1\n    else: hi = mid\nfirst = lo\n(and the same loop with <= for the first index > target)\n```',
    ],
    tests: [
      { id: 't1', name: 'Example 1', input: '6 5\n5 7 7 8 8 10', expectedOutput: '0 0' },
      { id: 't2', name: 'Example 2', input: '8 7\n1 3 7 7 7 7 9 10', expectedOutput: '2 5' },
      { id: 't3', name: 'Target missing', input: '6 6\n5 7 7 8 8 10', expectedOutput: '-1 -1', hidden: true },
      { id: 't4', name: 'Single element', input: '1 1\n1', expectedOutput: '0 0', hidden: true },
      { id: 't5', name: 'All equal', input: '7 4\n4 4 4 4 4 4 4', expectedOutput: '0 6', hidden: true },
      {
        id: 't6',
        name: 'Large input with a long block of duplicates',
        input: `200000 777\n${list(200000, (i) => (i < 50000 ? i : i < 150000 ? 777 : i))}`,
        expectedOutput: '777 149999',
        hidden: true,
      },
    ],
  },

  /* ------------------------------------------------------------------ */
  /* 10. Integer Square Root                                             */
  /* ------------------------------------------------------------------ */
  {
    id: 'integer-sqrt',
    title: 'Integer Square Root',
    difficulty: 'intermediate',
    topics: ['binary-search'],
    techniques: ['binary search on the answer'],
    estimatedMinutes: 18,
    xp: 40,
    statement:
      'Given a non-negative integer `n`, print the largest integer `x` such that `x * x <= n`.\n\nFor example, for `n = 8` the answer is `2`, because `2 * 2 = 4 <= 8` but `3 * 3 = 9 > 8`.\n\nDo not use floating-point functions such as `std::sqrt`. Binary search on the answer instead. This is the pattern used whenever you must find the largest value that satisfies a monotone condition.',
    inputFormat: 'One line: the integer `n`.',
    outputFormat: 'One integer: `floor(sqrt(n))`.',
    constraints: ['0 <= n <= 1000000000000000 (10^15)', 'x * x must not overflow a 64-bit signed integer for the midpoint values you try'],
    examples: [
      { input: '8', output: '2', explanation: '`2 * 2 = 4 <= 8`, `3 * 3 = 9 > 8`.' },
      { input: '0', output: '0', explanation: 'The only `x` with `x * x <= 0` is `0`.' },
    ],
    edgeCases: ['n = 0', 'n = 1', 'Perfect squares', 'Values just below and just above a perfect square', 'Values near 10^15'],
    starterCode: `#include <iostream>

int main() {
    std::ios::sync_with_stdio(false);
    std::cin.tie(nullptr);

    long long n;
    std::cin >> n;

    // TODO: find the largest x with x * x <= n using binary search.
    long long answer = 0;
    std::cout << answer << '\\n';
    return 0;
}
`,
    solution: `#include <iostream>

int main() {
    std::ios::sync_with_stdio(false);
    std::cin.tie(nullptr);

    long long n;
    std::cin >> n;

    // The predicate x * x <= n is true for small x and false for large x.
    // Binary search for the last true value.
    long long lo = 0;       // always true
    long long hi = 1000000001LL;  // always false (its square is about 1e18 > 1e15)
    while (lo + 1 < hi) {
        long long mid = lo + (hi - lo) / 2;
        if (mid * mid <= n) {
            lo = mid;
        } else {
            hi = mid;
        }
    }

    std::cout << lo << '\\n';
    return 0;
}
`,
    solutionExplanation:
      '**Intuition.** `x * x <= n` is a monotone condition: true for every small `x`, false for every large `x`. When a condition flips exactly once as the answer grows, binary search finds the flip point without checking every value.\n\n' +
      '**Approach.** Keep `lo` as a value known to satisfy the condition and `hi` as a value known to fail it. For `n <= 10^15`, `lo = 0` is always valid and `hi = 1000000001` fails because its square exceeds `10^15` (and still fits in `long long`). Take `mid` between them. If `mid * mid <= n`, move `lo` up to `mid`; otherwise move `hi` down to `mid`. Stop when `hi - lo == 1`, and print `lo`.\n\n' +
      '**Why it works.** The invariant is `lo * lo <= n < hi * hi` and `lo < hi`. Each iteration halves the gap, so the loop ends with the largest valid integer equal to `lo` and the smallest invalid one equal to `hi`. `mid * mid` is at most about `(5 * 10^8)^2 = 2.5 * 10^17`, well inside the 64-bit signed range (about 9.2 * 10^18).\n\n' +
      '**Complexity.** Time O(log n): the range shrinks by half each step, about 30 iterations for `n = 10^15`. Space O(1).\n\n' +
      '**Common mistakes.** Using floating point `std::sqrt` and casting to `long long` is usually right but can be off by one for values near a perfect square, because `double` has only 53 bits of precision and `n` here is close to 2^50; if you use it, correct the result with a check loop. Another mistake is computing `(lo + hi) / 2` when bounds are large; use `lo + (hi - lo) / 2`. Starting `hi = n` still works but takes O(log n) with a much larger constant and can overflow `hi * hi`.\n\n' +
      '**Alternative.** Newton\u2019s method converges in a few iterations: start with `x = n` and repeat `x = (x + n / x) / 2` while it decreases. It is faster than binary search in practice, but binary search on the answer is the pattern that transfers to problems like \"minimum capacity to ship packages\" and \"smallest divisor\".',
    complexity: { time: 'O(log n)', space: 'O(1)' },
    hints: [
      'Instead of searching an array, search the space of possible answers `0 ... n`. What is true for all answers that are too small?',
      'The condition `x * x <= n` is true up to the answer and false after it. Binary search for the largest `x` that keeps it true.',
      '1. Set `lo = 0` (valid) and `hi = 1000000001` (invalid).\n2. While `lo + 1 < hi`: let `mid = lo + (hi - lo) / 2`.\n3. If `mid * mid <= n`, set `lo = mid`; otherwise set `hi = mid`.\n4. Print `lo`.',
      '```\nlo = 0; hi = 1000000001\nwhile lo + 1 < hi:\n    mid = lo + (hi - lo) / 2\n    if mid * mid <= n: lo = mid\n    else: hi = mid\nprint lo\n```',
    ],
    tests: [
      { id: 't1', name: 'Example 1', input: '8', expectedOutput: '2' },
      { id: 't2', name: 'Zero', input: '0', expectedOutput: '0' },
      { id: 't3', name: 'One', input: '1', expectedOutput: '1', hidden: true },
      { id: 't4', name: 'Just below a large perfect square', input: '2147395599', expectedOutput: '46339', hidden: true },
      { id: 't5', name: '99 (between 9^2 and 10^2)', input: '99', expectedOutput: '9', hidden: true },
      { id: 't6', name: 'Maximum n', input: '1000000000000000', expectedOutput: '31622776', hidden: true },
    ],
  },

  /* ------------------------------------------------------------------ */
  /* 11. Integer Power (Exponentiation by Squaring)                     */
  /* ------------------------------------------------------------------ */
  {
    id: 'power-function',
    title: 'Integer Power',
    difficulty: 'intermediate',
    topics: ['recursion', 'operators'],
    techniques: ['exponentiation by squaring', 'divide and conquer'],
    estimatedMinutes: 20,
    xp: 40,
    statement:
      'Given an integer `base` and a non-negative integer `exponent`, print `base` raised to the power `exponent`.\n\nBy definition, any base to the power `0` is `1` (including `0^0`). The result fits in a signed 64-bit integer for every allowed input.\n\nA loop that multiplies `base` exactly `exponent` times is acceptable for the given bounds, but the intended solution uses **exponentiation by squaring**, which needs only O(log exponent) multiplications.',
    inputFormat: 'One line: `base exponent`.',
    outputFormat: 'One integer: `base^exponent`.',
    constraints: [
      '-100 <= base <= 100',
      '0 <= exponent <= 30',
      'The result fits in a signed 64-bit integer',
    ],
    examples: [
      { input: '2 10', output: '1024', explanation: '`2^10 = 1024`.' },
      { input: '3 0', output: '1', explanation: 'Any base to the power 0 is 1.' },
    ],
    edgeCases: [
      'Exponent 0',
      'Negative base with an odd exponent (negative result)',
      'Negative base with an even exponent (positive result)',
      'Base 0',
      'Large result near 10^18',
    ],
    starterCode: `#include <iostream>

// TODO: compute base^exp efficiently.
long long integerPower(long long base, int exp) {
    return 1;
}

int main() {
    std::ios::sync_with_stdio(false);
    std::cin.tie(nullptr);

    long long base;
    int exp;
    std::cin >> base >> exp;

    std::cout << integerPower(base, exp) << '\\n';
    return 0;
}
`,
    solution: `#include <iostream>

long long integerPower(long long base, int exp) {
    long long result = 1;
    while (exp > 0) {
        if (exp % 2 == 1) {
            result *= base;   // this set bit of exp contributes one factor
        }
        exp /= 2;
        if (exp > 0) {
            base *= base;     // prepare the next power of two
        }
    }
    return result;
}

int main() {
    std::ios::sync_with_stdio(false);
    std::cin.tie(nullptr);

    long long base;
    int exp;
    std::cin >> base >> exp;

    std::cout << integerPower(base, exp) << '\\n';
    return 0;
}
`,
    solutionExplanation:
      '**Intuition.** `base^9 = base^8 * base^1`. Every exponent can be written as a sum of powers of two, so we can compute `base^1`, `base^2`, `base^4`, `base^8` by repeated squaring and multiply the ones that the binary form of the exponent needs.\n\n' +
      '**Approach.** Keep `result = 1`. While `exp > 0`: if the lowest bit of `exp` is set, multiply `result` by `base`. Then halve `exp` and square `base` (skip the square when `exp` is now 0, to avoid an unnecessary overflow). Return `result`.\n\n' +
      '**Why it works.** Loop invariant: `result * base^exp` equals the original `base^(original exponent)`. When the lowest bit is 1, we take one factor of `base` and remove it from the exponent; when it is 0, we leave it. Halving the exponent and squaring the base keeps the product unchanged, because `(base^2)^(exp/2) = base^exp`. When `exp` reaches 0, the invariant says `result` is the answer.\n\n' +
      '**Complexity.** Time O(log exponent), about 5 iterations for exponent 30. Space O(1). The naive loop takes O(exponent) multiplications. The recursive version, `power(b, e) = e is even ? power(b*b, e/2) : b * power(b, e-1)`, is equally fast but uses O(log exponent) stack frames.\n\n' +
      '**Common mistakes.** Squaring `base` after `exp` becomes 0 can overflow `long long` even though the final result fits (for example `base = 99`, `exp = 9`: you would compute `99^16`). The guard `if (exp > 0)` prevents this. Also remember `exp == 0` must return 1, and negative bases work automatically because multiplication keeps the sign.\n\n' +
      '**Alternative.** For very large exponents with modular arithmetic you would multiply modulo `m` at every step. This is the same algorithm and is the base of many number-theory interview problems.',
    complexity: { time: 'O(log exponent)', space: 'O(1)' },
    hints: [
      'Can you compute `base^8` without seven multiplications? What is `(base^4)^2`?',
      'Write the exponent in binary. Build the powers `base^1, base^2, base^4, ...` by squaring, and multiply the ones you need into a result.',
      '1. Set `result = 1`.\n2. While `exp > 0`: if `exp` is odd, multiply `result` by `base`.\n3. Halve `exp` and square `base` (only if `exp` is still positive).\n4. Return `result`.',
      '```\nresult = 1\nwhile exp > 0:\n    if exp is odd: result = result * base\n    exp = exp / 2\n    if exp > 0: base = base * base\nreturn result\n```',
    ],
    tests: [
      { id: 't1', name: 'Example 1', input: '2 10', expectedOutput: '1024' },
      { id: 't2', name: 'Exponent zero', input: '3 0', expectedOutput: '1' },
      { id: 't3', name: 'Negative base, odd exponent', input: '-2 3', expectedOutput: '-8', hidden: true },
      { id: 't4', name: 'Negative base, even exponent', input: '-3 4', expectedOutput: '81', hidden: true },
      { id: 't5', name: 'Zero to the power zero', input: '0 0', expectedOutput: '1', hidden: true },
      { id: 't6', name: 'Large result', input: '10 18', expectedOutput: '1000000000000000000', hidden: true },
      { id: 't7', name: 'Largest base within range', input: '99 9', expectedOutput: '913517247483640899', hidden: true },
    ],
  },

  /* ------------------------------------------------------------------ */
  /* 12. Climbing Stairs                                                 */
  /* ------------------------------------------------------------------ */
  {
    id: 'climbing-stairs',
    title: 'Climbing Stairs',
    difficulty: 'easy',
    topics: ['dynamic-programming', 'recursion'],
    techniques: ['dynamic programming', 'fibonacci recurrence'],
    estimatedMinutes: 15,
    xp: 25,
    statement:
      'You are climbing a staircase with `n` steps. Each move you can climb either **1** step or **2** steps.\n\nHow many different ways are there to reach the top? Two ways are different when the sequence of moves differs.',
    inputFormat: 'One line: the integer `n`.',
    outputFormat: 'One integer: the number of distinct ways to reach step `n`.',
    constraints: ['1 <= n <= 45', 'The answer fits in a 32-bit signed integer'],
    examples: [
      { input: '2', output: '2', explanation: '`1 + 1` or `2`.' },
      { input: '3', output: '3', explanation: '`1 + 1 + 1`, `1 + 2` or `2 + 1`.' },
    ],
    edgeCases: ['n = 1 (only one move)', 'n = 2', 'The largest n = 45', 'Extra jumps to n = 3 or 4 are not allowed; you must land exactly on step n'],
    starterCode: `#include <iostream>

// TODO: return the number of ways to climb n stairs using steps of 1 or 2.
long long waysToClimb(int n) {
    return 0;
}

int main() {
    std::ios::sync_with_stdio(false);
    std::cin.tie(nullptr);

    int n;
    std::cin >> n;
    std::cout << waysToClimb(n) << '\\n';
    return 0;
}
`,
    solution: `#include <iostream>

long long waysToClimb(int n) {
    // ways(0) = 1 (do nothing), ways(1) = 1.
    // ways(i) = ways(i - 1) + ways(i - 2).
    long long previous = 1;  // ways(0)
    long long current = 1;   // ways(1)
    for (int i = 2; i <= n; ++i) {
        long long next = previous + current;
        previous = current;
        current = next;
    }
    return current;
}

int main() {
    std::ios::sync_with_stdio(false);
    std::cin.tie(nullptr);

    int n;
    std::cin >> n;
    std::cout << waysToClimb(n) << '\\n';
    return 0;
}
`,
    solutionExplanation:
      '**Intuition.** Look at the last move. Either you arrived at step `n` from step `n - 1` with a 1-step move, or from step `n - 2` with a 2-step move. These two groups never overlap, so `ways(n) = ways(n - 1) + ways(n - 2)`. With `ways(0) = 1` and `ways(1) = 1`, this is the Fibonacci sequence shifted by one.\n\n' +
      '**Approach.** Compute the values bottom-up. Keep only the previous two values, because each new value depends only on those. Start with `ways(0) = 1` and `ways(1) = 1` and loop from 2 to `n`.\n\n' +
      '**Why it works.** The recurrence counts every valid sequence exactly once, grouped by its final move. The loop fills the table in increasing order, so each value is ready before it is used. The two-variable version produces the same values as an array-based table, only with O(1) memory.\n\n' +
      '**Complexity.** Time O(n). Space O(1) (an array table would be O(n)).\n\n' +
      '**Common mistakes.** A plain recursive function recomputes the same values many times and takes O(2^n) time: fine for `n = 10`, very slow for `n = 45` (about 3.5 billion calls). Do not start the loop at `i = 0` or `i = 1`; that corrupts the base cases. For `n = 1`, the loop never runs and the function must still return 1.\n\n' +
      '**Alternative.** Memoisation (a cache of already computed `ways(i)` inside the recursive function) gives O(n) time with O(n) space and keeps the natural top-down formulation. Matrix exponentiation can compute the nth Fibonacci number in O(log n) time, which matters only when `n` is huge.',
    complexity: { time: 'O(n)', space: 'O(1)' },
    hints: [
      'Think about the final move. From which steps can you reach step `n`?',
      'The number of ways to reach step `n` is the sum of the ways to reach `n - 1` and `n - 2`. Compute those values from the bottom up.',
      '1. Set `ways(0) = 1` and `ways(1) = 1`.\n2. For `i` from 2 to `n`: `ways(i) = ways(i - 1) + ways(i - 2)`.\n3. Keep only the last two values and print the newest one.',
      '```\nprev = 1; cur = 1\nfor i in 2..n:\n    next = prev + cur\n    prev = cur\n    cur = next\nprint cur\n```',
    ],
    tests: [
      { id: 't1', name: 'Example 1', input: '2', expectedOutput: '2' },
      { id: 't2', name: 'Example 2', input: '3', expectedOutput: '3' },
      { id: 't3', name: 'One step', input: '1', expectedOutput: '1', hidden: true },
      { id: 't4', name: 'Five steps', input: '5', expectedOutput: '8', hidden: true },
      { id: 't5', name: 'Ten steps', input: '10', expectedOutput: '89', hidden: true },
      { id: 't6', name: 'Maximum n', input: '45', expectedOutput: '1836311903', hidden: true },
    ],
  },

  /* ------------------------------------------------------------------ */
  /* 13. Maximum Subarray Sum (Kadane)                                   */
  /* ------------------------------------------------------------------ */
  {
    id: 'max-subarray',
    title: 'Maximum Subarray Sum',
    difficulty: 'intermediate',
    topics: ['dynamic-programming', 'greedy'],
    techniques: ['kadane', 'running best'],
    estimatedMinutes: 20,
    xp: 45,
    statement:
      'Given an array of `n` integers (positive, negative or zero), find the largest sum of a **non-empty contiguous subarray**.\n\nA subarray must contain at least one element. The answer may be negative when every number is negative.\n\nAn O(n²) solution that checks every subarray is too slow for the hidden tests. Aim for O(n).',
    inputFormat: 'Line 1: `n`.\nLine 2: `n` space-separated integers `a[0] ... a[n-1]`.',
    outputFormat: 'One integer: the maximum subarray sum.',
    constraints: [
      '1 <= n <= 200000',
      '-1000000000 <= a[i] <= 1000000000',
      'The sum can exceed 32-bit range; use a 64-bit integer',
    ],
    examples: [
      {
        input: '9\n-2 1 -3 4 -1 2 1 -5 4',
        output: '6',
        explanation: 'The subarray `4 -1 2 1` at indices 3..6 has sum 6, the largest possible.',
      },
      { input: '1\n-5', output: '-5', explanation: 'The only non-empty subarray is `-5` itself.' },
    ],
    edgeCases: [
      'All numbers negative',
      'Single element',
      'The best subarray is the whole array',
      'The best subarray is in the middle',
      'Very large positive numbers (64-bit sum)',
    ],
    starterCode: `#include <iostream>
#include <vector>

int main() {
    std::ios::sync_with_stdio(false);
    std::cin.tie(nullptr);

    int n;
    std::cin >> n;
    std::vector<long long> a(n);
    for (long long& x : a) std::cin >> x;

    // TODO: find the maximum sum of a non-empty contiguous subarray in O(n).
    long long best = 0;
    for (int i = 0; i < n; ++i) {
        long long sum = 0;
        for (int j = i; j < n; ++j) {
            sum += a[j];
            if (sum > best) best = sum;
        }
    }
    std::cout << best << '\\n';
    return 0;
}
`,
    solution: `#include <algorithm>
#include <iostream>

int main() {
    std::ios::sync_with_stdio(false);
    std::cin.tie(nullptr);

    int n;
    std::cin >> n;

    long long x;
    std::cin >> x;
    long long current = x;  // best sum of a subarray ending at the current position
    long long best = x;

    for (int i = 1; i < n; ++i) {
        std::cin >> x;
        // Either extend the previous subarray or start a new one at x.
        current = std::max(x, current + x);
        best = std::max(best, current);
    }

    std::cout << best << '\\n';
    return 0;
}
`,
    solutionExplanation:
      '**Intuition.** Fix the right end of a subarray at index `i`. Among all subarrays ending at `i`, the best one is either just `a[i]`, or the best subarray ending at `i - 1` with `a[i]` appended. If the previous sum is negative, appending it only hurts, so starting fresh is better.\n\n' +
      '**Approach (Kadane\u2019s algorithm).** Keep `current`, the best sum of a subarray that ends at the current index. Initially, both `current` and `best` equal the first element (not 0, which would be wrong when all numbers are negative). For every next element `x`, set `current = max(x, current + x)` and update `best = max(best, current)`.\n\n' +
      '**Why it works.** `current` is correct by induction: any subarray ending at `i` either starts at `i` (sum `a[i]`) or is a subarray ending at `i - 1` extended by `a[i]`, whose maximum is `current + a[i]`. Every non-empty subarray ends at some index, so taking the maximum of `current` over all indices gives the global maximum.\n\n' +
      '**Complexity.** Time O(n). One pass. Space O(1) extra because the array does not need to be stored.\n\n' +
      '**Common mistakes.** Initialising `best = 0` returns 0 for an all-negative array instead of the largest (least negative) element. The same applies to `current = max(0, current + x)`, which silently drops negative answers. Using `int` overflows when `n = 200000` and every value is 5e4 (sum 1e10).\n\n' +
      '**Alternative.** Divide and conquer computes the maximum subarray in O(n log n): split the array, take the best of the left half, the right half, and a crossing subarray. It is a good exercise in recursion but slower than Kadane here.',
    complexity: { time: 'O(n)', space: 'O(1) extra' },
    hints: [
      'For each position, think about the best subarray that *ends* there. How is it related to the best subarray that ends one position earlier?',
      'If the best sum ending at the previous position is negative, adding it to the next element makes things worse. Then it is better to start a new subarray.',
      '1. Start `current = best = a[0]`.\n2. For each next element `x`: `current = max(x, current + x)`.\n3. Update `best = max(best, current)`.\n4. Print `best`.',
      '```\ncur = a[0]; best = a[0]\nfor i in 1..n-1:\n    cur = max(a[i], cur + a[i])\n    best = max(best, cur)\nprint best\n```',
    ],
    tests: [
      { id: 't1', name: 'Example 1', input: '9\n-2 1 -3 4 -1 2 1 -5 4', expectedOutput: '6' },
      { id: 't2', name: 'Single negative', input: '1\n-5', expectedOutput: '-5' },
      { id: 't3', name: 'All negative', input: '5\n-3 -1 -2 -5 -4', expectedOutput: '-1', hidden: true },
      { id: 't4', name: 'Best subarray in the middle', input: '6\n5 -2 3 -10 4 4', expectedOutput: '8', hidden: true },
      { id: 't5', name: 'Best subarray is the whole array', input: '4\n2 3 -1 4', expectedOutput: '8', hidden: true },
      {
        id: 't6',
        name: 'Large input, 64-bit sum',
        input: `200000\n${list(200000, () => 50000)}`,
        expectedOutput: '10000000000',
        hidden: true,
      },
    ],
  },

  /* ------------------------------------------------------------------ */
  /* 14. House Robber                                                    */
  /* ------------------------------------------------------------------ */
  {
    id: 'house-robber',
    title: 'House Robber',
    difficulty: 'easy',
    topics: ['dynamic-programming'],
    techniques: ['dynamic programming', 'rolling variables'],
    estimatedMinutes: 18,
    xp: 30,
    statement:
      'A row of `n` houses stands on a street. House `i` holds `a[i]` coins. You want to collect as many coins as possible, but an alarm connects every pair of **adjacent** houses: if you rob two neighbouring houses, the alarm goes off.\n\nPrint the maximum number of coins you can collect without robbing two adjacent houses.',
    inputFormat: 'Line 1: `n`.\nLine 2: `n` non-negative space-separated integers `a[0] ... a[n-1]`.',
    outputFormat: 'One integer: the maximum number of coins.',
    constraints: ['1 <= n <= 100000', '0 <= a[i] <= 1000000000', 'The answer can exceed 32-bit range; use a 64-bit integer'],
    examples: [
      { input: '4\n1 2 3 1', output: '4', explanation: 'Rob houses 0 and 2: `1 + 3 = 4`. Robbing 1 and 3 gives `2 + 1 = 3`.' },
      { input: '5\n2 7 9 3 1', output: '12', explanation: 'Rob houses 0, 2 and 4: `2 + 9 + 1 = 12`. Houses 1 and 2 cannot both be robbed because they are adjacent.' },
    ],
    edgeCases: ['Single house', 'Two houses: take the larger', 'All values equal', 'Zero coins in every house', 'Large n with many houses'],
    starterCode: `#include <iostream>
#include <vector>

int main() {
    std::ios::sync_with_stdio(false);
    std::cin.tie(nullptr);

    int n;
    std::cin >> n;
    std::vector<long long> a(n);
    for (long long& x : a) std::cin >> x;

    // TODO: maximum sum of non-adjacent elements.
    long long best = 0;
    std::cout << best << '\\n';
    return 0;
}
`,
    solution: `#include <algorithm>
#include <iostream>

int main() {
    std::ios::sync_with_stdio(false);
    std::cin.tie(nullptr);

    int n;
    std::cin >> n;

    // dp[i] = best loot from the first i houses.
    // dp[i] = max(dp[i - 1], dp[i - 2] + a[i - 1]).
    long long twoBack = 0;  // dp[i - 2]
    long long oneBack = 0;  // dp[i - 1]
    for (int i = 0; i < n; ++i) {
        long long coins;
        std::cin >> coins;
        long long bestHere = std::max(oneBack, twoBack + coins);
        twoBack = oneBack;
        oneBack = bestHere;
    }

    std::cout << oneBack << '\\n';
    return 0;
}
`,
    solutionExplanation:
      '**Intuition.** Consider the last house, `i`. Either you rob it, in which case you cannot rob `i - 1` and you add the best result for the first `i - 2` houses; or you skip it, and the answer is the best result for the first `i - 1` houses. Take the better of the two.\n\n' +
      '**Approach.** Let `dp[i]` be the maximum loot from the first `i` houses, with `dp[0] = dp[1] = 0`. For house `i` (1-based), `dp[i] = max(dp[i - 1], dp[i - 2] + a[i - 1])`. Only the last two values are ever needed, so keep them in two variables.\n\n' +
      '**Why it works.** Every valid set of houses for the first `i` houses either contains house `i` or not. If it does not, it is a valid set for the first `i - 1`. If it does, house `i - 1` is excluded, so the rest is any valid set for the first `i - 2`. The recurrence considers both cases completely, and the base cases of zero houses give 0 on all-zero input.\n\n' +
      '**Complexity.** Time O(n). Space O(1) extra (an array version uses O(n)).\n\n' +
      '**Common mistakes.** Greedily taking the larger of each adjacent pair fails: `[2, 7, 9, 3, 1]` would take 7 and lose `2 + 9 + 1 = 12`. Forgetting that `twoBack` must be updated at the same time as `oneBack` (use a temporary, as shown) corrupts the recurrence.\n\n' +
      '**Alternative.** The circular version, where the first and last houses are adjacent, is solved by running this algorithm twice: once excluding the first house, once excluding the last, and taking the maximum.',
    complexity: { time: 'O(n)', space: 'O(1) extra' },
    hints: [
      'For the first `i` houses, what are the two possibilities for house `i - 1`?',
      'Either skip house `i` or take it and also take the best answer for the houses before its neighbour.',
      '1. Keep `takePrev2 = 0` and `takePrev1 = 0`.\n2. For each house value `x`: `bestHere = max(takePrev1, takePrev2 + x)`.\n3. Shift: `takePrev2 = takePrev1`, `takePrev1 = bestHere`.\n4. Print `takePrev1`.',
      '```\nprev2 = 0; prev1 = 0\nfor x in houses:\n    cur = max(prev1, prev2 + x)\n    prev2 = prev1\n    prev1 = cur\nprint prev1\n```',
    ],
    tests: [
      { id: 't1', name: 'Example 1', input: '4\n1 2 3 1', expectedOutput: '4' },
      { id: 't2', name: 'Example 2', input: '5\n2 7 9 3 1', expectedOutput: '12' },
      { id: 't3', name: 'Single house', input: '1\n7', expectedOutput: '7', hidden: true },
      { id: 't4', name: 'Two equal houses', input: '2\n5 5', expectedOutput: '5', hidden: true },
      { id: 't5', name: 'Skip middle houses', input: '6\n10 1 1 10 1 1', expectedOutput: '21', hidden: true },
      {
        id: 't6',
        name: 'Large input, all ones',
        input: `100000\n${list(100000, () => 1)}`,
        expectedOutput: '50000',
        hidden: true,
      },
    ],
  },

  /* ------------------------------------------------------------------ */
  /* 15. Coin Change                                                     */
  /* ------------------------------------------------------------------ */
  {
    id: 'coin-change',
    title: 'Coin Change',
    difficulty: 'intermediate',
    topics: ['dynamic-programming'],
    techniques: ['unbounded knapsack', 'bottom-up dp'],
    estimatedMinutes: 25,
    xp: 45,
    statement:
      'You have an unlimited supply of coins with the given denominations. Find the **minimum number of coins** needed to make exactly `amount`.\n\nIf the amount cannot be made with any combination of the coins, print `-1`. An amount of `0` needs `0` coins.\n\nGreedily taking the largest coin first does not always work: with coins `1`, `3` and `4`, making `6` takes two coins (`3 + 3`), while the greedy choice `4 + 1 + 1` takes three.',
    inputFormat: 'Line 1: `amount`.\nLine 2: `m`, the number of coin denominations.\nLine 3: `m` space-separated coin values.',
    outputFormat: 'One integer: the minimum number of coins, or `-1` if it is impossible.',
    constraints: [
      '0 <= amount <= 100000',
      '1 <= m <= 100',
      '1 <= coin[i] <= 100000',
      'Coins may repeat; the order of coins does not matter',
    ],
    examples: [
      { input: '11\n3\n1 2 5', output: '3', explanation: '`5 + 5 + 1 = 11` uses three coins; no combination of two coins reaches 11.' },
      { input: '3\n1\n2', output: '-1', explanation: 'Any sum of 2s is even, so 3 is impossible.' },
    ],
    edgeCases: [
      'amount = 0',
      'Impossible amounts',
      'A coin larger than amount',
      'Greedy fails (coins 1, 3, 4 and amount 6)',
      'Large amount',
    ],
    starterCode: `#include <iostream>
#include <vector>

int main() {
    std::ios::sync_with_stdio(false);
    std::cin.tie(nullptr);

    int amount, m;
    std::cin >> amount >> m;
    std::vector<int> coins(m);
    for (int& c : coins) std::cin >> c;

    // TODO: minimum number of coins that sum to amount, or -1.
    std::cout << -1 << '\\n';
    return 0;
}
`,
    solution: `#include <algorithm>
#include <iostream>
#include <vector>

int main() {
    std::ios::sync_with_stdio(false);
    std::cin.tie(nullptr);

    int amount, m;
    std::cin >> amount >> m;
    std::vector<int> coins(m);
    for (int& c : coins) std::cin >> c;

    const int INF = 1000000000;
    // dp[x] = minimum coins needed to make exactly x.
    std::vector<int> dp(amount + 1, INF);
    dp[0] = 0;

    for (int x = 1; x <= amount; ++x) {
        for (int c : coins) {
            if (c <= x && dp[x - c] + 1 < dp[x]) {
                dp[x] = dp[x - c] + 1;
            }
        }
    }

    std::cout << (dp[amount] >= INF ? -1 : dp[amount]) << '\\n';
    return 0;
}
`,
    solutionExplanation:
      '**Intuition.** Think about the last coin used to make `x`. If it has value `c`, the remaining `x - c` must be made with as few coins as possible. Trying every coin gives the best answer for `x`.\n\n' +
      '**Approach (bottom-up DP).** Let `dp[x]` be the minimum number of coins that make exactly `x`, with `dp[0] = 0` and all other values set to a large `INF` (meaning unreachable). For each `x` from 1 to `amount`, try every coin `c <= x` and set `dp[x] = min(dp[x], dp[x - c] + 1)` (only when `dp[x - c]` is reachable; `INF + 1` stays huge, so the `min` ignores it). Print `dp[amount]`, or `-1` if it is still `INF`.\n\n' +
      '**Why it works.** The table is filled in increasing order, so `dp[x - c]` is final before `dp[x]` is computed. Any optimal solution for `x` ends with some coin `c`, and the rest is an optimal solution for `x - c` (otherwise you could replace it with a better one). So `dp[x]` is correct by induction. Using `INF = 1e9` avoids overflow when adding 1.\n\n' +
      '**Complexity.** Time O(amount * m): one inner loop per amount. Space O(amount).\n\n' +
      '**Common mistakes.** Writing `dp[x - c] + 1` when `dp[x - c]` is `INF` and using a small sentinel such as `-1` without a reachability check makes the minimum negative or wrong. Greedy fails on coins `[1, 3, 4]` and amount 6. Using `int` for `INF` is fine; using `INT_MAX` and adding 1 overflows (undefined behaviour).\n\n' +
      '**Alternative.** A top-down memoised recursion `solve(x) = 1 + min(solve(x - c))` needs only the reachable states and reads like the definition. The loop order can also be flipped (for each coin, update all amounts). That is the unbounded-knapsack formulation and gives the same table.',
    complexity: { time: 'O(amount * m)', space: 'O(amount)' },
    hints: [
      'Forget the total for a moment. For a fixed amount `x`, what is the last coin you add?',
      'Let `dp[x]` be the minimum coins for `x`. It depends on `dp[x - c]` for each coin `c`. Fill the table from `0` up to `amount`.',
      '1. Set `dp[0] = 0` and `dp[x] = INF` for `x > 0`.\n2. For `x` from 1 to `amount`: for each coin `c <= x`, set `dp[x] = min(dp[x], dp[x - c] + 1)`.\n3. Print `dp[amount]` if it is less than `INF`, else `-1`.',
      '```\ndp[0] = 0; all other dp[x] = INF\nfor x in 1..amount:\n    for c in coins:\n        if c <= x: dp[x] = min(dp[x], dp[x - c] + 1)\nif dp[amount] == INF: print -1 else print dp[amount]\n```',
    ],
    tests: [
      { id: 't1', name: 'Example 1', input: '11\n3\n1 2 5', expectedOutput: '3' },
      { id: 't2', name: 'Example 2 (impossible)', input: '3\n1\n2', expectedOutput: '-1' },
      { id: 't3', name: 'Amount zero', input: '0\n2\n1 5', expectedOutput: '0', hidden: true },
      { id: 't4', name: 'Greedy would fail here', input: '27\n3\n2 5 10', expectedOutput: '4', hidden: true },
      { id: 't5', name: 'Classic coin set', input: '100\n4\n1 5 10 25', expectedOutput: '4', hidden: true },
      { id: 't6', name: 'Large amount', input: '99999\n2\n7 11', expectedOutput: '9093', hidden: true },
      { id: 't7', name: 'Large impossible amount', input: '100000\n1\n3', expectedOutput: '-1', hidden: true },
    ],
  },

  /* ------------------------------------------------------------------ */
  /* 16. Best Time to Buy and Sell Stock                                 */
  /* ------------------------------------------------------------------ */
  {
    id: 'best-time-to-buy-sell',
    title: 'Best Time to Buy and Sell Stock',
    difficulty: 'easy',
    topics: ['greedy', 'arrays'],
    techniques: ['greedy', 'running minimum'],
    estimatedMinutes: 15,
    xp: 25,
    statement:
      'You are given the price of a stock for each of `n` days. You may buy on one day and sell on a **later** day (at most one transaction).\n\nPrint the maximum profit. If no profit is possible, print `0`.\n\nAn O(n²) scan of every buy/sell pair is too slow for the hidden large tests. Find the answer in one pass.',
    inputFormat: 'Line 1: `n`.\nLine 2: `n` space-separated integers `p[0] ... p[n-1]`.',
    outputFormat: 'One integer: the maximum profit (0 if every sale would lose money).',
    constraints: ['1 <= n <= 100000', '0 <= p[i] <= 1000000000', 'You must buy before you sell; buy and sell on the same day gives profit 0'],
    examples: [
      { input: '6\n7 1 5 3 6 4', output: '5', explanation: 'Buy at price 1 (day 1), sell at price 6 (day 4): profit `6 - 1 = 5`.' },
      { input: '5\n7 6 4 3 1', output: '0', explanation: 'Prices only fall, so the best choice is not to trade.' },
    ],
    edgeCases: ['Single day', 'Prices only decrease', 'Prices only increase', 'Best buy is the first day', 'Best sell is the last day'],
    starterCode: `#include <iostream>
#include <vector>

int main() {
    std::ios::sync_with_stdio(false);
    std::cin.tie(nullptr);

    int n;
    std::cin >> n;
    std::vector<long long> p(n);
    for (long long& x : p) std::cin >> x;

    // TODO: maximum profit from one buy followed by one later sell.
    long long best = 0;
    std::cout << best << '\\n';
    return 0;
}
`,
    solution: `#include <algorithm>
#include <iostream>
#include <limits>

int main() {
    std::ios::sync_with_stdio(false);
    std::cin.tie(nullptr);

    int n;
    std::cin >> n;

    long long cheapest = std::numeric_limits<long long>::max();
    long long best = 0;
    for (int i = 0; i < n; ++i) {
        long long price;
        std::cin >> price;
        cheapest = std::min(cheapest, price);  // best buy day so far
        best = std::max(best, price - cheapest);
    }

    std::cout << best << '\\n';
    return 0;
}
`,
    solutionExplanation:
      '**Intuition.** For each day as a possible selling day, the best profit is `today - cheapest earlier price`. So while scanning, remember only the lowest price seen so far and the best profit so far.\n\n' +
      '**Approach.** Set `cheapest` to a very large value and `best = 0`. For each price: update `cheapest = min(cheapest, price)`, then update `best = max(best, price - cheapest)`. Because we update `cheapest` before computing the profit, buying and selling on the same day is allowed and gives 0, which never increases `best`.\n\n' +
      '**Why it works.** For any selling day `j`, the best buy day is the minimum price among days `0 ... j`. `cheapest` holds exactly that value after processing day `j`, so `price - cheapest` is the best profit ending on day `j`. Taking the maximum over all days gives the global best profit. Starting `best` at 0 automatically handles the no-profit case.\n\n' +
      '**Complexity.** Time O(n). One pass, no array needed. Space O(1) extra.\n\n' +
      '**Common mistakes.** Taking `max - min` over the whole array ignores the order: in `[7, 6, 4, 3, 1]` it would report `7 - 1 = 6`, but the high price comes first. Updating `best` before `cheapest` would allow selling before buying on the same day. Using `int` for prices near 1e9 and subtracting can still fit, but `long long` is safer.\n\n' +
      '**Alternative.** Dynamic programming with states `hold` and `cash` gives the same O(n) answer and extends directly to problems with transaction fees or at most `k` transactions.',
    complexity: { time: 'O(n)', space: 'O(1) extra' },
    hints: [
      'If you knew you would sell today, which earlier day would you want to have bought on?',
      'Track the lowest price seen so far while scanning from left to right. At each day, the best profit ending today is `price - cheapest`.',
      '1. Set `cheapest` to a very large number and `best = 0`.\n2. For each price: `cheapest = min(cheapest, price)`; `best = max(best, price - cheapest)`.\n3. Print `best`.',
      '```\ncheapest = infinity; best = 0\nfor price in prices:\n    cheapest = min(cheapest, price)\n    best = max(best, price - cheapest)\nprint best\n```',
    ],
    tests: [
      { id: 't1', name: 'Example 1', input: '6\n7 1 5 3 6 4', expectedOutput: '5' },
      { id: 't2', name: 'Example 2 (falling prices)', input: '5\n7 6 4 3 1', expectedOutput: '0' },
      { id: 't3', name: 'Single day', input: '1\n5', expectedOutput: '0', hidden: true },
      { id: 't4', name: 'Two rising days', input: '2\n1 2', expectedOutput: '1', hidden: true },
      { id: 't5', name: 'Prices only increase', input: '5\n1 2 3 4 5', expectedOutput: '4', hidden: true },
      {
        id: 't6',
        name: 'Large input with a jump at the end',
        input: `100000\n${list(100000, (i) => (i === 99999 ? 200000 : 100000 - i))}`,
        expectedOutput: '199998',
        hidden: true,
      },
    ],
  },

  /* ------------------------------------------------------------------ */
  /* 17. Valid Parentheses                                               */
  /* ------------------------------------------------------------------ */
  {
    id: 'valid-parentheses',
    title: 'Valid Parentheses',
    difficulty: 'easy',
    topics: ['stacks', 'strings'],
    techniques: ['stack', 'bracket matching'],
    estimatedMinutes: 15,
    xp: 25,
    statement:
      'Given a string of brackets made of the characters `(`, `)`, `[`, `]`, `{` and `}`, decide whether it is **valid**.\n\nA string is valid when every opening bracket is closed by the same type of bracket and brackets close in the correct order. Every closing bracket must match the most recent unclosed opening bracket.',
    inputFormat: 'One line: the bracket string `s` (no spaces).',
    outputFormat: '`true` if the string is valid, otherwise `false`.',
    constraints: ['1 <= |s| <= 100000', 's contains only the six bracket characters'],
    examples: [
      { input: '()', output: 'true', explanation: 'The opening `(` is closed by `)`.' },
      { input: '([)]', output: 'false', explanation: '`(` must be closed before `[`, but the string closes `[` first.' },
    ],
    edgeCases: ['A single closing bracket', 'Nested brackets', 'Two bracket types interleaved in the wrong order', 'Unclosed opening brackets', 'Deeply nested input of length 100000'],
    starterCode: `#include <iostream>
#include <string>

int main() {
    std::ios::sync_with_stdio(false);
    std::cin.tie(nullptr);

    std::string s;
    std::cin >> s;

    // TODO: decide whether the brackets are balanced.
    std::cout << "false\\n";
    return 0;
}
`,
    solution: `#include <iostream>
#include <string>
#include <vector>

int main() {
    std::ios::sync_with_stdio(false);
    std::cin.tie(nullptr);

    std::string s;
    std::cin >> s;

    std::vector<char> stack;
    stack.reserve(s.size());
    for (char c : s) {
        if (c == '(' || c == '[' || c == '{') {
            stack.push_back(c);
        } else {
            char open = (c == ')') ? '(' : (c == ']') ? '[' : '{';
            if (stack.empty() || stack.back() != open) {
                std::cout << "false\\n";
                return 0;
            }
            stack.pop_back();
        }
    }

    std::cout << (stack.empty() ? "true" : "false") << '\\n';
    return 0;
}
`,
    solutionExplanation:
      '**Intuition.** A closing bracket must match the most recent opening bracket that has not been closed yet. That is exactly last-in, first-out order, so a stack is the natural data structure.\n\n' +
      '**Approach.** Scan the string from left to right. Push every opening bracket. On a closing bracket, check the top of the stack: if the stack is empty or the top is not its matching opening bracket, the string is invalid. Otherwise pop the top. After the scan the string is valid only if the stack is empty, meaning no opening bracket was left unclosed.\n\n' +
      '**Why it works.** The top of the stack is always the most recent unclosed opening bracket. That is the only bracket the current closing character is allowed to close. Rejecting a mismatch is therefore correct, and every pop removes a bracket pair that is properly nested. If anything remains at the end, some opening bracket never got its closing partner.\n\n' +
      '**Complexity.** Time O(n): each character is pushed or popped at most once. Space O(n) for the stack in the worst case (for example `((((...`).\n\n' +
      '**Common mistakes.** Forgetting the empty-stack check before reading `stack.back()` is undefined behaviour: it happens on any string that starts with a closing bracket. Returning `true` without checking `stack.empty()` accepts `((`. A greedy count of opening versus closing brackets ignores the type and the order, so it accepts `([)]`.\n\n' +
      '**Alternative.** A recursive-descent parser (or a small state machine) also works and extends to problems with other grammar rules. For plain bracket matching the stack loop is shorter and faster.',
    complexity: { time: 'O(n)', space: 'O(n)' },
    hints: [
      'Which opening bracket must a closing bracket match? The most recent one. Which data structure gives you the most recent element?',
      'Push opening brackets on a stack. On a closing bracket, compare it with the top of the stack and pop.',
      '1. For each character: if it opens, push it.\n2. If it closes: if the stack is empty or its top is not the matching opener, print `false` and stop. Otherwise pop.\n3. After the loop, print `true` if the stack is empty, else `false`.',
      '```\nfor c in s:\n    if c is an opener: push(c)\n    else:\n        if stack is empty or top != match(c): print false; stop\n        pop()\nprint (stack is empty)\n```',
    ],
    tests: [
      { id: 't1', name: 'Example 1', input: '()', expectedOutput: 'true' },
      { id: 't2', name: 'Example 2 (wrong order)', input: '([)]', expectedOutput: 'false' },
      { id: 't3', name: 'All three bracket types', input: '()[]{}', expectedOutput: 'true', hidden: true },
      { id: 't4', name: 'Mismatched type', input: '(]', expectedOutput: 'false', hidden: true },
      { id: 't5', name: 'Nested brackets', input: '{[()()]}', expectedOutput: 'true', hidden: true },
      { id: 't6', name: 'Single closing bracket', input: ']', expectedOutput: 'false', hidden: true },
      { id: 't7', name: 'Deeply nested large input', input: `${'('.repeat(50000)}${')'.repeat(50000)}`, expectedOutput: 'true', hidden: true },
    ],
  },

  /* ------------------------------------------------------------------ */
  /* 18. Number of Islands                                               */
  /* ------------------------------------------------------------------ */
  {
    id: 'number-of-islands',
    title: 'Number of Islands',
    difficulty: 'intermediate',
    topics: ['bfs-dfs', 'graphs'],
    techniques: ['flood fill', 'breadth-first search', 'depth-first search'],
    estimatedMinutes: 25,
    xp: 50,
    statement:
      'You are given a grid of `r` rows and `c` columns made of `0` (water) and `1` (land).\n\nAn **island** is a group of land cells connected **horizontally or vertically** (not diagonally). The grid is surrounded by water on all four sides.\n\nCount the number of islands.',
    inputFormat: 'Line 1: `r` and `c`.\nNext `r` lines: each a string of `c` characters, `0` or `1` (no spaces).',
    outputFormat: 'One integer: the number of islands.',
    constraints: ['1 <= r, c <= 200', 'grid[i][j] is `0` or `1`'],
    examples: [
      { input: '4 5\n11110\n11010\n11000\n00000', output: '1', explanation: 'All land cells are connected to each other.' },
      { input: '4 5\n11000\n11000\n00100\n00011', output: '3', explanation: 'One island in the top left, one single cell in the middle, one island in the bottom right.' },
    ],
    edgeCases: ['No land at all', 'A single land cell', 'A grid where only diagonal cells touch: they are separate islands', 'An island that touches the border', 'A large checkerboard grid'],
    starterCode: `#include <iostream>
#include <string>
#include <vector>

int main() {
    std::ios::sync_with_stdio(false);
    std::cin.tie(nullptr);

    int r, c;
    std::cin >> r >> c;
    std::vector<std::string> grid(r);
    for (std::string& row : grid) std::cin >> row;

    // TODO: count the 4-directionally connected groups of '1' cells.
    int islands = 0;
    std::cout << islands << '\\n';
    return 0;
}
`,
    solution: `#include <iostream>
#include <string>
#include <utility>
#include <vector>

int main() {
    std::ios::sync_with_stdio(false);
    std::cin.tie(nullptr);

    int r, c;
    std::cin >> r >> c;
    std::vector<std::string> grid(r);
    for (std::string& row : grid) std::cin >> row;

    const int dr[4] = {-1, 1, 0, 0};
    const int dc[4] = {0, 0, -1, 1};
    int islands = 0;

    for (int sr = 0; sr < r; ++sr) {
        for (int sc = 0; sc < c; ++sc) {
            if (grid[sr][sc] != '1') continue;
            ++islands;
            // Flood fill: mark every cell of this island as visited ('0').
            std::vector<std::pair<int, int>> stack;
            stack.emplace_back(sr, sc);
            grid[sr][sc] = '0';
            while (!stack.empty()) {
                auto [row, col] = stack.back();
                stack.pop_back();
                for (int d = 0; d < 4; ++d) {
                    int nr = row + dr[d];
                    int nc = col + dc[d];
                    if (nr < 0 || nr >= r || nc < 0 || nc >= c) continue;
                    if (grid[nr][nc] != '1') continue;
                    grid[nr][nc] = '0';
                    stack.emplace_back(nr, nc);
                }
            }
        }
    }

    std::cout << islands << '\\n';
    return 0;
}
`,
    solutionExplanation:
      '**Intuition.** Walk through every cell. Each time you find a land cell that has not been visited yet, you have found the top-left-most unvisited cell of a new island. Count it, then mark every land cell connected to it so you never count the same island twice.\n\n' +
      '**Approach (flood fill).** Scan the grid row by row. If `grid[r][c]` is `1`, increment the answer and run a depth-first (or breadth-first) search from that cell. Change each visited land cell to `0` so it counts as water afterwards. The search pushes the four orthogonal neighbours that are still `1` onto a stack.\n\n' +
      '**Why it works.** The flood fill from a starting cell visits **exactly** the cells of its island: it only steps to land cells and it follows every horizontal and vertical connection. Marking visited cells as `0` prevents revisiting, and makes sure that later in the scan only cells from different islands still show `1`. Each island has exactly one first (row-major smallest) cell, so the counter is exact.\n\n' +
      '**Complexity.** Time O(r * c): every cell is inspected a constant number of times. Space O(r * c) in the worst case for the stack (one large island). An explicit stack avoids deep recursion on a 200 x 200 grid of all land.\n\n' +
      '**Common mistakes.** Forgetting to mark the starting cell as visited pushes it again from its neighbours. Moving in 8 directions merges diagonal islands that should stay separate. Reading each row with `std::cin >> row` is correct here because the rows contain no spaces. Recursion depth can reach 40,000 cells, which may overflow the call stack on some systems; the iterative stack is safer.\n\n' +
      '**Alternative.** A BFS with `std::queue` is equally correct and finds cells by distance from the start. Union-Find over all land cells also works in O(r * c * α) time and is the standard tool for dynamic connectivity problems.',
    complexity: { time: 'O(r * c)', space: 'O(r * c) worst case for the stack' },
    hints: [
      'How can you make sure you never count the same island twice?',
      'When you find an unvisited `1`, start a DFS or BFS from it to mark all connected `1`s as visited, and add one to the answer.',
      '1. For every cell with value `1`: increment `islands` and push the cell on a stack, setting it to `0`.\n2. While the stack is not empty: pop a cell, try its 4 neighbours; push each neighbour that is `1` and set it to `0`.\n3. Print `islands`.',
      '```\nislands = 0\nfor each cell (r, c):\n    if grid[r][c] == 1:\n        islands += 1\n        stack = [(r, c)]; grid[r][c] = 0\n        while stack not empty:\n            (x, y) = pop()\n            for each 4-neighbour (nx, ny):\n                if in bounds and grid[nx][ny] == 1:\n                    grid[nx][ny] = 0; push(nx, ny)\nprint islands\n```',
    ],
    tests: [
      { id: 't1', name: 'Example 1', input: '4 5\n11110\n11010\n11000\n00000', expectedOutput: '1' },
      { id: 't2', name: 'Example 2', input: '4 5\n11000\n11000\n00100\n00011', expectedOutput: '3' },
      { id: 't3', name: 'Only water', input: '1 1\n0', expectedOutput: '0', hidden: true },
      { id: 't4', name: 'Single land cell', input: '1 1\n1', expectedOutput: '1', hidden: true },
      { id: 't5', name: 'Diagonal cells are separate islands', input: '3 3\n101\n010\n101', expectedOutput: '5', hidden: true },
      { id: 't6', name: 'Large checkerboard', input: `200 200\n${checkerboard(200, 200)}`, expectedOutput: '20000', hidden: true },
    ],
  },

  /* ------------------------------------------------------------------ */
  /* 19. Kth Largest Element                                             */
  /* ------------------------------------------------------------------ */
  {
    id: 'kth-largest',
    title: 'Kth Largest Element',
    difficulty: 'intermediate',
    topics: ['heaps', 'sorting', 'stl-containers'],
    techniques: ['min-heap of size k', 'selection'],
    estimatedMinutes: 20,
    xp: 40,
    statement:
      'Given `n` integers and an integer `k`, print the `k`-th largest value in the array.\n\nCount duplicates as separate elements: in `[9, 9, 9]` the 2nd largest value is `9`. The 1st largest is the maximum.\n\nSorting takes O(n log n), which is already fast enough here. The intended solution uses a min-heap of size `k`, which takes O(n log k) time and O(k) memory, a big difference when `k` is small and `n` is huge.',
    inputFormat: 'Line 1: `n` and `k`.\nLine 2: `n` space-separated integers `a[0] ... a[n-1]`.',
    outputFormat: 'One integer: the `k`-th largest value (1-based).',
    constraints: ['1 <= k <= n <= 200000', '-1000000000 <= a[i] <= 1000000000', 'Duplicates are counted separately'],
    examples: [
      { input: '6 2\n3 2 1 5 6 4', output: '5', explanation: 'Sorted descending: `6, 5, 4, 3, 2, 1`. The 2nd value is 5.' },
      { input: '9 4\n3 2 3 1 2 4 5 5 6', output: '4', explanation: 'Sorted descending: `6, 5, 5, 4, 3, 3, 2, 2, 1`. The 4th value is 4.' },
    ],
    edgeCases: ['k = 1 (the maximum)', 'k = n (the minimum)', 'All values equal', 'Negative values', 'k is about half of a large array'],
    starterCode: `#include <iostream>
#include <vector>

int main() {
    std::ios::sync_with_stdio(false);
    std::cin.tie(nullptr);

    int n, k;
    std::cin >> n >> k;
    std::vector<long long> a(n);
    for (long long& x : a) std::cin >> x;

    // TODO: find the k-th largest element (duplicates count separately).
    std::cout << a[0] << '\\n';
    return 0;
}
`,
    solution: `#include <functional>
#include <iostream>
#include <queue>
#include <vector>

int main() {
    std::ios::sync_with_stdio(false);
    std::cin.tie(nullptr);

    int n, k;
    std::cin >> n >> k;

    // Min-heap that keeps the k largest values seen so far.
    std::priority_queue<long long, std::vector<long long>, std::greater<long long>> heap;
    for (int i = 0; i < n; ++i) {
        long long x;
        std::cin >> x;
        heap.push(x);
        if (static_cast<int>(heap.size()) > k) {
            heap.pop();  // removes the smallest of the k + 1 values
        }
    }

    std::cout << heap.top() << '\\n';
    return 0;
}
`,
    solutionExplanation:
      '**Intuition.** Keep a bag that holds the `k` largest values seen so far. When a new value arrives and the bag is already full, throw away the smallest value in it. At the end, the smallest value in the bag is exactly the `k`-th largest overall.\n\n' +
      '**Approach.** Use a min-heap (`std::priority_queue` with `std::greater`) so the smallest element is always on top and easy to remove. Push each value; if the size exceeds `k`, pop the top. After the whole input, print the top.\n\n' +
      '**Why it works.** Invariant: after processing `i` elements, the heap contains the `min(k, i)` largest values of those elements, with duplicates counted. Each new value is either smaller than the heap top (pushing and then popping it leaves the heap unchanged) or larger (the old minimum is removed and the new value joins the chosen set). At the end, the heap holds the `k` largest values, and its minimum is the `k`-th largest.\n\n' +
      '**Complexity.** Time O(n log k): each push and pop costs O(log k). Space O(k). Sorting would be O(n log n) time and O(n) space; it is simpler and still fine when `n` is 200,000, but the heap uses far less memory when `k` is small.\n\n' +
      '**Common mistakes.** Using a max-heap and popping `k` times also works, but it stores all `n` values, using O(n) memory. Using `std::sort` ascending and printing `a[n - k]` is correct and simple; make sure `k` is 1-based. With large `k` and large `n`, the heap and `std::nth_element` (average O(n) time) are the faster options.\n\n' +
      '**Alternative.** `std::nth_element(a.begin(), a.begin() + (n - k), a.end())` rearranges the array in expected linear time and puts the `k`-th largest element at index `n - k`. Use it when you need the best average performance; the heap is preferred when data arrives as a stream.',
    complexity: { time: 'O(n log k)', space: 'O(k)' },
    hints: [
      'If you only keep `k` values, which `k` should they be? Which one is easy to remove if you discover a larger value?',
      'Keep a min-heap of size `k` containing the `k` largest values seen so far. Add each new value, and if the heap grows to `k + 1`, remove its minimum.',
      '1. Create an empty min-heap.\n2. For each value: push it. If the heap size is greater than `k`, pop the top.\n3. Print the top of the heap.',
      '```\nheap = min-heap\nfor x in a:\n    push(heap, x)\n    if size(heap) > k: pop(heap)\nprint top(heap)\n```',
    ],
    tests: [
      { id: 't1', name: 'Example 1', input: '6 2\n3 2 1 5 6 4', expectedOutput: '5' },
      { id: 't2', name: 'Example 2 (duplicates)', input: '9 4\n3 2 3 1 2 4 5 5 6', expectedOutput: '4' },
      { id: 't3', name: 'Single negative value', input: '1 1\n-10', expectedOutput: '-10', hidden: true },
      { id: 't4', name: 'k equals n, all equal', input: '5 5\n9 9 9 9 9', expectedOutput: '9', hidden: true },
      { id: 't5', name: 'k = 1 is the maximum', input: '5 1\n-4 -9 -2 -7 -3', expectedOutput: '-2', hidden: true },
      {
        id: 't6',
        name: 'Large input, k in the middle',
        input: `200000 100000\n${list(200000, (i) => (i * 7919) % 200000)}`,
        expectedOutput: '100000',
        hidden: true,
      },
    ],
  },

  /* ------------------------------------------------------------------ */
  /* 20. Longest Consecutive Sequence (assessment)                       */
  /* ------------------------------------------------------------------ */
  {
    id: 'assess-longest-consecutive-sequence',
    title: 'Longest Consecutive Sequence',
    difficulty: 'intermediate',
    topics: ['hash-tables'],
    techniques: ['hash set', 'run start detection'],
    estimatedMinutes: 22,
    xp: 45,
    assessmentOnly: true,
    statement:
      'Given `n` integers in any order, find the length of the longest set of **consecutive integer values**\n(v, v + 1, v + 2, ...) that all appear in the input.\n\nDuplicates do not matter. The values do not need to be adjacent in the input array and the array is not sorted.\n\nAiming for O(n) time: sorting is O(n log n), so design an approach that does not sort.',
    inputFormat: 'Line 1: `n`.\nLine 2: `n` space-separated integers `a[0] ... a[n-1]`.',
    outputFormat: 'One integer: the length of the longest consecutive run.',
    constraints: ['1 <= n <= 200000', '-1000000000 <= a[i] <= 1000000000', 'The answer is at least 1'],
    examples: [
      { input: '6\n100 4 200 1 3 2', output: '4', explanation: 'The run `1, 2, 3, 4` has length 4.' },
      { input: '10\n0 3 7 2 5 8 4 6 0 1', output: '9', explanation: 'The values `0` through `8` all appear (0 is duplicated).' },
    ],
    edgeCases: ['All values equal', 'Single element', 'Negative runs', 'Two runs of the same length', 'Values spread over a wide range'],
    starterCode: `#include <iostream>
#include <vector>

int main() {
    std::ios::sync_with_stdio(false);
    std::cin.tie(nullptr);

    int n;
    std::cin >> n;
    std::vector<long long> a(n);
    for (long long& x : a) std::cin >> x;

    // TODO: find the longest run of consecutive integer values.
    // Aim for O(n) average time with a hash set.
    long long best = 1;
    for (int i = 0; i < n; ++i) {
        for (long long v = a[i] + 1; ; ++v) {
            bool found = false;
            for (int j = 0; j < n; ++j) found = found || a[j] == v;
            if (!found) break;
            if (v - a[i] + 1 > best) best = v - a[i] + 1;
        }
    }
    std::cout << best << '\\n';
    return 0;
}
`,
    solution: `#include <iostream>
#include <unordered_set>

int main() {
    std::ios::sync_with_stdio(false);
    std::cin.tie(nullptr);

    int n;
    std::cin >> n;
    std::unordered_set<long long> values;
    values.reserve(static_cast<std::size_t>(n) * 2);
    for (int i = 0; i < n; ++i) {
        long long x;
        std::cin >> x;
        values.insert(x);
    }

    long long best = 0;
    for (long long x : values) {
        // Only start counting from the first value of a run.
        if (values.count(x - 1)) continue;
        long long length = 1;
        while (values.count(x + length)) ++length;
        if (length > best) best = length;
    }

    std::cout << best << '\\n';
    return 0;
}
`,
    solutionExplanation:
      '**Intuition.** Put every value into a hash set so membership checks are O(1). For each value `x`, the run starting at `x` has some length. Start counting only when `x - 1` is **not** in the set: that means `x` is the smallest value of its run.\n\n' +
      '**Approach.** Insert all values into `std::unordered_set`. Then for every `x` in the set: if `x - 1` exists, skip it. Otherwise count `x + 1`, `x + 2`, ... while they are in the set and update the best length.\n\n' +
      '**Why it works.** Duplicates are removed by the set, and the set iteration visits each distinct value once. Every run has exactly one smallest value, and only that value passes the `x - 1` check, so each run is measured exactly once from its start. Values in the middle of a run are skipped, and the `while` loop for each run start touches each value of that run once. So the total work of all `while` loops is O(n), not O(n²).\n\n' +
      '**Complexity.** Time O(n) on average: building the set takes O(n), and every value is counted at most once across all runs. Space O(n) for the set.\n\n' +
      '**Common mistakes.** Starting the `while` loop for every value (without the `x - 1` check) is O(n²) on a long run. Looking for `x + 1` in the original vector with `std::find` is also O(n²). Using `x - 1` when `x` can be `-1000000000` is safe with `long long`; with `int` at `INT_MIN` it would overflow, but the constraints keep values far from that.\n\n' +
      '**Alternative.** Sorting the array and scanning adjacent differences gives O(n log n) time and O(1) extra space after the sort. It is easier to write correctly under time pressure, but the problem asks for O(n); mention the trade-off if you present it.',
    complexity: { time: 'O(n) average', space: 'O(n)' },
    hints: [
      'You need fast checks of the form “does the value x + 1 exist?”. What structure gives that in constant average time?',
      'Put every value in a hash set. For each value, check whether it is the start of a run (its predecessor is absent), and if so count how far the run extends.',
      '1. Insert all values into a hash set.\n2. For each value `x` in the set: if `x - 1` is in the set, skip.\n3. Otherwise set `len = 1` and while `x + len` is in the set, increment `len`.\n4. Update `best = max(best, len)` and print it.',
      '```\nset = hash set of all values\nbest = 0\nfor x in set:\n    if x - 1 in set: continue\n    len = 1\n    while x + len in set: len += 1\n    best = max(best, len)\nprint best\n```',
    ],
    tests: [
      { id: 't1', name: 'Example 1', input: '6\n100 4 200 1 3 2', expectedOutput: '4' },
      { id: 't2', name: 'Example 2 (unsorted with duplicate)', input: '10\n0 3 7 2 5 8 4 6 0 1', expectedOutput: '9' },
      { id: 't3', name: 'All values equal', input: '5\n1 1 1 1 1', expectedOutput: '1', hidden: true },
      { id: 't4', name: 'Single negative value', input: '1\n-5', expectedOutput: '1', hidden: true },
      { id: 't5', name: 'Two runs of equal length plus a gap', input: '6\n-3 -1 -2 5 4 3', expectedOutput: '3', hidden: true },
      { id: 't6', name: 'Large input, one run of 200000 values', input: `200000\n${list(200000, (i) => ((i * 7919) % 200000) - 100000)}`, expectedOutput: '200000', hidden: true },
    ],
  },

  /* ------------------------------------------------------------------ */
  /* 21. Daily Temperatures (assessment)                                 */
  /* ------------------------------------------------------------------ */
  {
    id: 'assess-daily-temperatures',
    title: 'Daily Temperatures',
    difficulty: 'intermediate',
    topics: ['stacks', 'arrays'],
    techniques: ['monotonic stack'],
    estimatedMinutes: 22,
    xp: 45,
    assessmentOnly: true,
    statement:
      'You are given the daily temperature for `n` consecutive days in the array `t[0] ... t[n-1]`.\n\nFor each day `i`, find how many days you have to wait until a day with a **strictly warmer** temperature. If no warmer day comes later, the answer for that day is `0`.\n\nA nested loop is O(n²) and fails the hidden large test. Use a monotonic stack to solve it in O(n).',
    inputFormat: 'Line 1: `n`.\nLine 2: `n` space-separated integers `t[0] ... t[n-1]`.',
    outputFormat: 'One line with `n` space-separated integers: the waiting days for each day.',
    constraints: ['1 <= n <= 100000', '-100 <= t[i] <= 10000', 'Required time: O(n)'],
    examples: [
      {
        input: '8\n73 74 75 71 69 72 76 73',
        output: '1 1 4 2 1 1 0 0',
        explanation: 'Day 2 (75) waits 4 days for 76 on day 6. Days 6 and 7 never see a warmer day.',
      },
      { input: '5\n30 40 50 60 70', output: '1 1 1 1 0', explanation: 'Every day is followed by a warmer one, except the last.' },
    ],
    edgeCases: ['All temperatures equal (strictly warmer means no day qualifies)', 'Single day', 'Strictly decreasing temperatures', 'A much warmer day far to the right', 'Increasing temperatures'],
    starterCode: `#include <iostream>
#include <vector>

int main() {
    std::ios::sync_with_stdio(false);
    std::cin.tie(nullptr);

    int n;
    std::cin >> n;
    std::vector<int> t(n);
    for (int& x : t) std::cin >> x;

    // TODO: for each day, count the days until a strictly warmer day (0 if none).
    for (int i = 0; i < n; ++i) {
        int wait = 0;
        for (int j = i + 1; j < n; ++j) {
            if (t[j] > t[i]) { wait = j - i; break; }
        }
        std::cout << wait << (i + 1 < n ? ' ' : '\\n');
    }
    return 0;
}
`,
    solution: `#include <iostream>
#include <vector>

int main() {
    std::ios::sync_with_stdio(false);
    std::cin.tie(nullptr);

    int n;
    std::cin >> n;
    std::vector<int> t(n);
    for (int& x : t) std::cin >> x;

    std::vector<int> answer(n, 0);
    std::vector<int> stack;  // indices of days still waiting, temperatures decreasing
    stack.reserve(n);

    for (int i = 0; i < n; ++i) {
        // Today is the first warmer day for every waiting day with a lower temperature.
        while (!stack.empty() && t[stack.back()] < t[i]) {
            answer[stack.back()] = i - stack.back();
            stack.pop_back();
        }
        stack.push_back(i);
    }

    for (int i = 0; i < n; ++i) {
        std::cout << answer[i] << (i + 1 < n ? ' ' : '\\n');
    }
    return 0;
}
`,
    solutionExplanation:
      '**Intuition.** Walk through the days from left to right and keep a stack of days that are still waiting for a warmer day. If today is warmer than the day on top of the stack, today is the answer for that day. Pop it and record the wait. Days that are equal or warmer than today stay on the stack and wait longer.\n\n' +
      '**Approach (monotonic stack).** The stack holds indices, and their temperatures are non-increasing from bottom to top. For each day `i`: while the stack is not empty and the temperature at the top is lower than `t[i]`, pop that index `j` and set `answer[j] = i - j`. Then push `i`. Any index still on the stack after the loop has no warmer day to its right, so its answer stays `0`.\n\n' +
      '**Why it works.** When day `i` is processed, every earlier day that is still waiting is on the stack. Any waiting day with a temperature lower than `t[i]` gets its first warmer day now, because the days in between were checked earlier and were not warmer. Days with temperature greater than or equal to `t[i]` cannot be resolved today; they remain in the stack with their order preserved. Each index is pushed once and popped at most once, so the total number of loop steps is O(n).\n\n' +
      '**Complexity.** Time O(n). Space O(n) for the stack and the answer array.\n\n' +
      '**Common mistakes.** Using `<=` instead of `<` in the pop condition treats an equal temperature as warmer, which is wrong (“strictly warmer”). Popping without storing the answer for the popped index loses information. Scanning backwards with a nested loop is O(n²) and times out on the large hidden test.\n\n' +
      '**Alternative.** Scanning from right to left while popping indices with temperature less than or equal to today\u2019s works too: the top of the stack is then the nearest warmer day to the right. Both directions are O(n); the left-to-right version above is the standard one.',
    complexity: { time: 'O(n)', space: 'O(n)' },
    hints: [
      'Some days find their answer immediately; others must wait. Which days are still waiting, and in what order do they get resolved?',
      'Keep indices of waiting days in a stack. When a warm day arrives, resolve every waiting day on top of the stack that is colder than today.',
      '1. Create an answer array of zeros and an empty stack of indices.\n2. For each day `i`: while the stack is not empty and `t[top] < t[i]`, set `answer[top] = i - top` and pop.\n3. Push `i` on the stack.\n4. Print the answer array.',
      '```\nanswer = [0] * n; stack = []\nfor i in 0..n-1:\n    while stack not empty and t[stack.top] < t[i]:\n        j = stack.pop()\n        answer[j] = i - j\n    stack.push(i)\nprint answer\n```',
    ],
    tests: [
      { id: 't1', name: 'Example 1', input: '8\n73 74 75 71 69 72 76 73', expectedOutput: '1 1 4 2 1 1 0 0' },
      { id: 't2', name: 'Example 2 (increasing)', input: '5\n30 40 50 60 70', expectedOutput: '1 1 1 1 0' },
      { id: 't3', name: 'All equal', input: '4\n70 70 70 70', expectedOutput: '0 0 0 0', hidden: true },
      { id: 't4', name: 'Single day', input: '1\n55', expectedOutput: '0', hidden: true },
      { id: 't5', name: 'Decreasing with one warm day near the end', input: '6\n80 60 65 70 55 75', expectedOutput: '0 1 1 2 1 0', hidden: true },
      {
        id: 't6',
        name: 'Large sawtooth input',
        input: `100000\n${list(100000, (i) => i % 1000)}`,
        expectedOutput: list(100000, (i) => (i % 1000 === 999 ? 0 : 1)),
        hidden: true,
      },
    ],
  },

  /* ------------------------------------------------------------------ */
  /* 22. Word Break (assessment)                                         */
  /* ------------------------------------------------------------------ */
  {
    id: 'assess-word-break',
    title: 'Word Break',
    difficulty: 'advanced',
    topics: ['dynamic-programming', 'strings'],
    techniques: ['dynamic programming', 'prefix reachability'],
    estimatedMinutes: 30,
    xp: 65,
    assessmentOnly: true,
    statement:
      'Given a string `s` and a dictionary of words, decide whether `s` can be split into a sequence of one or more dictionary words. The same dictionary word may be used several times.\n\nFor example, `leetcode` can be split as `leet` + `code` when both words are in the dictionary, so the answer is `true`.\n\nA greedy scan (take the longest matching word at each position) fails on inputs such as `s = catsandog` with words `cats, dog, sand, and, cat`; reachability DP handles every case.',
    inputFormat: 'Line 1: the string `s` (lowercase letters, no spaces).\nLine 2: `m`, the number of dictionary words.\nNext `m` lines: one dictionary word per line.',
    outputFormat: '`true` if `s` can be split into dictionary words, otherwise `false`.',
    constraints: [
      '1 <= |s| <= 300',
      '1 <= m <= 300',
      'Each word has length 1..20 and contains only lowercase letters',
      'Dictionary words may repeat',
    ],
    examples: [
      { input: 'leetcode\n2\nleet\ncode', output: 'true', explanation: '`leet` + `code` covers the whole string.' },
      { input: 'applepenapple\n2\napple\npen', output: 'true', explanation: '`apple` + `pen` + `apple` works; the word `apple` is reused.' },
    ],
    edgeCases: ['The whole string is one dictionary word', 'No matching first word', 'Words that overlap in length (a, aa, aaa)', 'A long prefix that cannot be finished', 'Repeated use of the same word'],
    starterCode: `#include <iostream>
#include <string>
#include <unordered_set>

int main() {
    std::ios::sync_with_stdio(false);
    std::cin.tie(nullptr);

    std::string s;
    std::cin >> s;
    int m;
    std::cin >> m;
    std::unordered_set<std::string> words;
    for (int i = 0; i < m; ++i) {
        std::string w;
        std::cin >> w;
        words.insert(w);
    }

    // TODO: decide whether s can be segmented into dictionary words.
    std::cout << "false\\n";
    return 0;
}
`,
    solution: `#include <iostream>
#include <string>
#include <unordered_set>
#include <vector>

int main() {
    std::ios::sync_with_stdio(false);
    std::cin.tie(nullptr);

    std::string s;
    std::cin >> s;
    int m;
    std::cin >> m;
    std::unordered_set<std::string> words;
    for (int i = 0; i < m; ++i) {
        std::string w;
        std::cin >> w;
        words.insert(w);
    }

    int n = static_cast<int>(s.size());
    // reachable[i] == true if s[0..i-1] can be split into dictionary words.
    std::vector<char> reachable(n + 1, false);
    reachable[0] = true;

    for (int i = 0; i < n; ++i) {
        if (!reachable[i]) continue;
        for (int j = i + 1; j <= n; ++j) {
            if (reachable[j]) continue;
            if (words.count(s.substr(i, j - i)) > 0) {
                reachable[j] = true;
            }
        }
    }

    std::cout << (reachable[n] ? "true" : "false") << '\\n';
    return 0;
}
`,
    solutionExplanation:
      '**Intuition.** Ask a simpler question: can the prefix of length `i` be split into words? If it can, and the next piece `s[i..j-1]` is a dictionary word, then the prefix of length `j` can be split too. Start with the empty prefix, which is always splittable.\n\n' +
      '**Approach (DP over prefix lengths).** `reachable[0] = true`. For each position `i` that is reachable, try every end position `j > i` and check whether `s.substr(i, j - i)` is in a hash set of the dictionary. If it is, mark `reachable[j] = true`. The answer is `reachable[n]`.\n\n' +
      '**Why it works.** `reachable[i]` is true exactly when there is a sequence of dictionary words that spells the first `i` characters. Every segmentation of a longer prefix ends with some last word starting at a reachable position `i`, so trying all `i` and all end positions `j` discovers every possible segmentation. Marking `reachable[j]` only when `reachable[i]` is true guarantees that each marked position corresponds to a real split.\n\n' +
      '**Complexity.** With `n = |s|`, the two loops try O(n²) substrings. Building each substring costs O(n) and hashing it costs O(n) in the worst case, so a simple bound is O(n³); for `n <= 300` and words of length at most 20, the actual work is small and well under the time limit. Space O(n) for the table plus the dictionary. Limiting `j - i` to the longest dictionary word makes the loops O(n * L).\n\n' +
      '**Common mistakes.** Greedy longest-match fails on `s = abcde` with words `ab`, `abc`, `cde`: taking `abc` leaves `de`, yet `ab` + `cde` works. A pure recursive search without memoisation re-explores the same suffixes many times and can take exponential time on strings like `aaaa...`. Forgetting `reachable[0] = true` makes every input return `false`.\n\n' +
      '**Alternative.** A trie of dictionary words lets you walk forward from each reachable position and stop at the longest word, giving O(n²) worst case without substring allocation. Memoised top-down recursion is equally correct and often shorter to write.',
    complexity: { time: 'O(n^2 * L) with L the longest word (O(n^3) simple bound)', space: 'O(n + total dictionary length)' },
    hints: [
      'Instead of deciding the whole string at once, ask whether each **prefix** can be split.',
      'Let `reachable[i]` mean that `s[0..i-1]` can be split. From every reachable `i`, test every piece `s[i..j-1]` against the dictionary.',
      '1. Put all dictionary words in a hash set.\n2. Set `reachable[0] = true`.\n3. For `i` from 0 to `n - 1`: if `reachable[i]`, then for every `j > i` where `s[i..j-1]` is a word, set `reachable[j] = true`.\n4. Print `true` if `reachable[n]`, else `false`.',
      '```\nreachable[0] = true\nfor i in 0..n-1:\n    if not reachable[i]: continue\n    for j in i+1..n:\n        if s[i..j-1] in dictionary: reachable[j] = true\nprint reachable[n]\n```',
    ],
    tests: [
      { id: 't1', name: 'Example 1', input: 'leetcode\n2\nleet\ncode', expectedOutput: 'true' },
      { id: 't2', name: 'Example 2 (word reused)', input: 'applepenapple\n2\napple\npen', expectedOutput: 'true' },
      { id: 't3', name: 'Greedy-unfriendly negative case', input: 'catsandog\n5\ncats\ndog\nsand\nand\ncat', expectedOutput: 'false', hidden: true },
      { id: 't4', name: 'Overlapping word lengths', input: 'aaaaaaa\n2\naaaa\naaa', expectedOutput: 'true', hidden: true },
      { id: 't5', name: 'No matching word', input: 'a\n1\nb', expectedOutput: 'false', hidden: true },
      { id: 't6', name: 'Long string of one letter', input: `${'a'.repeat(250)}\n2\na\naa`, expectedOutput: 'true', hidden: true },
      { id: 't7', name: 'Long string with an unmatchable last letter', input: `${'a'.repeat(100)}b\n2\na\naa`, expectedOutput: 'false', hidden: true },
    ],
  },
];
