import type { Lesson } from '../../types';

/* ------------------------------------------------------------------ */
/* Test input builders for the larger performance cases               */
/* ------------------------------------------------------------------ */

/** "1 2 3 ... n" on one line (no count). */
function ascendingList(n: number): string {
  const out: string[] = [];
  for (let i = 1; i <= n; i++) out.push(String(i));
  return out.join(' ');
}

/** `count` consecutive integers starting at `start`, on one line. */
function listFrom(start: number, count: number): string {
  const out: string[] = [];
  for (let i = 0; i < count; i++) out.push(String(start + i));
  return out.join(' ');
}

/**
 * n = 200000, 5000 full-range queries: prefix sums answer each in O(1).
 * The query count is kept at 5000 so the output (about 60 KB) stays well
 * below the runner's 256 KB stdout cap.
 */
function rangeQueryCase(): { input: string; expectedOutput: string } {
  const values: string[] = [];
  for (let i = 1; i <= 200000; i++) values.push(String(i));
  const queries: string[] = [];
  for (let q = 0; q < 5000; q++) queries.push('1 200000');
  const sum = (200000 * 200001) / 2;
  return {
    input: `200000 5000\n${values.join(' ')}\n${queries.join('\n')}\n`,
    expectedOutput: Array.from({ length: 5000 }, () => String(sum)).join('\n'),
  };
}

/**
 * Module 12: Technical Assessment Preparation.
 * Prerequisites: Modules 1–6 (collections, memory, classes). The patterns here
 * reuse std::vector, std::string and std::unordered_set/map from those modules.
 */
