import type { Problem } from '../../types';

/** --- Fixture helpers (deterministic, used by large hidden tests) --- */

function meetingPairs(count: number): [number, number][] {
  const pairs: [number, number][] = [];
  for (let i = 0; i < count; i++) {
    const start = (i * 37) % 1000;
    const end = start + 1 + ((i * 13) % 50);
    pairs.push([start, end]);
  }
  return pairs;
}

function meetingsInput(pairs: [number, number][]): string {
  return `${pairs.length}\n${pairs.map(([s, e]) => `${s} ${e}`).join('\n')}\n`;
}

function maxMeetings(pairs: [number, number][]): number {
  const sorted = [...pairs].sort((a, b) => a[1] - b[1]);
  let lastEnd = -1;
  let taken = 0;
  for (const [start, end] of sorted) {
    if (start >= lastEnd) {
      lastEnd = end;
      taken++;
    }
  }
  return taken;
}

function rangeFixture(): { input: string; expected: string } {
  const n = 100000;
  const a = Array.from({ length: n }, (_, i) => ((i * 37) % 2001) - 1000);
  const prefix: number[] = [0];
  for (let i = 0; i < n; i++) prefix.push(prefix[i]! + a[i]!);
  const queries: [number, number][] = [
    [0, n - 1],
    [123, 4567],
    [n - 1, n - 1],
  ];
  const expected = queries.map(([l, r]) => String(prefix[r + 1]! - prefix[l]!)).join('\n');
  const input = `${n} ${queries.length}\n${a.join(' ')}\n${queries.map(([l, r]) => `${l} ${r}`).join('\n')}\n`;
  return { input, expected };
}

function permutationsOf(values: number[]): string {
  const sorted = [...values].sort((a, b) => a - b);
  const out: string[] = [];
  const cur: number[] = [];
  const used = new Array<boolean>(sorted.length).fill(false);
  const rec = () => {
    if (cur.length === sorted.length) {
      out.push(cur.join(' '));
      return;
    }
    for (let i = 0; i < sorted.length; i++) {
      if (used[i]) continue;
      used[i] = true;
      cur.push(sorted[i]!);
      rec();
      cur.pop();
      used[i] = false;
    }
  };
  rec();
  return out.join('\n');
}

function makeGrid(rows: number, cols: number, seed: number): string[] {
  let state = seed;
  const next = () => {
    state = (state * 1103515245 + 12345) % 2147483648;
    return state;
  };
  const grid: string[][] = [];
  for (let r = 0; r < rows; r++) {
    const row: string[] = [];
    for (let c = 0; c < cols; c++) row.push(next() % 100 < 30 ? '#' : '.');
    grid.push(row);
  }
  grid[0]![0] = 'S';
  grid[rows - 1]![cols - 1] = 'E';
  return grid.map((row) => row.join(''));
}

function gridInput(grid: string[]): string {
  return `${grid.length} ${grid[0]!.length}\n${grid.join('\n')}\n`;
}

function bfsDistance(grid: string[]): number {
  const rows = grid.length;
  const cols = grid[0]!.length;
  let sr = 0, sc = 0, er = 0, ec = 0;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (grid[r]![c] === 'S') { sr = r; sc = c; }
      if (grid[r]![c] === 'E') { er = r; ec = c; }
    }
  }
  const dist = Array.from({ length: rows }, () => new Array<number>(cols).fill(-1));
  const queue: [number, number][] = [[sr, sc]];
  dist[sr]![sc] = 0;
  const dr = [-1, 1, 0, 0];
  const dc = [0, 0, -1, 1];
  for (let head = 0; head < queue.length; head++) {
    const [r, c] = queue[head]!;
    for (let d = 0; d < 4; d++) {
      const nr = r + dr[d]!;
      const nc = c + dc[d]!;
      if (nr < 0 || nr >= rows || nc < 0 || nc >= cols) continue;
      if (grid[nr]![nc] === '#' || dist[nr]![nc] !== -1) continue;
      dist[nr]![nc] = dist[r]![c]! + 1;
      queue.push([nr, nc]);
    }
  }
  return dist[er]![ec]!;
}

function makeString(length: number, seed: number, alphabet: string): string {
  let state = seed;
  const next = () => {
    state = (state * 1103515245 + 12345) % 2147483648;
    return state;
  };
  let out = '';
  for (let i = 0; i < length; i++) out += alphabet[next() % alphabet.length];
  return out;
}

function lcsLength(a: string, b: string): number {
  const dp = Array.from({ length: a.length + 1 }, () => new Array<number>(b.length + 1).fill(0));
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      if (a[i - 1] === b[j - 1]) dp[i]![j] = dp[i - 1]![j - 1]! + 1;
      else dp[i]![j] = Math.max(dp[i - 1]![j]!, dp[i]![j - 1]!);
    }
  }
  return dp[a.length]![b.length]!;
}

const BFS_GRID = makeGrid(6, 7, 42);
const LCS_A = makeString(300, 7, 'abcd');
const LCS_B = makeString(300, 99, 'abcd');

/**
 * Set I (Module 10): greedy, prefix sums, sliding windows,
 * backtracking, breadth-first search and dynamic programming.
 */
