import type { Problem } from '../../types';

/**
 * Set D: pointers and memory management (module 5).
 * Solutions use raw pointers, dynamic allocation, RAII and smart pointers only
 * where they fit the lesson; every solution compiles with -std=c++20 -Wall.
 */
export const setDProblems: Problem[] = [
  /* ------------------------------------------------------------------ */
  /* 1. Pointer Swap                                                     */
  /* ------------------------------------------------------------------ */
  {
    id: 'pointer-swap',
    title: 'Pointer Swap',
    difficulty: 'easy',
    topics: ['pointers'],
    techniques: ['pointer parameters', 'in-place swap'],
    estimatedMinutes: 10,
    xp: 25,
    statement: `You are given \`n\` integers and \`m\` swap requests. Each request names two 0-based positions \`i\` and \`j\`. Apply the swaps in order.\n\nThe point of the exercise is the helper: write \`void swapValues(int* a, int* b)\` that swaps the values **through the pointers**. For example, with \`[1, 2, 3, 4, 5]\` and the swap \`0 4\`, the first and last values trade places and the array becomes \`[5, 2, 3, 4, 1]\`.`,
    inputFormat: 'Line 1: `n m`.\nLine 2: `n` space-separated integers.\nNext `m` lines: `i j`, two 0-based indices with `0 <= i, j < n`.',
    outputFormat: 'One line: the final array, values separated by single spaces.',
    constraints: ['1 <= n <= 100000', '0 <= m <= 100000', '0 <= i, j < n', '-1000000000 <= values <= 1000000000'],
    examples: [
      {
        input: '5 2\n1 2 3 4 5\n0 4\n1 3\n',
        output: '5 4 3 2 1',
        explanation: 'Swapping positions 0 and 4 gives `5 2 3 4 1`; swapping positions 1 and 3 then gives `5 4 3 2 1`.',
      },
      { input: '3 1\n10 20 30\n1 1\n', output: '10 20 30', explanation: 'Swapping a position with itself changes nothing.' },
    ],
    edgeCases: [
      'Swapping a position with itself must leave the array unchanged.',
      'Several swaps can touch the same position; apply them in the given order.',
      'Negative and large values must be swapped like any other value.',
      'The same pair can be swapped twice, which restores the original order.',
    ],
    starterCode: `#include <iostream>
#include <vector>

void swapValues(int* a, int* b) {
    // TODO: swap the values that a and b point at.
}

int main() {
    int n = 0, m = 0;
    std::cin >> n >> m;
    std::vector<int> values(n);
    for (int i = 0; i < n; ++i) {
        std::cin >> values[i];
    }
    for (int k = 0; k < m; ++k) {
        int i = 0, j = 0;
        std::cin >> i >> j;
        swapValues(&values[i], &values[j]);
    }
    for (int i = 0; i < n; ++i) {
        if (i > 0) {
            std::cout << ' ';
        }
        std::cout << values[i];
    }
    std::cout << '\\n';
    return 0;
}
`,
    solution: `#include <iostream>
#include <vector>

void swapValues(int* a, int* b) {
    int tmp = *a;
    *a = *b;
    *b = tmp;
}

int main() {
    int n = 0, m = 0;
    std::cin >> n >> m;
    std::vector<int> values(n);
    for (int i = 0; i < n; ++i) {
        std::cin >> values[i];
    }
    for (int k = 0; k < m; ++k) {
        int i = 0, j = 0;
        std::cin >> i >> j;
        swapValues(&values[i], &values[j]);
    }
    for (int i = 0; i < n; ++i) {
        if (i > 0) {
            std::cout << ' ';
        }
        std::cout << values[i];
    }
    std::cout << '\\n';
    return 0;
}
`,
    solutionExplanation: `**Approach**\n\n1. The caller passes the **addresses** of two elements: \`&values[i]\` and \`&values[j]\`.\n2. \`swapValues\` receives two pointers. It saves \`*a\` in a temporary, writes \`*b\` into \`*a\`, and writes the temporary into \`*b\`.\n3. Because the pointers refer to the caller\u2019s elements, the writes change the vector directly.\n\n**Why pointers are needed here**\n\nA function that took \`int a, int b\` would receive copies, and swapping the copies would have no effect on the caller. Passing addresses (or references) lets the function reach the caller\u2019s objects. The temporary is essential: without it, the first assignment would overwrite the value needed for the second.\n\n**Complexity**\n\nEach swap is O(1). The total time is O(n + m) (reading the array and applying the requests), and the extra space is O(1).\n\n**Common mistakes**\n\n- Forgetting to dereference: \`*a = b;\` would try to store a pointer address in an \`int\`, which does not compile.\n- Using a reference parameter when the task asks for pointers. Both work, but the signature here is part of the exercise.`,
    complexity: { time: 'O(n + m)', space: 'O(1)' },
    hints: [
      'Inside `swapValues`, `a` and `b` are addresses. To read or write the values at those addresses you must dereference them with `*`.',
      'Use a temporary variable to hold one value while you overwrite it: save `*a`, then copy `*b` into `*a`, then copy the temporary into `*b`.',
      '1. `int tmp = *a;` 2. `*a = *b;` 3. `*b = tmp;`. Nothing in `main` needs to change.',
      '```\nvoid swapValues(int* a, int* b) {\n    int tmp = *a;\n    *a = *b;\n    *b = tmp;\n}\n```',
    ],
    tests: [
      { id: 't1', name: 'Two swaps', input: '5 2\n1 2 3 4 5\n0 4\n1 3\n', expectedOutput: '5 4 3 2 1' },
      { id: 't2', name: 'Swap with itself', input: '3 1\n10 20 30\n1 1\n', expectedOutput: '10 20 30' },
      { id: 't3', name: 'Repeated positions', hidden: true, input: '4 3\n-1 0 7 2\n0 3\n1 2\n1 2\n', expectedOutput: '2 0 7 -1' },
      { id: 't4', name: 'Swap twice restores order', hidden: true, input: '2 2\n5 9\n0 1\n0 1\n', expectedOutput: '5 9' },
      {
        id: 't5',
        name: 'Large array',
        hidden: true,
        input: '6 4\n100 200 300 400 500 600\n0 5\n1 4\n2 3\n3 3\n',
        expectedOutput: '600 500 400 300 200 100',
      },
    ],
  },

  /* ------------------------------------------------------------------ */
  /* 2. Pointer Range Sum                                                */
  /* ------------------------------------------------------------------ */
  {
    id: 'pointer-range-sum',
    title: 'Pointer Range Sum',
    difficulty: 'easy',
    topics: ['pointers', 'arrays'],
    techniques: ['pointer arithmetic', 'half-open range'],
    estimatedMinutes: 12,
    xp: 25,
    statement: `You are given an array and several range-sum questions. Each question gives two 0-based indices \`l\` and \`r\` and asks for the sum of the elements from \`l\` to \`r\`, including both ends.\n\nWrite the helper \`long long sumRange(const int* begin, const int* end)\` that walks the half-open range \`[begin, end)\` with a pointer. Call it with \`values.data() + l\` and \`values.data() + r + 1\`.\n\nFor example, for \`[1, 2, 3, 4, 5]\`, the range \`1 3\` covers \`2 + 3 + 4 = 9\`.`,
    inputFormat: 'Line 1: `n q`.\nLine 2: `n` space-separated integers.\nNext `q` lines: `l r` with `0 <= l <= r < n`.',
    outputFormat: '`q` lines: the sum of each requested range, in order.',
    constraints: [
      '1 <= n, q <= 2000',
      '-1000000000 <= values <= 1000000000',
      '0 <= l <= r < n',
      'Each sum fits in a 64-bit signed integer; use `long long`.',
    ],
    examples: [
      {
        input: '5 3\n1 2 3 4 5\n0 4\n1 3\n2 2\n',
        output: '15\n9\n3',
        explanation: 'The whole array sums to 15, elements 1..3 sum to `2 + 3 + 4 = 9`, and the single element 2 is 3.',
      },
      { input: '3 2\n-5 5 2\n0 1\n0 2\n', output: '0\n2', explanation: '`-5 + 5 = 0`, then `0 + 2 = 2`.' },
    ],
    edgeCases: [
      'A range of one element has `l == r`.',
      'Negative numbers can make a sum negative or zero.',
      'The sum can exceed the range of `int`, so use `long long`.',
      '`end` points one past the last included element and must never be dereferenced.',
    ],
    starterCode: `#include <iostream>
#include <vector>

long long sumRange(const int* begin, const int* end) {
    // TODO: walk from begin to end with a pointer and add up *p.
    return 0;
}

int main() {
    int n = 0, q = 0;
    std::cin >> n >> q;
    std::vector<int> values(n);
    for (int i = 0; i < n; ++i) {
        std::cin >> values[i];
    }
    for (int k = 0; k < q; ++k) {
        int l = 0, r = 0;
        std::cin >> l >> r;
        std::cout << sumRange(values.data() + l, values.data() + r + 1) << '\\n';
    }
    return 0;
}
`,
    solution: `#include <iostream>
#include <vector>

long long sumRange(const int* begin, const int* end) {
    long long total = 0;
    for (const int* p = begin; p != end; ++p) {
        total += *p;
    }
    return total;
}

int main() {
    int n = 0, q = 0;
    std::cin >> n >> q;
    std::vector<int> values(n);
    for (int i = 0; i < n; ++i) {
        std::cin >> values[i];
    }
    for (int k = 0; k < q; ++k) {
        int l = 0, r = 0;
        std::cin >> l >> r;
        std::cout << sumRange(values.data() + l, values.data() + r + 1) << '\\n';
    }
    return 0;
}
`,
    solutionExplanation: `**Approach**\n\nA half-open range \`[begin, end)\` is described by two pointers. The loop starts a pointer at \`begin\` and stops when it equals \`end\`; every valid element is visited exactly once.\n\nTo answer the inclusive query \`l r\`, the code passes \`values.data() + l\` as \`begin\` and \`values.data() + r + 1\` as \`end\`. The extra \`+ 1\` is what turns an inclusive end into a half-open end.\n\n**Why \`long long\`**\n\nUp to 2000 values of size 10⁹ can sum to 2 × 10¹², which does not fit in a 32-bit \`int\`. A 64-bit \`long long\` holds it safely.\n\n**Complexity**\n\nEach query costs O(r − l + 1) time and O(1) extra space, so the total is O(n + nq) in the worst case. That is fast enough for \`n, q <= 2000\`. With much larger limits, precompute prefix sums for O(1) per query.\n\n**Common mistakes**\n\n- Passing \`values.data() + r\` as \`end\`, which drops the last element.\n- Using \`p <= end\` in the loop, which dereferences the one-past-the-end pointer.\n- Accumulating in \`int\`, which overflows on large values.`,
    complexity: { time: 'O(n + q * n)', space: 'O(1)' },
    hints: [
      'The range is half-open: `begin` is included and `end` is not. Which loop condition visits every element exactly once?',
      'Start a pointer `p` at `begin`. While `p != end`, add `*p` to a `long long` total and advance `p`.',
      '1. `long long total = 0;` 2. `for (const int* p = begin; p != end; ++p) total += *p;` 3. Return `total`.',
      '```\nlong long total = 0;\nfor (const int* p = begin; p != end; ++p) {\n    total += *p;\n}\nreturn total;\n```',
    ],
    tests: [
      { id: 't1', name: 'Three queries', input: '5 3\n1 2 3 4 5\n0 4\n1 3\n2 2\n', expectedOutput: '15\n9\n3' },
      { id: 't2', name: 'Negative prefix', input: '3 2\n-5 5 2\n0 1\n0 2\n', expectedOutput: '0\n2' },
      { id: 't3', name: 'Single element array', hidden: true, input: '1 1\n42\n0 0\n', expectedOutput: '42' },
      {
        id: 't4',
        name: 'Sum exceeds 32-bit int',
        hidden: true,
        input: '4 2\n1000000000 1000000000 1000000000 1000000000\n0 3\n1 2\n',
        expectedOutput: '4000000000\n2000000000',
      },
      { id: 't5', name: 'Alternating signs', hidden: true, input: '6 3\n1 -1 1 -1 1 -1\n0 5\n0 0\n0 4\n', expectedOutput: '0\n1\n1' },
    ],
  },

  /* ------------------------------------------------------------------ */
  /* 3. Grow a Dynamic Array                                             */
  /* ------------------------------------------------------------------ */
  {
    id: 'dynamic-append',
    title: 'Grow a Dynamic Array',
    difficulty: 'easy',
    topics: ['dynamic-memory', 'pointers'],
    techniques: ['dynamic array', 'capacity doubling', 'new[] and delete[]'],
    estimatedMinutes: 15,
    xp: 30,
    statement: `\`std::vector\` grows when it needs more space, but how? In this exercise you build the core of that behaviour by hand.\n\nYou start with an array of \`n\` values stored in a heap buffer with a fixed **capacity**. Then you append \`k\` more values. When the buffer is full and you need one more slot, you must: allocate a new buffer of twice the capacity, copy the old values into it, release the old buffer with \`delete[]\`, and continue with the new one.\n\nFor example, starting with \`[1, 2, 3]\` (capacity 3) and appending \`4\` and \`5\` produces \`[1, 2, 3, 4, 5]\`.`,
    inputFormat: 'Line 1: `n k`.\nLine 2: `n` space-separated integers (empty when `n = 0`).\nLine 3: `k` space-separated integers to append (empty when `k = 0`).',
    outputFormat: 'One line: all `n + k` values in order, separated by single spaces.',
    constraints: ['0 <= n <= 1000', '0 <= k <= 100000', '-1000000000 <= values <= 1000000000', 'The final array has at least one value when `n + k > 0`.'],
    examples: [
      { input: '3 2\n1 2 3\n4 5\n', output: '1 2 3 4 5', explanation: 'Appending 4 overflows capacity 3, so the buffer grows to 6; appending 5 fits.' },
      { input: '0 3\n\n7 8 9\n', output: '7 8 9', explanation: 'With no values at the start, the buffer begins with capacity 1 and grows as values arrive.' },
    ],
    edgeCases: [
      '`n = 0` (no initial values) and `k = 0` (nothing to append).',
      'Appending exactly enough values to fill the buffer without exceeding it.',
      'Many appends force several doublings; every old buffer must be freed.',
      'Negative values are stored like any other value.',
    ],
    starterCode: `#include <iostream>

int main() {
    int n = 0, k = 0;
    std::cin >> n >> k;

    int capacity = n > 0 ? n : 1;
    int* data = new int[capacity];
    int size = 0;
    for (int i = 0; i < n; ++i) {
        int value = 0;
        std::cin >> value;
        data[size++] = value;
    }

    // TODO: read k more values and append each one. When size == capacity,
    // allocate a new array of twice the capacity, copy the old values,
    // delete[] the old array, and keep using the new one.

    for (int i = 0; i < size; ++i) {
        if (i > 0) {
            std::cout << ' ';
        }
        std::cout << data[i];
    }
    std::cout << '\\n';

    delete[] data;
    return 0;
}
`,
    solution: `#include <iostream>

int main() {
    int n = 0, k = 0;
    std::cin >> n >> k;

    int capacity = n > 0 ? n : 1;
    int* data = new int[capacity];
    int size = 0;
    for (int i = 0; i < n; ++i) {
        int value = 0;
        std::cin >> value;
        data[size++] = value;
    }

    for (int i = 0; i < k; ++i) {
        int value = 0;
        std::cin >> value;
        if (size == capacity) {
            int newCapacity = capacity * 2;
            int* grown = new int[newCapacity];
            for (int j = 0; j < size; ++j) {
                grown[j] = data[j];
            }
            delete[] data;
            data = grown;
            capacity = newCapacity;
        }
        data[size++] = value;
    }

    for (int i = 0; i < size; ++i) {
        if (i > 0) {
            std::cout << ' ';
        }
        std::cout << data[i];
    }
    std::cout << '\\n';

    delete[] data;
    return 0;
}
`,
    solutionExplanation: `**Approach**\n\nKeep three variables: the buffer pointer \`data\`, the current \`capacity\`, and the \`size\` (how many slots are in use). Before writing a new value, check whether \`size == capacity\`. If so, grow:\n\n1. Allocate \`new int[capacity * 2]\`.\n2. Copy the \`size\` existing values into the new buffer.\n3. \`delete[]\` the old buffer so it does not leak.\n4. Point \`data\` at the new buffer and update \`capacity\`.\n\nThen write the value at \`data[size]\` and increment \`size\`. At the end, free the final buffer with \`delete[] data\`.\n\n**Why double the capacity**\n\nDoubling means the expensive copy happens at sizes 1, 2, 4, 8, ... Each element is copied only a constant number of times on average, so \`push_back\` is amortised O(1). Growing by one slot each time would cost O(n) per append and O(n²) overall.\n\n**Complexity**\n\nTime: O(n + k) amortised. Space: O(n + k) for the stored values, plus the old buffer briefly during a growth step.\n\n**Common mistakes**\n\n- Overwriting \`data\` before copying or deleting the old buffer, which leaks it.\n- Forgetting to update \`capacity\` after growing, so the next append thinks the buffer is still full.\n- Using \`delete\` instead of \`delete[]\` for memory created with \`new[]\`.`,
    complexity: { time: 'O(n + k) amortised', space: 'O(n + k)' },
    hints: [
      'You need one extra check before every append: is the buffer already full? `std::vector` answers that with `size()` and `capacity()`.',
      'When `size == capacity`, allocate `new int[capacity * 2]`, copy the first `size` values, `delete[]` the old pointer, and assign the new pointer to `data`.',
      '1. Read the next value. 2. If `size == capacity`: create `grown = new int[capacity * 2]`, copy `size` entries, `delete[] data`, set `data = grown`, `capacity *= 2`. 3. Store `data[size++] = value`.',
      '```\nif (size == capacity) {\n    int* grown = new int[capacity * 2];\n    for (int j = 0; j < size; ++j) grown[j] = data[j];\n    delete[] data;\n    data = grown;\n    capacity *= 2;\n}\ndata[size++] = value;\n```',
    ],
    tests: [
      { id: 't1', name: 'Grow once', input: '3 2\n1 2 3\n4 5\n', expectedOutput: '1 2 3 4 5' },
      { id: 't2', name: 'Start from empty', input: '0 3\n\n7 8 9\n', expectedOutput: '7 8 9' },
      { id: 't3', name: 'Two doublings', hidden: true, input: '4 4\n10 20 30 40\n50 60 70 80\n', expectedOutput: '10 20 30 40 50 60 70 80' },
      { id: 't4', name: 'Negative values', hidden: true, input: '1 5\n-1\n-2 -3 -4 -5 -6\n', expectedOutput: '-1 -2 -3 -4 -5 -6' },
      {
        id: 't5',
        name: 'Seventeen values',
        hidden: true,
        input: '8 9\n1 2 3 4 5 6 7 8\n9 10 11 12 13 14 15 16 17\n',
        expectedOutput: '1 2 3 4 5 6 7 8 9 10 11 12 13 14 15 16 17',
      },
    ],
  },

  /* ------------------------------------------------------------------ */
  /* 4. Remove a Value with Two Pointers                                 */
  /* ------------------------------------------------------------------ */
  {
    id: 'pointer-remove-value',
    title: 'Remove a Value with Two Pointers',
    difficulty: 'intermediate',
    topics: ['pointers', 'arrays'],
    techniques: ['two pointers', 'in-place compaction'],
    estimatedMinutes: 15,
    xp: 38,
    statement: `You are given \`n\` integers and a value \`x\`. Remove every element equal to \`x\` **in place**, without allocating a new array and without changing the order of the elements that stay.\n\nUse two pointers: a \`read\` pointer that visits every element, and a \`write\` pointer that marks where the next kept value goes. When \`*read != x\`, copy it to \`*write\` and advance \`write\`. At the end, \`write - first\` is how many values were kept.\n\nFor example, \`[3, 1, 3, 5, 3]\` with \`x = 3\` removes three values and keeps \`[1, 5]\`.`,
    inputFormat: 'Line 1: `n`.\nLine 2: `n` space-separated integers.\nLine 3: `x`.',
    outputFormat: 'Line 1: how many values were removed.\nThen one line per kept value, in the original order (no lines after the count if nothing was kept).',
    constraints: ['1 <= n <= 100000', '-1000000000 <= values, x <= 1000000000'],
    examples: [
      { input: '5\n3 1 3 5 3\n3\n', output: '3\n1\n5', explanation: 'Three values equal 3 are removed; 1 and 5 stay in order.' },
      { input: '3\n1 2 3\n9\n', output: '0\n1\n2\n3', explanation: 'No value equals 9, so nothing is removed.' },
    ],
    edgeCases: [
      '`x` appears nowhere: the count is 0 and every value stays.',
      'Every value equals `x`: the count is `n` and nothing is printed after it.',
      'Consecutive duplicates of a kept value must all remain.',
      'Negative values and `x = 0`.',
    ],
    starterCode: `#include <iostream>
#include <vector>

int main() {
    int n = 0;
    std::cin >> n;
    std::vector<int> values(n);
    for (int i = 0; i < n; ++i) {
        std::cin >> values[i];
    }
    int x = 0;
    std::cin >> x;

    int* first = values.data();
    int* last = values.data() + n;

    // TODO: compact the values in place with two pointers: keep every value
    // that is not equal to x, and let write point at the first free slot.
    // Then print how many values were removed, followed by the kept values.

    return 0;
}
`,
    solution: `#include <iostream>
#include <vector>

int main() {
    int n = 0;
    std::cin >> n;
    std::vector<int> values(n);
    for (int i = 0; i < n; ++i) {
        std::cin >> values[i];
    }
    int x = 0;
    std::cin >> x;

    int* first = values.data();
    int* last = values.data() + n;

    int* write = first;
    for (int* read = first; read != last; ++read) {
        if (*read != x) {
            *write = *read;
            ++write;
        }
    }

    int remaining = static_cast<int>(write - first);
    std::cout << n - remaining << '\\n';
    for (int* p = first; p != write; ++p) {
        std::cout << *p << '\\n';
    }
    return 0;
}
`,
    solutionExplanation: `**Approach**\n\nThe \`write\` pointer is never ahead of \`read\`, so writing \`*write = *read\` never overwrites a value that has not been read yet. Each time a value is kept, \`write\` advances by one; the kept values end up packed at the front of the array in their original order.\n\nAfter the loop, the kept values are exactly the half-open range \`[first, write)\`. The number kept is \`write - first\` (pointer subtraction counts elements), so the number removed is \`n - remaining\`. The second loop prints the kept range.\n\n**Complexity**\n\nEach element is read once and moved at most once: O(n) time. No extra array is allocated: O(1) extra space.\n\n**Common mistakes**\n\n- Advancing \`write\` for removed values, which leaves gaps.\n- Printing the first \`remaining\` values by index from the end of the array instead of from \`first\`. The kept values are at the front.\n- Computing the kept count as \`last - write\`, which counts the removed values, not the kept ones.`,
    complexity: { time: 'O(n)', space: 'O(1)' },
    hints: [
      'You do not need to move elements left on every removal. Keep a `write` pointer at the next free slot and only advance it when you keep a value.',
      'Loop `read` over `[first, last)`. If `*read != x`, store it at `*write` and increment `write`. When the loop ends, `write - first` values were kept.',
      '1. `int* write = first;` 2. For each `read` from `first` to `last`: if `*read != x`, set `*write = *read; ++write;`. 3. `remaining = write - first`; print `n - remaining`. 4. For `p` from `first` to `write`, print `*p` on its own line.',
      '```\nint* write = first;\nfor (int* read = first; read != last; ++read)\n    if (*read != x) *write++ = *read;\nint remaining = static_cast<int>(write - first);\nstd::cout << n - remaining << \'\\n\';\nfor (int* p = first; p != write; ++p) std::cout << *p << \'\\n\';\n```',
    ],
    tests: [
      { id: 't1', name: 'Remove all 3s', input: '5\n3 1 3 5 3\n3\n', expectedOutput: '3\n1\n5' },
      { id: 't2', name: 'Value not present', input: '3\n1 2 3\n9\n', expectedOutput: '0\n1\n2\n3' },
      { id: 't3', name: 'Everything removed', hidden: true, input: '4\n7 7 7 7\n7\n', expectedOutput: '4' },
      { id: 't4', name: 'Single element removed', hidden: true, input: '1\n-5\n-5\n', expectedOutput: '1' },
      { id: 't5', name: 'Duplicates and negatives', hidden: true, input: '6\n10 -2 0 -2 5 -2\n-2\n', expectedOutput: '3\n10\n0\n5' },
    ],
  },

  /* ------------------------------------------------------------------ */
  /* 5. Deep Copy of an Owning Class                                     */
  /* ------------------------------------------------------------------ */
  {
    id: 'deep-copy-buffer',
    title: 'Deep Copy of an Owning Class',
    difficulty: 'intermediate',
    topics: ['dynamic-memory', 'memory-model', 'pointers'],
    techniques: ['RAII', 'copy constructor', 'deep copy'],
    estimatedMinutes: 18,
    xp: 40,
    statement: `The class \`IntArray\` owns a heap array and frees it in its destructor. Its copy constructor currently copies only the pointer, so \`IntArray copy = original;\` makes two objects share one array. When both are destroyed, the array is deleted twice.\n\nFix the copy constructor so that it performs a **deep copy**: allocate a new array for the copy and copy every value into it.\n\nThen the program should print the original values on the first line and the values of the copy \u2014 with 10 added to each \u2014 on the second line. For example, input \`1 2 3\` prints \`1 2 3\` and then \`11 12 13\`.`,
    inputFormat: 'Line 1: `n`.\nLine 2: `n` space-separated integers.',
    outputFormat: 'Line 1: the original values.\nLine 2: the copy\u2019s values after adding 10 to each. Both lines use single spaces.',
    constraints: ['1 <= n <= 1000', '-1000000000 <= values <= 1000000000', 'Each value plus 10 fits in a 32-bit `int`.'],
    examples: [
      { input: '3\n1 2 3\n', output: '1 2 3\n11 12 13', explanation: 'Changing the copy must not change the original.' },
      { input: '1\n-5\n', output: '-5\n5', explanation: '`-5 + 10 = 5`, while the original stays `-5`.' },
    ],
    edgeCases: [
      'A single element: the copy still needs its own allocation.',
      'A modified copy must never affect the original.',
      'Both destructors must free different arrays, so no double deletion happens.',
      'Negative values and zero.',
    ],
    starterCode: `#include <iostream>

class IntArray {
public:
    explicit IntArray(int n) : size_(n), data_(new int[n]) {}

    // TODO: this copy constructor copies only the pointer. Make it a deep copy:
    // allocate a new array and copy every value from other.
    IntArray(const IntArray& other) : size_(other.size_), data_(other.data_) {}

    ~IntArray() {
        delete[] data_;
    }

    int* data() { return data_; }
    const int* data() const { return data_; }
    int size() const { return size_; }

private:
    int size_;
    int* data_;
};

int main() {
    int n = 0;
    std::cin >> n;
    IntArray original(n);
    for (int i = 0; i < n; ++i) {
        std::cin >> original.data()[i];
    }

    IntArray copy = original;
    for (int i = 0; i < copy.size(); ++i) {
        copy.data()[i] += 10;
    }

    for (int i = 0; i < original.size(); ++i) {
        if (i > 0) {
            std::cout << ' ';
        }
        std::cout << original.data()[i];
    }
    std::cout << '\\n';
    for (int i = 0; i < copy.size(); ++i) {
        if (i > 0) {
            std::cout << ' ';
        }
        std::cout << copy.data()[i];
    }
    std::cout << '\\n';
    return 0;
}
`,
    solution: `#include <iostream>

class IntArray {
public:
    explicit IntArray(int n) : size_(n), data_(new int[n]) {}

    IntArray(const IntArray& other) : size_(other.size_), data_(new int[other.size_]) {
        for (int i = 0; i < size_; ++i) {
            data_[i] = other.data_[i];
        }
    }

    ~IntArray() {
        delete[] data_;
    }

    int* data() { return data_; }
    const int* data() const { return data_; }
    int size() const { return size_; }

private:
    int size_;
    int* data_;
};

int main() {
    int n = 0;
    std::cin >> n;
    IntArray original(n);
    for (int i = 0; i < n; ++i) {
        std::cin >> original.data()[i];
    }

    IntArray copy = original;
    for (int i = 0; i < copy.size(); ++i) {
        copy.data()[i] += 10;
    }

    for (int i = 0; i < original.size(); ++i) {
        if (i > 0) {
            std::cout << ' ';
        }
        std::cout << original.data()[i];
    }
    std::cout << '\\n';
    for (int i = 0; i < copy.size(); ++i) {
        if (i > 0) {
            std::cout << ' ';
        }
        std::cout << copy.data()[i];
    }
    std::cout << '\\n';
    return 0;
}
`,
    solutionExplanation: `**The bug**\n\nThe generated (or hand-written shallow) copy constructor copies the pointer value, so \`copy.data_\` and \`original.data_\` hold the same address. Changing one changes the other, and when both destructors run they call \`delete[]\` on the same block \u2014 undefined behaviour (often a crash reported as a double free).\n\n**The fix**\n\nA deep copy gives the new object its **own** array:\n\n1. Initialise \`size_\` from \`other.size_\`.\n2. Allocate a new array of that size: \`new int[other.size_]\`.\n3. Copy each element \`data_[i] = other.data_[i]\`.\n\nNow each object owns a separate array. Adding 10 to the copy changes only the copy\u2019s array, and each destructor frees its own block exactly once.\n\n**Complexity**\n\nCopying takes O(n) time and O(n) new space.\n\n**Going further**\n\nA class that owns a resource usually needs a copy assignment operator and move operations too (the Rule of Five, module 6). The simpler alternative is the Rule of Zero: store a \`std::vector<int>\` instead of a raw pointer, and the compiler writes a correct copy for you.`,
    complexity: { time: 'O(n)', space: 'O(n)' },
    hints: [
      'The problem is not the destructor; it is that both objects end up pointing at the same array. What must the copy constructor allocate for the new object?',
      'Allocate a new array of `other.size_` elements in the initialiser list, then copy each element from `other.data_` into `data_` inside the constructor body.',
      '1. `size_(other.size_), data_(new int[other.size_])` in the initialiser list. 2. In the body, loop `i` from `0` to `size_ - 1`: `data_[i] = other.data_[i];`.',
      '```\nIntArray(const IntArray& other)\n    : size_(other.size_), data_(new int[other.size_]) {\n    for (int i = 0; i < size_; ++i) {\n        data_[i] = other.data_[i];\n    }\n}\n```',
    ],
    tests: [
      { id: 't1', name: 'Example', input: '3\n1 2 3\n', expectedOutput: '1 2 3\n11 12 13' },
      { id: 't2', name: 'Single negative value', input: '1\n-5\n', expectedOutput: '-5\n5' },
      { id: 't3', name: 'Zero and negatives', hidden: true, input: '4\n0 10 -2 7\n', expectedOutput: '0 10 -2 7\n10 20 8 17' },
      { id: 't4', name: 'Five values', hidden: true, input: '5\n100 200 300 400 500\n', expectedOutput: '100 200 300 400 500\n110 210 310 410 510' },
      { id: 't5', name: 'Repeated values', hidden: true, input: '2\n-1 -1\n', expectedOutput: '-1 -1\n9 9' },
    ],
  },

  /* ------------------------------------------------------------------ */
  /* 6. Counting with a Heap Array                                       */
  /* ------------------------------------------------------------------ */
  {
    id: 'counting-heap',
    title: 'Counting with a Heap Array',
    difficulty: 'intermediate',
    topics: ['dynamic-memory', 'frequency-counting'],
    techniques: ['frequency array', 'zero-initialised new[]', 'RAII'],
    estimatedMinutes: 15,
    xp: 40,
    statement: `You are given \`n\` non-negative integers. Count how often each distinct value appears, using a **heap array** sized from the largest value in the input.\n\nAllocate \`int* counts = new int[maximum + 1]();\`. The empty parentheses zero-initialise every slot. Increment \`counts[value]\` for each input value, then print every value that appears together with its count, in ascending order of value, and release the array with \`delete[]\`.\n\nFor example, for \`3 1 3 5 1\` the output is \`1 2\`, \`3 2\`, \`5 1\` \u2014 one line per distinct value.`,
    inputFormat: 'Line 1: `n`.\nLine 2: `n` space-separated integers.',
    outputFormat: 'One line per distinct value, in ascending order: `<value> <count>`, separated by a single space.',
    constraints: ['1 <= n <= 100000', '0 <= values <= 200000'],
    examples: [
      { input: '5\n3 1 3 5 1\n', output: '1 2\n3 2\n5 1', explanation: '1 and 3 appear twice each; 5 appears once.' },
      { input: '1\n0\n', output: '0 1', explanation: 'The smallest possible value still gets its own slot at index 0.' },
    ],
    edgeCases: [
      'All values are the same: one line with the count `n`.',
      'Value `0` is valid and must be printed.',
      'The largest value can be 200000, so the array has 200001 slots.',
      'Values that do not appear must not be printed.',
    ],
    starterCode: `#include <iostream>
#include <vector>

int main() {
    int n = 0;
    std::cin >> n;
    std::vector<int> values(n);
    int maximum = 0;
    for (int i = 0; i < n; ++i) {
        std::cin >> values[i];
        if (values[i] > maximum) {
            maximum = values[i];
        }
    }

    // TODO: allocate counts with new int[maximum + 1](), count each value,
    // print "<value> <count>" for every value with a non-zero count in
    // ascending order, then release the array with delete[].

    return 0;
}
`,
    solution: `#include <iostream>
#include <vector>

int main() {
    int n = 0;
    std::cin >> n;
    std::vector<int> values(n);
    int maximum = 0;
    for (int i = 0; i < n; ++i) {
        std::cin >> values[i];
        if (values[i] > maximum) {
            maximum = values[i];
        }
    }

    int* counts = new int[maximum + 1]();
    for (int i = 0; i < n; ++i) {
        ++counts[values[i]];
    }

    for (int value = 0; value <= maximum; ++value) {
        if (counts[value] > 0) {
            std::cout << value << ' ' << counts[value] << '\\n';
        }
    }

    delete[] counts;
    return 0;
}
`,
    solutionExplanation: `**Approach**\n\nThe largest value decides the size of the table: index \`v\` stores the count of \`v\`, so the array needs \`maximum + 1\` slots. \`new int[maximum + 1]()\` value-initialises each slot to \`0\` \u2014 without the \`()\` the slots would hold unpredictable values.\n\n1. Find the maximum while reading the input.\n2. Allocate and zero-initialise the count array.\n3. For each value, increment \`counts[value]\`.\n4. Scan the count array from index 0 upwards and print entries greater than zero. Scanning in index order gives ascending values.\n5. \`delete[] counts\` releases the array.\n\n**Complexity**\n\nTime: O(n + maximum) \u2014 linear in the count of values and the size of the value range. Space: O(maximum). When values are sparse or very large, a hash map keyed by value is a better choice.\n\n**Common mistakes**\n\n- Omitting the \`()\` after \`new int[maximum + 1]\`, leaving the counts uninitialised.\n- Allocating \`maximum\` slots instead of \`maximum + 1\`, then writing out of bounds at \`counts[maximum]\`.`,
    complexity: { time: 'O(n + maximum)', space: 'O(maximum)' },
    hints: [
      'The index of the count array is the value itself, so you need room for indices `0` through `maximum`. How many slots is that?',
      'Allocate `new int[maximum + 1]()` \u2014 the empty parentheses are important. Increment `counts[values[i]]` for each value, then scan from index 0 to `maximum` and print the non-zero entries.',
      '1. Find `maximum` (already done). 2. `int* counts = new int[maximum + 1]();`. 3. Loop over `values` and increment `counts[v]`. 4. Loop `v` from `0` to `maximum`: if `counts[v] > 0`, print `v` and `counts[v]`. 5. `delete[] counts;`.',
      '```\nint* counts = new int[maximum + 1]();\nfor (int v : values) ++counts[v];\nfor (int v = 0; v <= maximum; ++v)\n    if (counts[v] > 0) std::cout << v << \' \' << counts[v] << \'\\n\';\ndelete[] counts;\n```',
    ],
    tests: [
      { id: 't1', name: 'Example', input: '5\n3 1 3 5 1\n', expectedOutput: '1 2\n3 2\n5 1' },
      { id: 't2', name: 'Single zero', input: '1\n0\n', expectedOutput: '0 1' },
      { id: 't3', name: 'All equal', hidden: true, input: '6\n10 10 10 10 10 10\n', expectedOutput: '10 6' },
      { id: 't4', name: 'Extreme values', hidden: true, input: '4\n100000 0 100000 0\n', expectedOutput: '0 2\n100000 2' },
      { id: 't5', name: 'Small ascending values', hidden: true, input: '7\n5 4 3 2 1 0 5\n', expectedOutput: '0 1\n1 1\n2 1\n3 1\n4 1\n5 2' },
    ],
  },

  /* ------------------------------------------------------------------ */
  /* 7. A Stack That Owns Its Nodes                                      */
  /* ------------------------------------------------------------------ */
  {
    id: 'unique-stack',
    title: 'A Stack That Owns Its Nodes',
    difficulty: 'intermediate',
    topics: ['smart-pointers', 'dynamic-memory', 'pointers'],
    techniques: ['unique_ptr', 'linked list', 'stack'],
    estimatedMinutes: 20,
    xp: 45,
    statement: `Implement a last-in, first-out stack whose nodes are owned by \`std::unique_ptr\`. A node holds an \`int\` value and a \`std::unique_ptr<Node>\` to the next node. The stack itself owns only its head.\n\nRead \`n\` commands and process them in order:\n\n- \`push x\`: put \`x\` on top of the stack (no output).\n- \`pop\`: remove the top value and print \`popped <value>\`, or \`empty\` if the stack is empty.\n- \`top\`: print the top value, or \`empty\`.\n- \`size\`: print the number of stored values.\n\nDo not write \`delete\`. When the head pointer is destroyed, each node destroys its \`next\`, freeing the whole chain.`,
    inputFormat: 'Line 1: `n`.\nNext `n` lines: one command per line, as described above.',
    outputFormat: 'One line for each `pop`, `top` and `size` command, in order.',
    constraints: ['1 <= n <= 100000', '-1000000000 <= x <= 1000000000'],
    examples: [
      {
        input: '8\npush 5\npush 9\ntop\nsize\npop\ntop\npop\npop\n',
        output: '9\n2\npopped 9\n5\npopped 5\nempty',
        explanation: 'After pushing 5 then 9, the top is 9 and the size is 2. Popping twice removes 9 and then 5; the last pop reports `empty`.',
      },
      { input: '2\ntop\nsize\n', output: 'empty\n0', explanation: 'On an empty stack, `top` reports `empty` and `size` reports 0.' },
    ],
    edgeCases: [
      '`pop` and `top` on an empty stack must print `empty` and not crash.',
      'Popping until empty, then pushing again.',
      'Negative values are stored normally.',
      'The stack must end empty or release all its nodes when the program finishes.',
    ],
    starterCode: `#include <iostream>
#include <memory>
#include <string>

struct Node {
    int value;
    std::unique_ptr<Node> next;

    explicit Node(int v) : value(v), next(nullptr) {}
};

class Stack {
public:
    void push(int value) {
        // TODO: create a node, move head_ into node->next, make node the new head_.
    }
    bool empty() const { return head_ == nullptr; }
    int top() const { return head_->value; }
    bool pop() {
        // TODO: if the stack is empty return false; otherwise drop the head node.
        return false;
    }
    int size() const {
        // TODO: count the nodes.
        return 0;
    }
private:
    std::unique_ptr<Node> head_;
};

int main() {
    int n = 0;
    std::cin >> n;
    Stack stack;

    for (int i = 0; i < n; ++i) {
        std::string command;
        std::cin >> command;
        if (command == "push") {
            int value = 0;
            std::cin >> value;
            stack.push(value);
        } else if (command == "pop") {
            if (stack.empty()) {
                std::cout << "empty\\n";
            } else {
                int value = stack.top();
                stack.pop();
                std::cout << "popped " << value << '\\n';
            }
        } else if (command == "top") {
            if (stack.empty()) {
                std::cout << "empty\\n";
            } else {
                std::cout << stack.top() << '\\n';
            }
        } else if (command == "size") {
            std::cout << stack.size() << '\\n';
        }
    }
    return 0;
}
`,
    solution: `#include <iostream>
#include <memory>
#include <string>
#include <utility>

struct Node {
    int value;
    std::unique_ptr<Node> next;

    explicit Node(int v) : value(v), next(nullptr) {}
};

class Stack {
public:
    void push(int value) {
        auto node = std::make_unique<Node>(value);
        node->next = std::move(head_);
        head_ = std::move(node);
    }
    bool empty() const { return head_ == nullptr; }
    int top() const { return head_->value; }
    bool pop() {
        if (!head_) {
            return false;
        }
        head_ = std::move(head_->next);
        return true;
    }
    int size() const {
        int count = 0;
        for (const Node* p = head_.get(); p != nullptr; p = p->next.get()) {
            ++count;
        }
        return count;
    }
private:
    std::unique_ptr<Node> head_;
};

int main() {
    int n = 0;
    std::cin >> n;
    Stack stack;

    for (int i = 0; i < n; ++i) {
        std::string command;
        std::cin >> command;
        if (command == "push") {
            int value = 0;
            std::cin >> value;
            stack.push(value);
        } else if (command == "pop") {
            if (stack.empty()) {
                std::cout << "empty\\n";
            } else {
                int value = stack.top();
                stack.pop();
                std::cout << "popped " << value << '\\n';
            }
        } else if (command == "top") {
            if (stack.empty()) {
                std::cout << "empty\\n";
            } else {
                std::cout << stack.top() << '\\n';
            }
        } else if (command == "size") {
            std::cout << stack.size() << '\\n';
        }
    }
    return 0;
}
`,
    solutionExplanation: `**Approach**\n\nA stack is a singly linked list where every operation touches only the head.\n\n- **push**: create a node with \`make_unique\`, move the current \`head_\` into \`node->next\` (so the new node owns the rest of the chain), then move \`node\` into \`head_\`.\n- **pop**: move \`head_->next\` into \`head_\`. The old head node is destroyed at the end of the statement, and since it is no longer linked to the chain, only that node is freed.\n- **top**: read \`head_->value\`. The caller checks \`empty()\` first.\n- **size**: walk the chain with a **non-owning** \`const Node*\` from \`head_.get()\` following \`p->next.get()\`.\n\n**Why unique_ptr fits**\n\nEach node has exactly one owner: the node before it, or the stack itself for the head. \`unique_ptr\` expresses that in the type, so copying is a compile error and no manual \`delete\` is needed. When the stack is destroyed, \`~unique_ptr\` destroys the head node, whose destructor destroys its \`next\`, and so on down the chain.\n\n**Complexity**\n\n\`push\`, \`pop\` and \`top\` are O(1). \`size\` is O(n) here; storing a counter could make it O(1). Space is O(n).\n\n**Common mistakes**\n\n- Copying the head instead of moving it (\`head_ = head_->next;\` does not compile).\n- Using \`delete\` on nodes. The ownership already handles it.\n- Dereferencing \`head_\` without checking for empty.`,
    complexity: { time: 'O(1) per push/pop/top, O(n) for size', space: 'O(n)' },
    hints: [
      'Each node owns the rest of the list through `next`. Pushing means moving the old head into the new node\u2019s `next`, then making the new node the head.',
      'Use `std::make_unique<Node>(value)` for the node. Use `std::move` to transfer ownership of `head_` into `node->next`, and of `node` into `head_`. Popping moves `head_->next` into `head_`.',
      '1. push: create `node`, set `node->next = std::move(head_)`, set `head_ = std::move(node)`. 2. pop: if `!head_` return false; else `head_ = std::move(head_->next); return true;`. 3. size: count nodes walking `p = head_.get()` while `p != nullptr` with `p = p->next.get()`.',
      '```\nvoid push(int value) {\n    auto node = std::make_unique<Node>(value);\n    node->next = std::move(head_);\n    head_ = std::move(node);\n}\nbool pop() {\n    if (!head_) return false;\n    head_ = std::move(head_->next);\n    return true;\n}\n```',
    ],
    tests: [
      {
        id: 't1',
        name: 'Push, inspect and pop',
        input: '8\npush 5\npush 9\ntop\nsize\npop\ntop\npop\npop\n',
        expectedOutput: '9\n2\npopped 9\n5\npopped 5\nempty',
      },
      { id: 't2', name: 'Empty stack', input: '2\ntop\nsize\n', expectedOutput: 'empty\n0' },
      {
        id: 't3',
        name: 'Negative values',
        hidden: true,
        input: '6\npush -3\npush 0\npush 7\ntop\npop\nsize\n',
        expectedOutput: '7\npopped 7\n2',
      },
      { id: 't4', name: 'Drain then pop again', hidden: true, input: '5\npush 1\npush 2\npop\npop\npop\n', expectedOutput: 'popped 2\npopped 1\nempty' },
      {
        id: 't5',
        name: 'Interleaved operations',
        hidden: true,
        input: '10\npush 10\npush 20\npush 30\ntop\npop\ntop\npop\ntop\npop\nsize\n',
        expectedOutput: '30\npopped 30\n20\npopped 20\n10\npopped 10\n0',
      },
    ],
  },

  /* ------------------------------------------------------------------ */
  /* 8. Fixed-Capacity Ring Buffer                                       */
  /* ------------------------------------------------------------------ */
  {
    id: 'ring-buffer',
    title: 'Fixed-Capacity Ring Buffer',
    difficulty: 'advanced',
    topics: ['smart-pointers', 'dynamic-memory'],
    techniques: ['ring buffer', 'modulo arithmetic', 'unique_ptr<int[]>'],
    estimatedMinutes: 30,
    xp: 65,
    statement: `A **ring buffer** is a first-in, first-out queue with a fixed capacity. It stores values in an array owned by a \`std::unique_ptr<int[]>\` and wraps around: when the end of the array is reached, the next slot is index 0 again.\n\nKeep two numbers: \`size_\` (how many values are stored) and \`head_\` (the index of the oldest value). The next free slot after the newest value is at \`(head_ + size_) % cap_\`. Use the capacity \`cap_\` as a **ring**: do not shift elements on push or pop.\n\nRead \`capacity\`, then \`n\` commands:\n\n- \`push x\`: append \`x\` at the back. If the buffer is already full, print \`full\` and keep the buffer unchanged.\n- \`pop\`: remove the oldest value and print \`popped <value>\`, or \`empty\` if the buffer is empty.\n- \`peek\`: print the oldest value without removing it, or \`empty\`.\n- \`size\`: print the number of stored values.`,
    inputFormat: 'Line 1: `capacity` (`c`).\nLine 2: `n`.\nNext `n` lines: one command per line, as described above.',
    outputFormat: 'One line for each failed `push`, and for each `pop`, `peek` and `size` command, in order.',
    constraints: ['1 <= capacity <= 100000', '1 <= n <= 100000', '-1000000000 <= x <= 1000000000'],
    examples: [
      {
        input: '3 8\npush 1\npush 2\npeek\npop\npush 3\npush 4\npush 5\nsize\n',
        output: '1\npopped 1\nfull\n3',
        explanation: 'Capacity 3. After `push 1`, `push 2`, `peek` (1) and `pop` (1), the buffer holds `[2]`. Pushing 3 and 4 fills it to 3 values; pushing 5 reports `full`, and `size` is still 3.',
      },
      {
        input: '2 5\npush 10\npush 20\npop\npop\npop\n',
        output: 'popped 10\npopped 20\nempty',
        explanation: 'With capacity 2 the buffer holds 10 and 20; popping twice empties it, and the third pop reports `empty`.',
      },
    ],
    edgeCases: [
      'Capacity 1: every push after the first reports `full` until a pop.',
      'A push after several pops must reuse the wrapped-around free slots.',
      'Wrapping past the end of the array: values pushed late are read after values pushed early.',
      '`peek` and `pop` on an empty buffer must not crash.',
    ],
    starterCode: `#include <iostream>
#include <memory>
#include <string>

class RingBuffer {
public:
    explicit RingBuffer(int capacity)
        : cap_(capacity), data_(std::make_unique<int[]>(capacity)), head_(0), size_(0) {}

    // Returns false when the buffer is full.
    bool push(int value) {
        // TODO: write at (head_ + size_) % cap_ when size_ < cap_, then increment size_.
        return false;
    }

    // Removes the oldest value into out. Returns false when empty.
    bool pop(int& out) {
        // TODO: read data_[head_], move head_ forward with wrap-around, decrement size_.
        return false;
    }

    // Reads the oldest value into out. Returns false when empty.
    bool peek(int& out) const {
        // TODO: read data_[head_] when size_ > 0.
        return false;
    }

    int size() const { return size_; }

private:
    int cap_;
    std::unique_ptr<int[]> data_;
    int head_;   // index of the oldest element
    int size_;   // number of stored elements
};

int main() {
    int capacity = 0;
    std::cin >> capacity;
    int n = 0;
    std::cin >> n;
    RingBuffer buffer(capacity);

    for (int i = 0; i < n; ++i) {
        std::string command;
        std::cin >> command;
        if (command == "push") {
            int value = 0;
            std::cin >> value;
            if (!buffer.push(value)) {
                std::cout << "full\\n";
            }
        } else if (command == "pop") {
            int value = 0;
            if (buffer.pop(value)) {
                std::cout << "popped " << value << '\\n';
            } else {
                std::cout << "empty\\n";
            }
        } else if (command == "peek") {
            int value = 0;
            if (buffer.peek(value)) {
                std::cout << value << '\\n';
            } else {
                std::cout << "empty\\n";
            }
        } else if (command == "size") {
            std::cout << buffer.size() << '\\n';
        }
    }
    return 0;
}
`,
    solution: `#include <iostream>
#include <memory>
#include <string>

class RingBuffer {
public:
    explicit RingBuffer(int capacity)
        : cap_(capacity), data_(std::make_unique<int[]>(capacity)), head_(0), size_(0) {}

    bool push(int value) {
        if (size_ == cap_) {
            return false;
        }
        int tail = (head_ + size_) % cap_;
        data_[tail] = value;
        ++size_;
        return true;
    }

    bool pop(int& out) {
        if (size_ == 0) {
            return false;
        }
        out = data_[head_];
        head_ = (head_ + 1) % cap_;
        --size_;
        return true;
    }

    bool peek(int& out) const {
        if (size_ == 0) {
            return false;
        }
        out = data_[head_];
        return true;
    }

    int size() const { return size_; }

private:
    int cap_;
    std::unique_ptr<int[]> data_;
    int head_;
    int size_;
};

int main() {
    int capacity = 0;
    std::cin >> capacity;
    int n = 0;
    std::cin >> n;
    RingBuffer buffer(capacity);

    for (int i = 0; i < n; ++i) {
        std::string command;
        std::cin >> command;
        if (command == "push") {
            int value = 0;
            std::cin >> value;
            if (!buffer.push(value)) {
                std::cout << "full\\n";
            }
        } else if (command == "pop") {
            int value = 0;
            if (buffer.pop(value)) {
                std::cout << "popped " << value << '\\n';
            } else {
                std::cout << "empty\\n";
            }
        } else if (command == "peek") {
            int value = 0;
            if (buffer.peek(value)) {
                std::cout << value << '\\n';
            } else {
                std::cout << "empty\\n";
            }
        } else if (command == "size") {
            std::cout << buffer.size() << '\\n';
        }
    }
    return 0;
}
`,
    solutionExplanation: `**Approach**\n\nThe buffer is an array of \`cap_\` slots with three invariants:\n\n- \`0 <= size_ <= cap_\`.\n- \`head_\` is the index of the oldest value (when \`size_ > 0\`).\n- The \`size_\` stored values occupy indices \`(head_ + 0) % cap_\`, \`(head_ + 1) % cap_\`, ..., \`(head_ + size_ - 1) % cap_\` in order of arrival.\n\nWith those invariants:\n\n- **push**: fail if full; otherwise the next free slot is \`(head_ + size_) % cap_\`. Write there and increment \`size_\`.\n- **pop**: fail if empty; otherwise the oldest value is \`data_[head_]\`. Advance \`head_\` with \`(head_ + 1) % cap_\` (this wraps from \`cap_ - 1\` to \`0\`) and decrement \`size_\`.\n- **peek**: return \`data_[head_]\` when non-empty.\n\n**Why modulo works**\n\n\`(x) % cap_\` always lands in \`[0, cap_)\`, so adding to \`head_\` naturally wraps around. Because nothing is ever shifted, every operation is O(1) and no element is copied.\n\n**Ownership**\n\nThe array is owned by \`std::unique_ptr<int[]>\`, created with \`std::make_unique<int[]>(capacity)\`. It is freed automatically when the buffer is destroyed. The cost of the class is one allocation, and indexing works exactly like an array.\n\n**Complexity**\n\nEach command is O(1). Space is O(capacity).\n\n**Common mistakes**\n\n- Writing at index \`size_\` instead of \`(head_ + size_) % cap_\`, which overwrites old values after the head has moved.\n- Advancing \`head_\` without modulo, which reads past the end of the array.\n- Forgetting to check for full or empty, which corrupts \`size_\` or reads stale values.`,
    complexity: { time: 'O(1) per operation', space: 'O(capacity)' },
    hints: [
      'Picture the array as a circle. `head_` points at the oldest value. Where is the first free slot when there is room? It depends on both `head_` and `size_`.',
      'Use `% cap_` to wrap around. push writes at `(head_ + size_) % cap_` when `size_ < cap_`. pop reads `data_[head_]` and moves `head_ = (head_ + 1) % cap_`.',
      '1. push: if `size_ == cap_` return false; write at `tail = (head_ + size_) % cap_`; `++size_`; return true. 2. pop: if `size_ == 0` return false; `out = data_[head_]`; `head_ = (head_ + 1) % cap_`; `--size_`; return true. 3. peek: if `size_ == 0` return false; `out = data_[head_]`; return true.',
      '```\nbool push(int value) {\n    if (size_ == cap_) return false;\n    data_[(head_ + size_) % cap_] = value;\n    ++size_;\n    return true;\n}\nbool pop(int& out) {\n    if (size_ == 0) return false;\n    out = data_[head_];\n    head_ = (head_ + 1) % cap_;\n    --size_;\n    return true;\n}\n```',
    ],
    tests: [
      {
        id: 't1',
        name: 'Peek, pop and full',
        input: '3 8\npush 1\npush 2\npeek\npop\npush 3\npush 4\npush 5\nsize\n',
        expectedOutput: '1\npopped 1\nfull\n3',
      },
      { id: 't2', name: 'Drain to empty', input: '2 5\npush 10\npush 20\npop\npop\npop\n', expectedOutput: 'popped 10\npopped 20\nempty' },
      {
        id: 't3',
        name: 'Capacity one',
        hidden: true,
        input: '1 6\npush 7\npush 8\npeek\npop\npeek\nsize\n',
        expectedOutput: 'full\n7\npopped 7\nempty\n0',
      },
      {
        id: 't4',
        name: 'Wrap around after pops',
        hidden: true,
        input: '3 10\npush 1\npush 2\npush 3\npop\npush 4\npush 5\npeek\nsize\npop\npop\n',
        expectedOutput: 'popped 1\nfull\n2\n3\npopped 2\npopped 3',
      },
      {
        id: 't5',
        name: 'Repeated reuse of slots',
        hidden: true,
        input: '4 8\npush 1\npush 2\npop\npush 3\npop\npush 4\npop\npop\n',
        expectedOutput: 'popped 1\npopped 2\npopped 3\npopped 4',
      },
    ],
  },
];
