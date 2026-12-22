import type { Lesson } from '../../types';

/**
 * Module 10: Algorithms and Problem Solving.
 * Prerequisites: Modules 1–9 (collections, pointers, classes, modern C++, STL,
 * data structures and their operation complexity).
 */
export const module10Lessons: Lesson[] = [
  /* ================================================================== */
  /* 10.1 Complexity analysis                                           */
  /* ================================================================== */
  {
    id: 'm10-complexity-analysis',
    moduleId: 'm10',
    title: 'Big-O: how work grows',
    subtitle: 'Count the operations that grow with the input, not the seconds.',
    estimatedMinutes: 22,
    xp: 100,
    objectives: [
      'Explain what Big-O describes and why constants are dropped',
      'Recognise the common growth rates: O(1), O(log n), O(n), O(n log n), O(n²), O(2^n)',
      'Estimate time and space complexity from a loop or a program',
      'Spot when counting operations overflows int and when halving gives O(log n)',
    ],
    concepts: ['big-o', 'complexity-analysis'],
    steps: [
      {
        id: 'm10-complexity-analysis-hook',
        kind: 'hook',
        title: 'The same answer, one hundred times apart',
        body: 'Two programs solve the same task and print the same output. On 100 values both finish instantly, so the tests pass and both look correct.\n\nOn 1,000,000 values one program finishes before you blink and the other takes minutes. The difference is not the computer or the language: it is how the amount of work grows when the input gets bigger.',
        question: 'If doubling the input size makes a program take four times as long, what shape does its work follow?',
      },
      {
        id: 'm10-complexity-analysis-concept-1',
        kind: 'concept',
        title: 'Big-O describes how work grows',
        body: '`O(...)` describes how the number of steps grows as the input size `n` grows. It ignores machine speed, constant factors and small terms, because those matter far less than the shape once `n` is large.\n\nTwo loops in a row do `2n` steps. That is still written **O(n)**: multiplying by 2 does not change the shape. A loop of `n` steps followed by a second loop of `n` steps is not O(n²); only nested loops multiply.',
        code: `#include <iostream>

int main() {
    int n = 100000;
    long long work = 0;
    for (int i = 0; i < n; ++i) {   // runs n times
        ++work;
    }
    for (int i = 0; i < n; ++i) {   // runs n times again
        ++work;
    }
    std::cout << work << '\\n';      // 200000, which is 2n -> O(n)
    return 0;
}`,
        caption: 'Sequential loops add. Only nested loops multiply their counts.',
        callout: {
          tone: 'tip',
          title: 'Drop constants and lower-order terms',
          body: '`3n + 10` is O(n). `n² + 5n + 100` is O(n²). Keep the fastest-growing term and drop the rest.',
        },
      },
      {
        id: 'm10-complexity-analysis-concept-2',
        kind: 'concept',
        title: 'The growth rates you meet every day',
        body: 'These are the shapes interviewers expect you to name from the code:\n\n- **O(1)**: one array lookup, one hash map read, one arithmetic formula.\n- **O(log n)**: the input halves each step, as in binary search.\n- **O(n)**: one pass over the data.\n- **O(n log n)**: sorting with `std::sort`.\n- **O(n²)**: a loop inside a loop over the same data: every pair.\n- **O(2^n)**: trying every subset of `n` items.\n\nHalving is why logarithms appear so often: `log2(1 000 000 000)` is about 30.',
        code: `#include <iostream>

int main() {
    long long n = 1000000000;   // one billion
    int steps = 0;
    while (n > 1) {
        n /= 2;                 // the problem halves every step
        ++steps;
    }
    std::cout << steps << '\\n'; // 29, about log2(n)
    return 0;
}`,
        caption: 'A loop that halves its variable runs about log2(n) times, not n times.',
        callout: {
          tone: 'insight',
          title: 'A billion becomes thirty',
          body: 'A binary search over a billion sorted values needs about 30 comparisons. A linear scan may need a billion. That is the whole point of O(log n).',
        },
      },
      {
        id: 'm10-complexity-analysis-concept-3',
        kind: 'concept',
        title: 'Space complexity and counting safely',
        body: 'Space complexity counts the **extra** memory a solution needs, not the input itself. Two counters are O(1) space. Copying a vector of `n` values is O(n) space. A recursion that goes `n` levels deep uses O(n) space on the call stack.\n\nWhen you count steps yourself, use `long long`: sums of loop counts such as `n(n + 1) / 2` pass 2.1 billion as soon as `n` is about 66,000, and an `int` overflows.',
        code: `#include <iostream>
#include <vector>

int main() {
    std::vector<int> a = {4, 8, 15, 16, 23, 42};
    std::vector<int> copy = a;   // O(n) extra space
    long long total = 0;         // O(1) space
    for (int x : copy) {
        total += x;
    }
    std::cout << total << '\\n';
    return 0;
}`,
        caption: 'A copy of the input doubles memory. A single running total does not grow at all.',
        callout: {
          tone: 'warning',
          title: 'Counting operations overflows int',
          body: 'For `n = 100000`, two nested loops run `100000 * 100000 = 10 000 000 000` times, which does not fit in `int`. Use `long long` whenever you count or sum step counts.',
        },
      },
      {
        id: 'm10-complexity-analysis-demo-1',
        kind: 'demo',
        title: 'Watch a loop count its steps',
        body: 'Step through the loop trace. The condition is checked once per iteration and once more to stop, and the counter increases by the step size. Doubling the range doubles the iterations: linear growth.',
        demo: { widget: 'loop', mode: 'count', from: 1, to: 8, step: 1 },
      },
      {
        id: 'm10-complexity-analysis-predict-1',
        kind: 'predict',
        title: 'Predict the iteration count',
        prompt: 'The inner loop starts at `j = i`, not at 0. How many times is `count` increased?',
        code: `#include <iostream>

int main() {
    int n = 6;
    int count = 0;
    for (int i = 0; i < n; ++i) {
        for (int j = i; j < n; ++j) {
            ++count;
        }
    }
    std::cout << count << '\\n';
    return 0;
}`,
        options: ['21', '15', '36', '12'],
        correctIndex: 0,
        explanation: 'For each `i`, the inner loop runs `n - i` times: `6 + 5 + 4 + 3 + 2 + 1 = 21`. In general that is `n(n + 1) / 2`, which is still O(n²) because the fastest-growing term is `n² / 2`.',
        optionFeedback: {
          1: '`15` is `n(n - 1) / 2`, which you get if the inner loop starts at `j = i + 1`. Here it starts at `j = i`, so `j == i` also counts: add 6 to get 21.',
          2: '`36` is `6 × 6`, the count when the inner loop starts at 0 every time. Starting at `j = i` skips the pairs below the diagonal.',
          3: '`12` is `2n`, one iteration of each loop in sequence. The loops are nested, so their counts multiply instead.',
        },
      },
      {
        id: 'm10-complexity-analysis-guided-1',
        kind: 'guided',
        title: 'Guided practice: count the halvings',
        prompt: 'Read a positive integer `n` and print how many times you divide it by 2 (integer division) before it reaches 1.\n\nFor example, `8 → 4 → 2 → 1` is 3 halvings; `1` needs 0. Complete the loop in the starter.',
        starterCode: `#include <iostream>

int main() {
    long long n = 0;
    std::cin >> n;

    long long steps = 0;
    // TODO: while n is greater than 1, divide n by 2 and add 1 to steps.

    std::cout << steps << '\\n';
    return 0;
}`,
        solution: `#include <iostream>

int main() {
    long long n = 0;
    std::cin >> n;

    long long steps = 0;
    while (n > 1) {
        n /= 2;
        ++steps;
    }

    std::cout << steps << '\\n';
    return 0;
}`,
        hints: [
          'You do not know the number of steps in advance, so a `while` loop fits better than a `for` loop with a fixed count.',
          'Repeat while `n > 1`. Each time, divide `n` by 2 with `n /= 2` and add 1 to `steps`. When `n` is 1 the loop stops.',
          'Write `while (n > 1) { n /= 2; ++steps; }`. For `n = 1` the loop body never runs and the answer is 0.',
          '```\nsteps = 0\nwhile n > 1:\n  n = n / 2\n  steps = steps + 1\nprint steps\n```',
        ],
        explanation: 'Each iteration halves `n`, so the number of iterations is `floor(log2(n))`: 8 needs 3, 10 takes `10 → 5 → 2 → 1` (3), and one billion needs 29. This is O(log n) time and O(1) space. Starting from 1 gives 0 because the condition `n > 1` is already false.',
        tests: [
          { id: 't1', name: 'Power of two', input: '8\n', expectedOutput: '3' },
          { id: 't2', name: 'Already one', input: '1\n', expectedOutput: '0' },
          { id: 't3', name: 'Not a power of two', input: '10\n', expectedOutput: '3' },
          { id: 't4', name: 'One billion', input: '1000000000\n', expectedOutput: '29', hidden: true },
          { id: 't5', name: 'Two', input: '2\n', expectedOutput: '1', hidden: true },
          { id: 't6', name: '1024', input: '1024\n', expectedOutput: '10', hidden: true },
        ],
        xp: 20,
      },
      {
        id: 'm10-complexity-analysis-challenge-1',
        kind: 'challenge',
        title: 'Challenge: sum from 1 to n in constant time',
        prompt: 'Read a positive integer `n` (`1 <= n <= 1 000 000 000`) and print the sum `1 + 2 + ... + n`.\n\nA loop with a billion additions is too slow. The sum has a closed form: `n * (n + 1) / 2`. Use `long long` for the result. One of the two factors is always even, so either multiply then divide, or divide the even factor first.\n\nFor example, `n = 10` gives `55`.',
        starterCode: `#include <iostream>

int main() {
    long long n = 0;
    std::cin >> n;

    // TODO: compute n * (n + 1) / 2 with long long. Do not use a loop.
    long long total = 0;

    std::cout << total << '\\n';
    return 0;
}`,
        solution: `#include <iostream>

int main() {
    long long n = 0;
    std::cin >> n;

    long long total = n * (n + 1) / 2;

    std::cout << total << '\\n';
    return 0;
}`,
        hints: [
          'A loop over one billion values is O(n) and will time out. Look for a formula that needs the same number of operations for every `n`.',
          'The formula is `n * (n + 1) / 2`. With `n = 1 000 000 000` the product is about `10^18`, which fits in `long long` (up to about `9.2 * 10^18`), but not in `int`.',
          'Write `long long total = n * (n + 1) / 2;`. Make sure `n` is `long long`; if it were `int`, the multiplication would overflow before the result is stored.',
          '```\nread n as long long\ntotal = n * (n + 1) / 2\nprint total\n```',
        ],
        explanation: 'The sum of the first `n` integers is `n(n + 1) / 2`. The product of any two consecutive integers is even, so the division always gives an exact whole number. The program does one multiplication and one division no matter how big `n` is: O(1) time and O(1) space.\n\nBecause `n` is read into a `long long`, the product is computed in 64-bit arithmetic and does not overflow for `n` up to one billion. If `n` were an `int`, `n * (n + 1)` would overflow long before the answer is stored.',
        tests: [
          { id: 't1', name: 'Example', input: '10\n', expectedOutput: '55' },
          { id: 't2', name: 'Smallest input', input: '1\n', expectedOutput: '1' },
          { id: 't3', name: 'One hundred', input: '100\n', expectedOutput: '5050' },
          { id: 't4', name: 'One billion', input: '1000000000\n', expectedOutput: '500000000500000000', hidden: true },
          { id: 't5', name: 'Large odd input', input: '999999999\n', expectedOutput: '499999999500000000', hidden: true },
        ],
        xp: 40,
      },
      {
        id: 'm10-complexity-analysis-check-1',
        kind: 'check',
        title: 'Knowledge check',
        questions: [
          {
            id: 'm10-complexity-analysis-q1',
            question: 'Which growth rate is the slowest for large `n`?',
            options: ['O(n²)', 'O(n log n)', 'O(n)', 'O(log n)'],
            correctIndex: 3,
            explanation: 'O(log n) grows slowest. For `n = 1 000 000`, `log2(n)` is about 20, while `n` is a million and `n log n` is about 20 million.',
            optionFeedback: {
              0: 'O(n²) grows fastest of these four: doubling `n` multiplies the work by four.',
              1: 'O(n log n) is slower than O(n) because it multiplies the linear work by the logarithm.',
              2: 'O(n) is faster than O(n log n) and O(n²), but O(log n) is smaller still.',
            },
          },
          {
            id: 'm10-complexity-analysis-q2',
            question: 'What is the time complexity of this code?\n\n```cpp\nfor (int i = 0; i < n; ++i)\n    for (int j = i; j < n; ++j)\n        ++count;\n```',
            options: ['O(n)', 'O(n log n)', 'O(n²)', 'O(2^n)'],
            correctIndex: 2,
            explanation: 'The inner loop runs `n + (n - 1) + ... + 1 = n(n + 1) / 2` times. The fastest-growing term is `n²`, so the complexity is O(n²).',
            optionFeedback: {
              0: 'There are two nested loops, so the work grows faster than one pass. The inner loop averages about `n / 2` iterations for every outer step.',
              1: 'O(n log n) comes from halving or a divide-and-conquer step. Here the inner loop only shrinks by one each outer step, which gives a quadratic total.',
              3: 'O(2^n) would come from trying subsets or a recursion with two calls per level. Counting pairs is only quadratic.',
            },
          },
          {
            id: 'm10-complexity-analysis-q3',
            question: 'A function builds a second vector that holds the same `n` integers as its input, then returns it. What is the extra space complexity?',
            options: ['O(1)', 'O(log n)', 'O(n)', 'O(n²)'],
            correctIndex: 2,
            explanation: 'The copy holds one extra value per input element, so the extra memory grows in direct proportion to `n`: O(n).',
            optionFeedback: {
              0: 'O(1) would mean a fixed number of extra variables, such as a single counter. A vector of `n` values is not fixed.',
              1: 'O(log n) extra space comes from halving, such as recursion depth of a binary search. A copy is not halving anything.',
              3: 'O(n²) would need `n` values for each of `n` positions, such as a full grid or a matrix. One copy is a single row of length `n`.',
            },
          },
        ],
      },
    ],
  },

  /* ================================================================== */
  /* 10.2 Searching and sorting                                         */
  /* ================================================================== */
  {
    id: 'm10-searching-and-sorting',
    moduleId: 'm10',
    title: 'Searching and sorting: the log n shortcut',
    subtitle: 'Why sorted data is cheap to search, and what std::sort costs.',
    estimatedMinutes: 24,
    xp: 100,
    objectives: [
      'Compare linear search with binary search and state their complexities',
      'Write a correct binary search, including duplicate values and the first occurrence',
      'Use std::sort, std::binary_search, std::lower_bound and std::upper_bound',
      'Decide when sorting first pays for itself across many queries',
    ],
    concepts: ['searching', 'sorting', 'big-o'],
    steps: [
      {
        id: 'm10-searching-and-sorting-hook',
        kind: 'hook',
        title: 'The phone book',
        body: 'Someone asks for a name in a sorted phone book of one million entries. You open the book in the middle and decide which half to keep. You repeat with what is left.\n\nA program that checks every entry from the start would make up to a million comparisons. How many does the halving method need?',
        question: 'After how many halvings is one million reduced to a single entry?',
      },
      {
        id: 'm10-searching-and-sorting-concept-1',
        kind: 'concept',
        title: 'Linear search, and what sorted data buys you',
        body: 'A **linear search** checks each element in turn. It works on any order, and it costs O(n): on average half the array, worst case all of it.\n\nIf the array is sorted, you can throw away half of the remaining data after one comparison. That is **binary search**, and it costs O(log n): a million entries need about 20 comparisons. The price is that the data must be sorted first.',
        code: `#include <iostream>
#include <vector>

int main() {
    std::vector<int> a = {9, 3, 7, 1, 5};
    int target = 7;
    for (int i = 0; i < static_cast<int>(a.size()); ++i) {
        if (a[i] == target) {
            std::cout << "found at " << i << '\\n';   // index 2
            break;
        }
    }
    return 0;
}`,
        caption: 'Linear search works on unsorted data, but it must look at each element.',
      },
      {
        id: 'm10-searching-and-sorting-concept-2',
        kind: 'concept',
        title: 'Binary search: halve the range each step',
        body: 'Keep a range `[lo, hi]` of indexes that may still contain the target. Look at the middle. If it is too small, the answer is to the right; if it is too big, the answer is to the left. Each step halves the range.\n\nUse `mid = lo + (hi - lo) / 2` and move `lo` to `mid + 1` or `hi` to `mid - 1`. With `lo <= hi`, the loop stops when the range is empty. When duplicates exist, save a found index and keep searching left to find the **first** occurrence.',
        code: `#include <iostream>
#include <vector>

int binarySearch(const std::vector<int>& a, int target) {
    int lo = 0;
    int hi = static_cast<int>(a.size()) - 1;
    while (lo <= hi) {
        int mid = lo + (hi - lo) / 2;
        if (a[mid] == target) return mid;
        if (a[mid] < target) lo = mid + 1;
        else hi = mid - 1;
    }
    return -1;
}

int main() {
    std::vector<int> a = {1, 3, 5, 7, 9, 11};
    std::cout << binarySearch(a, 7) << '\\n';    // 3
    std::cout << binarySearch(a, 4) << '\\n';    // -1
    return 0;
}`,
        caption: 'The range shrinks by half on every iteration, so the loop runs O(log n) times.',
        callout: {
          tone: 'pitfall',
          title: 'Two classic binary search bugs',
          body: 'Writing `lo = mid` or `hi = mid` instead of `mid + 1` / `mid - 1` can loop forever when the range has two elements. Writing `mid = (lo + hi) / 2` can overflow when both values are large. Use `lo <= hi` and check that the loop makes progress.',
        },
      },
      {
        id: 'm10-searching-and-sorting-concept-3',
        kind: 'concept',
        title: 'std::sort and the standard search tools',
        body: '`std::sort` sorts any random-access range in O(n log n) comparisons and O(log n) stack space. It is not stable; use `std::stable_sort` if equal elements must keep their order.\n\nOn a **sorted** range:\n\n- `std::binary_search(first, last, value)` returns `true` or `false`.\n- `std::lower_bound(first, last, value)` returns an iterator to the first element not less than `value`.\n- `std::upper_bound(first, last, value)` returns an iterator to the first element greater than `value`.\n\n`upper_bound - begin` is exactly the count of elements `<= value`.',
        code: `#include <algorithm>
#include <iostream>
#include <vector>

int main() {
    std::vector<int> a = {5, 1, 4, 2, 3};
    std::sort(a.begin(), a.end());                 // 1 2 3 4 5

    bool has3 = std::binary_search(a.begin(), a.end(), 3);
    int le3 = static_cast<int>(std::upper_bound(a.begin(), a.end(), 3) - a.begin());
    auto first2 = std::lower_bound(a.begin(), a.end(), 2);

    std::cout << has3 << ' ' << le3 << ' ' << *first2 << '\\n';   // 1 3 2
    return 0;
}`,
        caption: 'Sort once in O(n log n), then each query is O(log n).',
        callout: {
          tone: 'tip',
          title: 'Sort once, query many times',
          body: 'For `q` queries on the same data, sorting first gives `O(n log n + q log n)`. Answering each query with a linear scan costs `O(q n)`, which is far worse when both are large.',
        },
      },
      {
        id: 'm10-searching-and-sorting-demo-1',
        kind: 'demo',
        title: 'Sorted indexes and addresses',
        body: 'Click a cell to see its index and address. In sorted data, the middle cell divides the values into a smaller half on the left and a larger half on the right. That is the cell binary search looks at first.',
        demo: { widget: 'arrayIndex', values: [2, 5, 8, 12, 16, 23, 38, 56] },
      },
      {
        id: 'm10-searching-and-sorting-predict-1',
        kind: 'predict',
        title: 'Count the loop iterations',
        prompt: 'The array has 6 sorted elements and the target is 7. How many times does the `while` loop run before it breaks?',
        code: `#include <iostream>

int main() {
    int a[] = {1, 3, 5, 7, 9, 11};
    int lo = 0, hi = 5, target = 7;
    int steps = 0;
    while (lo <= hi) {
        int mid = (lo + hi) / 2;
        ++steps;
        if (a[mid] == target) break;
        if (a[mid] < target) lo = mid + 1;
        else hi = mid - 1;
    }
    std::cout << steps << '\\n';
    return 0;
}`,
        options: ['3', '2', '6', '1'],
        correctIndex: 0,
        explanation: 'Step 1: `lo = 0, hi = 5`, `mid = 2`, `a[2] = 5 < 7`, so `lo = 3`. Step 2: `mid = (3 + 5) / 2 = 4`, `a[4] = 9 > 7`, so `hi = 3`. Step 3: `mid = (3 + 3) / 2 = 3`, `a[3] = 7`, break. That is 3 iterations.',
        optionFeedback: {
          1: '`2` would mean it found 7 on the second look. After two looks the range is just index 3, and it still needs a third look at `a[3]`.',
          2: '`6` is a linear scan, not binary search. The range halves each step: 6 elements need at most 3 looks.',
          3: '`1` would need the target at the middle index 2, but `a[2]` is 5, not 7.',
        },
      },
      {
        id: 'm10-searching-and-sorting-guided-1',
        kind: 'guided',
        title: 'Guided practice: binary search with duplicates',
        prompt: 'Read an integer `n`, then `n` sorted integers, then a `target`. Print the index of the **first** occurrence of `target`, or `-1` if it is not present.\n\nComplete the binary search. When you find the target, do not stop at once: remember the index and keep searching to the left, because an earlier copy may exist.',
        starterCode: `#include <iostream>
#include <vector>

int main() {
    int n = 0;
    std::cin >> n;
    std::vector<int> a(n);
    for (int i = 0; i < n; ++i) {
        std::cin >> a[i];
    }
    int target = 0;
    std::cin >> target;

    int lo = 0, hi = n - 1;
    int answer = -1;
    // TODO: binary search. On a match, set answer = mid and keep
    // searching the left half with hi = mid - 1.

    std::cout << answer << '\\n';
    return 0;
}`,
        solution: `#include <iostream>
#include <vector>

int main() {
    int n = 0;
    std::cin >> n;
    std::vector<int> a(n);
    for (int i = 0; i < n; ++i) {
        std::cin >> a[i];
    }
    int target = 0;
    std::cin >> target;

    int lo = 0, hi = n - 1;
    int answer = -1;
    while (lo <= hi) {
        int mid = lo + (hi - lo) / 2;
        if (a[mid] == target) {
            answer = mid;
            hi = mid - 1;
        } else if (a[mid] < target) {
            lo = mid + 1;
        } else {
            hi = mid - 1;
        }
    }

    std::cout << answer << '\\n';
    return 0;
}`,
        hints: [
          'Use three branches: too small, too big, and equal. The equal branch should not `break`; it should record the index and keep looking left.',
          'On `a[mid] == target`, set `answer = mid` and `hi = mid - 1`. On `a[mid] < target` set `lo = mid + 1`; otherwise set `hi = mid - 1`.',
          'Keep the loop `while (lo <= hi)` so it ends when the range is empty. Calculate `mid = lo + (hi - lo) / 2` so large indexes cannot overflow.',
          '```\nanswer = -1\nwhile lo <= hi:\n  mid = lo + (hi - lo) / 2\n  if a[mid] == target: answer = mid; hi = mid - 1\n  else if a[mid] < target: lo = mid + 1\n  else: hi = mid - 1\nprint answer\n```',
        ],
        explanation: 'Each iteration halves the search range, so the loop runs O(log n) times. Moving `hi` to `mid - 1` on a match keeps the invariant that any earlier copy of the target must be in the remaining left range. When no copy exists, `answer` stays `-1`.\n\nFor the input `1 2 2 2 2 5 9` with target `2`, middle index 3 holds `2`, so `answer = 3` and `hi = 2`; then middle index 1 holds `2`, so `answer = 1` and `hi = 0`; index 0 holds `1 < 2`, so `lo = 1`; the range is empty and the first occurrence `1` is printed. Space is O(1) on top of the input.',
        tests: [
          { id: 't1', name: 'Example', input: '5\n1 3 5 7 9\n7\n', expectedOutput: '3' },
          { id: 't2', name: 'Missing value', input: '4\n1 2 3 4\n5\n', expectedOutput: '-1' },
          { id: 't3', name: 'Single element', input: '1\n42\n42\n', expectedOutput: '0' },
          { id: 't4', name: 'Duplicates', input: '7\n1 2 2 2 2 5 9\n2\n', expectedOutput: '1', hidden: true },
          { id: 't5', name: 'First element', input: '5\n-10 -3 0 4 8\n-10\n', expectedOutput: '0', hidden: true },
          { id: 't6', name: 'Last element', input: '5\n-10 -3 0 4 8\n8\n', expectedOutput: '4', hidden: true },
        ],
        xp: 20,
      },
      {
        id: 'm10-searching-and-sorting-challenge-1',
        kind: 'challenge',
        title: 'Challenge: count values up to each query',
        prompt: 'Read `n` and `q`, then `n` **sorted** integers, then `q` query values (one per line). For each query `x`, print how many of the `n` integers are **less than or equal to** `x`.\n\nBoth `n` and `q` can reach 100,000, so a linear scan per query is too slow. Use binary search. `std::upper_bound` returns an iterator to the first element greater than `x`; its distance from `begin()` is the count you need. You may also write the binary search by hand.\n\nFor the array `1 2 3 4 5`, queries `3`, `0` and `9` give `3`, `0` and `5`.',
        starterCode: `#include <algorithm>
#include <iostream>
#include <vector>

int main() {
    std::ios::sync_with_stdio(false);
    std::cin.tie(nullptr);

    int n = 0, q = 0;
    std::cin >> n >> q;
    std::vector<int> a(n);
    for (int i = 0; i < n; ++i) {
        std::cin >> a[i];
    }

    for (int i = 0; i < q; ++i) {
        long long x = 0;
        std::cin >> x;
        // TODO: count how many elements of a are <= x in O(log n),
        // then print the count on its own line.
        (void)x;
        std::cout << 0 << '\\n';
    }
    return 0;
}`,
        solution: `#include <algorithm>
#include <iostream>
#include <vector>

int main() {
    std::ios::sync_with_stdio(false);
    std::cin.tie(nullptr);

    int n = 0, q = 0;
    std::cin >> n >> q;
    std::vector<int> a(n);
    for (int i = 0; i < n; ++i) {
        std::cin >> a[i];
    }

    for (int i = 0; i < q; ++i) {
        long long x = 0;
        std::cin >> x;
        auto it = std::upper_bound(a.begin(), a.end(), x);
        std::cout << (it - a.begin()) << '\\n';
    }
    return 0;
}`,
        hints: [
          'For each query, you need the position of the first element that is strictly greater than `x`. Everything before that position is `<= x`.',
          '`std::upper_bound(a.begin(), a.end(), x)` finds that position on a sorted range. The count is `upper_bound(...) - a.begin()`.',
          'Read `x` as `long long` so values outside the range of `int` still compare correctly, then print `static_cast<long long>(it - a.begin())`.',
          '```\nfor each query x:\n  it = upper_bound(a.begin(), a.end(), x)\n  print (it - a.begin())\n```',
        ],
        explanation: 'The array is already sorted, so `upper_bound` can halve the range on every comparison: O(log n) per query. Across `q` queries the total time is O(n + q log n), and the space is O(n) for the array. Using `long long` for the query value is deliberate: a query such as `-2 000 000 000` is below `INT_MIN`, so reading it into an `int` would fail and then every comparison would be wrong.\n\n`upper_bound` counts elements `<= x`. `lower_bound` finds the first element `>= x`, which would count elements `< x` instead. With duplicates, for example `2 2 2 2` and `x = 2`, `upper_bound` lands after all four copies, so the count is 4.',
        tests: [
          { id: 't1', name: 'Example', input: '5 3\n1 2 3 4 5\n3\n0\n9\n', expectedOutput: '3\n0\n5' },
          { id: 't2', name: 'All equal', input: '4 2\n2 2 2 2\n2\n1\n', expectedOutput: '4\n0' },
          { id: 't3', name: 'Negative values', input: '1 2\n-5\n-5\n-6\n', expectedOutput: '1\n0' },
          { id: 't4', name: 'Duplicates in the middle', input: '6 3\n1 1 2 2 2 3\n2\n3\n1\n', expectedOutput: '5\n6\n2', hidden: true },
          { id: 't5', name: 'Values beyond int range', input: '3 2\n-2000000000 0 2000000000\n-3000000000\n3000000000\n', expectedOutput: '0\n3', hidden: true },
          {
            id: 't6',
            name: 'Large array',
            input: '100000 3\n' + Array.from({ length: 100000 }, (_, i) => i + 1).join(' ') + '\n0\n50000\n100000\n',
            expectedOutput: '0\n50000\n100000',
            hidden: true,
          },
        ],
        xp: 40,
      },
      {
        id: 'm10-searching-and-sorting-check-1',
        kind: 'check',
        title: 'Knowledge check',
        questions: [
          {
            id: 'm10-searching-and-sorting-q1',
            question: 'You have `n = 100 000` sorted values and `q = 100 000` queries. What is the cost of sorting once (already done) and answering each query with binary search?',
            options: ['O(n + q)', 'O((n + q) log n)', 'O(n log n + q log n)', 'O(q n)'],
            correctIndex: 2,
            explanation: 'Sorting `n` values costs O(n log n). Each of the `q` queries costs O(log n), so all queries cost O(q log n). The sum is O(n log n + q log n).',
            optionFeedback: {
              0: 'O(n + q) would mean each query is O(1), as with a direct index or a hash lookup. Binary search still takes O(log n) comparisons per query.',
              1: 'Check the `n` part: sorting `n` values is O(n log n), not O(n). Only the queries are O(q log n).',
              3: 'O(q n) is the cost of a linear scan per query, which is what you avoid by sorting and using binary search.',
            },
          },
          {
            id: 'm10-searching-and-sorting-q2',
            question: 'Which requirement must hold before `std::binary_search` can be used?',
            options: [
              'The range must be sorted with respect to the value being searched.',
              'The range must contain no duplicates.',
              'The range must be a `std::vector`.',
              'The value must appear at least once.',
            ],
            correctIndex: 0,
            explanation: 'Binary search decides which half to discard from comparisons with the middle element. That is only valid when the data is sorted. Duplicates, missing values and other contiguous containers are all fine.',
            optionFeedback: {
              1: 'Duplicates are allowed. Binary search may return any matching position, and `std::binary_search` still answers correctly.',
              2: 'It works on any random-access range, including `std::array` and raw arrays via pointers.',
              3: 'A missing value is a normal result: `std::binary_search` returns `false`.',
            },
          },
          {
            id: 'm10-searching-and-sorting-q3',
            question: 'What is the worst-case time complexity of binary search on a sorted array of `n` elements?',
            options: ['O(1)', 'O(log n)', 'O(n)', 'O(n log n)'],
            correctIndex: 1,
            explanation: 'Each iteration halves the remaining range. After about `log2(n)` iterations the range is empty, so the worst case is O(log n).',
            optionFeedback: {
              0: 'O(1) is a single lookup by index. Binary search does not know the answer up front; it makes about `log2(n)` comparisons.',
              2: 'O(n) is a linear scan. Binary search discards half the data each step and is much faster on large inputs.',
              3: 'O(n log n) is the cost of sorting the data in the first place, not of one binary search on sorted data.',
            },
          },
        ],
      },
    ],
  },

  /* ================================================================== */
  /* 10.3 Two pointers and sliding windows                              */
  /* ================================================================== */
  {
    id: 'm10-two-pointers-and-windows',
    moduleId: 'm10',
    title: 'Two pointers and sliding windows',
    subtitle: 'Walk one window over the data to turn O(n²) into O(n).',
    estimatedMinutes: 25,
    xp: 110,
    objectives: [
      'Use two pointers moving toward each other on sorted data',
      'Slide a fixed-size or variable-size window with left and right indexes',
      'Explain why a sliding window is O(n): each element enters and leaves once',
      'Recognise when a window needs non-negative values or a monotone condition',
    ],
    concepts: ['two-pointers', 'sliding-window', 'greedy'],
    steps: [
      {
        id: 'm10-two-pointers-and-windows-hook',
        kind: 'hook',
        title: 'Re-summing the same numbers',
        body: 'A sensor reports one reading per second. You want the largest total over any four consecutive readings, and the list has 100,000 readings.\n\nOne way is to add four numbers for every starting position: 400,000 additions. But the next window shares three of its four readings with the current one. Which single addition and which single subtraction would move you to the next window?',
        question: 'When the window slides one step to the right, which element enters and which element leaves?',
      },
      {
        id: 'm10-two-pointers-and-windows-concept-1',
        kind: 'concept',
        title: 'Two pointers moving toward each other',
        body: 'When the data is sorted, one pointer can start at the left and one at the right. You compare, then move whichever pointer keeps the answer possible. Each pointer moves in one direction only, so together they take at most `n` moves instead of `n²` pairs.\n\nExample: find two numbers in a **sorted** array that add up to a target. If the sum is too small, move the left pointer right; if it is too large, move the right pointer left; if it matches, you are done.',
        code: `#include <iostream>
#include <vector>

int main() {
    std::vector<int> a = {1, 2, 4, 7, 11, 15};
    int target = 18;
    int left = 0;
    int right = static_cast<int>(a.size()) - 1;
    while (left < right) {
        int sum = a[left] + a[right];
        if (sum == target) {
            std::cout << a[left] << ' ' << a[right] << '\\n';   // 7 11
            return 0;
        }
        if (sum < target) ++left;
        else --right;
    }
    return 0;
}`,
        caption: 'Each pointer only moves inward, so the loop runs at most n times in total.',
        callout: {
          tone: 'tip',
          title: 'Why sorted matters here',
          body: 'If the array is not sorted, shrinking the range can throw away a useful value. Sort first if the problem allows it; note that sorting costs O(n log n).',
        },
      },
      {
        id: 'm10-two-pointers-and-windows-concept-2',
        kind: 'concept',
        title: 'The sliding window: add the right, remove the left',
        body: 'A **window** is a contiguous range `[left, right]`. Moving the window one step right means adding the element that enters at `right` and subtracting the element that leaves at `left`.\n\nFor a **fixed-size** window of length `k`: compute the first window with a loop of `k` steps, then slide `n - k` times, each in O(1). The total is O(n), not O(n·k).\n\nFor a **variable-size** window, let `right` sweep through the data and move `left` forward only while the window breaks a condition. Every element enters once and leaves once.',
        code: `#include <iostream>
#include <vector>

int main() {
    std::vector<int> a = {3, 8, 2, 5, 7};
    int k = 3;
    int sum = 0;
    for (int i = 0; i < k; ++i) sum += a[i];   // first window: 13
    int best = sum;
    for (int i = k; i < static_cast<int>(a.size()); ++i) {
        sum += a[i] - a[i - k];                 // enter right, leave left
        if (sum > best) best = sum;
    }
    std::cout << best << '\\n';                 // 15 (8 + 2 + 5)
    return 0;
}`,
        caption: 'Each slide is one addition and one subtraction, no matter how big the window is.',
        callout: {
          tone: 'warning',
          title: 'Subtract exactly the element that left',
          body: 'When the window has length `k` and you add `a[i]`, the element leaving is `a[i - k]`, not `a[i - k + 1]`. Test with `k = 1` and `k = n` to catch off-by-one errors.',
        },
      },
      {
        id: 'm10-two-pointers-and-windows-concept-3',
        kind: 'concept',
        title: 'When can the left pointer move safely?',
        body: 'A variable window works when moving `right` can only make the condition **worse or stay the same**, and moving `left` can only make it **better or stay the same**. With non-negative numbers and a sum limit, adding increases the sum and removing decreases it, so both hold and the window never needs to move backwards.\n\nIf values can be negative, removing an element can increase the sum, and the two-pointer window gives wrong answers. Use prefix sums with a map instead. The same monotone idea underlies greedy sorting: sort by the right key, then scan once making the locally best choice that stays safe.',
        code: `#include <iostream>
#include <vector>

int main() {
    std::vector<int> a = {2, 1, 5, 1, 3, 2};
    int limit = 7;
    int left = 0, sum = 0, best = 0;
    for (int right = 0; right < static_cast<int>(a.size()); ++right) {
        sum += a[right];
        while (sum > limit) {          // shrink until the window is valid
            sum -= a[left];
            ++left;
        }
        if (right - left + 1 > best) best = right - left + 1;
    }
    std::cout << best << '\\n';         // 3: 1 5 1 or 1 3 2
    return 0;
}`,
        caption: 'Enlarge with the right pointer, shrink with the left pointer until the window is valid again.',
        callout: {
          tone: 'insight',
          title: 'Each element enters once and leaves once',
          body: 'Both pointers only move forward, so the total work is O(n) even though there is a loop inside a loop. Space is O(1).',
        },
      },
      {
        id: 'm10-two-pointers-and-windows-demo-1',
        kind: 'demo',
        title: 'A list as a window',
        body: 'Add and remove values at the back and the front of this list. A sliding window only touches the two ends: it adds at the right end and removes at the left end, never in the middle.',
        demo: { widget: 'vectorOps', initial: [2, 6, 3, 8, 1, 4] },
      },
      {
        id: 'm10-two-pointers-and-windows-predict-1',
        kind: 'predict',
        title: 'Track the sliding window',
        prompt: 'The window length is `k = 4`. What is the largest window sum printed at the end?',
        code: `#include <iostream>

int main() {
    int a[] = {1, 4, 2, 10, 2, 3, 1, 0, 20};
    int k = 4, sum = 0;
    for (int i = 0; i < k; ++i) sum += a[i];
    int best = sum;
    for (int i = k; i < 9; ++i) {
        sum += a[i] - a[i - k];
        if (sum > best) best = sum;
    }
    std::cout << best << '\\n';
    return 0;
}`,
        options: ['24', '17', '26', '16'],
        correctIndex: 0,
        explanation: 'First window: `1 + 4 + 2 + 10 = 17`. Then each slide adds `a[i]` and removes `a[i - 4]`: `17 + 2 - 1 = 18`, `18 + 3 - 4 = 17`, `17 + 1 - 2 = 16`, `16 + 0 - 10 = 6`, `6 + 20 - 2 = 24`. The largest is `24` from the window `3, 1, 0, 20`.',
        optionFeedback: {
          1: '`17` is only the first window. Later windows grow to 18, then to 24 at the end of the array.',
          2: '`26` is `20 + 3 + 2 + 1`, the four largest values anywhere in the array. The window must be consecutive, so `10, 2, 3, 1` between them cannot be skipped.',
          3: '`16` is the sum of the window `10, 2, 3, 1`. The loop does not stop there: the last slide adds `20` and removes `2`, reaching `24`.',
        },
      },
      {
        id: 'm10-two-pointers-and-windows-guided-1',
        kind: 'guided',
        title: 'Guided practice: best k consecutive readings',
        prompt: 'Read `n` and `k`, then `n` integers. Print the largest sum of any `k` **consecutive** values.\n\n`2 <= n <= 100 000`, `1 <= k <= n`, and each value can be as large as `10^9` or as negative as `-10^9`. Use `long long` for the window sum and the best sum. Complete the sliding loop in the starter.',
        starterCode: `#include <iostream>
#include <vector>

int main() {
    int n = 0, k = 0;
    std::cin >> n >> k;
    std::vector<long long> a(n);
    for (int i = 0; i < n; ++i) {
        std::cin >> a[i];
    }

    long long sum = 0;
    for (int i = 0; i < k; ++i) {
        sum += a[i];
    }
    long long best = sum;

    // TODO: slide the window from i = k to n - 1.
    // Add a[i], subtract the element that leaves, then update best.

    std::cout << best << '\\n';
    return 0;
}`,
        solution: `#include <iostream>
#include <vector>

int main() {
    int n = 0, k = 0;
    std::cin >> n >> k;
    std::vector<long long> a(n);
    for (int i = 0; i < n; ++i) {
        std::cin >> a[i];
    }

    long long sum = 0;
    for (int i = 0; i < k; ++i) {
        sum += a[i];
    }
    long long best = sum;

    for (int i = k; i < n; ++i) {
        sum += a[i] - a[i - k];
        if (sum > best) {
            best = sum;
        }
    }

    std::cout << best << '\\n';
    return 0;
}`,
        hints: [
          'The first window is `a[0]` to `a[k - 1]`. When the window ends at index `i`, the element that left is `a[i - k]`.',
          'Inside the loop write `sum += a[i] - a[i - k];` and then `if (sum > best) best = sum;`.',
          'Start with `best = sum` after building the first window. Do not start `best` from 0: every window could be negative.',
          '```\nsum = a[0] + ... + a[k-1]\nbest = sum\nfor i in k..n-1:\n  sum = sum + a[i] - a[i - k]\n  best = max(best, sum)\nprint best\n```',
        ],
        explanation: 'The first window is built with `k` additions. Each of the remaining `n - k` windows costs one addition and one subtraction, so the total is O(n) time and O(n) space for the input array. Initialising `best` from the first window, and not from 0, is essential when all values are negative: for `-1 -2 -3` with `k = n` the answer is `-6`.\n\nAll sums use `long long`: `k` values of `10^9` reach `10^14`, which does not fit in `int`. The element that leaves when the window ends at `i` is `a[i - k]`, because the window before the slide covers `i - k` to `i - 1`.',
        tests: [
          { id: 't1', name: 'Example', input: '9 4\n1 4 2 10 2 3 1 0 20\n', expectedOutput: '24' },
          { id: 't2', name: 'Whole array, all negative', input: '5 5\n-1 -2 -3 -4 -5\n', expectedOutput: '-15' },
          { id: 't3', name: 'Window of one', input: '3 1\n-7 4 -2\n', expectedOutput: '4' },
          { id: 't4', name: 'Large values', input: '6 2\n1000000000 1000000000 -1000000000 1000000000 1000000000 0\n', expectedOutput: '2000000000', hidden: true },
          { id: 't5', name: 'All equal', input: '5 3\n5 5 5 5 5\n', expectedOutput: '15', hidden: true },
          { id: 't6', name: 'Best window at the end', input: '6 2\n-5 -5 -5 -5 1 10\n', expectedOutput: '11', hidden: true },
        ],
        xp: 20,
      },
      {
        id: 'm10-two-pointers-and-windows-challenge-1',
        kind: 'challenge',
        title: 'Challenge: shortest subarray with sum at least target',
        prompt: 'Read `n` and a `target`, then `n` **positive** integers. Find the length of the shortest contiguous subarray whose sum is **at least** `target`. Print `-1` if no such subarray exists.\n\nAll values are positive, so adding an element to a window only increases its sum, and removing the left element only decreases it. That is what makes a variable-size sliding window safe. `1 <= n <= 100 000`, values up to `10^9`, and the target fits in a 64-bit integer. Use `long long` for sums.\n\nFor `target = 7` and `2 3 1 2 4 3`, the subarray `4 3` has sum `7` and length `2`, which is the shortest.',
        starterCode: `#include <iostream>
#include <vector>

int main() {
    int n = 0;
    long long target = 0;
    std::cin >> n >> target;
    std::vector<long long> a(n);
    for (int i = 0; i < n; ++i) {
        std::cin >> a[i];
    }

    int best = n + 1;
    int left = 0;
    long long sum = 0;

    // TODO: for each right index, add a[right] to sum.
    // While sum >= target, update best and remove a[left], then ++left.

    if (best == n + 1) {
        std::cout << -1 << '\\n';
    } else {
        std::cout << best << '\\n';
    }
    return 0;
}`,
        solution: `#include <iostream>
#include <vector>

int main() {
    int n = 0;
    long long target = 0;
    std::cin >> n >> target;
    std::vector<long long> a(n);
    for (int i = 0; i < n; ++i) {
        std::cin >> a[i];
    }

    int best = n + 1;
    int left = 0;
    long long sum = 0;

    for (int right = 0; right < n; ++right) {
        sum += a[right];
        while (sum >= target) {
            if (right - left + 1 < best) {
                best = right - left + 1;
            }
            sum -= a[left];
            ++left;
        }
    }

    if (best == n + 1) {
        std::cout << -1 << '\\n';
    } else {
        std::cout << best << '\\n';
    }
    return 0;
}`,
        hints: [
          'Maintain a window `[left, right]`. Move `right` forward one element at a time and never move it back.',
          'Whenever the window sum is at least `target`, record its length and then try to remove `a[left]` to see if a shorter valid window exists.',
          'Use `while (sum >= target) { best = min(best, right - left + 1); sum -= a[left]; ++left; }` inside the loop over `right`.',
          '```\nbest = n + 1\nleft = 0, sum = 0\nfor right in 0..n-1:\n  sum += a[right]\n  while sum >= target:\n    best = min(best, right - left + 1)\n    sum -= a[left]; left++\nprint -1 if best == n + 1 else best\n```',
        ],
        explanation: 'Because every value is positive, the window sum only grows when `right` moves right and only shrinks when `left` moves right. For each `right`, the inner loop shrinks the window until it is no longer valid, and each shrink step is one candidate for the shortest answer. `left` moves at most `n` times in total, so the time is O(n) and the extra space is O(n) for the array.\n\nWhy the inner loop must be a `while`: after finding one valid window, removing the left element may still leave a valid, even shorter window. For `target = 7` and `2 3 1 2 3 4 3`, the window `2 3 1 2` sums to 8; removing `2` gives `3 1 2` (6 < 7), so the loop stops. Later `4 3` reaches 7 with length 2.\n\nIf no subarray reaches the target (for example the whole array sums to less than the target), `best` stays `n + 1` and the program prints `-1`.',
        tests: [
          { id: 't1', name: 'Example', input: '6 7\n2 3 1 2 4 3\n', expectedOutput: '2' },
          { id: 't2', name: 'Impossible', input: '3 100\n1 2 3\n', expectedOutput: '-1' },
          { id: 't3', name: 'Single element', input: '1 5\n5\n', expectedOutput: '1' },
          { id: 't4', name: 'Whole array needed', input: '4 4\n1 1 1 1\n', expectedOutput: '4', hidden: true },
          { id: 't5', name: 'Exact whole array', input: '5 15\n1 2 3 4 5\n', expectedOutput: '5', hidden: true },
          {
            id: 't6',
            name: 'Large array',
            input: '100000 1000000000\n' + Array.from({ length: 100000 }, () => '10000').join(' ') + '\n',
            expectedOutput: '100000',
            hidden: true,
          },
        ],
        xp: 40,
      },
      {
        id: 'm10-two-pointers-and-windows-check-1',
        kind: 'check',
        title: 'Knowledge check',
        questions: [
          {
            id: 'm10-two-pointers-and-windows-q1',
            question: 'Why does the variable-size sliding window run in O(n), even though it has a loop inside a loop?',
            options: [
              'The left pointer only moves forward, so it moves at most `n` times in total across the whole outer loop.',
              'The inner loop always runs at most 10 times.',
              'The inner loop is replaced by recursion.',
              'The array is sorted first.',
            ],
            correctIndex: 0,
            explanation: 'The outer loop runs `n` times. The inner `while` loop increases `left`, and `left` never decreases and never passes `n`, so all inner iterations together are at most `n`. Total work: O(n).',
            optionFeedback: {
              1: 'There is no fixed limit on the inner loop: with one huge element it can run many times in a single outer step. The total is still O(n) because `left` only moves forward.',
              2: 'There is no recursion here. The outer loop over `right` plus the monotone `left` pointer is what bounds the work.',
              3: 'Sorting is not part of this window. Even on unsorted input with positive numbers, the window is O(n).',
            },
          },
          {
            id: 'm10-two-pointers-and-windows-q2',
            question: 'The sliding window with a sum limit gives wrong answers when the array contains negative numbers. Why?',
            options: [
              'Removing the left element can increase the sum, so a window that is invalid now may become valid again later without moving `right`.',
              'Negative numbers cannot be stored in a `long long`.',
              'Adding a negative number makes the window empty.',
              'The left pointer would need to move backwards.',
            ],
            correctIndex: 0,
            explanation: 'The window method assumes the sum only grows with `right` and only shrinks with `left`. Negative values break that monotone property, so a single forward pass can miss the best window.',
            optionFeedback: {
              1: '`long long` holds negative values without any trouble. The problem is the window logic, not the type.',
              2: 'Adding a negative value only lowers the sum; it does not empty the window. The bug is subtler: an earlier shrink can discard an element that would have helped later.',
              3: 'The window never moves backwards anyway; it only fails because the condition is no longer monotone.',
            },
          },
          {
            id: 'm10-two-pointers-and-windows-q3',
            question: 'An array is **not** sorted, and you want to use the two-pointer method to find a pair that sums to a target. What is the standard fix?',
            options: [
              'Sort the array first (O(n log n)), then use one pointer at each end.',
              'Use two pointers from the left, both moving right.',
              'Nothing: two pointers always work on unsorted data.',
              'Convert the array to a string first.',
            ],
            correctIndex: 0,
            explanation: 'The two-ended method relies on knowing that moving a pointer in one direction makes the sum smaller or larger. Sorting gives that order; if the original indexes do not matter, sort and then run the O(n) two-pointer scan.',
            optionFeedback: {
              1: 'Two pointers both moving right is a sliding window or fast/slow pattern. It does not give the sorted-order guarantee needed to discard pairs.',
              2: 'Without sorted order, moving a pointer can discard a pair that would have worked. For unsorted data you need a hash map of seen values instead.',
              3: 'Strings have nothing to do with the pair sum. Sort the numbers, or store seen values in a hash map.',
            },
          },
        ],
      },
    ],
  },

  /* ================================================================== */
  /* 10.4 Prefix sums and binary search on answers                      */
  /* ================================================================== */
  {
    id: 'm10-prefix-sums-and-binary-search',
    moduleId: 'm10',
    title: 'Prefix sums and binary search on answers',
    subtitle: 'Answer range questions in O(1), and find the smallest value that works.',
    estimatedMinutes: 25,
    xp: 110,
    objectives: [
      'Build a prefix sum array and answer any range sum in O(1)',
      'Use the half-open range formula prefix[r + 1] - prefix[l]',
      'Recognise monotone predicates and binary search the answer space',
      'Write a lower-bound binary search over answers without infinite loops',
    ],
    concepts: ['prefix-sums', 'binary-search', 'big-o'],
    steps: [
      {
        id: 'm10-prefix-sums-and-binary-search-hook',
        kind: 'hook',
        title: 'A hundred thousand questions about the same array',
        body: 'An array of 100,000 numbers is fixed. You are given 100,000 questions of the form "what is the sum from index `l` to index `r`?".\n\nA loop for each question does up to 100,000 additions: 10 billion additions in total. What if you spent one pass precomputing something, so that each question takes one subtraction?',
        question: 'If you store the sum of the first `i` elements for every `i`, how would you get the sum from index `l` to index `r` from two of those stored values?',
      },
      {
        id: 'm10-prefix-sums-and-binary-search-concept-1',
        kind: 'concept',
        title: 'Prefix sums: precompute once, answer in O(1)',
        body: 'Define `prefix[0] = 0` and `prefix[i + 1] = prefix[i] + a[i]`. Then `prefix[k]` is the sum of the first `k` elements. The sum of `a[l..r]` inclusive is:\n\n`prefix[r + 1] - prefix[l]`\n\nThe range is **half-open**: `[l, r + 1)`. That is why the right side uses `r + 1` and the left side uses `l`. Building the prefix array costs O(n) once; each query costs O(1). Always use `long long`, because a sum of 100,000 values near one billion does not fit in `int`.',
        code: `#include <iostream>
#include <vector>

int main() {
    std::vector<long long> a = {2, 4, 6, 8, 10};
    int n = static_cast<int>(a.size());
    std::vector<long long> prefix(n + 1, 0);
    for (int i = 0; i < n; ++i) {
        prefix[i + 1] = prefix[i] + a[i];
    }
    // prefix = {0, 2, 6, 12, 20, 30}
    int l = 1, r = 3;
    std::cout << prefix[r + 1] - prefix[l] << '\\n';   // 4 + 6 + 8 = 18
    return 0;
}`,
        caption: 'prefix[r + 1] is the sum up to r; subtract prefix[l], the sum before l.',
        callout: {
          tone: 'pitfall',
          title: 'Off-by-one in the prefix array',
          body: 'With the extra leading zero, `prefix[i]` is the sum of the first `i` elements, not the sum including `a[i]`. If you build `prefix[i] = prefix[i - 1] + a[i]` with no leading zero, the range formula changes. Pick one convention and stay with it.',
        },
      },
      {
        id: 'm10-prefix-sums-and-binary-search-concept-2',
        kind: 'concept',
        title: 'Binary search on the answer',
        body: 'Sometimes you are not searching an array. You are searching for the **smallest number `k` that satisfies a condition**, and you can test any `k` in O(n) time.\n\nIf the condition is **monotone** (once it is true for some `k`, it stays true for every larger `k`), then you can binary search the answer space. Example: the smallest speed `k` that lets you eat all the piles within `h` hours. Faster speed never hurts, so `canFinish(k)` is false, false, ..., true, true, ...: a single boundary to find.',
        code: `#include <iostream>

// Can we finish with speed k? Each pile takes ceil(pile / k) hours.
bool canFinish(long long speed, long long hours, const long long piles[], int n) {
    long long needed = 0;
    for (int i = 0; i < n; ++i) {
        needed += (piles[i] + speed - 1) / speed;
    }
    return needed <= hours;
}

int main() {
    long long piles[] = {3, 6, 7, 11};
    long long hours = 8;
    long long lo = 1, hi = 11;                 // answer is between 1 and the largest pile
    while (lo < hi) {
        long long mid = lo + (hi - lo) / 2;
        if (canFinish(mid, hours, piles, 4)) hi = mid;   // mid works: search lower
        else lo = mid + 1;                                // mid fails: search higher
    }
    std::cout << lo << '\\n';                  // 4
    return 0;
}`,
        caption: 'feasible(k) is false on the left and true on the right. Binary search finds the first true.',
        callout: {
          tone: 'tip',
          title: 'Two binary search shapes',
          body: 'Over indexes you usually use `while (lo <= hi)` and return on a match. Over answers use `while (lo < hi)` with `hi = mid` on success and `lo = mid + 1` on failure. At the end, `lo == hi` is the smallest feasible value.',
        },
      },
      {
        id: 'm10-prefix-sums-and-binary-search-concept-3',
        kind: 'concept',
        title: 'Correct bounds and no infinite loops',
        body: 'For a lower-bound search over answers, set `lo` to the smallest value that could possibly work (often 1 or 0) and `hi` to a value that is **known** to work (often the answer to a trivial worst case, such as the largest pile or the total sum).\n\nWith `lo < hi` and `mid = lo + (hi - lo) / 2`, the interval strictly shrinks every iteration: either `hi` becomes `mid` or `lo` becomes `mid + 1`. The loop ends with `lo == hi`, the first feasible value. This is O(log(range) × cost of one check).',
        code: `#include <iostream>

int main() {
    // Smallest x with x * x >= n, for n >= 1. Use long long to avoid overflow.
    long long n = 50;
    long long lo = 1, hi = n;
    while (lo < hi) {
        long long mid = lo + (hi - lo) / 2;
        if (mid * mid >= n) hi = mid;
        else lo = mid + 1;
    }
    std::cout << lo << '\\n';   // 8, because 7 * 7 = 49 < 50 and 8 * 8 = 64
    return 0;
}`,
        caption: 'mid is never assigned back to lo unchanged, so the range always shrinks.',
        callout: {
          tone: 'warning',
          title: 'Check the multiplication range',
          body: 'If both bounds can reach `10^9`, then `mid * mid` reaches `10^18` and needs `long long`. Multiplying `int` values of that size overflows.',
        },
      },
      {
        id: 'm10-prefix-sums-and-binary-search-demo-1',
        kind: 'demo',
        title: 'A prefix is a running total',
        body: 'Click the cells to read their values. The sum of any range `l` to `r` is the total up to `r` minus the total before `l`: two saved totals, one subtraction, no loop.',
        demo: { widget: 'arrayIndex', values: [3, 1, 4, 1, 5, 9, 2, 6] },
      },
      {
        id: 'm10-prefix-sums-and-binary-search-predict-1',
        kind: 'predict',
        title: 'Read the prefix array',
        prompt: 'What does the program print?',
        code: `#include <iostream>
#include <vector>

int main() {
    int a[] = {2, 4, 6, 8, 10};
    int n = 5;
    std::vector<long long> p(n + 1, 0);
    for (int i = 0; i < n; ++i) p[i + 1] = p[i] + a[i];
    std::cout << p[4] - p[1] << ' ' << p[5] - p[3] << '\\n';
    return 0;
}`,
        options: ['18 18', '16 18', '18 26', '20 30'],
        correctIndex: 0,
        explanation: '`p` is `{0, 2, 6, 12, 20, 30}`. `p[4] - p[1] = 20 - 2 = 18`, the sum of `a[1..3] = 4 + 6 + 8`. `p[5] - p[3] = 30 - 12 = 18`, the sum of `a[3..4] = 8 + 10`.',
        optionFeedback: {
          1: '`16` is `4 + 6 + 6`? Check `p[4]`: it is the sum of the first 4 elements, `2 + 4 + 6 + 8 = 20`. Subtracting `p[1] = 2` gives 18.',
          2: 'You forgot the second subtraction: `p[5] - p[3]` is `30 - 12 = 18`, not `p[5] - p[0] = 30`. The first term would be `p[5] - p[1]` or similar.',
          3: '`20` is `p[4]` alone and `30` is `p[5]` alone. A range sum subtracts the prefix before the range.',
        },
      },
      {
        id: 'm10-prefix-sums-and-binary-search-guided-1',
        kind: 'guided',
        title: 'Guided practice: range sums in O(1)',
        prompt: 'Read `n` and `q`, then `n` integers `a[0] ... a[n - 1]`, then `q` queries. Each query is a line with `l` and `r` (0-based, inclusive). For every query, print the sum `a[l] + ... + a[r]` on its own line.\n\nBuild a prefix sum array so each query is O(1). The starter reads the queries and uses an inner loop; replace that loop with the prefix formula. Use `long long`: values can be negative and large. `1 <= n, q <= 100 000`.',
        starterCode: `#include <iostream>
#include <vector>

int main() {
    std::ios::sync_with_stdio(false);
    std::cin.tie(nullptr);

    int n = 0, q = 0;
    std::cin >> n >> q;
    std::vector<long long> a(n);
    std::vector<long long> prefix(n + 1, 0);
    for (int i = 0; i < n; ++i) {
        std::cin >> a[i];
        // TODO: fill prefix[i + 1] from prefix[i] and a[i].
    }

    for (int k = 0; k < q; ++k) {
        int l = 0, r = 0;
        std::cin >> l >> r;
        // TODO: replace this loop with one subtraction using prefix.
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
    std::vector<long long> prefix(n + 1, 0);
    for (int i = 0; i < n; ++i) {
        std::cin >> a[i];
        prefix[i + 1] = prefix[i] + a[i];
    }

    for (int k = 0; k < q; ++k) {
        int l = 0, r = 0;
        std::cin >> l >> r;
        std::cout << prefix[r + 1] - prefix[l] << '\\n';
    }
    return 0;
}`,
        hints: [
          'While reading `a[i]`, store `prefix[i + 1] = prefix[i] + a[i]`. Then `prefix[k]` is the sum of the first `k` elements.',
          'The sum from `l` to `r` inclusive is everything up to `r` minus everything before `l`: `prefix[r + 1] - prefix[l]`.',
          'Read `l` and `r` as `int` indexes, then print `prefix[r + 1] - prefix[l]` directly. Remove the inner loop over `i`.',
          '```\nprefix[0] = 0\nfor i in 0..n-1: prefix[i+1] = prefix[i] + a[i]\nfor each query (l, r): print prefix[r+1] - prefix[l]\n```',
        ],
        explanation: 'The prefix array holds the sum of the first `i` elements at index `i`, with a leading zero at index 0. `prefix[r + 1]` is the sum of `a[0..r]` and `prefix[l]` is the sum of `a[0..l - 1]`, so subtracting gives exactly `a[l..r]`. Building it costs O(n); every query costs O(1), so the total is O(n + q) time and O(n) space.\n\nBoth the array and the prefix array are `long long`. With `n = 100 000` values of `10^9`, the total reaches `10^14`; an `int` would overflow. Negative values also work: for `a = {2, -1, 4, 7, 3}`, `prefix = {0, 2, 1, 5, 12, 15}`, and the query `1 4` gives `15 - 2 = 13`.',
        tests: [
          { id: 't1', name: 'Example', input: '5 3\n2 -1 4 7 3\n0 2\n1 4\n2 2\n', expectedOutput: '5\n13\n4' },
          { id: 't2', name: 'Single negative value', input: '1 1\n-1000000000\n0 0\n', expectedOutput: '-1000000000' },
          { id: 't3', name: 'Overlapping queries', input: '4 2\n1 1 1 1\n0 3\n1 2\n', expectedOutput: '4\n2' },
          {
            id: 't4',
            name: 'Large array',
            input: '100000 2\n' + Array.from({ length: 100000 }, (_, i) => i + 1).join(' ') + '\n0 99999\n10 20\n',
            expectedOutput: '5000050000\n176',
            hidden: true,
          },
          { id: 't5', name: 'Full range with negatives', input: '3 1\n-5 10 -5\n0 2\n', expectedOutput: '0', hidden: true },
        ],
        xp: 20,
      },
      {
        id: 'm10-prefix-sums-and-binary-search-challenge-1',
        kind: 'challenge',
        title: 'Challenge: minimum eating speed',
        prompt: 'You have `n` piles of food with `piles[i]` items each. Each hour you pick one pile and eat `k` items from it; if the pile has fewer than `k` items left, you finish it and do nothing else that hour. You must finish all piles within `h` hours.\n\nRead `n` and `h`, then `n` pile sizes. Print the **smallest integer speed `k`** that finishes all piles in `h` hours or fewer. `1 <= n <= 10 000`, `h >= n`, pile sizes up to `10^9`.\n\nThe check `canFinish(k)` is monotone: if speed `k` works, every larger speed works too. Binary search over `k` between 1 and the largest pile.\n\nFor `h = 9` and piles `7 5 11 13`: speed `4` needs `2 + 2 + 3 + 4 = 11` hours (too slow), speed `5` needs `2 + 1 + 3 + 3 = 9` (fits), so the answer is `5`.',
        starterCode: `#include <iostream>
#include <vector>

// True when every pile can be eaten within 'hours' at 'speed' items per hour.
bool canFinish(const std::vector<long long>& piles, long long hours, long long speed) {
    long long needed = 0;
    for (long long pile : piles) {
        // TODO: a pile needs ceil(pile / speed) hours. Add it to needed.
        (void)pile;
    }
    return needed <= hours;
}

int main() {
    int n = 0;
    long long h = 0;
    std::cin >> n >> h;
    std::vector<long long> piles(n);
    long long maxPile = 0;
    for (int i = 0; i < n; ++i) {
        std::cin >> piles[i];
        if (piles[i] > maxPile) maxPile = piles[i];
    }

    // TODO: binary search the smallest speed in [1, maxPile] that canFinish.
    long long lo = 1, hi = maxPile;
    (void)canFinish;
    std::cout << lo << '\\n';
    return 0;
}`,
        solution: `#include <iostream>
#include <vector>

bool canFinish(const std::vector<long long>& piles, long long hours, long long speed) {
    long long needed = 0;
    for (long long pile : piles) {
        needed += (pile + speed - 1) / speed;
        if (needed > hours) return false;
    }
    return needed <= hours;
}

int main() {
    int n = 0;
    long long h = 0;
    std::cin >> n >> h;
    std::vector<long long> piles(n);
    long long maxPile = 0;
    for (int i = 0; i < n; ++i) {
        std::cin >> piles[i];
        if (piles[i] > maxPile) maxPile = piles[i];
    }

    long long lo = 1, hi = maxPile;
    while (lo < hi) {
        long long mid = lo + (hi - lo) / 2;
        if (canFinish(piles, h, mid)) {
            hi = mid;
        } else {
            lo = mid + 1;
        }
    }
    std::cout << lo << '\\n';
    return 0;
}`,
        hints: [
          'One pile of size `p` takes `ceil(p / k)` hours. With integers, `ceil(p / k)` is `(p + k - 1) / k`.',
          'Write the check `canFinish(speed)`: sum `(pile + speed - 1) / speed` over all piles, and return true when the total is at most `h`.',
          'Binary search the speed. Start with `lo = 1` and `hi = maxPile` (the largest pile finishes in one hour at that speed, so it always works). While `lo < hi`, let `mid` be the middle; if `canFinish(mid)` then `hi = mid`, else `lo = mid + 1`. Print `lo`.',
          '```\nhi = max(piles), lo = 1\nwhile lo < hi:\n  mid = (lo + hi) / 2\n  if canFinish(mid): hi = mid\n  else: lo = mid + 1\nprint lo\n```',
        ],
        explanation: 'Each pile of size `p` needs `ceil(p / k)` hours, computed exactly with whole numbers as `(p + k - 1) / k`. If the total exceeds `h`, the speed is too slow. The predicate is monotone: a larger speed never needs more hours, so the set of working speeds is a suffix of `[1, maxPile]` and the boundary can be found by binary search.\n\nThe loop invariant is that `lo` is the lowest speed that might work and `hi` is a speed that is known to work (`maxPile` finishes every pile in one hour, and `h >= n`). Each iteration halves the interval, so the search takes about `log2(maxPile) <= 30` checks. Each check is O(n), giving O(n log maxPile) time and O(n) space. When `mid` works we keep it as `hi = mid`, because a smaller speed might still work; when it fails, everything at or below `mid` fails, so `lo = mid + 1`.\n\nGuard against overflow: the maximum possible `needed` is `n * 10^9 <= 10^13`, so `long long` is used throughout. Early exit once `needed > hours` keeps slow speeds cheap.',
        tests: [
          { id: 't1', name: 'Example', input: '4 9\n7 5 11 13\n', expectedOutput: '5' },
          { id: 't2', name: 'Single pile, single hour', input: '1 1\n3\n', expectedOutput: '3' },
          { id: 't3', name: 'Plenty of time', input: '3 6\n2 2 2\n', expectedOutput: '1' },
          { id: 't4', name: 'Tight schedule', input: '5 6\n30 11 23 4 20\n', expectedOutput: '23', hidden: true },
          { id: 't5', name: 'Huge piles', input: '3 3\n1000000000 1000000000 1000000000\n', expectedOutput: '1000000000', hidden: true },
          { id: 't6', name: 'Two hours for the big pile', input: '4 5\n100 1 1 1\n', expectedOutput: '50', hidden: true },
        ],
        xp: 40,
      },
      {
        id: 'm10-prefix-sums-and-binary-search-check-1',
        kind: 'check',
        title: 'Knowledge check',
        questions: [
          {
            id: 'm10-prefix-sums-and-binary-search-q1',
            question: 'Using the convention `prefix[0] = 0` and `prefix[i + 1] = prefix[i] + a[i]`, what is the sum of `a[l]` to `a[r]` inclusive?',
            options: ['prefix[r] - prefix[l - 1]', 'prefix[r + 1] - prefix[l]', 'prefix[r] - prefix[l]', 'prefix[r + 1] - prefix[l + 1]'],
            correctIndex: 1,
            explanation: '`prefix[r + 1]` is the sum of `a[0..r]` and `prefix[l]` is the sum of `a[0..l - 1]`. Their difference is exactly `a[l..r]`.',
            optionFeedback: {
              0: 'With a leading zero, `prefix[r]` stops at `a[r - 1]` and misses `a[r]`. Also `prefix[l - 1]` breaks when `l = 0`.',
              2: '`prefix[r]` does not include `a[r]` when the array has the leading zero. Use `r + 1`.',
              3: '`prefix[r + 1] - prefix[l + 1]` starts the range at `l + 1`, so it drops `a[l]`.',
            },
          },
          {
            id: 'm10-prefix-sums-and-binary-search-q2',
            question: 'When is it valid to binary search over the answer instead of over an array?',
            options: [
              'When you can test a candidate in O(n) time and the predicate is monotone: once true, it stays true for larger candidates.',
              'Only when the answer is already in a sorted array.',
              'Only when the answer is smaller than the input size.',
              'When the predicate is true for some candidates and false for others in any order.',
            ],
            correctIndex: 0,
            explanation: 'Binary search needs to discard half the candidates at once. That works when the candidates that work form a single block: false, false, ..., true, true, ....',
            optionFeedback: {
              1: 'The answer space is the range of possible values (for example speeds from 1 to the largest pile), not an array of stored answers.',
              2: 'The range can be as large as the problem allows, such as `10^9` or `10^14`. Binary search only needs about 30 to 50 steps over such ranges.',
              3: 'If the predicate can switch true and false repeatedly, discarding half the candidates can throw away the answer.',
            },
          },
          {
            id: 'm10-prefix-sums-and-binary-search-q3',
            question: 'What is the total time complexity of building a prefix sum array of `n` numbers and answering `q` range sums?',
            options: ['O(n + q)', 'O(n q)', 'O((n + q) log n)', 'O(n log n + q)'],
            correctIndex: 0,
            explanation: 'Building the prefix array is one pass: O(n). Each query is one subtraction: O(1), so `q` queries cost O(q). The total is O(n + q).',
            optionFeedback: {
              1: 'O(n q) is the cost of summing each range with a loop. The prefix array removes the loop, so each query is O(1).',
              2: 'No logarithms appear here: the prefix array is a linear pass and each query is constant time.',
              3: 'O(n log n) is the cost of sorting. The prefix array does not sort anything.',
            },
          },
        ],
      },
    ],
  },

  /* ================================================================== */
  /* 10.5 Recursion, DP and graph search                                */
  /* ================================================================== */
  {
    id: 'm10-recursion-dp-and-graphs',
    moduleId: 'm10',
    title: 'Recursion, dynamic programming and graph search',
    subtitle: 'Reuse subproblems, and explore grids breadth-first for shortest paths.',
    estimatedMinutes: 28,
    xp: 120,
    objectives: [
      'Describe how backtracking chooses, explores and un-chooses',
      'Explain overlapping subproblems and how memoisation turns exponential time into polynomial time',
      'Fill a small dynamic programming table bottom-up',
      'Run breadth-first search on a grid to find the shortest path in steps',
    ],
    concepts: ['dynamic-programming', 'backtracking', 'bfs-dfs', 'greedy'],
    steps: [
      {
        id: 'm10-recursion-dp-and-graphs-hook',
        kind: 'hook',
        title: 'The same question asked a million times',
        body: 'The textbook recursive Fibonacci is three lines long and correct. Asked for `fib(40)`, it makes about 330 million calls and takes seconds; `fib(50)` would take days.\n\nWhy so many calls for such a simple question? Because `fib(38)` is computed twice, `fib(37)` dozens of times, and `fib(30)` more than half a million times. What if each answer was computed once and written down?',
        question: 'How many distinct values are there between `fib(0)` and `fib(40)`?',
      },
      {
        id: 'm10-recursion-dp-and-graphs-concept-1',
        kind: 'concept',
        title: 'Backtracking: choose, explore, un-choose',
        body: '**Backtracking** builds a solution one decision at a time. At each step, choose an option, recurse, then undo the choice before trying the next option. The undo step is what lets the same working array be reused for every branch.\n\nA `used` array (or a swap) tracks what is already in the current partial solution. The recursion tree has one node per partial solution, so the cost is proportional to the number of nodes it visits.',
        code: `#include <iostream>
#include <vector>

void permute(std::vector<int>& cur, std::vector<bool>& used, int n) {
    if (static_cast<int>(cur.size()) == n) {
        for (int i = 0; i < n; ++i) {
            if (i > 0) std::cout << ' ';
            std::cout << cur[i];
        }
        std::cout << '\\n';
        return;
    }
    for (int v = 1; v <= n; ++v) {
        if (used[v]) continue;
        used[v] = true;          // choose
        cur.push_back(v);
        permute(cur, used, n);   // explore
        cur.pop_back();          // un-choose
        used[v] = false;
    }
}

int main() {
    std::vector<int> cur;
    std::vector<bool> used(4, false);
    permute(cur, used, 3);
    return 0;
}`,
        caption: 'Each recursive call adds one value, and the pop_back / used = false pair undoes it.',
        callout: {
          tone: 'tip',
          title: 'The pattern is always the same',
          body: 'Check the base case, then loop over choices: mark, recurse, unmark. Prune branches that already break a rule to save work.',
        },
      },
      {
        id: 'm10-recursion-dp-and-graphs-concept-2',
        kind: 'concept',
        title: 'Dynamic programming: write each answer down once',
        body: 'Dynamic programming applies when a problem has **overlapping subproblems** (the same smaller question is asked many times) and **optimal substructure** (the best answer is built from the best answers to smaller pieces).\n\nThere are two forms. **Top-down** (memoisation) keeps the recursion and caches results in an array or map. **Bottom-up** (tabulation) fills a table in an order where every value it needs is already known. Both compute each state once. If there are `S` states and each looks at `T` earlier states, the time is O(S × T).',
        code: `#include <iostream>
#include <vector>

int main() {
    int n = 10;
    std::vector<long long> dp(n + 1, 0);
    dp[0] = 0;
    dp[1] = 1;
    for (int i = 2; i <= n; ++i) {
        dp[i] = dp[i - 1] + dp[i - 2];   // each value computed once
    }
    std::cout << dp[10] << '\\n';          // 55
    return 0;
}`,
        caption: 'Ten steps instead of a hundred calls. Each table cell is filled from cells already computed.',
        callout: {
          tone: 'insight',
          title: 'Ask what the state means',
          body: 'Before coding a DP, say in words what `dp[i]` means, for example "the number of paths to cell (i, j)". Then write how one cell is built from its neighbours. The loop order must visit those neighbours first.',
        },
      },
      {
        id: 'm10-recursion-dp-and-graphs-concept-3',
        kind: 'concept',
        title: 'Breadth-first search: shortest paths in unweighted grids',
        body: 'A grid is a graph: each cell is a vertex, and its up, down, left and right neighbours are its edges. **Breadth-first search** (BFS) explores all cells at distance 0, then distance 1, then distance 2, and so on. The first time it reaches the target, it has reached it by the shortest path in number of steps.\n\nUse a `std::queue` of cells and a `visited` grid. Push the start with distance 0. When you pop a cell, try its four neighbours: if a neighbour is inside the grid, not a wall, and not visited, mark it visited and push it with distance `current + 1`. Each cell enters the queue at most once, so BFS is O(rows × cols).',
        code: `#include <iostream>
#include <queue>
#include <string>
#include <vector>

int main() {
    std::vector<std::string> grid = {"S..", ".#.", "..E"};
    int rows = 3, cols = 3;
    std::vector<std::vector<int>> dist(rows, std::vector<int>(cols, -1));
    std::queue<std::pair<int, int>> q;
    dist[0][0] = 0;
    q.push({0, 0});
    int dr[] = {-1, 1, 0, 0};
    int dc[] = {0, 0, -1, 1};
    while (!q.empty()) {
        auto [r, c] = q.front();
        q.pop();
        for (int d = 0; d < 4; ++d) {
            int nr = r + dr[d], nc = c + dc[d];
            if (nr < 0 || nr >= rows || nc < 0 || nc >= cols) continue;
            if (grid[nr][nc] == '#' || dist[nr][nc] != -1) continue;
            dist[nr][nc] = dist[r][c] + 1;
            q.push({nr, nc});
        }
    }
    std::cout << dist[2][2] << '\\n';   // 4
    return 0;
}`,
        caption: 'The distance is recorded when a cell is first discovered, so each cell is expanded once.',
        callout: {
          tone: 'tip',
          title: 'BFS for fewest steps, DFS for reachability',
          body: 'BFS answers "what is the shortest path in an unweighted graph". Depth-first search uses a stack or recursion and answers "can I reach it / how many regions are there". Both are O(vertices + edges).',
        },
      },
      {
        id: 'm10-recursion-dp-and-graphs-concept-4',
        kind: 'concept',
        title: 'Greedy: when the local best is safe',
        body: 'A **greedy** algorithm takes the locally best option at each step and never undoes it. It is fast (usually a sort plus one pass), but it is only correct when the problem has the right structure, and that has to be argued, not hoped for.\n\nExample: the maximum number of non-overlapping meetings. Sort by **end time** and always take the next meeting that starts at or after the last chosen end. Taking the earliest-ending meeting leaves the most room for the rest, so each greedy choice is safe. Sorting by start time instead fails on some inputs.',
        code: `#include <algorithm>
#include <iostream>
#include <vector>

int main() {
    // (end, start) pairs sorted by end time.
    std::vector<std::pair<int, int>> m = {{3, 1}, {4, 2}, {5, 3}, {6, 0}};
    int lastEnd = -1, taken = 0;
    for (auto [end, start] : m) {
        if (start >= lastEnd) {
            lastEnd = end;
            ++taken;
        }
    }
    std::cout << taken << '\\n';   // 2: meetings (1, 3) and (3, 5)
    return 0;
}`,
        caption: 'A greedy choice is only correct with a reason. Here: the earliest end leaves the most room.',
        callout: {
          tone: 'warning',
          title: 'Greedy can be wrong',
          body: 'Coin change with arbitrary coin values is the classic trap: taking the largest coin first is not always optimal. If you cannot argue why the local choice is safe, use dynamic programming or search instead.',
        },
      },
      {
        id: 'm10-recursion-dp-and-graphs-demo-1',
        kind: 'demo',
        title: 'Why naive recursion repeats work',
        body: 'Step through the call stack for Fibonacci. Watch how often the same smaller call appears, and how the stack unwinds. That repetition is exactly what memoisation removes.',
        demo: { widget: 'callStack', fn: 'fibonacci', n: 6 },
      },
      {
        id: 'm10-recursion-dp-and-graphs-predict-1',
        kind: 'predict',
        title: 'Predict the recursive result',
        prompt: 'This is the plain recursive Fibonacci, with `fib(0) = 0` and `fib(1) = 1`. What does the program print?',
        code: `#include <iostream>

long long fib(int n) {
    if (n <= 1) return n;
    return fib(n - 1) + fib(n - 2);
}

int main() {
    std::cout << fib(7) << '\\n';
    return 0;
}`,
        options: ['13', '8', '21', '7'],
        correctIndex: 0,
        explanation: 'The sequence is `0, 1, 1, 2, 3, 5, 8, 13, ...` for indexes `0..7`. So `fib(7) = fib(6) + fib(5) = 8 + 5 = 13`.',
        optionFeedback: {
          1: '`8` is `fib(6)`. `fib(7)` also adds `fib(5) = 5`, so it is 13.',
          2: '`21` is `fib(8)`. Check the index: `fib(7)` is `13`.',
          3: '`7` is the argument `n`, not the Fibonacci number. The sequence grows much faster: `fib(7) = 13`.',
        },
      },
      {
        id: 'm10-recursion-dp-and-graphs-guided-1',
        kind: 'guided',
        title: 'Guided practice: count paths in a grid',
        prompt: 'A robot starts at the top-left cell of a grid with `m` rows and `n` columns and must reach the bottom-right cell, moving **only right or down** one cell at a time. Print the number of different paths.\n\n`1 <= m, n <= 30`. The answer can pass `int` (`20 x 20` already gives 35,345,263,800), so use `long long`. The starter declares the table; fill it bottom-up and print `dp[m - 1][n - 1]`.\n\nFor `3 x 7` the answer is `28`.',
        starterCode: `#include <iostream>
#include <vector>

int main() {
    int m = 0, n = 0;
    std::cin >> m >> n;

    // dp[r][c] = number of paths from (0, 0) to (r, c).
    std::vector<std::vector<long long>> dp(m, std::vector<long long>(n, 0));

    // TODO: fill the first row and column with 1, then fill the rest:
    // dp[r][c] = dp[r - 1][c] + dp[r][c - 1].

    std::cout << dp[m - 1][n - 1] << '\\n';
    return 0;
}`,
        solution: `#include <iostream>
#include <vector>

int main() {
    int m = 0, n = 0;
    std::cin >> m >> n;

    std::vector<std::vector<long long>> dp(m, std::vector<long long>(n, 0));
    for (int r = 0; r < m; ++r) {
        dp[r][0] = 1;
    }
    for (int c = 0; c < n; ++c) {
        dp[0][c] = 1;
    }
    for (int r = 1; r < m; ++r) {
        for (int c = 1; c < n; ++c) {
            dp[r][c] = dp[r - 1][c] + dp[r][c - 1];
        }
    }

    std::cout << dp[m - 1][n - 1] << '\\n';
    return 0;
}`,
        hints: [
          'The last step into a cell comes either from the cell above it or from the cell to its left. Both cells must already be computed when you fill this one.',
          'There is exactly one path along the first row (all right moves) and one along the first column (all down moves). Set those cells to 1.',
          'Loop `r` from 1 and `c` from 1: `dp[r][c] = dp[r - 1][c] + dp[r][c - 1]`. Print `dp[m - 1][n - 1]`.',
          '```\nfor r in 0..m-1: dp[r][0] = 1\nfor c in 0..n-1: dp[0][c] = 1\nfor r in 1..m-1:\n  for c in 1..n-1:\n    dp[r][c] = dp[r-1][c] + dp[r][c-1]\nprint dp[m-1][n-1]\n```',
        ],
        explanation: '`dp[r][c]` is the number of paths from the start to cell `(r, c)`. Any such path ends with a move from `(r - 1, c)` or from `(r, c - 1)`, and those two sets of paths are disjoint, so the counts add. Cells in the first row and first column have only one option, which is why they are 1.\n\nThe table has `m * n` cells and each is filled in constant time: O(m × n) time and O(m × n) space. The value for `30 x 30` is about `3 * 10^16`, which fits in a signed 64-bit integer (`long long`, up to about `9.2 * 10^18`) but not in `int`. A recursive solution without memoisation would take exponential time because it recomputes the same cells many times; this bottom-up version computes each cell once.',
        tests: [
          { id: 't1', name: 'Example 3 x 7', input: '3 7\n', expectedOutput: '28' },
          { id: 't2', name: 'Square 3 x 3', input: '3 3\n', expectedOutput: '6' },
          { id: 't3', name: 'Single cell', input: '1 1\n', expectedOutput: '1' },
          { id: 't4', name: 'Two by two', input: '2 2\n', expectedOutput: '2', hidden: true },
          { id: 't5', name: 'Ten by ten', input: '10 10\n', expectedOutput: '48620', hidden: true },
          { id: 't6', name: 'Twenty by twenty', input: '20 20\n', expectedOutput: '35345263800', hidden: true },
        ],
        xp: 20,
      },
      {
        id: 'm10-recursion-dp-and-graphs-challenge-1',
        kind: 'challenge',
        title: 'Challenge: shortest path in a grid',
        prompt: 'Read `r` and `c`, then `r` lines of `c` characters. Each cell is `.` (open), `#` (wall), `S` (start) or `E` (end). From a cell you can move one step up, down, left or right into an open cell or the end.\n\nPrint the **minimum number of steps** from `S` to `E`, or `-1` if `E` cannot be reached. `1 <= r, c <= 500`.\n\nFor example, in\n\n```\nS..\n.#.\n..E\n```\n\na shortest path has 4 steps. In\n\n```\nS#\n#E\n```\n\n`E` is unreachable, so the answer is `-1`.',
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

    // TODO: breadth-first search from (sr, sc). Record the distance when a
    // cell is first discovered, and stop when E is reached.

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
        hints: [
          'This is an unweighted graph search: every move costs one step. Find the start, then explore outwards level by level.',
          'Use a queue. Push `(sr, sc)` with distance 0. For each cell you pop, try its four neighbours; skip walls, out-of-range cells and cells you have already visited.',
          'Store `dist[nr][nc] = dist[row][col] + 1` when you first push a neighbour, and mark it by setting that value (so it is no longer `-1`). Cells never reached keep `-1`, which is also the correct output when `E` is unreachable.',
          '```\ndist[sr][sc] = 0\nqueue = [(sr, sc)]\nwhile queue not empty:\n  (row, col) = pop front\n  for each of 4 neighbours (nr, nc):\n    if inside grid and grid[nr][nc] != \'#\' and dist[nr][nc] == -1:\n      dist[nr][nc] = dist[row][col] + 1\n      push (nr, nc)\nprint dist[er][ec]\n```',
        ],
        explanation: 'Breadth-first search visits cells in order of their distance from the start, so when a cell is first discovered, the recorded distance is the shortest possible path to it. A depth-first search would also find `E` but not necessarily by the shortest route, so `dist[er][ec]` could be too large.\n\nEach cell is pushed at most once because `dist` is set to a non-negative number at discovery time, and that same `dist != -1` check also acts as the visited array. Every cell is popped once and checks four neighbours: O(r × c) time and O(r × c) space for the grid and the distance table.\n\nReading the grid with `std::cin >> grid[i]` skips leading whitespace and reads each row as one string with no spaces. The start cell itself is never a wall, and the output is `dist[er][ec]`, which stays `-1` when no path exists.',
        tests: [
          { id: 't1', name: 'Example grid', input: '3 3\nS..\n.#.\n..E\n', expectedOutput: '4' },
          { id: 't2', name: 'Unreachable', input: '2 2\nS#\n#E\n', expectedOutput: '-1' },
          { id: 't3', name: 'Next to each other', input: '1 2\nSE\n', expectedOutput: '1' },
          { id: 't4', name: 'Central block', input: '4 4\nS...\n.##.\n.##.\n...E\n', expectedOutput: '6', hidden: true },
          { id: 't5', name: 'Winding path', input: '3 5\nS#...\n.#.#.\n...#E\n', expectedOutput: '10', hidden: true },
          { id: 't6', name: 'Same cell is start and end', input: '1 1\nS\n', expectedOutput: '0', hidden: true },
        ],
        xp: 40,
      },
      {
        id: 'm10-recursion-dp-and-graphs-check-1',
        kind: 'check',
        title: 'Knowledge check',
        questions: [
          {
            id: 'm10-recursion-dp-and-graphs-q1',
            question: 'What makes a problem a good fit for dynamic programming?',
            options: [
              'Overlapping subproblems: the same smaller questions are solved many times, and the best answer is built from the best answers to smaller pieces.',
              'The input is already sorted.',
              'The answer can be found by always taking the largest remaining element.',
              'Every recursive call uses a different subproblem.',
            ],
            correctIndex: 0,
            explanation: 'DP earns its keep when subproblems repeat (so caching helps) and when the optimum for a larger piece can be built from optima of smaller pieces.',
            optionFeedback: {
              1: 'Sorted input helps binary search and two pointers. DP works on many unsorted inputs, such as grids, strings and knapsack weights.',
              2: 'Always taking the largest remaining element is a greedy rule, and it is often wrong. DP tries all reasonable choices and combines their results.',
              3: 'If every subproblem were distinct, caching would save nothing. The whole gain of DP comes from repeated subproblems.',
            },
          },
          {
            id: 'm10-recursion-dp-and-graphs-q2',
            question: 'In a grid with no weights, which algorithm finds the shortest path in number of steps?',
            options: ['Breadth-first search with a queue', 'Depth-first search with recursion', 'A greedy pick of the neighbour nearest the goal', 'Sorting the cells by coordinates'],
            correctIndex: 0,
            explanation: 'BFS explores cells in order of distance from the start, so the first time it reaches the end is along a shortest path.',
            optionFeedback: {
              1: 'DFS may wander down a long route and reach the end after many unnecessary steps. It answers reachability, not shortest distance.',
              2: 'Always moving toward the goal can walk into dead ends or walls and does not guarantee the shortest path.',
              3: 'Sorting the cells does not follow paths at all. Movement has to respect adjacency.',
            },
          },
          {
            id: 'm10-recursion-dp-and-graphs-q3',
            question: 'In backtracking (for example, generating permutations), what is the "un-choose" step for?',
            options: [
              'It restores the shared working structures before the next choice, so sibling branches do not see each other\'s values.',
              'It sorts the current partial solution.',
              'It removes the base case of the recursion.',
              'It memoises each answer so it is not recomputed.',
            ],
            correctIndex: 0,
            explanation: 'The chosen value is added to the current path, explored in the recursive call, then removed. Without the removal, values from one branch would leak into the next.',
            optionFeedback: {
              1: 'Backtracking does not sort. The undo step only restores the working arrays.',
              2: 'The base case is what stops the recursion. Un-choosing happens after the recursive call returns, at every level.',
              3: 'Memoisation is a DP technique. Backtracking enumerates all valid solutions and does not cache results.',
            },
          },
        ],
      },
    ],
  },
];