export const module12Lessons: Lesson[] = [
  /* ================================================================== */
  /* 12.1 Decoding unfamiliar problems                                  */
  /* ================================================================== */
  {
    id: 'm12-decoding-problems',
    moduleId: 'm12',
    title: 'Decoding unfamiliar problems',
    subtitle: 'Turn a wall of text into inputs, outputs, constraints and a plan.',
    estimatedMinutes: 22,
    xp: 100,
    objectives: [
      'Extract inputs, outputs, constraints and examples from any problem statement',
      'Use the constraints to estimate the complexity you need',
      'Trace examples by hand to find the hidden rules',
      'Write a skeleton that reads the input and prints the output before solving',
    ],
    concepts: ['problem-decomposition', 'assessment-strategy'],
    steps: [
      {
        id: 'm12-decoding-problems-hook',
        kind: 'hook',
        title: 'The spec you have never seen',
        body: 'You are handed a page of text about a tournament: sizes, scores, tie-breaks, a guarantee that no fixture repeats, and a question about pairs. Under time pressure, the instinct is to start typing loops and hope the structure appears.\n\nExperienced candidates do something slower first. They rewrite the page into four small boxes.',
        question: 'Before writing any code, what four things about the problem do you want written on one line each?',
      },
      {
        id: 'm12-decoding-problems-concept-1',
        kind: 'concept',
        title: 'Four boxes: input, output, constraints, examples',
        body: 'Every programming problem hides the same four facts:\n\n- **Input**: how many lines, what type, what order, any special format.\n- **Output**: exactly what to print, with what spacing and capitalisation.\n- **Constraints**: the largest sizes and value ranges.\n- **Examples**: at least one input with the expected output.\n\nWrite them as comments before the algorithm. The comments tell you what the program must read and print, so the rest of the work becomes local: fill in the middle.',
        code: `#include <iostream>
#include <vector>

int main() {
    int n = 0;
    std::cin >> n;                    // INPUT: how many values
    std::vector<int> a(n);
    for (int& x : a) std::cin >> x;   // INPUT: the values

    long long answer = 0;             // OUTPUT: one number, one line
    // CONSTRAINTS: n up to 200000, values up to 10^9 -> need O(n log n) or better, long long sums
    // EXAMPLES: check by hand before coding

    std::cout << answer << '\\n';
    return 0;
}`,
        caption: 'A skeleton like this, written before the algorithm, separates reading from solving.',
        callout: {
          tone: 'tip',
          title: 'One sentence restatement',
          body: 'Finish this sentence in your notes: "Given ____, print ____." If you cannot fill the blanks, re-read the statement before typing.',
        },
      },
      {
        id: 'm12-decoding-problems-concept-2',
        kind: 'concept',
        title: 'Constraints choose the algorithm',
        body: 'The constraints tell you how much work is allowed. A safe estimate for judged C++ is about **10^8 simple operations per second**. Multiply your candidate complexity by the largest input size and compare:\n\n- `n <= 20`: exponential `O(2^n)` may pass.\n- `n <= 5,000`: `O(n^2)` is about 25 million steps, which is usually fine.\n- `n <= 200,000`: aim for `O(n log n)` or `O(n)`. `O(n^2)` is about 4 × 10^10 steps, which is too slow.\n- `n <= 10,000,000`: only `O(n)` with simple operations.\n\nWhen the answer is a sum of many large values, use `long long`. With `n = 200000` and values near 10^9 the total can exceed 2 × 10^14.',
        code: `#include <iostream>

int main() {
    long long n = 200000;

    // An O(n^2) double loop would do about 4 * 10^10 steps: far too slow.
    // An O(n) loop does 200000 steps: instant.
    long long steps = 0;
    for (long long i = 0; i < n; ++i) {
        ++steps;
    }
    std::cout << steps << '\\n';   // 200000
    return 0;
}`,
        caption: 'Count the innermost operation, not the lines of code.',
        callout: {
          tone: 'warning',
          title: 'Integer overflow is a constraint in disguise',
          body: 'If a single value fits in `int` but a sum or product of many values does not, choose `long long` for the accumulator and for any intermediate product such as `a[i] * n`.',
        },
      },
      {
        id: 'm12-decoding-problems-concept-3',
        kind: 'concept',
        title: 'Examples reveal the hidden rules',
        body: 'The worked example is part of the specification. Walk through it by hand and write down every rule you had to use: is a pair `i < j` or `i != j`? Are equal values allowed? Is the ordering strict or not?\n\nThen name the edge cases the example does not show: a single element, all equal values, negative numbers, the largest possible input. A short function whose name states the task keeps the plan visible while you write the loops.',
        code: `#include <iostream>
#include <vector>

// Task: count pairs i < j with a[i] + a[j] == target.
// Input:  n, target, then n integers.
// Output: one integer.
long long countPairs(const std::vector<long long>& a, long long target) {
    long long count = 0;
    for (std::size_t i = 0; i < a.size(); ++i) {
        for (std::size_t j = i + 1; j < a.size(); ++j) {
            if (a[i] + a[j] == target) {
                ++count;
            }
        }
    }
    return count;
}

int main() {
    int n = 0;
    long long target = 0;
    std::cin >> n >> target;
    std::vector<long long> a(n);
    for (long long& x : a) std::cin >> x;
    std::cout << countPairs(a, target) << '\\n';
    return 0;
}`,
        caption: 'The function name states the task; the loops state the plan.',
        callout: {
          tone: 'insight',
          title: 'Say the plan out loud',
          body: 'If you can explain the plan in two sentences before typing, the code becomes mechanical. If you cannot, you are still decoding the problem. Keep reading and do not start coding.',
        },
      },
      {
        id: 'm12-decoding-problems-demo-1',
        kind: 'demo',
        title: 'Trace the pair-counting example',
        body: 'For the task above with target `5` and the array `{1, 2, 3, 4}`, click each cell to see its index. List every pair with `i < j` and check whether `a[i] + a[j] == 5`. Which two index pairs work?',
        demo: { widget: 'arrayIndex', values: [1, 2, 3, 4] },
      },
      {
        id: 'm12-decoding-problems-predict-1',
        kind: 'predict',
        title: 'Predict what is printed',
        prompt: 'The task counts pairs `i < j` with `a[i] + a[j] == 5`. What does the program print?',
        code: `#include <iostream>
#include <vector>

int main() {
    std::vector<int> a = {1, 2, 3, 4};
    int count = 0;
    for (int i = 0; i < 4; ++i) {
        for (int j = i + 1; j < 4; ++j) {
            if (a[i] + a[j] == 5) {
                ++count;
            }
        }
    }
    std::cout << count << '\\n';
    return 0;
}`,
        options: ['2', '3', '4', '1'],
        correctIndex: 0,
        explanation: '`j` starts at `i + 1`, so each unordered pair is checked once. The pairs that sum to 5 are `(a[0], a[3]) = 1 + 4` and `(a[1], a[2]) = 2 + 3`. The count is `2`.',
        optionFeedback: {
          1: 'You probably included a pair that does not sum to 5. Check each one: `1+2=3`, `1+3=4`, `1+4=5`, `2+3=5`, `2+4=6`, `3+4=7`.',
          2: 'You counted ordered pairs. `(1, 4)` and `(4, 1)` are the same pair here because `j` starts at `i + 1`, so only one order is visited.',
          3: 'You stopped after finding the first pair. There are two: `1 + 4` and `2 + 3`.',
        },
      },
      {
        id: 'm12-decoding-problems-guided-1',
        kind: 'guided',
        title: 'Guided practice: longest increasing run',
        prompt: 'The program reads `n` and then `n` integers. Complete the loop so it prints the length of the **longest strictly increasing contiguous run**: the longest block of neighbouring elements where each one is greater than the one before it.\n\nFor example, `1 2 3 2 4` has the run `1 2 3` of length 3, and the run `2 4` of length 2, so the answer is `3`. A single element is a run of length 1, and equal neighbours do not extend a run.',
        starterCode: `#include <iostream>
#include <vector>

int main() {
    int n = 0;
    std::cin >> n;
    std::vector<long long> a(n);
    for (long long& x : a) std::cin >> x;

    int best = 1;
    int run = 1;

    // TODO: loop from index 1 to n - 1.
    // If a[i] > a[i - 1], the run grows; otherwise it restarts at 1.
    // Update best whenever run is larger.

    std::cout << best << '\\n';
    return 0;
}`,
        solution: `#include <iostream>
#include <vector>

int main() {
    int n = 0;
    std::cin >> n;
    std::vector<long long> a(n);
    for (long long& x : a) std::cin >> x;

    int best = 1;
    int run = 1;
    for (int i = 1; i < n; ++i) {
        if (a[i] > a[i - 1]) {
            ++run;
        } else {
            run = 1;
        }
        if (run > best) {
            best = run;
        }
    }

    std::cout << best << '\\n';
    return 0;
}`,
        hints: [
          'A run either continues from the previous element or restarts at the current element. You only need to compare `a[i]` with `a[i - 1]`.',
          'Start `run` and `best` at `1`: even a single element is a run, and `n` is at least 1. For each `i` from `1` to `n - 1`, update `run` first, then `best`.',
          'If `a[i] > a[i - 1]` do `++run`, else set `run = 1`. Then `if (run > best) best = run;`.',
          '```\nbest = 1, run = 1\nfor i in 1..n-1:\n  if a[i] > a[i-1]: run++\n  else: run = 1\n  best = max(best, run)\n```',
        ],
        explanation: 'The loop keeps one fact true after each iteration: `run` is the length of the increasing run that ends at index `i`. Extending or restarting it takes one comparison, so the whole pass is O(n) time and O(1) extra space.\n\nStarting from index 1 avoids a special case for the first element. Equal neighbours (`a[i] == a[i - 1]`) go to the `else` branch because the run must be **strictly** increasing; using `>=` would wrongly extend runs over equal values.',
        tests: [
          { id: 't1', name: 'Example', input: '5\n1 2 3 2 4\n', expectedOutput: '3' },
          { id: 't2', name: 'Strictly decreasing', input: '4\n9 8 7 6\n', expectedOutput: '1' },
          { id: 't3', name: 'Single element', input: '1\n5\n', expectedOutput: '1' },
          { id: 't4', name: 'Run at the end', input: '6\n1 2 1 2 3 4\n', expectedOutput: '4', hidden: true },
          { id: 't5', name: 'Run in the middle', input: '8\n5 5 6 7 1 2 3 4\n', expectedOutput: '4', hidden: true },
          { id: 't6', name: 'All equal', input: '4\n2 2 2 2\n', expectedOutput: '1', hidden: true },
        ],
        xp: 20,
      },
      {
        id: 'm12-decoding-problems-challenge-1',
        kind: 'challenge',
        title: 'Challenge: count inversions',
        prompt: 'Read `n` (`1 <= n <= 2000`) and then `n` integers. Count the **inversions**: pairs of positions `i < j` where `a[i] > a[j]` (a bigger value appears before a smaller one).\n\nPrint the count on one line. Because `n` is at most 2000, an `O(n^2)` pair check is fast enough; the constraints tell you brute force is allowed. Use `long long` for the count so the habit is right from the start.\n\nFor example, `3 1 2 5 4` has the inversions `(3, 1)`, `(3, 2)` and `(5, 4)`, so the answer is `3`. Equal values are never inversions.',
        starterCode: `#include <iostream>
#include <vector>

int main() {
    int n = 0;
    std::cin >> n;
    std::vector<long long> a(n);
    for (long long& x : a) std::cin >> x;

    long long inversions = 0;
    // TODO: check every pair i < j and increment inversions when a[i] > a[j].

    std::cout << inversions << '\\n';
    return 0;
}`,
        solution: `#include <iostream>
#include <vector>

int main() {
    int n = 0;
    std::cin >> n;
    std::vector<long long> a(n);
    for (long long& x : a) std::cin >> x;

    long long inversions = 0;
    for (int i = 0; i < n; ++i) {
        for (int j = i + 1; j < n; ++j) {
            if (a[i] > a[j]) {
                ++inversions;
            }
        }
    }

    std::cout << inversions << '\\n';
    return 0;
}`,
        hints: [
          'You need every pair of positions. Which pair of loops visits each unordered pair exactly once?',
          'Outer loop `i` from `0` to `n - 1`, inner loop `j` from `i + 1` to `n - 1`. Count when `a[i] > a[j]`.',
          'Use `long long` for `inversions`. With `n = 2000` the maximum is `2000 * 1999 / 2 = 1999000`, which fits in `int`, but `long long` is the safe habit and costs nothing.',
          '```\ninversions = 0\nfor i in 0..n-1:\n  for j in i+1..n-1:\n    if a[i] > a[j]: inversions++\nprint inversions\n```',
        ],
        explanation: 'Every pair with `i < j` is visited once because the inner loop starts at `i + 1`. The comparison is strict (`>`), so equal values contribute nothing. The double loop runs about `n(n - 1) / 2` times; with `n <= 2000` that is at most about 2 million comparisons, well inside the time limit.\n\nThis is the key trade-off from the constraints: an `O(n^2)` solution is acceptable here, while the same approach would be too slow for `n = 200000`. If `n` were that large, you would count inversions with a merge-sort or a Fenwick tree in `O(n log n)` time.\n\nCommon mistakes: using `>` instead of `>=` (or the reverse) so equal values are counted, starting `j` at `0` (which counts both orders and pairs with itself), and using 32-bit `int` when `n` can be larger than 2000.',
        tests: [
          { id: 't1', name: 'Example', input: '5\n3 1 2 5 4\n', expectedOutput: '3' },
          { id: 't2', name: 'Already sorted', input: '3\n1 2 3\n', expectedOutput: '0' },
          { id: 't3', name: 'Reversed', input: '3\n3 2 1\n', expectedOutput: '3' },
          { id: 't4', name: 'Equal pair', input: '2\n5 5\n', expectedOutput: '0', hidden: true },
          { id: 't5', name: 'Single element', input: '1\n42\n', expectedOutput: '0', hidden: true },
          { id: 't6', name: 'Large reversed input', input: `2000\n${ascendingList(2000).split(' ').reverse().join(' ')}\n`, expectedOutput: '1999000', hidden: true },
        ],
        xp: 40,
      },
      {
        id: 'm12-decoding-problems-check-1',
        kind: 'check',
        title: 'Knowledge check',
        questions: [
          {
            id: 'm12-decoding-q1',
            question: 'The constraints say `n` can be up to `200,000`. Which complexity should you aim for?',
            options: ['O(n^2)', 'O(n log n) or O(n)', 'O(2^n)', 'O(n^3)'],
            correctIndex: 1,
            explanation: 'For `n = 200,000`, an `O(n^2)` loop is about 4 × 10^10 steps, far beyond a typical time limit. `O(n log n)` is about 3.6 million steps and `O(n)` about 200,000, both comfortable.',
            optionFeedback: {
              0: '`O(n^2)` with `n = 200,000` means about 4 × 10^10 operations. That is hundreds of times over a typical 2-second limit.',
              2: '`O(2^n)` is only acceptable when `n` is around 20 or smaller.',
              3: '`O(n^3)` is even slower than `O(n^2)` and would need `n` to be a few hundred at most.',
            },
          },
          {
            id: 'm12-decoding-q2',
            question: 'You have just read a new problem statement. What is the best first step?',
            options: [
              'Start typing the algorithm immediately',
              'Write down the inputs, outputs, constraints and examples, and trace an example by hand',
              'Search for a library function that solves it',
              'Assume the input is already sorted to make it easier',
            ],
            correctIndex: 1,
            explanation: 'Decoding the four boxes first shows exactly what to read, what to print, how fast it must be and what the rules are. Coding before this wastes time on the wrong problem.',
            optionFeedback: {
              0: 'Typing before decoding is how candidates produce a correct solution to a slightly different problem.',
              2: 'No library solves the whole task. The plan has to come from the specification.',
              3: 'Never assume an extra property that the statement does not promise. Unsorted hidden tests will fail.',
            },
          },
          {
            id: 'm12-decoding-q3',
            question: 'The statement guarantees every value fits in a 32-bit `int`, but says the **sum** of up to 200,000 values can be larger. Which type should hold the sum?',
            options: ['`int`', '`long long`', '`char`', '`bool`'],
            correctIndex: 1,
            explanation: 'Each value fits in `int`, but the total can reach about 2 × 10^14, which needs a 64-bit type. `long long` holds up to about 9 × 10^18.',
            optionFeedback: {
              0: '`int` overflows once the sum passes about 2.1 × 10^9. Signed overflow is undefined behaviour, so the answer can be anything.',
              2: '`char` holds a single character or a tiny integer, not a sum.',
              3: '`bool` holds only `true` or `false`.',
            },
          },
        ],
      },
    ],
  },

  /* ================================================================== */
  /* 12.2 Choosing the right data structure                             */
  /* ================================================================== */
  {
    id: 'm12-choosing-data-structures',
    moduleId: 'm12',
    title: 'Choosing the right data structure',
    subtitle: 'Pick by the operations the problem performs, not by habit.',
    estimatedMinutes: 22,
    xp: 100,
    objectives: [
      'Compare vector, unordered_map, map, set, stack and priority_queue by operation cost',
      'Map the verbs in a problem statement to a data structure',
      'Recognise when a plain vector or small array is the best choice',
      'Use unordered_set and unordered_map for fast membership and counting',
    ],
    concepts: ['assessment-strategy', 'problem-decomposition'],
    steps: [
      {
        id: 'm12-choosing-data-structures-hook',
        kind: 'hook',
        title: 'Same data, four costs',
        body: 'You have a million records. One task asks "is this id in the list?" Another asks "what is the smallest score so far?" A third asks "what did we see most recently?" A fourth asks "print the names in alphabetical order".\n\nAll four sound like "look in the list". Each one is cheap with a different structure and slow with the others. The structure you choose is the main decision in many interview problems.',
        question: 'Which operation would a vector make slow, even though it is the simplest structure to write?',
      },
      {
        id: 'm12-choosing-data-structures-concept-1',
        kind: 'concept',
        title: 'Pick by the operations you need',
        body: 'Learn the cost of the common operations and choose the structure that makes the problem\'s main operation cheap:\n\n- `std::vector`: index by position `O(1)`, search by value `O(n)`, add or remove at the end amortised `O(1)`, insert or erase in the middle `O(n)`.\n- `std::unordered_map` / `std::unordered_set`: key lookup, insert and erase **average `O(1)`**; no ordering.\n- `std::map` / `std::set`: lookup, insert and erase `O(log n)`; keys stay sorted.\n- `std::stack`: push, pop and top `O(1)`; the most recent item.\n- `std::queue`: push at the back, pop at the front `O(1)`; first in, first out.\n- `std::priority_queue`: top `O(1)`, push and pop `O(log n)`; the smallest or largest.\n\nWhen you only need to know "have I seen this key?", a hash set is the usual answer.',
        code: `#include <iostream>
#include <string>
#include <unordered_map>

int main() {
    std::unordered_map<std::string, int> score;
    score["Ada"] = 95;            // average O(1) insert
    score["Linus"] = 88;

    auto it = score.find("Ada");  // average O(1) lookup by key
    if (it != score.end()) {
        std::cout << it->second << '\\n';   // 95
    }
    return 0;
}`,
        caption: 'A hash map finds a value by its key without scanning.',
        callout: {
          tone: 'warning',
          title: 'unordered_map has no order',
          body: 'The order in which `unordered_map` and `unordered_set` visit their elements is unspecified. If the output must be sorted, use `std::map` or `std::set`, or copy the keys into a vector and sort them.',
        },
      },
      {
        id: 'm12-choosing-data-structures-concept-2',
        kind: 'concept',
        title: 'Read the verbs in the question',
        body: 'The problem statement usually names the structure for you through its verbs:\n\n- "have I seen this before?" or "is it a duplicate?" → `unordered_set`.\n- "how many times?" or "pair a value with a count" → `unordered_map`.\n- "most recent", "matching opening bracket", "undo" → `stack`.\n- "first in, first out", "shortest number of steps in a grid" → `queue`.\n- "k-th largest", "always take the smallest next" → `priority_queue`.\n- "smallest or largest so far" → a single running variable, no structure needed.\n\nSaying the verb out loud and naming the structure takes ten seconds and often saves the whole attempt.',
        code: `#include <iostream>
#include <unordered_set>
#include <vector>

int main() {
    std::vector<int> v = {4, 7, 9, 4};
    std::unordered_set<int> seen;
    for (int x : v) {
        if (seen.count(x) > 0) {          // average O(1): have we met x before?
            std::cout << "repeat: " << x << '\\n';
            break;
        }
        seen.insert(x);
    }
    return 0;
}`,
        caption: 'The first repeat is 4.',
        callout: {
          tone: 'tip',
          title: 'Two structures together are normal',
          body: 'Many solutions pair a hash map of counts with a vector that remembers the input order. The vector keeps the order, the map keeps the counts.',
        },
      },
      {
        id: 'm12-choosing-data-structures-concept-3',
        kind: 'concept',
        title: 'When the simple structure wins',
        body: 'A hash map is not automatically the best choice. When the keys are a small fixed range (lowercase letters, digits, ASCII characters), a **frequency array** is faster, smaller and simpler: `freq[ch - \'a\']` is one array access with no hashing.\n\nA linear scan over a vector is also fine when `n` is small (a few hundred) or when you only scan once. Reach for a hash structure when the scan would repeat: once per element, once per query, or once per pair.',
        code: `#include <iostream>
#include <string>

int main() {
    std::string word = "banana";
    int freq[26] = {};
    for (char ch : word) {
        ++freq[ch - 'a'];
    }
    std::cout << freq['a' - 'a'] << ' ' << freq['n' - 'a'] << '\\n';   // 3 2
    return 0;
}`,
        caption: 'A 26-slot array replaces a hash map for lowercase letters.',
      },
      {
        id: 'm12-choosing-data-structures-demo-1',
        kind: 'demo',
        title: 'Where a vector is cheap and where it is not',
        body: 'Add and remove values. `push_back` and `pop_back` touch only the end and are `O(1)`. Watch `insert` and `erase` at the front: every element after that position shifts by one place, which is `O(n)`. If a problem only adds to the end and reads by index, a vector is hard to beat.',
        demo: { widget: 'vectorOps', initial: [3, 1, 4, 1, 5] },
      },
      {
        id: 'm12-choosing-data-structures-predict-1',
        kind: 'predict',
        title: 'Predict what is printed',
        prompt: 'The task is "what was seen most recently?" What does the program print?',
        code: `#include <iostream>
#include <stack>

int main() {
    std::stack<int> s;
    s.push(1);
    s.push(2);
    s.push(3);
    s.pop();
    std::cout << s.top() << '\\n';
    return 0;
}`,
        options: ['2', '3', '1', '4'],
        correctIndex: 0,
        explanation: '`push` adds to the top, so the stack holds `1, 2, 3` from bottom to top. `pop` removes the top (`3`), leaving `2` on top. This last-in, first-out behaviour is why a stack answers "most recent".',
        optionFeedback: {
          1: '`3` was pushed last, but `pop()` removes it before `top()` is read.',
          2: '`1` is at the bottom of the stack. A stack removes from the top, not the bottom; removing from the bottom would be a queue.',
          3: '`4` was never pushed onto the stack.',
        },
      },
      {
        id: 'm12-choosing-data-structures-guided-1',
        kind: 'guided',
        title: 'Guided practice: first repeated value',
        prompt: 'The program reads `n` and then `n` integers. Complete it so it prints the **first value that appears for the second time**, reading from left to right, or `-1` if no value repeats.\n\nFor example, `4 7 9 4 7` prints `4` (the second `4` comes before the second `7`). Use an `unordered_set<int>` called `seen`: when a value is already in it, you found the answer.',
        starterCode: `#include <iostream>
#include <unordered_set>

int main() {
    int n = 0;
    std::cin >> n;
    std::unordered_set<int> seen;

    for (int i = 0; i < n; ++i) {
        int x = 0;
        std::cin >> x;
        // TODO: if x is already in seen, print x and stop the program.
        // Otherwise insert x into seen.
    }

    std::cout << -1 << '\\n';
    return 0;
}`,
        solution: `#include <iostream>
#include <unordered_set>

int main() {
    int n = 0;
    std::cin >> n;
    std::unordered_set<int> seen;

    for (int i = 0; i < n; ++i) {
        int x = 0;
        std::cin >> x;
        if (seen.count(x) > 0) {
            std::cout << x << '\\n';
            return 0;
        }
        seen.insert(x);
    }

    std::cout << -1 << '\\n';
    return 0;
}`,
        hints: [
          'The verb is "have I seen this before?". That is membership lookup, which is average `O(1)` in an `unordered_set`.',
          'In the loop, check `seen.count(x)` before inserting. On the first repeat, print `x` and return from `main` so `-1` is not printed as well.',
          'Use `if (seen.count(x) > 0) { std::cout << x << \'\\n\'; return 0; }` and then `seen.insert(x);`.',
          '```\nfor each x:\n  if x in seen:\n    print x; stop\n  add x to seen\nprint -1\n```',
        ],
        explanation: 'Each value is checked against the set once and inserted once, both average `O(1)`, so the whole pass is average `O(n)` time and `O(n)` extra space.\n\nThe early `return 0` is important: it leaves `main` at the moment the first repeat is found. Without it, the program would print the repeat **and** the final `-1`. Keep the `-1` line outside the loop so it runs only when no repeat existed.\n\nWith `n <= 100000` the average-case bound is safe. The worst case of `unordered_set` is `O(n)` per operation, but judged tests do not construct adversarial hashes for `int` keys; `std::set` would give guaranteed `O(n log n)` if you needed that.',
        tests: [
          { id: 't1', name: 'Example', input: '5\n4 7 9 4 7\n', expectedOutput: '4' },
          { id: 't2', name: 'No repeats', input: '4\n1 2 3 4\n', expectedOutput: '-1' },
          { id: 't3', name: 'Two equal values', input: '2\n5 5\n', expectedOutput: '5' },
          { id: 't4', name: 'Repeat comes second', input: '6\n10 20 30 20 10 10\n', expectedOutput: '20', hidden: true },
          { id: 't5', name: 'Single element', input: '1\n-7\n', expectedOutput: '-1', hidden: true },
          { id: 't6', name: 'All the same', input: '7\n8 8 8 8 8 8 8\n', expectedOutput: '8', hidden: true },
          { id: 't7', name: 'Large distinct input', input: `100000\n${ascendingList(100000)}\n`, expectedOutput: '-1', hidden: true },
        ],
        xp: 20,
      },
      {
        id: 'm12-choosing-data-structures-challenge-1',
        kind: 'challenge',
        title: 'Challenge: first unique value',
        prompt: 'Read `n` (`1 <= n <= 100000`) and then `n` integers. Print the **first value** (reading from left to right) that appears **exactly once** in the whole list, or `-1` if every value appears at least twice.\n\nFor example, `4 5 4 6 7 5` prints `6`: `4` and `5` each appear twice, and `6` is the first value with a single occurrence. Think about the verbs: "how many times?" suggests a count map, and "first" suggests a second pass over the original order.',
        starterCode: `#include <iostream>
#include <unordered_map>
#include <vector>

int main() {
    int n = 0;
    std::cin >> n;
    std::vector<long long> a(n);
    for (long long& x : a) std::cin >> x;

    std::unordered_map<long long, int> count;
    // TODO: count every value, then walk a from left to right and
    // print the first value whose count is 1. Print -1 if there is none.

    return 0;
}`,
        solution: `#include <iostream>
#include <unordered_map>
#include <vector>

int main() {
    int n = 0;
    std::cin >> n;
    std::vector<long long> a(n);
    for (long long& x : a) std::cin >> x;

    std::unordered_map<long long, int> count;
    for (long long x : a) {
        ++count[x];
    }

    for (long long x : a) {
        if (count[x] == 1) {
            std::cout << x << '\\n';
            return 0;
        }
    }

    std::cout << -1 << '\\n';
    return 0;
}`,
        hints: [
          'You cannot decide on the first pass whether a value is unique, because a copy may come later. Two passes solve it.',
          'First pass: count every value with `unordered_map<long long, int>`. Second pass: walk the vector in its original order and take the first value with count 1.',
          '`++count[x];` creates the key with value 0 if needed and increments it. Then `if (count[x] == 1) { std::cout << x << \'\\n\'; return 0; }`.',
          '```\nfor x in a: count[x]++\nfor x in a:\n  if count[x] == 1:\n    print x; stop\nprint -1\n```',
        ],
        explanation: 'Counting takes one pass with an average `O(1)` map operation per element, so `O(n)` expected time. The second pass relies on the vector keeping the input order: in an `unordered_map` the order is unspecified, so you could not "find the first" from the map alone. The vector plus the map is a typical pairing.\n\nAfter the first pass, every count is final, so the first value with count 1 in input order is exactly the first unique value. Time is average `O(n)`, space is `O(n)`.\n\nAn alternative is a `std::map<long long, int>` for guaranteed `O(n log n)` time. It is simpler to reason about worst-case cost, but slower in practice for large `n`; either passes here.',
        tests: [
          { id: 't1', name: 'Example', input: '6\n4 5 4 6 7 5\n', expectedOutput: '6' },
          { id: 't2', name: 'Unique at the end', input: '3\n1 1 2\n', expectedOutput: '2' },
          { id: 't3', name: 'Every value repeats', input: '4\n2 2 3 3\n', expectedOutput: '-1' },
          { id: 't4', name: 'Single element', input: '1\n9\n', expectedOutput: '9', hidden: true },
          { id: 't5', name: 'Negative values', input: '5\n-1 -2 -1 -3 -2\n', expectedOutput: '-3', hidden: true },
          {
            id: 't6',
            name: 'Large input with no unique value',
            input: `100000\n${ascendingList(50000)} ${ascendingList(50000)}\n`,
            expectedOutput: '-1',
            hidden: true,
          },
          { id: 't7', name: 'Unique first', input: '5\n7 1 2 1 2\n', expectedOutput: '7', hidden: true },
        ],
        xp: 40,
      },
      {
        id: 'm12-choosing-data-structures-check-1',
        kind: 'check',
        title: 'Knowledge check',
        questions: [
          {
            id: 'm12-choosing-q1',
            question: 'You need to know whether each of up to 200,000 values has appeared before. Which structure fits best?',
            options: ['`std::vector` with a linear scan each time', '`std::unordered_set`', '`std::stack`', '`std::priority_queue`'],
            correctIndex: 1,
            explanation: 'Membership lookup is the main operation, and an `unordered_set` answers it in average `O(1)`. A linear scan per value would be `O(n^2)` overall.',
            optionFeedback: {
              0: 'Scanning a vector for each new value costs `O(n)` per value: about 4 × 10^10 checks for `n = 200,000`.',
              2: 'A stack only gives access to the most recent item; it cannot test membership by value.',
              3: 'A priority queue gives the smallest or largest item, not fast membership by value.',
            },
          },
          {
            id: 'm12-choosing-q2',
            question: 'A task asks for the smallest task duration each time a new duration is added and removed. Which structure gives `top` in `O(1)` and insert/remove in `O(log n)`?',
            options: ['`std::queue`', '`std::stack`', '`std::priority_queue` (min-heap)', '`std::vector`'],
            correctIndex: 2,
            explanation: 'A priority queue keeps the smallest (or largest) element on top in `O(1)`, and push/pop each cost `O(log n)`.',
            optionFeedback: {
              0: 'A queue gives the earliest inserted item, not the smallest.',
              1: 'A stack gives the most recently inserted item, not the smallest.',
              3: 'A vector has no notion of a minimum; you would scan it in `O(n)` each time.',
            },
          },
          {
            id: 'm12-choosing-q3',
            question: 'Which statement about `std::unordered_map` is true?',
            options: [
              'Its keys are always visited in sorted order',
              'Lookup is average `O(1)` and the iteration order is unspecified',
              'Lookup is `O(log n)`',
              'It can only store keys, not values',
            ],
            correctIndex: 1,
            explanation: '`unordered_map` hashes keys, giving average `O(1)` lookup, but it gives no ordering guarantee. `std::map` keeps keys sorted with `O(log n)` operations.',
            optionFeedback: {
              0: 'That is `std::map`. `unordered_map` iteration order is unspecified and may change between runs or implementations.',
              2: '`O(log n)` is `std::map`. `unordered_map` is average `O(1)`, worst case `O(n)`.',
              3: '`unordered_map` stores key and value pairs; `unordered_set` stores keys only.',
            },
          },
        ],
      },
    ],
  },

  /* ================================================================== */
  /* 12.3 Building a solution incrementally                             */
  /* ================================================================== */
  {
    id: 'm12-incremental-building',
    moduleId: 'm12',
    title: 'Building a solution incrementally',
    subtitle: 'Get something correct first, then make it fast, without panicking.',
    estimatedMinutes: 22,
    xp: 100,
    objectives: [
      'Build a solution in four stages, each of which compiles and runs',
      'Test boundary values by hand before submitting',
      'Use std::cerr for debug output without breaking judged output',
      'Know when to stop polishing and move on',
    ],
    concepts: ['assessment-strategy', 'edge-cases'],
    steps: [
      {
        id: 'm12-incremental-building-hook',
        kind: 'hook',
        title: 'Blank editor, fifteen minutes left',
        body: 'The timer is running, the editor is empty, and you can see the full solution, all at once. So you write forty lines before running anything. Then it prints the wrong number, and every line is suspect.\n\nA calmer approach writes a tiny program first and grows it. Each step compiles and runs, so when something breaks you know it was the last small change.',
        question: 'What is the smallest first version of a solution that you know is right for the example?',
      },
      {
        id: 'm12-incremental-building-concept-1',
        kind: 'concept',
        title: 'Four stages, each one working',
        body: 'Grow the program in four stages:\n\n1. **Read**: read the input and print something trivial so you can confirm the data arrives.\n2. **Correct on the example**: write the simplest solution that works, even if it is slow (brute force). Check it on the worked example.\n3. **Edge cases**: try one element, all equal values, negatives, the largest input the constraints allow.\n4. **Optimise**: only if the constraints require it, improve the slow part and re-run the example and edge cases.\n\nEach stage leaves a program that compiles and passes more tests than the last. If time runs out at stage 2, you still submit working code for small inputs.',
        code: `#include <iostream>
#include <vector>

int main() {
    // Stage 1: read the input.
    int n = 0;
    std::cin >> n;
    std::vector<long long> a(n);
    for (long long& x : a) std::cin >> x;

    // Stage 2: brute force, correct on the example.
    long long answer = 0;
    for (int i = 0; i < n; ++i) {
        for (int j = i + 1; j < n; ++j) {
            if (a[i] < a[j]) {
                ++answer;
            }
        }
    }

    // Stage 3: test edge cases. Stage 4: optimise if the constraints demand it.
    std::cout << answer << '\\n';
    return 0;
}`,
        caption: 'Every stage is runnable. You can press Submit at any point and get partial credit.',
      },
      {
        id: 'm12-incremental-building-concept-2',
        kind: 'concept',
        title: 'Test the boundaries by hand first',
        body: 'Most wrong answers come from boundaries, not from the main idea. Before submitting, run the solution through this short list in your head:\n\n- one element (and zero, if the constraints allow it),\n- two elements,\n- all values equal,\n- sorted and reverse-sorted,\n- negative values and zero,\n- the largest allowed value (watch for overflow).\n\nA function that takes the vector makes it easy to call the same logic on tiny hand-written cases in `main`, printing the answers next to comments you wrote yourself.',
        code: `#include <iostream>
#include <vector>

long long countPairs(const std::vector<long long>& a) {
    long long count = 0;
    for (std::size_t i = 0; i < a.size(); ++i) {
        for (std::size_t j = i + 1; j < a.size(); ++j) {
            if (a[i] < a[j]) {
                ++count;
            }
        }
    }
    return count;
}

int main() {
    // Hand-check the boundaries before you touch the big input:
    std::cout << countPairs({1}) << '\\n';          // 0  one element, no pairs
    std::cout << countPairs({1, 2}) << '\\n';       // 1  the only pair
    std::cout << countPairs({2, 1}) << '\\n';       // 0  order matters
    std::cout << countPairs({5, 5, 5}) << '\\n';    // 0  strict comparison
    std::cout << countPairs({-2, -1}) << '\\n';     // 1  negatives still compare
    return 0;
}`,
        caption: 'Five tiny cases in one run catch most off-by-one errors.',
        callout: {
          tone: 'tip',
          title: 'Write the expected answer before you run',
          body: 'If you run first and then decide whether the output "looks right", you will accept wrong answers. Predict the output, then run, then compare.',
        },
      },
      {
        id: 'm12-incremental-building-concept-3',
        kind: 'concept',
        title: 'Debug without breaking your output',
        body: 'Submitted programs are judged on `std::cout` only. Anything written to `std::cerr` (the error stream) is ignored, so it is a safe place for debug notes.\n\nWhen you are stuck for more than a few minutes: re-read the input format, re-read the output format, check the types, and check the loop bounds line by line. Then write one tiny failing case on paper and trace your code on it.',
        code: `#include <iostream>
#include <vector>

int main() {
    int n = 3;
    std::vector<int> a = {3, 1, 4};

    for (int i = 0; i < n; ++i) {
        std::cerr << "i=" << i << " a[i]=" << a[i] << '\\n';  // debug notes stay off stdout
    }

    int total = 0;
    for (int x : a) total += x;
    std::cout << total << '\\n';   // 8
    return 0;
}`,
        caption: '`std::cerr` messages never reach the judged output.',
        callout: {
          tone: 'warning',
          title: 'Never leave debug prints on std::cout',
          body: 'One extra line on `std::cout` makes a correct program fail every test. If you print a debug value to `std::cout`, remove it before submitting, or write it to `std::cerr` instead.',
        },
      },
      {
        id: 'm12-incremental-building-demo-1',
        kind: 'demo',
        title: 'Trace a loop one iteration at a time',
        body: 'Step through the loop and watch the variables after each iteration. Do the same on paper for your own loop: write the values of the loop variable and the accumulator on each line. Most bugs appear in the first two or the last two iterations.',
        demo: { widget: 'loop', mode: 'sum', from: 1, to: 4 },
      },
      {
        id: 'm12-incremental-building-predict-1',
        kind: 'predict',
        title: 'Predict what is printed',
        prompt: 'This program should count the positions where the array goes up. What does it actually print?',
        code: `#include <iostream>
#include <vector>

int main() {
    std::vector<int> a = {4, 2, 7, 1};
    int count = 0;
    for (int i = 0; i + 1 < static_cast<int>(a.size()); ++i) {
        if (a[i] < a[i + 1]) {
            ++count;
        }
    }
    std::cout << count << '\\n';
    return 0;
}`,
        options: ['1', '2', '3', '0'],
        correctIndex: 0,
        explanation: '`i + 1 < 4` allows `i = 0, 1, 2`: three comparisons. `4 < 2` is false, `2 < 7` is true, `7 < 1` is false. Only one position goes up, so the count is `1`.',
        optionFeedback: {
          1: 'You probably counted one of the false comparisons as true. Check each pair again: `4 < 2` no, `2 < 7` yes, `7 < 1` no.',
          2: 'You counted the number of loop iterations (three comparisons), not the number that passed the test.',
          3: 'You may have stopped at `i = 0` or thought the loop never runs. `i + 1 < 4` is true for `i = 0, 1, 2`.',
        },
      },
      {
        id: 'm12-incremental-building-guided-1',
        kind: 'guided',
        title: 'Guided practice: running prefix totals',
        prompt: 'The program reads `n` and then `n` integers. Complete it so it prints `n` numbers on one line, separated by single spaces: the `i`-th number is the sum of the first `i + 1` elements.\n\nFor example, `3 -1 4 2` prints `3 2 6 8`. The values can be up to 10^9 in absolute value, so keep the running total in `long long`. Print a space **between** numbers, not after the last one.',
        starterCode: `#include <iostream>
#include <vector>

int main() {
    int n = 0;
    std::cin >> n;
    std::vector<long long> a(n);
    for (long long& x : a) std::cin >> x;

    long long running = 0;
    // TODO: loop over the elements in order.
    // Add each element to running, then print running.
    // Print a space before every number except the first.

    std::cout << '\\n';
    return 0;
}`,
        solution: `#include <iostream>
#include <vector>

int main() {
    int n = 0;
    std::cin >> n;
    std::vector<long long> a(n);
    for (long long& x : a) std::cin >> x;

    long long running = 0;
    for (int i = 0; i < n; ++i) {
        running += a[i];
        if (i > 0) {
            std::cout << ' ';
        }
        std::cout << running;
    }

    std::cout << '\\n';
    return 0;
}`,
        hints: [
          'One variable is enough: add the next element to `running` and print it straight away. You do not need to store the totals.',
          'Loop `i` from `0` to `n - 1`. Before printing the number, print a space only when `i > 0`.',
          '`running += a[i]; if (i > 0) std::cout << \' \'; std::cout << running;` inside the loop, then one newline after the loop.',
          '```\nrunning = 0\nfor i in 0..n-1:\n  running += a[i]\n  if i > 0: print " "\n  print running\nprint newline\n```',
        ],
        explanation: 'After iteration `i`, `running` equals `a[0] + ... + a[i]`, so printing it gives the prefix total. The loop is `O(n)` time and `O(1)` extra space beyond the input vector.\n\nThe space rule is a common source of "wrong answer": printing `running << " "` every time leaves a trailing space after the last number, and printing `" " << running` for the first number leaves a leading space. Some judges ignore trailing spaces and some do not; the `if (i > 0)` guard is correct everywhere.\n\nThe naive alternative, recomputing the sum from `0` to `i` for each `i`, is `O(n^2)`. The running total is the optimisation, and it is small enough to write in stage 4 rather than stage 1.',
        tests: [
          { id: 't1', name: 'Example', input: '4\n3 -1 4 2\n', expectedOutput: '3 2 6 8' },
          { id: 't2', name: 'Single element', input: '1\n-5\n', expectedOutput: '-5' },
          { id: 't3', name: 'All zero', input: '3\n0 0 0\n', expectedOutput: '0 0 0' },
          { id: 't4', name: 'Alternating signs', input: '4\n5 -5 5 -5\n', expectedOutput: '5 0 5 0', hidden: true },
          { id: 't5', name: 'Negative values', input: '5\n-1 -2 -3 -4 -5\n', expectedOutput: '-1 -3 -6 -10 -15', hidden: true },
          { id: 't6', name: 'Large values', input: '3\n1000000000 1000000000 1000000000\n', expectedOutput: '1000000000 2000000000 3000000000', hidden: true },
        ],
        xp: 20,
      },
      {
        id: 'm12-incremental-building-challenge-1',
        kind: 'challenge',
        title: 'Challenge: range sum queries',
        prompt: 'Read `n` and `q`, then a line of `n` integers, then `q` lines each with `l r` (`1 <= l <= r <= n`). For each query print the sum of `a[l]` through `a[r]` (1-based positions) on its own line.\n\nFor example, with `2 4 1 3 5`: the query `1 3` gives `2 + 4 + 1 = 7`, `2 5` gives `4 + 1 + 3 + 5 = 13`, and `4 4` gives `3`.\n\n`n` and `q` can each be up to 200,000, so adding up the range for every query (`O(n)` per query) is too slow: that is up to 4 × 10^10 additions. Build a **prefix sum** array once: `prefix[i]` is the sum of the first `i` elements. Then any range sum is `prefix[r] - prefix[l - 1]` in `O(1)`. Use `long long` for the prefix array.',
        starterCode: `#include <iostream>
#include <vector>

int main() {
    std::ios::sync_with_stdio(false);
    std::cin.tie(nullptr);

    int n = 0, q = 0;
    std::cin >> n >> q;
    std::vector<long long> a(n);
    for (long long& x : a) std::cin >> x;

    // TODO: build prefix sums of size n + 1 where prefix[0] = 0
    // and prefix[i] = a[0] + ... + a[i - 1].

    for (int k = 0; k < q; ++k) {
        int l = 0, r = 0;
        std::cin >> l >> r;
        // TODO: print the sum a[l..r] using the prefix array.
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
    for (long long& x : a) std::cin >> x;

    std::vector<long long> prefix(n + 1, 0);
    for (int i = 0; i < n; ++i) {
        prefix[i + 1] = prefix[i] + a[i];
    }

    for (int k = 0; k < q; ++k) {
        int l = 0, r = 0;
        std::cin >> l >> r;
        std::cout << prefix[r] - prefix[l - 1] << '\\n';
    }
    return 0;
}`,
        hints: [
          'Reading everything and recomputing each query would be `O(n * q)`. What sum could you compute once so each query needs only two lookups?',
          'Build `prefix` of length `n + 1`: `prefix[0] = 0` and `prefix[i + 1] = prefix[i] + a[i]`. Then `a[l..r]` (1-based) equals `prefix[r] - prefix[l - 1]`.',
          'With the prefix array ready, the query loop only reads `l` and `r` and prints `prefix[r] - prefix[l - 1]`. The `n + 1` size makes `prefix[l - 1]` valid even when `l == 1` (it reads `prefix[0] = 0`).',
          '```\nprefix[0] = 0\nfor i in 0..n-1: prefix[i+1] = prefix[i] + a[i]\nfor each query (l, r):\n  print prefix[r] - prefix[l - 1]\n```',
        ],
        explanation: '`prefix[i]` is the sum of the first `i` elements. The sum of `a[l..r]` is the sum of the first `r` elements minus the sum of the first `l - 1` elements, so one subtraction answers each query.\n\nBuilding the array is one `O(n)` pass. Each of the `q` queries then costs `O(1)`, for `O(n + q)` overall and `O(n)` extra space. This is the standard time-for-space trade: extra memory turns a repeated `O(n)` scan into a constant-time lookup.\n\nCommon mistakes: indexing the prefix array from 1 and using `prefix[r] - prefix[l - 1]` when the array earlier was 0-based (so the subtraction becomes `prefix[r] - prefix[l]`); using `int` for the prefix array, which overflows with large values; and printing with `std::endl` for 100,000 lines (use `\'\\n\'`; `sync_with_stdio(false)` plus `\'\\n\'` keeps output fast).',
        tests: [
          { id: 't1', name: 'Example', input: '5 3\n2 4 1 3 5\n1 3\n2 5\n4 4\n', expectedOutput: '7\n13\n3' },
          { id: 't2', name: 'Single element', input: '1 1\n-7\n1 1\n', expectedOutput: '-7' },
          { id: 't3', name: 'All zero', input: '4 2\n0 0 0 0\n1 4\n2 3\n', expectedOutput: '0\n0' },
          { id: 't4', name: 'Negative values', input: '3 2\n-5 -6 -7\n1 2\n2 3\n', expectedOutput: '-11\n-13', hidden: true },
          { id: 't5', name: 'Large sum', input: '3 1\n1000000000 1000000000 1000000000\n1 3\n', expectedOutput: '3000000000', hidden: true },
          {
            id: 't6',
            name: 'Large input and many queries',
            input: rangeQueryCase().input,
            expectedOutput: rangeQueryCase().expectedOutput,
            hidden: true,
          },
        ],
        xp: 40,
      },
      {
        id: 'm12-incremental-building-check-1',
        kind: 'check',
        title: 'Knowledge check',
        questions: [
          {
            id: 'm12-incremental-q1',
            question: 'What should your first version of a solution do?',
            options: [
              'Be as fast as possible from the start',
              'Be correct on the worked example, even if it is slow, then optimise',
              'Pass the largest hidden test first',
              'Skip reading the constraints',
            ],
            correctIndex: 1,
            explanation: 'A correct brute-force version gives you a working submission early. You can then test edge cases and optimise only the slow part, keeping the working version as a reference.',
            optionFeedback: {
              0: 'Optimising before correctness is how people get a fast program with the wrong answer.',
              2: 'You cannot pass the largest hidden test until the logic is right on small ones. Start with the example.',
              3: 'The constraints decide whether an optimisation is needed at all. An `O(n^2)` solution can be the final answer when `n <= 2000`.',
            },
          },
          {
            id: 'm12-incremental-q2',
            question: 'You print a debug value with `std::cout << "here " << count << \'\\n\';` to check a loop. What must you do before submitting?',
            options: [
              'Nothing: debug output is ignored',
              'Remove it, because it changes stdout and makes every test fail',
              'Rename the variable `count`',
              'Move the line after `return 0;`',
            ],
            correctIndex: 1,
            explanation: 'Judges compare `std::cout` with the expected output. One extra line makes a correct program fail every test. Use `std::cerr` for debug output instead; it is not judged.',
            optionFeedback: {
              0: 'Only `std::cerr` is ignored. Anything on `std::cout` becomes part of your answer.',
              2: 'The variable name has no effect on the judged output.',
              3: 'Code after `return 0;` never runs, so the line would disappear, but the cleaner fix is to use `std::cerr` from the start.',
            },
          },
          {
            id: 'm12-incremental-q3',
            question: 'The constraints allow `n` up to 200,000. Your brute force is `O(n^2)` but correct on the example. What is the right next step?',
            options: [
              'Submit as it is and hope',
              'Look for an `O(n log n)` or `O(n)` approach, such as sorting or a hash set',
              'Change `int` to `double` to make it faster',
              'Delete some tests from the program',
            ],
            correctIndex: 1,
            explanation: '`O(n^2)` at `n = 200,000` is about 4 × 10^10 operations, far beyond the time limit. Sorting (`O(n log n)`) or a hash-based `O(n)` approach is required.',
            optionFeedback: {
              0: 'The hidden tests include the largest sizes, so the slow version will time out.',
              2: 'Changing the type does not change the number of loop iterations, and `double` loses exactness for large integers.',
              3: 'Tests live on the judge, not in your program, and skipping them is not something you can do.',
            },
          },
        ],
      },
    ],
  },

  /* ================================================================== */
  /* 12.4 Complexity and trade-offs                                     */
  /* ================================================================== */
  {
    id: 'm12-complexity-and-tradeoffs',
    moduleId: 'm12',
    title: 'Complexity and trade-offs under pressure',
    subtitle: 'Estimate the work before you commit to an approach.',
    estimatedMinutes: 24,
    xp: 110,
    objectives: [
      'Estimate the running time of loops and nested loops',
      'Recognise when a hash structure or sorting makes a solution fast enough',
      'State both time and space costs for a solution',
      'Explain why `unordered_set` is average `O(1)` and when `std::set` is safer',
    ],
    concepts: ['complexity-analysis', 'assessment-strategy'],
    steps: [
      {
        id: 'm12-complexity-and-tradeoffs-hook',
        kind: 'hook',
        title: 'Same answer, one times out',
        body: 'Two candidates solve the same "does this list contain a duplicate?" problem for `n` up to 200,000. One writes a double loop: about 4 × 10^10 comparisons and a time-out. The other keeps a set of values seen so far: about 200,000 steps and a green tick.\n\nBoth answers are correct. The difference is how much work each one does. Being able to estimate that work before you type is a large part of passing a timed assessment.',
        question: 'Roughly how many times bigger is 4 × 10^10 than 2 × 10^5?',
      },
      {
        id: 'm12-complexity-and-tradeoffs-concept-1',
        kind: 'concept',
        title: 'Count the work of the innermost line',
        body: 'To find the time complexity, find the line that runs the most times and count its executions as a function of the input size `n`:\n\n- One loop over `n` elements: `O(n)`.\n- A loop inside another loop over `n`: `n × n`, so `O(n^2)`.\n- Two loops one after the other: `n + n`, which is still `O(n)`, because constants are dropped.\n- A loop counter that doubles (`i *= 2`) runs about `log2(n)` times: `O(log n)`.\n- Sorting: `O(n log n)`. A hash lookup: average `O(1)`.\n\nFor a 2-second limit, `O(n^2)` is safe up to a few thousand elements; for `n = 200,000` you need `O(n log n)` or better.',
        code: `#include <iostream>
#include <vector>

int main() {
    std::vector<int> a = {1, 2, 3, 4, 5};
    int n = static_cast<int>(a.size());

    int steps = 0;
    for (int i = 0; i < n; ++i) {
        for (int j = 0; j < n; ++j) {
            ++steps;                 // runs n * n = 25 times
        }
    }
    std::cout << steps << '\\n';      // 25
    return 0;
}`,
        caption: 'Nested loops over the same `n` multiply: 5 × 5 = 25.',
        callout: {
          tone: 'insight',
          title: 'The constraint is a hint',
          body: '`n <= 20` invites exponential search. `n <= 2000` accepts `O(n^2)`. `n <= 200,000` asks for `O(n log n)` or `O(n)`. Read the constraint and aim for the complexity it allows.',
        },
      },
      {
        id: 'm12-complexity-and-tradeoffs-concept-2',
        kind: 'concept',
        title: 'Buy speed with memory',
        body: 'A hash set or hash map spends `O(n)` extra memory to make each lookup average `O(1)`. That turns a double loop (`O(n^2)`) into two single passes (`O(n)`).\n\nSorting first is the other common trade: it costs `O(n log n)` time and very little extra memory, and it puts equal elements next to each other so a single `O(n)` scan can compare neighbours. Choose between them by what you need: hash structures give speed and no order; sorting gives order and a guaranteed worst-case bound.',
        code: `#include <iostream>
#include <unordered_set>
#include <vector>

int main() {
    std::vector<int> a = {3, 8, 4, 8};
    std::unordered_set<int> seen;
    bool duplicate = false;
    for (int x : a) {
        if (!seen.insert(x).second) {   // insert returns {iterator, inserted}
            duplicate = true;
            break;
        }
    }
    std::cout << (duplicate ? "YES" : "NO") << '\\n';   // YES
    return 0;
}`,
        caption: '`insert` reports whether the key was new. A failed insert means a duplicate.',
        callout: {
          tone: 'warning',
          title: 'Average is not the same as guaranteed',
          body: '`unordered_set` and `unordered_map` are average `O(1)` and worst case `O(n)` if many keys collide. `std::set` and `std::map` are `O(log n)` in every case. For judged tests either is usually accepted; state the difference when they ask.',
        },
      },
      {
        id: 'm12-complexity-and-tradeoffs-concept-3',
        kind: 'concept',
        title: 'What to say when they ask about complexity',
        body: 'Give a sentence for each part: the input read is `O(n)`; the main processing is the part that matters; the extra memory is what you allocated. Then compare with the alternative:\n\n"I used an `unordered_set` so each membership check is average `O(1)`: `O(n)` expected time, `O(n)` extra space. Sorting first and scanning neighbours would be `O(n log n)` time with `O(1)` extra space."\n\nThat is enough for most interviewers. They are testing whether you can name the bottleneck and the trade-off, not whether you memorise tables.',
        code: `#include <algorithm>
#include <iostream>
#include <vector>

int main() {
    std::vector<int> a = {8, 3, 8, 4};
    std::sort(a.begin(), a.end());       // O(n log n) time, O(log n) stack space

    bool duplicate = false;
    for (std::size_t i = 1; i < a.size(); ++i) {
        if (a[i] == a[i - 1]) {          // O(n) scan after sorting
            duplicate = true;
            break;
        }
    }
    std::cout << (duplicate ? "YES" : "NO") << '\\n';   // YES
    return 0;
}`,
        caption: 'Sorting first costs `O(n log n)` but needs no hash table.',
      },
      {
        id: 'm12-complexity-and-tradeoffs-demo-1',
        kind: 'demo',
        title: 'One step for any index',
        body: 'Click any cell: reading `a[i]` is one step whether `i` is the first or the last. Searching for a value without its index is different: the computer may compare up to `n` elements. Say which one your algorithm actually does.',
        demo: { widget: 'arrayIndex', values: [2, 4, 6, 8, 10] },
      },
      {
        id: 'm12-complexity-and-tradeoffs-predict-1',
        kind: 'predict',
        title: 'Predict what is printed',
        prompt: 'The counter `i` doubles every time. How many iterations does the loop run?',
        code: `#include <iostream>

int main() {
    int n = 8;
    int steps = 0;
    for (int i = 1; i < n; i *= 2) {
        ++steps;
    }
    std::cout << steps << '\\n';
    return 0;
}`,
        options: ['3', '4', '8', '7'],
        correctIndex: 0,
        explanation: '`i` takes the values `1`, `2`, `4`, then becomes `8`. The condition `8 < 8` is false, so the loop stops. That is 3 iterations, which is `O(log n)` behaviour.',
        optionFeedback: {
          1: 'You counted `8` as an iteration, but `8 < 8` is false, so the loop stops before running with `i = 8`.',
          2: 'You counted `n` iterations. `i` doubles each time (`1, 2, 4`), it does not increase by one.',
          3: 'That is what `++i` would give (`1` to `7`). Here the step is `i *= 2`, so the loop is logarithmic.',
        },
      },
      {
        id: 'm12-complexity-and-tradeoffs-guided-1',
        kind: 'guided',
        title: 'Guided practice: contains a duplicate',
        prompt: 'The program reads `n` and then `n` integers. Complete it so it prints `YES` if any value appears at least twice, and `NO` if every value is different.\n\n`n` can be up to 200,000. The starter is a placeholder; a double loop would be `O(n^2)` and time out on the hidden large test. Use an `unordered_set<int>`: for each value, check whether it is already in the set, then insert it.',
        starterCode: `#include <iostream>
#include <unordered_set>
#include <vector>

int main() {
    int n = 0;
    std::cin >> n;
    std::vector<long long> a(n);
    for (long long& x : a) std::cin >> x;

    std::unordered_set<long long> seen;
    bool duplicate = false;
    // TODO: walk the array. If a value is already in seen, set duplicate = true
    // and stop. Otherwise insert it.

    std::cout << (duplicate ? "YES" : "NO") << '\\n';
    return 0;
}`,
        solution: `#include <iostream>
#include <unordered_set>
#include <vector>

int main() {
    int n = 0;
    std::cin >> n;
    std::vector<long long> a(n);
    for (long long& x : a) std::cin >> x;

    std::unordered_set<long long> seen;
    bool duplicate = false;
    for (long long x : a) {
        if (!seen.insert(x).second) {
            duplicate = true;
            break;
        }
    }

    std::cout << (duplicate ? "YES" : "NO") << '\\n';
    return 0;
}`,
        hints: [
          'You need a fast answer to "has this value appeared before?". That is membership lookup.',
          'Use `std::unordered_set<long long> seen`. For each value, try to insert it: if it was already there, you found a duplicate.',
          '`insert(x)` returns a pair whose `.second` is `false` when `x` was already present. Set `duplicate = true` and `break` out of the loop.',
          '```\nfor x in a:\n  if x already in seen:\n    duplicate = true; break\n  add x to seen\nprint duplicate ? YES : NO\n```',
        ],
        explanation: 'Each value is inserted once; with average `O(1)` insertions the pass is average `O(n)` time and `O(n)` space. The `break` stops as soon as a duplicate is found, which helps on repeated input and never changes the answer.\n\nUse `long long` for the values: the constraints allow values up to 10^9, which fit in `int`, but matching the type of the vector avoids any surprise if the limits grow. The double-loop alternative is `O(n^2)`: about 2 × 10^10 checks on the hidden test with `n = 100000` or 200000, which times out.\n\nA different correct approach is to sort the vector and compare neighbours: `O(n log n)` time and no hash table. It is a good alternative to mention when asked for trade-offs.',
        tests: [
          { id: 't1', name: 'Example with a duplicate', input: '5\n3 8 1 8 2\n', expectedOutput: 'YES' },
          { id: 't2', name: 'All different', input: '4\n1 2 3 4\n', expectedOutput: 'NO' },
          { id: 't3', name: 'Single element', input: '1\n7\n', expectedOutput: 'NO', hidden: true },
          { id: 't4', name: 'Negative values', input: '4\n-1 -2 -1 -3\n', expectedOutput: 'YES', hidden: true },
          { id: 't5', name: 'Large distinct input', input: `200000\n${ascendingList(200000)}\n`, expectedOutput: 'NO', hidden: true },
          {
            id: 't6',
            name: 'Duplicate at the end of a large input',
            input: `200000\n${ascendingList(199999)} 100000\n`,
            expectedOutput: 'YES',
            hidden: true,
          },
        ],
        xp: 20,
      },
      {
        id: 'm12-complexity-and-tradeoffs-challenge-1',
        kind: 'challenge',
        title: 'Challenge: two-sum existence',
        prompt: 'Read `n` and a `target`, then `n` integers. Print `YES` if there are two **different positions** `i < j` with `a[i] + a[j] == target`, otherwise print `NO`.\n\nFor example, with `n = 4`, `target = 9` and `2 7 11 15` the answer is `YES` (`2 + 7`). With `target = 10` and `1 2 3` the answer is `NO`.\n\n`n` can be up to 200,000, so trying every pair is too slow. Walk the array once and keep a set of the values seen so far: before adding `x`, check whether `target - x` is already in the set. That finds the pair in average `O(n)` time.',
        starterCode: `#include <iostream>
#include <unordered_set>
#include <vector>

int main() {
    int n = 0;
    long long target = 0;
    std::cin >> n >> target;
    std::vector<long long> a(n);
    for (long long& x : a) std::cin >> x;

    std::unordered_set<long long> seen;
    // TODO: for each x, check whether (target - x) is already in seen.
    // If it is, print YES and stop. Otherwise insert x.
    // Print NO after the loop if no pair was found.

    std::cout << "NO" << '\\n';
    return 0;
}`,
        solution: `#include <iostream>
#include <unordered_set>
#include <vector>

int main() {
    int n = 0;
    long long target = 0;
    std::cin >> n >> target;
    std::vector<long long> a(n);
    for (long long& x : a) std::cin >> x;

    std::unordered_set<long long> seen;
    for (long long x : a) {
        if (seen.count(target - x) > 0) {
            std::cout << "YES" << '\\n';
            return 0;
        }
        seen.insert(x);
    }

    std::cout << "NO" << '\\n';
    return 0;
}`,
        hints: [
          'For each value `x`, the partner you need is `target - x`. Checking whether the partner has already appeared is a membership test.',
          'Keep `unordered_set<long long> seen` of values before the current position. Check `seen.count(target - x)` before you insert `x`, so a value cannot pair with itself.',
          'On a hit, print `YES` and `return 0`. After the loop print `NO`. The check-before-insert order also handles a value that pairs with an equal value at an earlier position.',
          '```\nseen = {}\nfor x in a:\n  if target - x in seen: print YES; stop\n  add x to seen\nprint NO\n```',
        ],
        explanation: 'Before position `j`, the set holds exactly `a[0..j-1]`. Checking for `target - a[j]` therefore finds a pair of different positions with `i < j`. Checking before inserting also prevents one element from pairing with itself when `2 * a[j] == target`.\n\nEach element causes one average `O(1)` lookup and one average `O(1)` insertion, so the pass is average `O(n)` time and `O(n)` extra space. The `target - x` subtraction uses `long long` so it stays safe even when `target` is negative.\n\nCommon mistakes: inserting before checking (a value could match itself), trying to store indices in a vector and scanning it (`O(n^2)` overall), and forgetting that negative values can pair up (`-1` and `-3` for target `-4`). The sort-and-two-pointers alternative is `O(n log n)` time and `O(1)` extra space: sort, then move one pointer from each end.',
        tests: [
          { id: 't1', name: 'Example YES', input: '4 9\n2 7 11 15\n', expectedOutput: 'YES' },
          { id: 't2', name: 'Example NO', input: '3 10\n1 2 3\n', expectedOutput: 'NO' },
          { id: 't3', name: 'Equal values at different positions', input: '2 6\n3 3\n', expectedOutput: 'YES', hidden: true },
          { id: 't4', name: 'Single element cannot pair with itself', input: '1 0\n0\n', expectedOutput: 'NO', hidden: true },
          { id: 't5', name: 'Negative pair', input: '6 -4\n-1 -3 5 1 -2 -1\n', expectedOutput: 'YES', hidden: true },
          {
            id: 't6',
            name: 'Large input with a pair',
            input: `200000 399999\n${ascendingList(200000)}\n`,
            expectedOutput: 'YES',
            hidden: true,
          },
          {
            id: 't7',
            name: 'Large input with no pair',
            input: `200000 1\n${listFrom(2, 200000)}\n`,
            expectedOutput: 'NO',
            hidden: true,
          },
        ],
        xp: 45,
      },
      {
        id: 'm12-complexity-and-tradeoffs-check-1',
        kind: 'check',
        title: 'Knowledge check',
        questions: [
          {
            id: 'm12-complexity-q1',
            question: 'A loop runs `for (int i = 1; i < n; i *= 2)`. What is its time complexity?',
            options: ['O(1)', 'O(log n)', 'O(n)', 'O(n^2)'],
            correctIndex: 1,
            explanation: 'The counter doubles: `1, 2, 4, 8, ...` until it reaches `n`. That takes about `log2(n)` iterations, so the loop is `O(log n)`.',
            optionFeedback: {
              0: '`O(1)` would mean a fixed number of steps, independent of `n`. The number of iterations still grows with `n`, just slowly.',
              2: '`O(n)` comes from a counter that increases by one each iteration. Here it doubles.',
              3: '`O(n^2)` needs two nested loops over `n`. This is a single loop.',
            },
          },
          {
            id: 'm12-complexity-q2',
            question: 'Which statement about `std::unordered_set` is accurate?',
            options: [
              'Lookups are guaranteed `O(1)` in the worst case',
              'Lookups are average `O(1)` and worst case `O(n)`',
              'Lookups are always `O(log n)`',
              'It uses `O(1)` memory for `n` elements',
            ],
            correctIndex: 1,
            explanation: 'Hashing gives average `O(1)` operations. If many keys collide in one bucket, the set degrades to a linear scan, which is worst case `O(n)`.',
            optionFeedback: {
              0: 'Hashing cannot guarantee constant time for arbitrary keys; collisions can make a lookup scan many elements.',
              2: '`O(log n)` is the guarantee of `std::set`, which keeps keys ordered in a tree.',
              3: 'The set stores every element, so its memory is `O(n)`.',
            },
          },
          {
            id: 'm12-complexity-q3',
            question: 'The constraints allow `n` up to 200,000 and your only idea is an `O(n^2)` double loop. What should you do?',
            options: [
              'Submit it; the judge is probably fast',
              'Look for an `O(n log n)` or `O(n)` way, for example with sorting or a hash set',
              'Change the loop variable to `long long`',
              'Only test with small inputs',
            ],
            correctIndex: 1,
            explanation: 'An `O(n^2)` loop at `n = 200,000` performs about 4 × 10^10 steps, far beyond a typical limit. Sorting first or using a hash structure removes the inner scan.',
            optionFeedback: {
              0: 'Hidden tests include the largest allowed input, so the slow version times out there.',
              2: 'The type of the loop variable does not change the number of iterations; `long long` only makes each one slower.',
              3: 'Small inputs are not the problem; the large hidden test is. Fix the complexity.',
            },
          },
        ],
      },
    ],
  },

  /* ================================================================== */
  /* 12.5 Communicating your reasoning                                  */
  /* ================================================================== */
  {
    id: 'm12-communicating-reasoning',
    moduleId: 'm12',
    title: 'Communicating your reasoning',
    subtitle: 'Say what you are doing, why it is correct, and what it costs.',
    estimatedMinutes: 20,
    xp: 100,
    objectives: [
      'Present a solution in a short, repeatable script',
      'State a loop invariant and use it to argue correctness',
      'Explain a trade-off in one sentence',
      'Trace a small example out loud without losing your place',
    ],
    concepts: ['communication', 'complexity-analysis'],
    steps: [
      {
        id: 'm12-communicating-reasoning-hook',
        kind: 'hook',
        title: 'Two candidates, same code',
        body: 'Two candidates submit almost identical solutions in the same interview. The first says "it works, I tested it". The second says "I count pairs with `i < j`; the outer loop fixes `i` and the inner loop checks every `j > i`, so each pair is checked once; that is `O(n^2)` time and `O(1)` extra space. With `n = 2000` that is about two million checks."\n\nThe second candidate gets the offer. The code was the same; the explanation showed they understand it and can work with others.',
        question: 'What does the second candidate explain that the first one does not?',
      },
      {
        id: 'm12-communicating-reasoning-concept-1',
        kind: 'concept',
        title: 'A short script that covers everything',
        body: 'Use the same six sentences every time:\n\n1. **Restate** the task in one sentence.\n2. **Example**: walk through the worked example in one line.\n3. **Approach**: name the structure or pattern and the plan.\n4. **Correctness**: say why the plan gives the right answer (often a loop invariant).\n5. **Complexity**: time and extra space, with the reason.\n6. **Trade-off**: one alternative and when it would be better.\n\nKeep it under a minute. Then let your code follow the plan you just described, with names that match.',
        code: `#include <iostream>
#include <vector>

// Counts pairs i < j with a[i] < a[j].
long long countLargerPairs(const std::vector<int>& a) {
    long long count = 0;
    for (std::size_t i = 0; i < a.size(); ++i) {
        for (std::size_t j = i + 1; j < a.size(); ++j) {
            if (a[i] < a[j]) {
                ++count;
            }
        }
    }
    return count;
}

int main() {
    std::vector<int> a = {2, 5, 1, 4};
    std::cout << countLargerPairs(a) << '\\n';   // 3: (2,5), (2,4), (1,4)
    return 0;
}`,
        caption: 'The function name and the comment state the task before the loops state the plan.',
      },
      {
        id: 'm12-communicating-reasoning-concept-2',
        kind: 'concept',
        title: 'State the invariant',
        body: 'A **loop invariant** is a statement that is true before the loop starts and stays true after every iteration. If the invariant holds on the last iteration and the loop ends at the right moment, the answer is correct.\n\nFor a maximum loop: "after iteration `i`, `best` is the maximum of `a[0..i]`." For a running sum: "before iteration `i`, `total` is the sum of `a[0..i-1]`."\n\nYou do not need formal notation. One clear sentence before the loop, written as a comment and said out loud, is enough to convince an interviewer.',
        code: `#include <iostream>
#include <vector>

int main() {
    std::vector<int> a = {4, 9, 2, 7};
    int best = a[0];
    // Invariant: before iteration i, best is the maximum of a[0..i-1].
    for (std::size_t i = 1; i < a.size(); ++i) {
        if (a[i] > best) {
            best = a[i];
        }
    }
    std::cout << best << '\\n';   // 9
    return 0;
}`,
        caption: 'Before the loop, `best` is the maximum of `a[0..0]`. Each iteration restores the invariant for one more element.',
        callout: {
          tone: 'tip',
          title: 'Invariants find bugs',
          body: 'If you cannot say what stays true after each iteration, the loop probably has an off-by-one or a missing reset. Write the invariant, then check the first and last iteration against it.',
        },
      },
      {
        id: 'm12-communicating-reasoning-concept-3',
        kind: 'concept',
        title: 'Explain a trade-off in one sentence',
        body: 'Use this shape: "I used **X** because **Y**. It costs **A** time and **B** space. The alternative **Z** would be better if **W**."\n\nExamples:\n\n- "I used a prefix-sum array so each range query is `O(1)`. It costs `O(n)` time to build and `O(n)` extra space. Recomputing each range would be simpler to write but `O(n)` per query, too slow for 200,000 queries."\n- "I used an `unordered_set` for average `O(1)` membership with `O(n)` memory. Sorting first would use no hash table and give a guaranteed `O(n log n)` bound."\n\nNaming the alternative shows you know the design space, even when you did not choose it.',
        code: `#include <iostream>
#include <vector>

int main() {
    std::vector<long long> a = {2, 4, 1, 3, 5};
    std::vector<long long> prefix(a.size() + 1, 0);   // O(n) extra space
    for (std::size_t i = 0; i < a.size(); ++i) {
        prefix[i + 1] = prefix[i] + a[i];             // build: O(n)
    }
    std::cout << prefix[4] - prefix[1] << '\\n';       // sum a[1..3] = 4 + 1 + 3 = 8
    return 0;
}`,
        caption: 'Two `O(n)` passes and `O(n)` memory answer every range sum in `O(1)`.',
      },
      {
        id: 'm12-communicating-reasoning-demo-1',
        kind: 'demo',
        title: 'Trace the call stack out loud',
        body: 'Step through the recursion and explain each frame as it grows and unwinds: the base case, then how each larger problem is built from a smaller one. Explaining a recursion out loud with concrete values for `n` is the fastest way to show you understand it.',
        demo: { widget: 'callStack', fn: 'factorial', n: 4 },
      },
      {
        id: 'm12-communicating-reasoning-predict-1',
        kind: 'predict',
        title: 'Predict what is printed',
        prompt: 'Explain the invariant of the loop first, then predict the output. What does the program print?',
        code: `#include <iostream>

int main() {
    int n = 1234;
    int total = 0;
    while (n > 0) {
        total += n % 10;
        n /= 10;
    }
    std::cout << total << '\\n';
    return 0;
}`,
        options: ['10', '1', '4', '0'],
        correctIndex: 0,
        explanation: 'Invariant: before each iteration, `total` is the sum of the digits already removed and `n` holds the remaining digits. Trace: `n=1234, total=4`; `n=123, total=7`; `n=12, total=9`; `n=1, total=10`; `n=0` stops. Output `10`.',
        optionFeedback: {
          1: 'You kept adding digits until one remained (the digital root). The loop stops when `n == 0`, not when `total < 10`.',
          2: 'You counted the number of digits (4) instead of adding their values.',
          3: 'You may have done `n /= 10` before adding the digit, which would skip the `4` and still not give `0`. The loop stops only when `n` has no digits left.',
        },
      },
      {
        id: 'm12-communicating-reasoning-guided-1',
        kind: 'guided',
        title: 'Guided practice: record highs',
        prompt: 'The program reads `n` and then `n` integers. An element is a **record high** if it is strictly greater than every element before it; the first element always counts. Complete the program so it prints how many record highs there are.\n\nFor example, `3 1 4 1 5 2` prints `3`: the records are `3`, `4` and `5`.\n\nBefore you code, state the invariant in one sentence: "before index `i`, `best` is the largest of `a[0..i-1]`."',
        starterCode: `#include <iostream>
#include <vector>

int main() {
    int n = 0;
    std::cin >> n;
    std::vector<long long> a(n);
    for (long long& x : a) std::cin >> x;

    long long best = a[0];
    int records = 1;   // the first element is always a record

    // TODO: for i from 1 to n - 1:
    // if a[i] > best, it is a record: increment records and set best = a[i].

    std::cout << records << '\\n';
    return 0;
}`,
        solution: `#include <iostream>
#include <vector>

int main() {
    int n = 0;
    std::cin >> n;
    std::vector<long long> a(n);
    for (long long& x : a) std::cin >> x;

    long long best = a[0];
    int records = 1;
    for (int i = 1; i < n; ++i) {
        if (a[i] > best) {
            ++records;
            best = a[i];
        }
    }

    std::cout << records << '\\n';
    return 0;
}`,
        hints: [
          'Only one value needs to be carried between iterations: the largest value seen so far.',
          'Start with `best = a[0]` and `records = 1`. For each following element, if it beats `best`, it is a new record: count it and make it the new `best`.',
          '`if (a[i] > best) { ++records; best = a[i]; }`. Use `>` not `>=`: equal values are not new records.',
          '```\nbest = a[0], records = 1\nfor i in 1..n-1:\n  if a[i] > best:\n    records++\n    best = a[i]\nprint records\n```',
        ],
        explanation: 'The invariant is: before index `i`, `best` is the largest of `a[0..i-1]`. If `a[i] > best`, then `a[i]` is greater than every earlier element, so it is a record, and setting `best = a[i]` restores the invariant for the next index. If `a[i] <= best`, the largest value is unchanged and the invariant already holds.\n\n`records` starts at 1 because the first element is always a record by definition. The strict `>` is what makes equal values not count as new records; with `>=`, the array `2 2 3 3` would give 3 records instead of 2. Time is `O(n)`, extra space `O(1)`.',
        tests: [
          { id: 't1', name: 'Example', input: '6\n3 1 4 1 5 2\n', expectedOutput: '3' },
          { id: 't2', name: 'Strictly decreasing', input: '4\n9 8 7 6\n', expectedOutput: '1' },
          { id: 't3', name: 'Single element', input: '1\n5\n', expectedOutput: '1' },
          { id: 't4', name: 'Negative records', input: '5\n-5 -3 -4 -1 -2\n', expectedOutput: '3', hidden: true },
          { id: 't5', name: 'Equal values are not records', input: '4\n2 2 3 3\n', expectedOutput: '2', hidden: true },
          { id: 't6', name: 'First element is the largest', input: '5\n5 1 2 3 4\n', expectedOutput: '1', hidden: true },
        ],
        xp: 20,
      },
      {
        id: 'm12-communicating-reasoning-challenge-1',
        kind: 'challenge',
        title: 'Challenge: the single number',
        prompt: 'Read `n` (`n` is odd, `1 <= n <= 99999`) and then `n` integers. Every value appears **exactly twice** except one value, which appears **once**. Print that value.\n\nFor example, `4 1 2 1 2` prints `4`.\n\nYou can solve this with a count map and remember to print the value whose count is 1. There is also a neat constant-space trick using `^` (XOR): `x ^ x` is `0` and `x ^ 0` is `x`, so XOR-ing every value together cancels all the pairs. Either solution is accepted; be ready to explain why it works.',
        starterCode: `#include <iostream>

int main() {
    int n = 0;
    std::cin >> n;

    long long single = 0;
    // TODO: read n values. XOR each one into single.
    // (Every pair cancels: x ^ x == 0. The value left is the single one.)

    std::cout << single << '\\n';
    return 0;
}`,
        solution: `#include <iostream>

int main() {
    int n = 0;
    std::cin >> n;

    long long single = 0;
    for (int i = 0; i < n; ++i) {
        long long x = 0;
        std::cin >> x;
        single ^= x;
    }

    std::cout << single << '\\n';
    return 0;
}`,
        hints: [
          'You could count every value in an `unordered_map` and print the one with count 1. That is `O(n)` time and `O(n)` space. Can you do it with no map at all?',
          'XOR has two useful rules: `x ^ x == 0` and `x ^ y == y ^ x`. Order does not matter, so every pair cancels whichever order it arrives in.',
          'Start `single = 0`. For every input value `x`, do `single ^= x;`. The pairs cancel in pairs, leaving the value that occurred once.',
          '```\nsingle = 0\nfor each x in input:\n  single = single ^ x\nprint single\n```',
        ],
        explanation: 'XOR is associative and commutative, so the order of the inputs does not matter. Every value that appears twice contributes `x ^ x = 0`. The only value that appears once contributes itself, and `0 ^ x = x`. The final `single` is therefore the unique value.\n\nThe loop reads and processes each value once: `O(n)` time and `O(1)` extra space, which is better than the `O(n)` map solution. `long long` holds every allowed value and its XOR stays within the same range.\n\nA common worry: XOR on signed `long long` is well defined in C++ for two\'s complement representations, and the compiler and judges use two\'s complement. The map alternative avoids the question entirely and is just as correct; mention both and pick the XOR one for the space bound.',
        tests: [
          { id: 't1', name: 'Example', input: '5\n4 1 2 1 2\n', expectedOutput: '4' },
          { id: 't2', name: 'Single element', input: '1\n-7\n', expectedOutput: '-7' },
          { id: 't3', name: 'Single at the end', input: '3\n5 5 3\n', expectedOutput: '3' },
          { id: 't4', name: 'Mixed order', input: '7\n10 -2 10 7 -2 7 1\n', expectedOutput: '1', hidden: true },
          { id: 't5', name: 'Large value', input: '5\n1000000000 1000000000 -1000000000 -1000000000 0\n', expectedOutput: '0', hidden: true },
          {
            id: 't6',
            name: 'Large input',
            input: `99999\n${ascendingList(49999)} ${ascendingList(49999)} 77777\n`,
            expectedOutput: '77777',
            hidden: true,
          },
        ],
        xp: 40,
      },
      {
        id: 'm12-communicating-reasoning-check-1',
        kind: 'check',
        title: 'Knowledge check',
        questions: [
          {
            id: 'm12-communicating-q1',
            question: 'An interviewer asks how your solution works. What is the best order?',
            options: [
              'Start with the complexity, then read the code line by line',
              'One sentence restating the task, a quick example, the approach, then correctness, complexity and a trade-off',
              'Say "it uses a hash map" and stop',
              'Apologise for the code and hope they do not ask',
            ],
            correctIndex: 1,
            explanation: 'Restating the task shows you understood it; the example grounds it; the approach and correctness show the reasoning; complexity and the trade-off show judgement.',
            optionFeedback: {
              0: 'Complexity without the approach means nothing to the listener. Start with what the task is and how you solve it.',
              2: 'Naming the structure is not an explanation. Say what it is used for and why it is correct.',
              3: 'No code is perfect, and interviewers expect a clear explanation, not an apology.',
            },
          },
          {
            id: 'm12-communicating-q2',
            question: 'What is a loop invariant?',
            options: [
              'A bug that appears only at run time',
              'A statement that is true before the loop and stays true after every iteration',
              'The number of times the loop runs',
              'The condition in the `for` statement',
            ],
            correctIndex: 1,
            explanation: 'The invariant captures what the loop has achieved so far, for example "best is the maximum of a[0..i-1]". It is the standard way to argue that a loop is correct.',
            optionFeedback: {
              0: 'A bug is the opposite of an invariant; an invariant is how you show there are none.',
              2: 'That is the iteration count, not a property that holds throughout the loop.',
              3: 'The condition decides when to stop; the invariant describes what is true while the loop runs.',
            },
          },
          {
            id: 'm12-communicating-q3',
            question: 'Which trade-off statement is accurate?',
            options: [
              'A hash set makes lookups average `O(1)` with no extra memory',
              'A hash set makes lookups average `O(1)` and uses `O(n)` extra memory',
              'Sorting is always slower than a hash set for every input size',
              'A hash set keeps its elements in sorted order',
            ],
            correctIndex: 1,
            explanation: 'The hash set stores a copy of every key, so it needs `O(n)` memory. In exchange, membership checks are average `O(1)` instead of `O(n)`.',
            optionFeedback: {
              0: 'A hash set stores every key, so memory grows with the input size.',
              2: 'For small `n`, sorting is often faster than building a hash table, because it uses no extra memory and has a simple loop.',
              3: 'Hash sets have no order. `std::set` keeps elements sorted.',
            },
          },
        ],
      },
    ],
  },
];