export const setIProblems: Problem[] = [
  /* ------------------------------------------------------------------ */
  /* 1. Maximum Number of Meetings                                       */
  /* ------------------------------------------------------------------ */
  {
    id: 'activity-selection',
    title: 'Maximum Number of Meetings',
    difficulty: 'easy',
    topics: ['greedy', 'sorting'],
    techniques: ['sort by end time', 'interval scheduling', 'greedy'],
    estimatedMinutes: 15,
    xp: 30,
    statement:
      'You are given `n` meetings as pairs `start end`. You may attend a meeting only if it does not overlap another meeting you attend. Two meetings that touch at one endpoint fit: `[1, 3]` and `[3, 5]` are both allowed.\n\nFind the largest number of meetings you can attend. Checking every combination is far too slow for 1000 meetings, so make one decision per meeting in a sorted order.\n\nFor example, with meetings `1 3`, `2 4`, `3 5`, `0 6`, taking `1 3` and `3 5` gives `2` meetings, which is the maximum.',
    inputFormat: 'Line 1: `n`.\nNext `n` lines: two integers `start end` per meeting.',
    outputFormat: 'One integer: the maximum number of meetings that can be attended.',
    constraints: ['1 <= n <= 100000', '0 <= start < end <= 1000000000', 'Two meetings fit together when one starts at or after the other ends'],
    examples: [
      { input: '4\n1 3\n2 4\n3 5\n0 6', output: '2', explanation: 'Taking the two shortest early meetings `1 3` and `3 5` leaves room for two; no set of three fits.' },
      { input: '3\n1 2\n3 4\n2 3', output: '3', explanation: 'All three touch at their endpoints: `1 2`, then `2 3`, then `3 4`.' },
    ],
    edgeCases: [
      'n = 1: the single meeting is always taken',
      'Every meeting overlaps every other one: the answer is 1',
      'Meetings that start exactly when another ends must both count',
      'The earliest-starting meeting can block two shorter meetings',
      'Input is not sorted in any way',
    ],
    starterCode: `#include <algorithm>
#include <iostream>
#include <utility>
#include <vector>

int main() {
    int n = 0;
    std::cin >> n;
    std::vector<std::pair<long long, long long>> meetings(n);
    for (int i = 0; i < n; ++i) {
        long long start = 0, end = 0;
        std::cin >> start >> end;
        meetings[i] = {end, start};   // stored as {end, start} so sorting uses the end
    }

    // TODO: sort the meetings by end time, then scan once:
    // take a meeting when its start is >= the end of the last meeting taken.
    int taken = 0;

    std::cout << taken << '\\n';
    return 0;
}`,
    solution: `#include <algorithm>
#include <iostream>
#include <utility>
#include <vector>

int main() {
    std::ios::sync_with_stdio(false);
    std::cin.tie(nullptr);

    int n = 0;
    std::cin >> n;
    std::vector<std::pair<long long, long long>> meetings(n);
    for (int i = 0; i < n; ++i) {
        long long start = 0, end = 0;
        std::cin >> start >> end;
        meetings[i] = {end, start};
    }

    std::sort(meetings.begin(), meetings.end());

    int taken = 0;
    long long lastEnd = -1;
    for (auto [end, start] : meetings) {
        if (start >= lastEnd) {
            lastEnd = end;
            ++taken;
        }
    }

    std::cout << taken << '\\n';
    return 0;
}`,
    solutionExplanation:
      'Sorting the meetings by **end time** and greedily taking every meeting that starts at or after the end of the last one taken is optimal. The reason is an exchange argument: among all meetings that could be attended first, the one that ends earliest leaves at least as much room for the remaining meetings as any other choice. Swapping it in for whatever an optimal solution picked first never makes the rest harder, so a greedy choice is always safe.\n\nStoring each meeting as `{end, start}` lets `std::sort` order by end first, then by start for ties. Scanning once afterwards takes O(n) time, and sorting takes O(n log n), so the total is O(n log n) time and O(n) space. `lastEnd` starts at `-1` because every start is at least 0, so the first meeting is always accepted.\n\nCommon mistakes: sorting by start time instead of end time. With `1 10`, `2 3`, `4 5` sorted by start, the greedy scan would take `1 10` first and stop at 1 meeting instead of 2. Another mistake is using `>` instead of `>=` when comparing `start` with `lastEnd`, which rejects meetings that touch at an endpoint.',
    complexity: { time: 'O(n log n)', space: 'O(n)' },
    hints: [
      'You need an order in which a single greedy choice is safe. Which property of a meeting makes it block the least future time?',
      'Sort the meetings by their end time, from earliest to latest. Then take a meeting whenever its start is at or after the end of the last one you took.',
      'Store each meeting as `{end, start}` so `std::sort` orders by end. Keep `lastEnd = -1`. For each meeting `[end, start]`, if `start >= lastEnd`, set `lastEnd = end` and increment `taken`.',
      '```\nsort meetings by end\nlastEnd = -1, taken = 0\nfor each (end, start):\n  if start >= lastEnd:\n    lastEnd = end\n    taken += 1\nprint taken\n```',
    ],
    tests: [
      { id: 't1', name: 'Example', input: '4\n1 3\n2 4\n3 5\n0 6\n', expectedOutput: '2' },
      { id: 't2', name: 'Touching endpoints', input: '3\n1 2\n3 4\n2 3\n', expectedOutput: '3' },
      {
        id: 't3',
        name: 'All overlap',
        input: '4\n1 10\n2 9\n3 8\n4 7\n',
        expectedOutput: '1',
        hidden: true,
      },
      {
        id: 't4',
        name: 'Single meeting',
        input: '1\n5 9\n',
        expectedOutput: '1',
        hidden: true,
      },
      {
        id: 't5',
        name: 'Many meetings',
        input: meetingsInput(meetingPairs(3000)),
        expectedOutput: String(maxMeetings(meetingPairs(3000))),
        hidden: true,
      },
    ],
  },

  /* ------------------------------------------------------------------ */
  /* 2. Range Sum Queries                                                */
  /* ------------------------------------------------------------------ */
  {
    id: 'range-sum-queries',
    title: 'Range Sum Queries',
    difficulty: 'easy',
    topics: ['prefix-sums', 'big-o'],
    techniques: ['prefix sums', 'O(1) queries'],
    estimatedMinutes: 15,
    xp: 28,
    statement:
      'You are given an array of `n` integers and `q` queries. Each query is a pair `l r` (0-based indexes, inclusive) and asks for the sum `a[l] + a[l + 1] + ... + a[r]`.\n\nBoth `n` and `q` can be 100,000. Summing the range with a loop for every query does up to 10 billion additions, which is too slow. Precompute the prefix sums in one pass so each query becomes one subtraction.\n\nFor `2 -1 4 7 3`, the query `0 2` gives `5`, `1 4` gives `13`, and `2 2` gives `4`.',
    inputFormat: 'Line 1: `n` and `q`.\nLine 2: `n` integers `a[0] ... a[n - 1]`.\nNext `q` lines: two integers `l r` with `0 <= l <= r < n`.',
    outputFormat: 'For each query, one line with the sum of `a[l..r]`.',
    constraints: ['1 <= n, q <= 100000', '-1000000000 <= a[i] <= 1000000000', 'Every range sum fits in a signed 64-bit integer'],
    examples: [
      { input: '5 3\n2 -1 4 7 3\n0 2\n1 4\n2 2', output: '5\n13\n4', explanation: '`2 + (-1) + 4 = 5`; `-1 + 4 + 7 + 3 = 13`; the single element `a[2]` is `4`.' },
      { input: '1 1\n-1000000000\n0 0', output: '-1000000000', explanation: 'A single negative value is returned as it is.' },
    ],
    edgeCases: [
      'l equals r: the answer is the element itself',
      'The whole array is one query',
      'Negative values: the sum can decrease and even be negative',
      'Large values: the total can exceed int',
      'q = 1 with n = 100,000',
    ],
    starterCode: `#include <iostream>
#include <vector>

int main() {
    std::ios::sync_with_stdio(false);
    std::cin.tie(nullptr);

    int n = 0, q = 0;
    std::cin >> n >> q;
    std::vector<long long> a(n);
    for (int i = 0; i < n; ++i) {
        std::cin >> a[i];
    }

    for (int k = 0; k < q; ++k) {
        int l = 0, r = 0;
        std::cin >> l >> r;
        // TODO: replace this O(n) loop with prefix[r + 1] - prefix[l].
        long long sum = 0;
        for (int i = l; i <= r; ++i) {
            sum += a[i];
        }
        std::cout << sum << '\\n';
    }
    return 0;
}`,
    solution: `#include <iostream>
#include <vector>

int main() {
    std::ios::sync_with_stdio(false);
    std::cin.tie(nullptr);

    int n = 0, q = 0;
    std::cin >> n >> q;
    std::vector<long long> a(n);
    for (int i = 0; i < n; ++i) {
        std::cin >> a[i];
    }

    std::vector<long long> prefix(n + 1, 0);
    for (int i = 0; i < n; ++i) {
        prefix[i + 1] = prefix[i] + a[i];
    }

    for (int k = 0; k < q; ++k) {
        int l = 0, r = 0;
        std::cin >> l >> r;
        std::cout << prefix[r + 1] - prefix[l] << '\\n';
    }
    return 0;
}`,
    solutionExplanation:
      'The prefix array has a leading zero: `prefix[0] = 0` and `prefix[i + 1] = prefix[i] + a[i]`, so `prefix[k]` is the sum of the first `k` elements. The sum from index `l` to index `r` inclusive is `prefix[r + 1] - prefix[l]`: everything up to `r` minus everything before `l`.\n\nBuilding the prefix array costs O(n) once. Each query costs O(1), so the total is O(n + q) time and O(n) space. A linear scan per query costs O(n × q), which is 10^10 operations at the limits and would time out.\n\nAll sums use `long long`: with `n = 100 000` values of `10^9`, the prefix array reaches `10^14`, which does not fit in `int`. The extra leading zero is what makes the formula work for `l = 0` without a special case, because `prefix[0]` is 0 and `prefix[r + 1]` always exists for every valid `r`.',
    complexity: { time: 'O(n + q)', space: 'O(n)' },
    hints: [
      'You answer many queries about the same fixed array. Spend one pass on a table that stores the sum of the first `i` elements.',
      'Build `prefix` with a leading zero: `prefix[0] = 0`, `prefix[i + 1] = prefix[i] + a[i]`. Then `a[l..r]` is `prefix[r + 1] - prefix[l]`.',
      'Use `std::vector<long long> prefix(n + 1, 0)`. Read each query and print `prefix[r + 1] - prefix[l]` instead of looping.',
      '```\nprefix[0] = 0\nfor i in 0..n-1: prefix[i+1] = prefix[i] + a[i]\nfor each query (l, r): print prefix[r+1] - prefix[l]\n```',
    ],
    tests: [
      { id: 't1', name: 'Example', input: '5 3\n2 -1 4 7 3\n0 2\n1 4\n2 2\n', expectedOutput: '5\n13\n4' },
      { id: 't2', name: 'Single negative value', input: '1 1\n-1000000000\n0 0\n', expectedOutput: '-1000000000' },
      { id: 't3', name: 'Overlapping queries', input: '4 2\n1 1 1 1\n0 3\n1 2\n', expectedOutput: '4\n2' },
      { id: 't4', name: 'All zeros', input: '3 2\n0 0 0\n0 2\n1 1\n', expectedOutput: '0\n0', hidden: true },
      {
        id: 't5',
        name: 'Large array and queries',
        input: rangeFixture().input,
        expectedOutput: rangeFixture().expected,
        hidden: true,
      },
    ],
  },

  /* ------------------------------------------------------------------ */
  /* 3. Longest Subarray with Sum at Most K                              */
  /* ------------------------------------------------------------------ */
  {
    id: 'longest-subarray-at-most-k',
    title: 'Longest Subarray with Sum at Most K',
    difficulty: 'intermediate',
    topics: ['sliding-window', 'two-pointers'],
    techniques: ['sliding window', 'two pointers'],
    estimatedMinutes: 20,
    xp: 40,
    statement:
      'You are given an array of `n` **non-negative** integers and a limit `k`. Find the length of the longest **contiguous** subarray whose sum is at most `k`. If no such subarray exists, print `0`.\n\nBecause every value is non-negative, adding an element can only increase the window sum and removing the left element can only decrease it. That lets two pointers sweep the array once: keep a window `[left, right]`, add `a[right]`, and while the sum is greater than `k`, move `left` forward and subtract the element that leaves.\n\nFor `1 2 3 4 5` and `k = 10`, the whole array sums to 15, but `1 2 3 4` sums to 10: the answer is `4`.',
    inputFormat: 'Line 1: `n` and `k`.\nLine 2: `n` space-separated non-negative integers `a[0] ... a[n - 1]`.',
    outputFormat: 'One integer: the length of the longest subarray with sum at most `k`.',
    constraints: ['1 <= n <= 100000', '0 <= a[i] <= 1000000000', '0 <= k <= 100000000000000'],
    examples: [
      { input: '5 10\n1 2 3 4 5', output: '4', explanation: '`1 + 2 + 3 + 4 = 10` fits; adding `5` would make `15 > 10`. Length 4.' },
      { input: '5 5\n1 2 3 4 5', output: '2', explanation: '`2 + 3 = 5` has length 2. `1 + 2 + 3 = 6` is too large, and a single element never gives more than 1.' },
    ],
    edgeCases: [
      'k = 0 and the array contains zeros',
      'Every element is larger than k: the answer is 0',
      'All elements are zero: the answer is n',
      'Large values: the window sum can exceed int',
      'The best window starts in the middle of the array',
    ],
    starterCode: `#include <iostream>
#include <vector>

int main() {
    int n = 0;
    long long k = 0;
    std::cin >> n >> k;
    std::vector<long long> a(n);
    for (int i = 0; i < n; ++i) {
        std::cin >> a[i];
    }

    int best = 0;
    int left = 0;
    long long sum = 0;

    // TODO: for each right index, add a[right] to sum.
    // While sum > k, remove a[left] and move left forward.
    // Then update best with right - left + 1.

    std::cout << best << '\\n';
    return 0;
}`,
    solution: `#include <iostream>
#include <vector>

int main() {
    int n = 0;
    long long k = 0;
    std::cin >> n >> k;
    std::vector<long long> a(n);
    for (int i = 0; i < n; ++i) {
        std::cin >> a[i];
    }

    int best = 0;
    int left = 0;
    long long sum = 0;

    for (int right = 0; right < n; ++right) {
        sum += a[right];
        while (sum > k) {
            sum -= a[left];
            ++left;
        }
        if (right - left + 1 > best) {
            best = right - left + 1;
        }
    }

    std::cout << best << '\\n';
    return 0;
}`,
    solutionExplanation:
      'The right pointer sweeps through the array once. After adding `a[right]`, the inner loop removes elements from the left until the window sum is at most `k`. Every value in the array is non-negative, so removing from the left can only decrease the sum and adding on the right can only increase it: once a window is too large, a longer window ending at the same `right` is also too large.\n\nWhen the inner loop stops, the window `[left, right]` is the **longest valid window ending at `right`**. Every shorter window ending there is a subarray of it, so collecting the best over all `right` finds the global answer. The left pointer never moves back and never passes `right + 1`, so all inner iterations together are at most `n`: O(n) time and O(n) space for the input.\n\nIf a value is larger than `k`, the inner loop removes it too, leaving `left = right + 1`, an empty window with sum 0 and length 0; `best` stays at 0 when nothing fits. Because `k` and the sums can reach `10^14`, all sums use `long long`. With negative numbers the shrinking trick is not valid, because removing a negative element would increase the sum.',
    complexity: { time: 'O(n)', space: 'O(n)' },
    hints: [
      'A window grows by adding the element on the right and shrinks by removing the element on the left. When it is too heavy, shrink it.',
      'Keep `left`, `right` and a running `sum`. Add `a[right]`. While `sum > k`, subtract `a[left]` and increment `left`. Then the current window is valid; record its length.',
      'Because all values are non-negative, each element enters the window once and leaves once. Use `long long` for `sum` and `k`, and `int` for the length.',
      '```\nbest = 0, left = 0, sum = 0\nfor right in 0..n-1:\n  sum += a[right]\n  while sum > k:\n    sum -= a[left]; left += 1\n  best = max(best, right - left + 1)\nprint best\n```',
    ],
    tests: [
      { id: 't1', name: 'Example', input: '5 10\n1 2 3 4 5\n', expectedOutput: '4' },
      { id: 't2', name: 'Smaller limit', input: '5 5\n1 2 3 4 5\n', expectedOutput: '2' },
      { id: 't3', name: 'Zeros with limit zero', input: '6 0\n0 0 3 0 0 1\n', expectedOutput: '2' },
      { id: 't4', name: 'Leading value too large', input: '4 7\n8 1 1 1\n', expectedOutput: '3', hidden: true },
      { id: 't5', name: 'All zeros', input: '3 0\n0 0 0\n', expectedOutput: '3', hidden: true },
      {
        id: 't6',
        name: 'Large array of ones',
        input: '100000 50000\n' + Array.from({ length: 100000 }, () => '1').join(' ') + '\n',
        expectedOutput: '50000',
        hidden: true,
      },
    ],
  },

  /* ------------------------------------------------------------------ */
  /* 4. All Permutations in Lexicographic Order                          */
  /* ------------------------------------------------------------------ */
  {
    id: 'print-all-permutations',
    title: 'All Permutations in Lexicographic Order',
    difficulty: 'intermediate',
    topics: ['backtracking', 'recursion'],
    techniques: ['backtracking', 'sort then DFS'],
    estimatedMinutes: 25,
    xp: 45,
    statement:
      'You are given `n` **distinct** integers. Print every permutation of these `n` values, in lexicographic (increasing) order, one permutation per line with values separated by single spaces.\n\nThe input values may arrive in any order, so sort them first. For each position of the current permutation, try the unused values from smallest to largest, recurse, then undo the choice before trying the next value. That "choose, explore, un-choose" pattern is backtracking.\n\nFor `1 2 3` the output is the six lines `1 2 3`, `1 3 2`, `2 1 3`, `2 3 1`, `3 1 2`, `3 2 1`. `1 <= n <= 7`, so the largest output is `7! = 5040` lines.',
    inputFormat: 'Line 1: `n`.\nLine 2: `n` distinct integers in any order.',
    outputFormat: '`n!` lines. Each line holds one permutation: the `n` values separated by single spaces, with no trailing space.',
    constraints: ['1 <= n <= 7', '-1000000000 <= values[i] <= 1000000000', 'All values are distinct'],
    examples: [
      { input: '3\n1 2 3', output: '1 2 3\n1 3 2\n2 1 3\n2 3 1\n3 1 2\n3 2 1', explanation: 'All six orders of three values, from smallest first value to largest.' },
      { input: '2\n2 1', output: '1 2\n2 1', explanation: 'The input is sorted first, so `1 2` comes before `2 1`.' },
    ],
    edgeCases: [
      'n = 1: the single value is printed once',
      'The input is not sorted',
      'Negative values and values with several digits',
      'The output is large: print efficiently',
      'Distinct values only, so no duplicate lines',
    ],
    starterCode: `#include <algorithm>
#include <iostream>
#include <vector>

void permute(std::vector<long long>& cur, std::vector<bool>& used,
             const std::vector<long long>& values) {
    if (cur.size() == values.size()) {
        for (size_t i = 0; i < cur.size(); ++i) {
            if (i > 0) std::cout << ' ';
            std::cout << cur[i];
        }
        std::cout << '\\n';
        return;
    }

    // TODO: for each index i, if values[i] is not used:
    // mark it used, push values[i] onto cur, recurse, then undo both.
}

int main() {
    int n = 0;
    std::cin >> n;
    std::vector<long long> values(n);
    for (int i = 0; i < n; ++i) {
        std::cin >> values[i];
    }

    // TODO: sort the values so the output is in lexicographic order.
    std::vector<long long> cur;
    std::vector<bool> used(n, false);
    permute(cur, used, values);
    return 0;
}`,
    solution: `#include <algorithm>
#include <iostream>
#include <vector>

void permute(std::vector<long long>& cur, std::vector<bool>& used,
             const std::vector<long long>& values) {
    if (cur.size() == values.size()) {
        for (size_t i = 0; i < cur.size(); ++i) {
            if (i > 0) std::cout << ' ';
            std::cout << cur[i];
        }
        std::cout << '\\n';
        return;
    }
    for (size_t i = 0; i < values.size(); ++i) {
        if (used[i]) continue;
        used[i] = true;
        cur.push_back(values[i]);
        permute(cur, used, values);
        cur.pop_back();
        used[i] = false;
    }
}

int main() {
    std::ios::sync_with_stdio(false);
    std::cin.tie(nullptr);

    int n = 0;
    std::cin >> n;
    std::vector<long long> values(n);
    for (int i = 0; i < n; ++i) {
        std::cin >> values[i];
    }

    std::sort(values.begin(), values.end());
    std::vector<long long> cur;
    std::vector<bool> used(n, false);
    permute(cur, used, values);
    return 0;
}`,
    solutionExplanation:
      'After sorting the values, the recursive function builds a permutation from left to right. At each level it tries every value that is not yet in `cur`, in increasing order. Marking `used[i] = true`, pushing the value and recursing explores that branch; popping and resetting `used[i] = false` restores the state exactly before trying the next value. Because the values are tried in sorted order at every level, the permutations come out in lexicographic order.\n\nThe recursion tree is the permutation tree: it has `n!` leaves, one per permutation, and each leaf costs O(n) to print. The total time is O(n × n!), which is unavoidable because the output itself has that many characters. The working space is O(n) for `cur` and `used`, on top of O(n) recursion depth.\n\n`std::next_permutation` from `<algorithm>` produces the same output in a loop over a sorted vector and is a good alternative to remember; the backtracking version shows the general pattern that also handles subsets, combinations and constraints. Common mistakes: forgetting to sort the input first, forgetting the `pop_back`, or printing a trailing space after the last value.',
    complexity: { time: 'O(n * n!)', space: 'O(n)' },
    hints: [
      'Build the permutation one position at a time. At each position, which values can go there?',
      'Keep a `cur` list and a `used` array. Try each unused value in increasing order, mark it, recurse, then undo before the next value.',
      'Sort the input first. In the recursive function, stop when `cur.size() == values.size()` and print `cur`. Otherwise loop over indexes `i`, skip used ones, and do: mark used, push, recurse, pop, unmark.',
      '```\nsort values\nfunction permute(cur, used):\n  if cur.size == n: print cur; return\n  for i in 0..n-1:\n    if used[i]: continue\n    used[i] = true; cur.push(values[i])\n    permute(cur, used)\n    cur.pop(); used[i] = false\n```',
    ],
    tests: [
      { id: 't1', name: 'Example', input: '3\n1 2 3\n', expectedOutput: permutationsOf([1, 2, 3]) },
      { id: 't2', name: 'Unsorted input', input: '2\n2 1\n', expectedOutput: permutationsOf([2, 1]) },
      { id: 't3', name: 'Single value', input: '1\n5\n', expectedOutput: permutationsOf([5]), hidden: true },
      { id: 't4', name: 'Four values', input: '4\n1 2 3 4\n', expectedOutput: permutationsOf([1, 2, 3, 4]), hidden: true },
      { id: 't5', name: 'Unsorted with negatives', input: '3\n-1 10 2\n', expectedOutput: permutationsOf([-1, 10, 2]), hidden: true },
    ],
  },

  /* ------------------------------------------------------------------ */
  /* 5. Shortest Path in a Grid                                          */
  /* ------------------------------------------------------------------ */
  {
    id: 'grid-shortest-path',
    title: 'Shortest Path in a Grid',
    difficulty: 'intermediate',
    topics: ['bfs-dfs', 'graphs'],
    techniques: ['BFS', 'queue', 'grid'],
    estimatedMinutes: 25,
    xp: 45,
    statement:
      'You are given a grid with `r` rows and `c` columns. Each cell is `.` (open), `#` (wall), `S` (start) or `E` (end). From a cell you may move one step up, down, left or right, but never into a wall or outside the grid.\n\nFind the minimum number of steps needed to reach `E` from `S`, or `-1` if it is impossible. Every move costs the same, so a breadth-first search explores cells in order of distance and finds the shortest route.\n\nFor\n\n```\nS..\n.#.\n..E\n```\n\none shortest route is `down, down, right, right`: `4` steps. For\n\n```\nS#\n#E\n```\n\nthe end is walled off, so the answer is `-1`.',
    inputFormat: 'Line 1: `r` and `c`.\nNext `r` lines: each a string of `c` characters from `.`, `#`, `S` and `E`.',
    outputFormat: 'One integer: the minimum number of steps from `S` to `E`, or `-1` if `E` cannot be reached.',
    constraints: ['1 <= r, c <= 500', 'Exactly one `S` and exactly one `E` exist', 'Each grid line contains only `.`, `#`, `S` and `E`'],
    examples: [
      { input: '3 3\nS..\n.#.\n..E', output: '4', explanation: 'Go down twice, then right twice: 4 steps. Both shortest routes have length 4.' },
      { input: '2 2\nS#\n#E', output: '-1', explanation: 'Every neighbour of `S` is outside the grid or a wall, so `E` cannot be reached.' },
    ],
    edgeCases: [
      'The start is already next to the end: 1 step',
      'The end is completely enclosed by walls: -1',
      'The grid has a single cell containing `S` (no `E`): the distance stays -1',
      'Long winding corridors with many dead ends',
      'Large grids of 500 by 500 cells',
    ],
    starterCode: `#include <iostream>
#include <queue>
#include <string>
#include <vector>

int main() {
    int r = 0, c = 0;
    std::cin >> r >> c;
    std::vector<std::string> grid(r);
    for (int i = 0; i < r; ++i) {
        std::cin >> grid[i];
    }

    int sr = 0, sc = 0, er = 0, ec = 0;
    for (int i = 0; i < r; ++i) {
        for (int j = 0; j < c; ++j) {
            if (grid[i][j] == 'S') { sr = i; sc = j; }
            if (grid[i][j] == 'E') { er = i; ec = j; }
        }
    }

    std::vector<std::vector<int>> dist(r, std::vector<int>(c, -1));
    std::queue<std::pair<int, int>> q;

    // TODO: breadth-first search from (sr, sc), recording distances in dist.

    std::cout << dist[er][ec] << '\\n';
    return 0;
}`,
    solution: `#include <iostream>
#include <queue>
#include <string>
#include <vector>

int main() {
    std::ios::sync_with_stdio(false);
    std::cin.tie(nullptr);

    int r = 0, c = 0;
    std::cin >> r >> c;
    std::vector<std::string> grid(r);
    for (int i = 0; i < r; ++i) {
        std::cin >> grid[i];
    }

    int sr = 0, sc = 0, er = 0, ec = 0;
    for (int i = 0; i < r; ++i) {
        for (int j = 0; j < c; ++j) {
            if (grid[i][j] == 'S') { sr = i; sc = j; }
            if (grid[i][j] == 'E') { er = i; ec = j; }
        }
    }

    std::vector<std::vector<int>> dist(r, std::vector<int>(c, -1));
    std::queue<std::pair<int, int>> q;
    dist[sr][sc] = 0;
    q.push({sr, sc});

    int dr[] = {-1, 1, 0, 0};
    int dc[] = {0, 0, -1, 1};

    while (!q.empty()) {
        auto [row, col] = q.front();
        q.pop();
        for (int d = 0; d < 4; ++d) {
            int nr = row + dr[d];
            int nc = col + dc[d];
            if (nr < 0 || nr >= r || nc < 0 || nc >= c) continue;
            if (grid[nr][nc] == '#' || dist[nr][nc] != -1) continue;
            dist[nr][nc] = dist[row][col] + 1;
            q.push({nr, nc});
        }
    }

    std::cout << dist[er][ec] << '\\n';
    return 0;
}`,
    solutionExplanation:
      'Breadth-first search visits cells in non-decreasing order of their distance from the start, so the first time a cell is discovered, the recorded distance is the shortest possible path to it. `dist` starts at `-1` everywhere, which marks unvisited cells and is also the correct output when `E` cannot be reached.\n\nEach cell is pushed into the queue at most once, because its distance is set before pushing and the `dist != -1` check skips it afterwards. Each popped cell checks four neighbours, so the time is O(r × c) and the space is O(r × c) for the grid, the distance table and the queue.\n\nA depth-first search would also eventually reach `E`, but the first route it finds can be much longer than the shortest one. A common mistake is recording the distance when popping a cell and updating it later: mark the cell at push time instead. Another is comparing only `nr < r && nc < c` and forgetting negatives, which reads `grid[-1]` and gives undefined behaviour. When `S` and `E` are adjacent the distance is 1; a 1 by 1 grid holding only `S` prints `-1` because `dist[er][ec]` stays `-1`.',
    complexity: { time: 'O(r * c)', space: 'O(r * c)' },
    hints: [
      'Every move costs one step, so explore outward from the start one step at a time: cells at distance 1, then distance 2, and so on.',
      'Use a `std::queue` of `(row, col)` pairs and a `dist` table filled with `-1`. Set the start cell to 0 and push it. When you pop a cell, try its four neighbours.',
      'A neighbour can be pushed when it is inside the grid, is not a wall and `dist[nr][nc] == -1`. Set `dist[nr][nc] = dist[row][col] + 1` when you push it, not when you pop it.',
      '```\ndist[sr][sc] = 0; push (sr, sc)\nwhile queue not empty:\n  (row, col) = pop front\n  for each neighbour (nr, nc):\n    if inside grid and grid[nr][nc] != \'#\' and dist[nr][nc] == -1:\n      dist[nr][nc] = dist[row][col] + 1\n      push (nr, nc)\nprint dist[er][ec]\n```',
    ],
    tests: [
      { id: 't1', name: 'Example grid', input: '3 3\nS..\n.#.\n..E\n', expectedOutput: '4' },
      { id: 't2', name: 'Unreachable', input: '2 2\nS#\n#E\n', expectedOutput: '-1' },
      { id: 't3', name: 'Next to each other', input: '1 2\nSE\n', expectedOutput: '1' },
      { id: 't4', name: 'Central block', input: '4 4\nS...\n.##.\n.##.\n...E\n', expectedOutput: '6', hidden: true },
      { id: 't5', name: 'Winding path', input: '3 5\nS#...\n.#.#.\n...#E\n', expectedOutput: '10', hidden: true },
      { id: 't6', name: 'Generated 6 x 7 grid', input: gridInput(BFS_GRID), expectedOutput: String(bfsDistance(BFS_GRID)), hidden: true },
    ],
  },

  /* ------------------------------------------------------------------ */
  /* 6. Longest Common Subsequence                                       */
  /* ------------------------------------------------------------------ */
  {
    id: 'longest-common-subsequence',
    title: 'Longest Common Subsequence',
    difficulty: 'advanced',
    topics: ['dynamic-programming'],
    techniques: ['2D DP', 'bottom-up'],
    estimatedMinutes: 30,
    xp: 70,
    statement:
      'You are given two strings `a` and `b` of lowercase letters. A **subsequence** keeps the order of the letters but may skip some: `ace` is a subsequence of `abcde`, and so is `abcde` itself.\n\nFind the length of the longest sequence of letters that is a subsequence of **both** strings. A common subsequence does not have to be contiguous, and there may be several of the same length; only the length matters.\n\nFor `abcde` and `ace` the longest common subsequence is `ace`, length `3`. For `abc` and `def` it is length `0`.\n\nCheck every subsequence is exponential, and a recursive solution without memory repeats the same subproblems again and again. Define `dp[i][j]` as the answer for the first `i` letters of `a` and the first `j` letters of `b`, and fill the table bottom-up.',
    inputFormat: 'Line 1: string `a`.\nLine 2: string `b`.\nEach string is 1 to 1000 lowercase letters with no spaces.',
    outputFormat: 'One integer: the length of the longest common subsequence.',
    constraints: ['1 <= a.length, b.length <= 1000', 'Both strings contain only lowercase letters `a` to `z`', 'No spaces or empty strings'],
    examples: [
      { input: 'abcde\nace', output: '3', explanation: '`ace` appears in order in both strings, and no common subsequence has length 4.' },
      { input: 'abc\ndef', output: '0', explanation: 'The strings share no letter at all.' },
    ],
    edgeCases: [
      'No letters in common: 0',
      'One string is a subsequence of the other',
      'Repeated letters, such as `aaaa` and `aa`',
      'Strings of length 1',
      'Both strings of length 1000: needs O(n * m) time, not exponential',
    ],
    starterCode: `#include <iostream>
#include <string>
#include <vector>

int main() {
    std::string a, b;
    std::cin >> a >> b;
    int n = static_cast<int>(a.size());
    int m = static_cast<int>(b.size());

    // dp[i][j] = LCS length of the first i letters of a and the first j letters of b.
    std::vector<std::vector<int>> dp(n + 1, std::vector<int>(m + 1, 0));

    // TODO: fill dp for i = 1..n and j = 1..m.
    // If a[i - 1] == b[j - 1]: dp[i][j] = dp[i - 1][j - 1] + 1
    // Otherwise: dp[i][j] = max(dp[i - 1][j], dp[i][j - 1])

    std::cout << dp[n][m] << '\\n';
    return 0;
}`,
    solution: `#include <iostream>
#include <string>
#include <vector>

int main() {
    std::ios::sync_with_stdio(false);
    std::cin.tie(nullptr);

    std::string a, b;
    std::cin >> a >> b;
    int n = static_cast<int>(a.size());
    int m = static_cast<int>(b.size());

    std::vector<std::vector<int>> dp(n + 1, std::vector<int>(m + 1, 0));
    for (int i = 1; i <= n; ++i) {
        for (int j = 1; j <= m; ++j) {
            if (a[i - 1] == b[j - 1]) {
                dp[i][j] = dp[i - 1][j - 1] + 1;
            } else {
                dp[i][j] = std::max(dp[i - 1][j], dp[i][j - 1]);
            }
        }
    }

    std::cout << dp[n][m] << '\\n';
    return 0;
}`,
    solutionExplanation:
      '`dp[i][j]` is the length of the longest common subsequence of the first `i` letters of `a` and the first `j` letters of `b`. Row 0 and column 0 are 0, because one of the strings is empty. For `i, j >= 1` there are two cases:\n\n- If `a[i - 1] == b[j - 1]`, those two last letters can be matched together, and the best answer is `dp[i - 1][j - 1] + 1`. Matching them is never worse than skipping them: if some optimal solution did not use this pair, it can be extended with it.\n- Otherwise the last letters differ, and at least one of them is not used in any common subsequence. Taking the better of `dp[i - 1][j]` (skip `a[i - 1]`) and `dp[i][j - 1]` (skip `b[j - 1]`) covers all possibilities.\n\nThe table has `(n + 1) × (m + 1)` cells and each is filled from cells that are already computed (above, left and diagonal), so O(n × m) time and O(n × m) space. At length 1000 that is about one million operations, far better than the 2^1000 of naive recursion.\n\nSpace can be reduced to O(m) by keeping only the previous row, because `dp[i][j]` only needs row `i - 1` and the current row. A common mistake is writing `dp[i - 1][j - 1] + 1` only in the equal case and forgetting the maximum in the unequal case, or indexing the strings at `i` and `j` instead of `i - 1` and `j - 1`.',
    complexity: { time: 'O(n * m)', space: 'O(n * m)' },
    hints: [
      'Compare the strings from the end, or fill a table for every pair of prefixes. State in words what `dp[i][j]` means before writing the loop.',
      'If the last letters match, they can be part of the answer: take the diagonal value plus one. If they do not match, drop one of them: take the larger of the value above and the value to the left.',
      'Initialise the table with zeros. Loop `i` from 1 to `n` and `j` from 1 to `m`. Compare `a[i - 1]` with `b[j - 1]` (the index shift is because row and column 0 are for empty prefixes).',
      '```\ndp = zeros(n+1, m+1)\nfor i in 1..n:\n  for j in 1..m:\n    if a[i-1] == b[j-1]: dp[i][j] = dp[i-1][j-1] + 1\n    else: dp[i][j] = max(dp[i-1][j], dp[i][j-1])\nprint dp[n][m]\n```',
    ],
    tests: [
      { id: 't1', name: 'Example', input: 'abcde\nace\n', expectedOutput: '3' },
      { id: 't2', name: 'No common letters', input: 'abc\ndef\n', expectedOutput: '0' },
      { id: 't3', name: 'Single equal letters', input: 'a\na\n', expectedOutput: '1', hidden: true },
      { id: 't4', name: 'Repeated letters', input: 'aaaa\naa\n', expectedOutput: '2', hidden: true },
      { id: 't5', name: 'Classic mixed strings', input: 'abcbdab\nbdcaba\n', expectedOutput: '4', hidden: true },
      {
        id: 't6',
        name: 'Random 300-letter strings',
        input: `${LCS_A}\n${LCS_B}\n`,
        expectedOutput: String(lcsLength(LCS_A, LCS_B)),
        hidden: true,
      },
    ],
  },
];
