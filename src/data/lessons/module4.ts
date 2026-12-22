import type { Lesson } from '../../types';

/**
 * Module 4: Arrays, Strings and Collections.
 * Prerequisites: Modules 1–3 (variables, operators, iostream, conditionals,
 * loops, functions and references).
 */
export const module4Lessons: Lesson[] = [
  /* ================================================================== */
  /* 4.1 Arrays and std::array                                          */
  /* ================================================================== */
  {
    id: 'm4-arrays-and-std-array',
    moduleId: 'm4',
    title: 'Arrays and std::array',
    subtitle: 'Fixed-size storage, zero-based indexing and safe bounds.',
    estimatedMinutes: 20,
    xp: 100,
    objectives: [
      'Declare and initialise C-style arrays and std::array',
      'Index elements from 0 and explain why the last index is size - 1',
      'Explain what happens on out-of-bounds access and how to guard it',
      'Choose between a raw array and std::array',
    ],
    concepts: ['arrays'],
    steps: [
      {
        id: 'm4-arrays-and-std-array-hook',
        kind: 'hook',
        title: 'Five lockers in a row',
        body: 'You want to store the step counts for five days of the week. One variable per day means five names and five `if` statements to find the largest. A row of five lockers means one name and a number.\n\nEvery value sits next to its neighbours in memory, and the computer finds a locker by counting from the start of the block. Which number does the first locker have?',
        question: 'If the first locker is number 0, what is the number of the fifth locker in an array of five?',
      },
      {
        id: 'm4-arrays-and-std-array-concept-1',
        kind: 'concept',
        title: 'A raw array is one contiguous block',
        body: '`int steps[5] = {4200, 8100, 6600, 9000, 3100};` asks the compiler for five `int` values stored next to each other. You reach each value with its **index**: `steps[0]` is the first, `steps[4]` is the fifth, and `steps[4]` is the same as `*(steps + 4)`.\n\nThe size is fixed when the program is compiled. The array does not know how many elements it has at run time, and `steps[i]` performs no check on `i`.',
        code: `#include <iostream>

int main() {
    int steps[5] = {4200, 8100, 6600, 9000, 3100};
    std::cout << steps[0] << '\\n';   // 4200, the first element
    std::cout << steps[4] << '\\n';   // 3100, the last element
    steps[2] = 7000;                 // change the third element
    std::cout << steps[2] << '\\n';   // 7000
    return 0;
}`,
        caption: 'Indexing counts from zero. The last index of an array of size 5 is 4.',
        callout: {
          tone: 'tip',
          title: 'Zero-based indexing',
          body: 'An array of 5 has indexes `0, 1, 2, 3, 4`. The index is the *offset* from the start, so the first element has offset 0 and the last has offset `size - 1`.',
        },
      },
      {
        id: 'm4-arrays-and-std-array-concept-2',
        kind: 'concept',
        title: 'std::array: a raw array with manners',
        body: '`std::array<int, 5>` holds five `int` values directly inside the object, exactly like a raw array, but it knows its size and can be copied and passed by reference like any other value.\n\nIt offers `size()`, works with the range-based `for` loop, and provides `at(i)` for access that checks the index. Use it instead of a raw array by default.',
        code: `#include <array>
#include <iostream>

int main() {
    std::array<int, 5> steps = {4200, 8100, 6600, 9000, 3100};
    int total = 0;
    for (int s : steps) {
        total += s;
    }
    std::cout << steps.size() << ' ' << total << '\\n';   // 5 31000
    std::cout << steps.at(1) << '\\n';                    // 8100
    return 0;
}`,
        caption: 'The range-based loop visits every element once, in order, without an index variable.',
        callout: {
          tone: 'insight',
          title: 'Use std::array by default',
          body: 'It has the same speed and memory layout as a raw array, plus `size()`, bounds-checked access with `at()`, and no hidden conversion to a pointer when you pass it to a function.',
        },
      },
      {
        id: 'm4-arrays-and-std-array-concept-3',
        kind: 'concept',
        title: 'Out-of-bounds access is undefined behaviour',
        body: '`a[i]` reads or writes the memory at offset `i` and does not check that the element exists. Accessing an element outside `[0, size - 1]` is **undefined behaviour**: the program may print junk, change another variable, or crash, and the result can differ between runs.\n\n`at(i)` checks the range and throws `std::out_of_range` when the index is wrong. When the index comes from input or from arithmetic, either prove it is in range or use `at()`.',
        code: `#include <array>
#include <iostream>

int main() {
    std::array<int, 3> a = {10, 20, 30};
    std::cout << a[0] << '\\n';    // fine: 10
    // a[3] does not exist. Reading it is undefined behaviour.
    std::cout << a.at(2) << '\\n'; // fine: 30
    return 0;
}`,
        caption: 'at() is a function call, so it can check the index. operator[] cannot.',
        callout: {
          tone: 'warning',
          title: 'Uninitialised arrays hold junk',
          body: 'A local array without an initialiser, such as `int a[5];`, holds unpredictable values. Write `int a[5] = {};` or `std::array<int, 5> a{};` to set every element to 0.',
        },
      },
      {
        id: 'm4-arrays-and-std-array-demo-1',
        kind: 'demo',
        title: 'Indexes and addresses',
        body: 'Click each cell to see its index and its address. The address increases by the same amount every time: that is one `int` (usually 4 bytes) in memory. Try to view an index past the end to see the bounds check.',
        demo: { widget: 'arrayIndex', values: [4, 8, 15, 16, 23] },
      },
      {
        id: 'm4-arrays-and-std-array-predict-1',
        kind: 'predict',
        title: 'Predict what is printed',
        prompt: 'Only two values are written in the initialiser. What does the program print?',
        code: `#include <iostream>

int main() {
    int a[5] = {2, 4};
    int sum = 0;
    for (int i = 0; i < 5; ++i) {
        sum += a[i];
    }
    std::cout << sum << '\\n';
    return 0;
}`,
        options: ['6', '2', '4', 'Undefined behaviour: `a[2]` is uninitialised'],
        correctIndex: 0,
        explanation: 'An initialiser list fills the array from index 0 and sets every remaining element to 0. So the array is `{2, 4, 0, 0, 0}`, and the sum is `6`.',
        optionFeedback: {
          1: 'You stopped after `a[0]`. The loop runs all five times, and `a[1]` is `4`, so the total includes both written values.',
          2: 'You counted only `a[1]`. `a[0]` is `2`, so it must be added too.',
          3: 'Only an array with no initialiser at all is uninitialised. With `{2, 4}`, the compiler zero-fills the remaining three elements.',
        },
      },
      {
        id: 'm4-arrays-and-std-array-guided-1',
        kind: 'guided',
        title: 'Guided practice: total and largest',
        prompt: 'The program reads five integers into a `std::array` and should print two values on one line: their **total** and the **largest** value, separated by a space.\n\nComplete the loop. Careful: the largest value can be negative, so `largest = 0` is the wrong starting point. Start it from `a[0]` instead.',
        starterCode: `#include <array>
#include <iostream>

int main() {
    std::array<int, 5> a{};
    for (int i = 0; i < 5; ++i) {
        std::cin >> a[i];
    }

    int total = 0;
    int largest = 0;   // TODO: start from a[0] so negative values work

    // TODO: visit every element. Add it to total, and update largest
    // when the element is bigger than the current largest.

    std::cout << total << ' ' << largest << '\\n';
    return 0;
}`,
        solution: `#include <array>
#include <iostream>

int main() {
    std::array<int, 5> a{};
    for (int i = 0; i < 5; ++i) {
        std::cin >> a[i];
    }

    int total = 0;
    int largest = a[0];
    for (int i = 0; i < 5; ++i) {
        total += a[i];
        if (a[i] > largest) {
            largest = a[i];
        }
    }

    std::cout << total << ' ' << largest << '\\n';
    return 0;
}`,
        hints: [
          'One loop can do both jobs: add each element to `total`, then compare it with `largest`.',
          'Set `largest` to `a[0]` before the loop. Every element, including the first, is then at least equal to the starting value.',
          'Inside the loop write `total += a[i];` and then `if (a[i] > largest) { largest = a[i]; }`.',
          '```\nlargest = a[0]\nfor i in 0..4:\n  total += a[i]\n  if a[i] > largest: largest = a[i]\n```',
        ],
        explanation: 'Starting `largest` from `a[0]` instead of `0` handles arrays where every value is negative: with `0` as the seed, the program would wrongly report `0` as the largest. Comparing every element with the current largest finds the maximum in one pass with O(n) time and O(1) extra space.\n\nThe total also fits in `int` for the five inputs in these tests, but in real code the sum of many large values can overflow. When the count or the values can be large, accumulate into `long long`.',
        tests: [
          { id: 't1', name: 'Example', input: '4 9 1 7 3\n', expectedOutput: '24 9' },
          { id: 't2', name: 'All negative', input: '-5 -2 -8 -1 -3\n', expectedOutput: '-19 -1' },
          { id: 't3', name: 'All zero', input: '0 0 0 0 0\n', expectedOutput: '0 0' },
          { id: 't4', name: 'All equal', input: '10 10 10 10 10\n', expectedOutput: '50 10', hidden: true },
          { id: 't5', name: 'Largest first', input: '100 -100 50 50 0\n', expectedOutput: '100 100', hidden: true },
        ],
        xp: 20,
      },
      {
        id: 'm4-arrays-and-std-array-challenge-1',
        kind: 'challenge',
        title: 'Challenge: count above the average',
        prompt: 'Read an integer `n` (`1 <= n <= 1000`) and then `n` integers. Print two lines:\n\n1. how many elements are **strictly greater** than the average of all `n` elements,\n2. the largest element.\n\nDo not use floating point for the average. An element `a[i]` is greater than the average exactly when `a[i] * n > sum`, where `sum` is the total of all elements. Use `long long` for `sum`, `a[i] * n` and the elements: with `n = 1000` and values near one billion the total does not fit in `int`.\n\nFor example, with `1 2 3 4 5` the average is 3, so `4` and `5` are above it: the answer is `2` and the largest is `5`.',
        starterCode: `#include <array>
#include <iostream>

int main() {
    int n = 0;
    std::cin >> n;
    std::array<long long, 1000> a{};
    long long sum = 0;
    for (int i = 0; i < n; ++i) {
        std::cin >> a[i];
        sum += a[i];
    }

    // TODO: count elements where a[i] * n > sum.
    long long above = 0;

    // TODO: find the largest element. Do not start from 0.
    long long largest = 0;

    std::cout << above << '\\n';
    std::cout << largest << '\\n';
    return 0;
}`,
        solution: `#include <array>
#include <iostream>

int main() {
    int n = 0;
    std::cin >> n;
    std::array<long long, 1000> a{};
    long long sum = 0;
    for (int i = 0; i < n; ++i) {
        std::cin >> a[i];
        sum += a[i];
    }

    long long above = 0;
    long long largest = a[0];
    for (int i = 0; i < n; ++i) {
        if (a[i] * n > sum) {
            ++above;
        }
        if (a[i] > largest) {
            largest = a[i];
        }
    }

    std::cout << above << '\\n';
    std::cout << largest << '\\n';
    return 0;
}`,
        hints: [
          'You need the total before you can compare any element with the average, so read everything first and loop a second time to evaluate.',
          'Compare `a[i] * n > sum` instead of dividing. Multiplication keeps whole numbers, so there is no rounding to worry about.',
          'Loop `i` from `0` to `n - 1`: increment `above` when `a[i] * n > sum`, and set `largest = a[i]` when `a[i] > largest`. Initialise `largest` to `a[0]`.',
          '```\nabove = 0\nlargest = a[0]\nfor i in 0..n-1:\n  if a[i] * n > sum: above++\n  if a[i] > largest: largest = a[i]\n```',
        ],
        explanation: 'The average is `sum / n`. Dividing can round (integer division) or lose precision (floating point), so multiply both sides by `n`: `a[i] > sum / n` becomes `a[i] * n > sum`, which is exact with integers. `long long` is needed because `a[i] * n` can reach about 10^12.\n\nBoth answers come from one pass after the input is read, so the time is O(n). Worst case `n = 1000`, value `-10^9`: `sum = -10^12`, `a[i] * n = -10^12`, the strict comparison is false for every element and the count is 0, which is right because every element equals the average. Starting `largest` from `a[0]` handles all-negative input.',
        tests: [
          { id: 't1', name: 'Example', input: '5\n1 2 3 4 5\n', expectedOutput: '2\n5' },
          { id: 't2', name: 'Negative average', input: '3\n-3 -2 -1\n', expectedOutput: '1\n-1' },
          { id: 't3', name: 'All equal', input: '4\n2 2 2 2\n', expectedOutput: '0\n2' },
          { id: 't4', name: 'Single element', input: '1\n-7\n', expectedOutput: '0\n-7', hidden: true },
          { id: 't5', name: 'Large values', input: '5\n1000000000 1000000000 1000000000 1000000000 0\n', expectedOutput: '4\n1000000000', hidden: true },
          { id: 't6', name: 'Small spread', input: '6\n1 1 1 2 2 2\n', expectedOutput: '3\n2', hidden: true },
        ],
        xp: 40,
      },
      {
        id: 'm4-arrays-and-std-array-check-1',
        kind: 'check',
        title: 'Knowledge check',
        questions: [
          {
            id: 'm4-arrays-and-std-array-q1',
            question: 'What does `std::array<int, 4> a{};` contain?',
            options: ['Four zeros.', 'Four unpredictable values.', 'One value: 0.', 'Nothing: the array is empty until you assign elements.'],
            correctIndex: 0,
            explanation: 'The braces value-initialise the array, which sets every `int` element to 0. The size is always 4; `std::array` cannot be empty.',
            optionFeedback: {
              1: 'Values are only unpredictable when you leave out the braces, as in `std::array<int, 4> a;`. The braces `{}` set every element to 0.',
              2: 'There are four elements, not one. `a{}` sets each of the four elements to 0.',
              3: 'A `std::array<int, 4>` always holds exactly 4 elements. Its storage is part of the object.',
            },
          },
          {
            id: 'm4-arrays-and-std-array-q2',
            question: 'What is the difference between `a[i]` and `a.at(i)` on a `std::array`?',
            options: [
              '`at()` checks the index and throws `std::out_of_range` for a bad index; `a[i]` does not check and the program has undefined behaviour.',
              '`at()` returns a reference and `a[i]` returns a copy.',
              '`a[i]` works only for reading, while `at()` also allows writing.',
              'There is no difference; `at()` is just a longer spelling.',
            ],
            correctIndex: 0,
            explanation: '`at()` performs a range check on every call and throws when `i >= size()`. `operator[]` trusts the index: if it is out of range, the program reads or writes memory outside the array, which is undefined behaviour.',
            optionFeedback: {
              1: 'Both return a reference to the element, so both can be used to read and to write.',
              2: '`a[i]` can be written to, as in `a[2] = 7;`. The real difference is the bounds check.',
              3: 'They behave the same for valid indexes, but only `at()` protects you when the index is wrong.',
            },
          },
          {
            id: 'm4-arrays-and-std-array-q3',
            question: 'What does `std::array<int, 5> a = {1, 2};` contain?',
            options: ['1, 2, 0, 0, 0', '1, 2 and three unpredictable values', '1, 1, 1, 1, 1', 'Only 1 and 2; the size becomes 2'],
            correctIndex: 0,
            explanation: 'The initialiser fills the elements from index 0 and zero-initialises the rest. The size stays 5, and the last three elements are 0.',
            optionFeedback: {
              1: 'Elements that are not listed in the initialiser are set to 0, not left unpredictable.',
              2: 'Only the missing elements become 0; the two written values stay 1 and 2.',
              3: 'The size is part of the type, `std::array<int, 5>`, so it is always 5.',
            },
          },
        ],
      },
    ],
  },

  /* ================================================================== */
  /* 4.2 std::vector                                                    */
  /* ================================================================== */
  {
    id: 'm4-vectors',
    moduleId: 'm4',
    title: 'std::vector: a resizable array',
    subtitle: 'Store a list whose length is known only when the program runs.',
    estimatedMinutes: 22,
    xp: 100,
    objectives: [
      'Create vectors and add and remove elements with push_back, pop_back, insert and erase',
      'Explain size versus capacity and why push_back is amortised O(1)',
      'Use reserve to avoid repeated reallocation',
      'Describe why reallocation invalidates references and iterators',
    ],
    concepts: ['vectors'],
    steps: [
      {
        id: 'm4-vectors-hook',
        kind: 'hook',
        title: 'How many scores?',
        body: 'A class has between 5 and 200 students. Your program must read every score and then print them. With `int scores[200];` you waste space for small classes and still have to carry a separate count around.\n\nA `std::vector` starts empty and grows as you add values. How does it find room when it runs out?',
        question: 'If a vector is full and you call `push_back`, what must it do before it can store the new element?',
      },
      {
        id: 'm4-vectors-concept-1',
        kind: 'concept',
        title: 'std::vector grows when you ask',
        body: '`std::vector<int>` is a sequence that can change its length at run time. `push_back` adds an element at the end and `size()` tells you how many elements it holds now. Indexing works exactly as with an array: `scores[i]` for `0 <= i < scores.size()`.\n\nYou can create an empty vector, a vector with a given size, or a vector from a list of values.',
        code: `#include <iostream>
#include <vector>

int main() {
    std::vector<int> scores;          // empty, size 0
    scores.push_back(72);
    scores.push_back(88);
    scores.push_back(95);
    std::cout << scores.size() << '\\n';   // 3
    std::cout << scores[1] << '\\n';       // 88
    scores[1] = 90;                       // change an element
    std::cout << scores.back() << '\\n';   // 95
    return 0;
}`,
        caption: 'push_back adds at the end; back() reads the last element.',
        callout: {
          tone: 'tip',
          title: 'Three ways to build a vector',
          body: '`std::vector<int> v;` is empty. `std::vector<int> v(n);` has `n` zero elements. `std::vector<int> v = {3, 1, 4};` copies the listed values.',
        },
      },
      {
        id: 'm4-vectors-concept-2',
        kind: 'concept',
        title: 'Size, capacity and reallocation',
        body: 'The **size** is the number of elements. The **capacity** is how many elements fit in the memory block the vector owns right now. When the size reaches the capacity, the next `push_back` allocates a larger block (usually twice the size), moves every element into it, and frees the old block.\n\nBecause the block usually grows by a factor, the average cost of `push_back` is **amortised O(1)**. Each element is moved only a logarithmic number of times over many insertions. `reserve(n)` asks for capacity up front, so no reallocation happens while you add up to `n` elements.',
        code: `#include <iostream>
#include <vector>

int main() {
    std::vector<int> v;
    v.reserve(100);        // room for 100 ints; size is still 0
    for (int i = 0; i < 5; ++i) {
        v.push_back(i * i);   // no reallocation happens
    }
    std::cout << v.size() << ' ' << v.capacity() << '\\n';   // 5 100
    return 0;
}`,
        caption: 'reserve changes the capacity, never the size.',
        callout: {
          tone: 'warning',
          title: 'Reallocation invalidates pointers and iterators',
          body: 'After a reallocation the elements live at new addresses. Any pointer, reference or iterator taken before that point no longer refers to a valid element. Indexes such as `v[i]` are always safe because they are looked up again each time.',
        },
      },
      {
        id: 'm4-vectors-concept-3',
        kind: 'concept',
        title: 'Adding, removing and nesting',
        body: '`pop_back()` removes the last element in O(1). `insert` and `erase` take an iterator that says where to act, and they are **O(n)** because every element after that position must shift by one place.\n\nA vector can hold any type, including other vectors. `std::vector<std::vector<int>>` is a grid whose rows can have different lengths.',
        code: `#include <iostream>
#include <vector>

int main() {
    std::vector<int> v = {10, 20, 30, 40};
    v.pop_back();                 // remove last:  {10, 20, 30}
    v.erase(v.begin() + 1);       // remove index 1: {10, 30}
    v.insert(v.begin(), 5);       // insert at front: {5, 10, 30}
    for (int x : v) {
        std::cout << x << ' ';
    }
    std::cout << '\\n';            // 5 10 30
    return 0;
}`,
        caption: '`v.begin() + 1` points at the element with index 1. `erase` removes it and closes the gap.',
      },
      {
        id: 'm4-vectors-demo-1',
        kind: 'demo',
        title: 'push_back, pop_back, erase and capacity',
        body: 'Add and remove values. Watch two numbers: the size (how many elements exist) and the capacity (how much room the vector has). When the size passes the capacity, the block grows and the capacity jumps.',
        demo: { widget: 'vectorOps', initial: [3, 1, 4] },
      },
      {
        id: 'm4-vectors-predict-1',
        kind: 'predict',
        title: 'Predict what is printed',
        prompt: 'Trace the vector step by step. What does the program print?',
        code: `#include <iostream>
#include <vector>

int main() {
    std::vector<int> v = {4, 8};
    v.push_back(15);
    v.erase(v.begin());
    std::cout << v.size() << ' ' << v[0] << ' ' << v.back() << '\\n';
    return 0;
}`,
        options: ['2 8 15', '2 4 15', '3 8 15', '2 8 8'],
        correctIndex: 0,
        explanation: 'After `push_back(15)` the vector is `{4, 8, 15}`. `erase(v.begin())` removes the element at index 0 and shifts the rest left, leaving `{8, 15}`. So the size is 2, `v[0]` is 8 and `back()` is 15.',
        optionFeedback: {
          1: 'You forgot the shift. `erase` closes the gap, so the element that was at index 1 moves to index 0: `v[0]` is 8, not 4.',
          2: 'You forgot to count the erase. `push_back` made the size 3, but `erase` removed one element, so the size is 2.',
          3: '`back()` is the last element, which is 15. Nothing copied 8 to the end.',
        },
      },
      {
        id: 'm4-vectors-guided-1',
        kind: 'guided',
        title: 'Guided practice: read n numbers, print them reversed',
        prompt: 'Read an integer `n` (`1 <= n <= 100000`) and then `n` integers into a `std::vector`. Print the values in **reverse order** on one line, separated by single spaces.\n\nComplete the loop that prints the elements. Use `int`, not `unsigned`, for the index so that counting down to 0 works cleanly.',
        starterCode: `#include <iostream>
#include <vector>

int main() {
    int n = 0;
    std::cin >> n;
    std::vector<int> v(n);
    for (int i = 0; i < n; ++i) {
        std::cin >> v[i];
    }

    // TODO: print v[n - 1], v[n - 2], ..., v[0] on one line,
    // separated by single spaces.

    std::cout << '\\n';
    return 0;
}`,
        solution: `#include <iostream>
#include <vector>

int main() {
    int n = 0;
    std::cin >> n;
    std::vector<int> v(n);
    for (int i = 0; i < n; ++i) {
        std::cin >> v[i];
    }

    for (int i = n - 1; i >= 0; --i) {
        if (i != n - 1) {
            std::cout << ' ';
        }
        std::cout << v[i];
    }

    std::cout << '\\n';
    return 0;
}`,
        hints: [
          'Index `v` from the last position back to 0. The last index is `n - 1`, and the loop must include 0.',
          'Loop with `for (int i = n - 1; i >= 0; --i)`. Print a space between values, not after the first one.',
          'One way to avoid a trailing space: print `v[i]` and a space for every index except the last one printed, which is `i == 0` and needs no space after it.',
          '```\nfor i = n - 1 down to 0:\n  if not first printed: print space\n  print v[i]\nprint newline\n```',
        ],
        explanation: '`std::vector<int> v(n);` creates `n` elements, all 0, which you then fill by index. The loop starts at `n - 1` because the last valid index of a vector of size `n` is `n - 1`. The condition is `i >= 0`, not `i > 0`, so `v[0]` is printed too. Using `int` for `i` matters: an `unsigned` index would wrap around to a huge number when it goes below 0 and the loop would never end.\n\nThe program does O(n) work and uses O(n) memory for the vector.',
        tests: [
          { id: 't1', name: 'Example', input: '5\n1 2 3 4 5\n', expectedOutput: '5 4 3 2 1' },
          { id: 't2', name: 'Single element', input: '1\n7\n', expectedOutput: '7' },
          { id: 't3', name: 'Negative values', input: '4\n-1 0 10 2\n', expectedOutput: '2 10 0 -1' },
          { id: 't4', name: 'Duplicates', input: '6\n1 1 2 3 5 8\n', expectedOutput: '8 5 3 2 1 1', hidden: true },
          { id: 't5', name: 'Large magnitudes', input: '3\n1000000000 -1000000000 0\n', expectedOutput: '0 -1000000000 1000000000', hidden: true },
        ],
        xp: 20,
      },
      {
        id: 'm4-vectors-challenge-1',
        kind: 'challenge',
        title: 'Challenge: keep the non-negative numbers',
        prompt: 'Read an integer `n` (`1 <= n <= 100000`) and then `n` integers. Print:\n\n1. the number of elements that are **greater than or equal to 0**,\n2. those elements in their original order, separated by single spaces.\n\nIf no element is non-negative, print `0` on the first line and leave the second line empty.\n\nFor example, for `3 -1 0 -5 8 -2` the non-negative elements are `3, 0, 8`, so the output is `3` and then `3 0 8`.',
        starterCode: `#include <iostream>
#include <vector>

int main() {
    int n = 0;
    std::cin >> n;
    std::vector<int> kept;
    // TODO: reserve room for n elements so push_back rarely reallocates.

    for (int i = 0; i < n; ++i) {
        int x = 0;
        std::cin >> x;
        if (x >= 0) {
            kept.push_back(x);   // TODO: check that this keeps the original order
        }
    }

    std::cout << kept.size() << '\\n';
    // TODO: print kept with single spaces between values, then a newline.

    return 0;
}`,
        solution: `#include <iostream>
#include <vector>

int main() {
    int n = 0;
    std::cin >> n;
    std::vector<int> kept;
    kept.reserve(n);

    for (int i = 0; i < n; ++i) {
        int x = 0;
        std::cin >> x;
        if (x >= 0) {
            kept.push_back(x);
        }
    }

    std::cout << kept.size() << '\\n';
    for (std::size_t i = 0; i < kept.size(); ++i) {
        if (i > 0) {
            std::cout << ' ';
        }
        std::cout << kept[i];
    }
    std::cout << '\\n';
    return 0;
}`,
        hints: [
          'Read the numbers one at a time and `push_back` only the ones you keep. Because you add them in the order you read them, the original order is kept automatically.',
          '`kept.size()` is the count you need for the first line. For the second line, loop over the kept vector and print a space before every value except the first.',
          'Call `kept.reserve(n)` right after you create the vector. In the print loop, write the space when `i > 0` so there is no leading or trailing space.',
          '```\nfor i = 0 to kept.size() - 1:\n  if i > 0: print space\n  print kept[i]\nprint newline\n```',
        ],
        explanation: 'A vector is the right tool because you do not know how many numbers you will keep until you have read them all. `reserve(n)` sets the capacity to `n` once, so the vector never reallocates while you push values; each `push_back` is then a constant-time write. Filtering in input order keeps the original relative order without any extra work.\n\nThe output loop prints a space before every element except the first, which gives single spaces between values and no trailing space. If nothing was kept, the count is `0` and the second line is empty. Time is O(n) and space is O(k) for the `k` kept elements.',
        tests: [
          { id: 't1', name: 'Example', input: '6\n3 -1 0 -5 8 -2\n', expectedOutput: '3\n3 0 8' },
          { id: 't2', name: 'All negative', input: '3\n-1 -2 -3\n', expectedOutput: '0' },
          { id: 't3', name: 'All zero', input: '4\n0 0 0 0\n', expectedOutput: '4\n0 0 0 0' },
          { id: 't4', name: 'Single negative', input: '1\n-9\n', expectedOutput: '0', hidden: true },
          { id: 't5', name: 'Already sorted', input: '5\n1 2 3 4 5\n', expectedOutput: '5\n1 2 3 4 5', hidden: true },
          { id: 't6', name: 'Mixed signs', input: '8\n-3 7 -1 0 0 -8 2 9\n', expectedOutput: '5\n7 0 0 2 9', hidden: true },
        ],
        xp: 40,
      },
      {
        id: 'm4-vectors-check-1',
        kind: 'check',
        title: 'Knowledge check',
        questions: [
          {
            id: 'm4-vectors-q1',
            question: 'What is the amortised time complexity of `push_back` on a `std::vector`?',
            options: [
              'O(1) amortised: most calls are constant time, and the occasional reallocation is paid for across many calls.',
              'O(n) every time, because the vector may need to move every element.',
              'O(log n), because it finds the next free slot with binary search.',
              'O(n²), because every pair of elements is compared.',
            ],
            correctIndex: 0,
            explanation: 'The vector grows its block by a constant factor. A reallocation costs O(n), but it happens only when the capacity doubles, so the total cost of n pushes is O(n). The average cost per push is therefore O(1).',
            optionFeedback: {
              1: 'Reallocation does cost O(n), but it does not happen on every call. The capacity doubles, so after n pushes the total reallocation work is still O(n).',
              2: 'A vector does not search for a free slot. It keeps a size and writes at `data[size]`; only when size equals capacity does it allocate a new block.',
              3: '`push_back` never compares elements. Nothing is sorted or searched.',
            },
          },
          {
            id: 'm4-vectors-q2',
            question: 'What does `v.reserve(100)` do to an empty `std::vector<int> v`?',
            options: [
              'It makes room for 100 elements, but the size stays 0.',
              'It adds 100 zero elements, so the size becomes 100.',
              'It sets the size to 100 and the capacity to 100.',
              'It has no effect until the first `push_back`.',
            ],
            correctIndex: 0,
            explanation: '`reserve` changes only the capacity: it asks for a block that can hold at least 100 elements. The size stays 0, so no elements exist to read or write yet. Use `resize` or the constructor `std::vector<int> v(100)` to create elements.',
            optionFeedback: {
              1: 'That is what `resize(100)` or the constructor `std::vector<int> v(100)` does. `reserve` only prepares the memory; the size stays 0.',
              2: '`reserve` never changes the size. `size()` stays 0 until you add elements.',
              3: '`reserve` takes effect immediately: `capacity()` becomes at least 100 straight away, so later pushes do not reallocate.',
            },
          },
          {
            id: 'm4-vectors-q3',
            question: 'Which operation on a vector of size n is O(n) in the worst case?',
            options: ['`v.insert(v.begin(), x)`', '`v.push_back(x)`', '`v.back()`', '`v.pop_back()`'],
            correctIndex: 0,
            explanation: 'Inserting at the front shifts every existing element one place to the right, which is n moves: O(n). `push_back` is amortised O(1), and `back()` and `pop_back()` touch only the last element.',
            optionFeedback: {
              1: '`push_back` adds at the end, where there is free room, and only occasionally reallocates. Its amortised cost is O(1).',
              2: '`back()` reads the last element in O(1).',
              3: '`pop_back()` removes the last element in O(1); no other element moves.',
            },
          },
        ],
      },
    ],
  },

  /* ================================================================== */
  /* 4.3 Strings                                                        */
  /* ================================================================== */
  {
    id: 'm4-strings',
    moduleId: 'm4',
    title: 'Strings: text you can own and change',
    subtitle: 'Read whole lines, search, slice and transform std::string.',
    estimatedMinutes: 22,
    xp: 100,
    objectives: [
      'Create, compare and join std::string values',
      'Choose between operator>> and std::getline when reading text',
      'Use substr, find and character functions correctly',
      'Explain what std::string::npos means',
    ],
    concepts: ['strings'],
    steps: [
      {
        id: 'm4-strings-hook',
        kind: 'hook',
        title: 'The name that did not fit',
        body: 'A classic C string is a `char` array with a `\\0` terminator, and it does not know its own length. Copying it needs a function call, comparing it needs another, and a name one character too long overwrites memory next to the array.\n\n`std::string` owns its characters and its length. It grows when you append, compares with `==`, and cleans up after itself.',
        question: 'How would you read a full name such as `Ada Lovelace` (with a space in the middle) into a string?',
      },
      {
        id: 'm4-strings-concept-1',
        kind: 'concept',
        title: 'std::string owns its characters',
        body: 'A `std::string` stores a sequence of characters and knows its length. `+` joins strings, `+=` appends, `==` compares the **contents**, and `size()` gives the number of characters. You can index characters with `s[i]`, just as with a vector.',
        code: `#include <iostream>
#include <string>

int main() {
    std::string name = "Ada";
    std::string greeting = "Hello, " + name + "!";
    greeting += " Welcome.";
    std::cout << greeting << '\\n';         // Hello, Ada! Welcome.
    std::cout << greeting.size() << '\\n';  // 20
    std::cout << name[0] << '\\n';          // A
    std::cout << (name == "Ada") << '\\n';  // 1 (true)
    return 0;
}`,
        caption: 'Concatenation with + creates a new string; += appends to the existing one.',
        callout: {
          tone: 'insight',
          title: 'A string is a sequence of chars',
          body: 'Everything you learned about vectors applies: `size()`, indexing, range-based `for`, and bounds. A `std::string` is essentially a `std::vector<char>` with text-friendly extras.',
        },
      },
      {
        id: 'm4-strings-concept-2',
        kind: 'concept',
        title: 'Reading text: >> stops at a space, getline reads a whole line',
        body: '`std::cin >> word` skips whitespace and reads one word, stopping at the next space or newline. `std::getline(std::cin, line)` reads everything up to and including the next newline, so spaces are kept.\n\nMixing them needs care. After `std::cin >> n`, the newline is still waiting in the input, and the next `getline` would read an empty line. `std::getline(std::cin >> std::ws, line)` skips that leftover whitespace first.',
        code: `#include <iostream>
#include <string>

int main() {
    int n = 0;
    std::cin >> n;
    std::string line;
    std::getline(std::cin >> std::ws, line);   // skip the newline after n
    std::cout << n << " [" << line << "]\\n";
    return 0;
}`,
        caption: 'With input `3` then `learn cpp`, the output is `3 [learn cpp]`.',
        callout: {
          tone: 'warning',
          title: 'The leftover newline',
          body: 'A `getline` straight after `>>` often returns an empty string because the newline that ended the previous number is still in the stream. `std::ws` consumes it before the line is read.',
        },
      },
      {
        id: 'm4-strings-concept-3',
        kind: 'concept',
        title: 'Slicing, searching and character checks',
        body: '`substr(pos, len)` returns a copy of `len` characters starting at index `pos`. `find(text)` returns the index of the first match, or `std::string::npos` when there is no match. Always compare the result with `npos` before using it as an index.\n\n`std::isdigit`, `std::isalpha` and `std::toupper` work on single characters. Pass them `static_cast<unsigned char>(c)`: plain `char` may be negative for some byte values, and the functions are only defined for non-negative values.',
        code: `#include <cctype>
#include <iostream>
#include <string>

int main() {
    std::string s = "forgebuild";
    std::cout << s.substr(0, 5) << '\\n';           // forge
    std::size_t pos = s.find("build");
    if (pos != std::string::npos) {
        std::cout << "found at " << pos << '\\n';   // found at 5
    }
    std::string t = s;
    for (char& c : t) {
        c = static_cast<char>(std::toupper(static_cast<unsigned char>(c)));
    }
    std::cout << t << '\\n';                        // FORGEBUILD
    std::cout << std::to_string(42) + "!" << '\\n'; // 42!
    return 0;
}`,
        caption: 'Use `char&` in the range loop so that changes are written back into the string.',
      },
      {
        id: 'm4-strings-demo-1',
        kind: 'demo',
        title: 'A string is a vector<char>',
        body: 'These cells hold the character codes of `H`, `i` and `!` (72, 105, 33). Insert and erase cells to see how a string grows and shrinks in the same way as a vector.',
        demo: { widget: 'vectorOps', initial: [72, 105, 33] },
      },
      {
        id: 'm4-strings-predict-1',
        kind: 'predict',
        title: 'Predict what is printed',
        prompt: 'Trace `substr` and `find` carefully. What does the program print?',
        code: `#include <iostream>
#include <string>

int main() {
    std::string s = "hello";
    s += "!";
    std::cout << s.substr(1, 3) << ' ' << s.find("lo") << '\\n';
    return 0;
}`,
        options: ['ell 3', 'ell 4', 'ello 3', 'ell -1'],
        correctIndex: 0,
        explanation: 'After `+=` the string is `hello!`. `substr(1, 3)` starts at index 1 (`e`) and takes 3 characters: `ell`. `find("lo")` returns the index where `lo` begins: `h` 0, `e` 1, `l` 2, `l` 3, so `lo` starts at index 3.',
        optionFeedback: {
          1: '`find` returns the index where the match *starts*, which is 3 (the first `l`), not 4 (the second `l`).',
          2: '`substr(pos, len)` takes `pos` and then a *length*, not an end index. Starting at 1 with length 3 gives `ell`, not `ello`.',
          3: '`find` does not return -1 when there is no match; it returns `std::string::npos`. Here `lo` exists anyway, so the result is 3.',
        },
      },
      {
        id: 'm4-strings-guided-1',
        kind: 'guided',
        title: 'Guided practice: vowel count and reverse',
        prompt: 'Read one line of lowercase letters and spaces (it may contain spaces). Print two lines:\n\n1. the number of vowels (`a`, `e`, `i`, `o`, `u`),\n2. the whole line reversed.\n\nComplete the loop and the reverse print.',
        starterCode: `#include <iostream>
#include <string>

int main() {
    std::string line;
    std::getline(std::cin, line);

    int vowels = 0;
    for (char c : line) {
        // TODO: count a, e, i, o, u (lowercase only).
        (void)c;
    }

    std::cout << vowels << '\\n';

    // TODO: print the characters of line in reverse order.
    std::cout << '\\n';
    return 0;
}`,
        solution: `#include <iostream>
#include <string>

int main() {
    std::string line;
    std::getline(std::cin, line);

    int vowels = 0;
    for (char c : line) {
        if (c == 'a' || c == 'e' || c == 'i' || c == 'o' || c == 'u') {
            ++vowels;
        }
    }

    std::cout << vowels << '\\n';

    for (std::size_t i = line.size(); i > 0; --i) {
        std::cout << line[i - 1];
    }
    std::cout << '\\n';
    return 0;
}`,
        hints: [
          'A vowel is one character. `if (c == \'a\' || c == \'e\' || ...)` counts them; spaces and consonants simply fail every test.',
          'To print the string backwards, visit its characters from the last index to the first. The last index is `line.size() - 1`.',
          'With an unsigned index, count down carefully: `for (std::size_t i = line.size(); i > 0; --i)` and print `line[i - 1]`. That avoids underflow below 0.',
          '```\nvowels = 0\nfor c in line:\n  if c is one of a e i o u: vowels++\nprint vowels\nfor i = line.size() down to 1:\n  print line[i - 1]\n```',
        ],
        explanation: '`std::getline` keeps spaces, so the whole line is in one string; `std::cin >> line` would stop at the first space. The vowel test uses `||`, which short-circuits as soon as one comparison is true. The reverse loop starts from `line.size()` and prints `line[i - 1]`, so the first character printed is `line[size - 1]` and the last is `line[0]`. Using an unsigned index with the condition `i > 0` avoids the endless loop that `i >= 0` would create with an unsigned type.\n\nBoth parts take O(n) time, where n is the length of the line, and O(1) extra space.',
        tests: [
          { id: 't1', name: 'Example', input: 'hello world\n', expectedOutput: '3\ndlrow olleh' },
          { id: 't2', name: 'No vowels', input: 'rhythm\n', expectedOutput: '0\nmhtyhr' },
          { id: 't3', name: 'All vowels', input: 'aeiou\n', expectedOutput: '5\nuoiea' },
          { id: 't4', name: 'Single letter', input: 'x\n', expectedOutput: '0\nx', hidden: true },
          { id: 't5', name: 'Full alphabet', input: 'the quick brown fox\n', expectedOutput: '5\nxof nworb kciuq eht', hidden: true },
          { id: 't6', name: 'Spaces kept', input: 'programming is fun\n', expectedOutput: '5\nnuf si gnimmargorp', hidden: true },
        ],
        xp: 20,
      },
      {
        id: 'm4-strings-challenge-1',
        kind: 'challenge',
        title: 'Challenge: capitalise every word',
        prompt: 'Read one line that contains lowercase letters and single spaces. Print the same line with the **first letter of every word changed to uppercase**. All other characters stay the same.\n\nFor example, `learn cpp fast` becomes `Learn Cpp Fast`.',
        starterCode: `#include <iostream>
#include <string>

int main() {
    std::string line;
    std::getline(std::cin, line);

    bool startOfWord = true;
    for (char& c : line) {
        // TODO: if this character starts a word, convert it to uppercase.
        // Then update startOfWord for the next character.
        (void)c;
        (void)startOfWord;
    }

    std::cout << line << '\\n';
    return 0;
}`,
        solution: `#include <iostream>
#include <string>

int main() {
    std::string line;
    std::getline(std::cin, line);

    bool startOfWord = true;
    for (char& c : line) {
        if (c == ' ') {
            startOfWord = true;
            continue;
        }
        if (startOfWord) {
            c = static_cast<char>(c - 'a' + 'A');
            startOfWord = false;
        }
    }

    std::cout << line << '\\n';
    return 0;
}`,
        hints: [
          'Track whether the next character you see will be the first of a word. A word starts at the beginning of the line and right after every space.',
          'In a range-based loop with `char& c`, you can change the string in place. When `c` is a space, the next character starts a new word. Otherwise, if it is the start of a word, convert it and clear the flag.',
          'Lowercase letters are consecutive in the character table, so `c - \'a\' + \'A\'` converts one to uppercase. `std::toupper(static_cast<unsigned char>(c))` also works.',
          '```\nstart = true\nfor each char& c in line:\n  if c == space: start = true; continue\n  if start: c = uppercase(c); start = false\n```',
        ],
        explanation: 'The flag `startOfWord` records one fact: is the next non-space character the first letter of a word? It is true at the start of the line and becomes true again on every space. On a letter that starts a word, the code converts it to uppercase and clears the flag, so the rest of the word is untouched. Spaces are skipped with `continue` before the flag is tested.\n\nThe loop changes each character once, so the time is O(n) and the extra space is O(1). Because `c` is a reference, the change is written directly into `line`. The range check is not needed here because the input only has lowercase letters and spaces; a more general version would also test `c >= \'a\' && c <= \'z\'` before converting.',
        tests: [
          { id: 't1', name: 'Example', input: 'learn cpp fast\n', expectedOutput: 'Learn Cpp Fast' },
          { id: 't2', name: 'Single word', input: 'hello\n', expectedOutput: 'Hello' },
          { id: 't3', name: 'One-letter words', input: 'a b c\n', expectedOutput: 'A B C' },
          { id: 't4', name: 'Longer sentence', input: 'the quick brown fox\n', expectedOutput: 'The Quick Brown Fox', hidden: true },
          { id: 't5', name: 'Single letter', input: 'z\n', expectedOutput: 'Z', hidden: true },
          { id: 't6', name: 'Several words', input: 'one two three four five\n', expectedOutput: 'One Two Three Four Five', hidden: true },
        ],
        xp: 40,
      },
      {
        id: 'm4-strings-check-1',
        kind: 'check',
        title: 'Knowledge check',
        questions: [
          {
            id: 'm4-strings-q1',
            question: 'You call `std::string::find` and the text is not present. What does it return?',
            options: [
              '`std::string::npos`, a special value you should compare against before using the result.',
              '`-1`, which can be used directly as an index.',
              '`0`, meaning the search failed.',
              'An empty string.',
            ],
            correctIndex: 0,
            explanation: '`find` returns the position of the match, or the constant `std::string::npos` when no match exists. `npos` is the largest possible `std::size_t` value. Check `pos != std::string::npos` before you use `pos` for anything else.',
            optionFeedback: {
              1: '`find` returns an unsigned `std::size_t`, not a signed `int`. The failure value is `std::string::npos`, never -1.',
              2: 'Position 0 means the match is at the very start of the string, not that the search failed.',
              3: '`find` returns a position, not a string. Failure is signalled by `std::string::npos`.',
            },
          },
          {
            id: 'm4-strings-q2',
            question: 'A program does `std::cin >> n;` and then `std::getline(std::cin, name);`. The `getline` returns an empty string. Why?',
            options: [
              'The newline that ended the number is still in the input, so `getline` reads an empty line.',
              '`getline` cannot read into a `std::string`.',
              '`std::cin >> n` always consumes the next line as well.',
              '`getline` stops at the first letter of the name.',
            ],
            correctIndex: 0,
            explanation: '`>>` reads the characters of the number and stops before the whitespace that follows, leaving the newline in the stream. `getline` reads up to that newline and finds nothing before it. Use `std::getline(std::cin >> std::ws, name)` to skip the leftover whitespace first.',
            optionFeedback: {
              1: '`getline` reads perfectly well into a `std::string`. The problem is what is waiting in the input stream.',
              2: '`>>` stops at whitespace; it does not consume the rest of the line. The newline is still there.',
              3: '`getline` reads everything up to the newline; it only stopped early because the newline was the first character waiting.',
            },
          },
          {
            id: 'm4-strings-q3',
            question: 'What does `std::string("abc") == std::string("abc")` compare?',
            options: ['The characters, so the result is true.', 'The memory addresses of the two objects, so the result is false.', 'The lengths only.', 'Nothing: strings cannot be compared with `==`.'],
            correctIndex: 0,
            explanation: '`std::string` overloads `==` to compare the contents character by character. Two different string objects with the same characters compare equal. Raw C strings, by contrast, compare addresses with `==`.',
            optionFeedback: {
              1: 'Comparing addresses is what `==` does for raw C-style character pointers. `std::string` overloads `==` to compare content.',
              2: 'Length is not enough: `"ab"` and `"ba"` have the same length but are different strings. `==` compares every character.',
              3: '`==` is overloaded for `std::string`, so it works and compares contents.',
            },
          },
        ],
      },
    ],
  },

  /* ================================================================== */
  /* 4.4 Iterators, range loops and algorithms                          */
  /* ================================================================== */
  {
    id: 'm4-iterators-and-algorithms',
    moduleId: 'm4',
    title: 'Iterators, range loops and algorithms',
    subtitle: 'Let the standard library do the looping, sorting and searching.',
    estimatedMinutes: 22,
    xp: 100,
    objectives: [
      'Use range-based loops correctly, including references to modify elements',
      'Explain the half-open range [begin, end) and iterator arithmetic',
      'Apply sort, find, count, reverse and binary_search',
      'Know that binary_search requires a sorted range',
    ],
    concepts: ['iterators', 'sorting-basics'],
    steps: [
      {
        id: 'm4-iterators-and-algorithms-hook',
        kind: 'hook',
        title: 'You wrote another loop',
        body: 'Sorting by hand takes a nested loop and six lines you have already written twice. Searching takes another loop. Counting takes another. Each one hides the intent: you have to read the loop body to learn that it sorts.\n\nThe standard library ships tested, fast versions of all of them: `std::sort(v.begin(), v.end())` says exactly what it does. What are `begin()` and `end()`, and why does `end()` not point at an element?',
        question: 'If `end()` is not the last element, what does it point to, and why is that useful?',
      },
      {
        id: 'm4-iterators-and-algorithms-concept-1',
        kind: 'concept',
        title: 'Range-for: for each element',
        body: '`for (int x : v)` visits every element in order, with no index variable and no bounds to get wrong. The type of `x` decides what you can do with the element:\n\n- `int x` is a **copy**. Changes do not affect the vector.\n- `int& x` is a **reference**. Assigning to `x` changes the vector.\n- `const auto& x` reads without copying, even for large elements such as strings.',
        code: `#include <iostream>
#include <vector>

int main() {
    std::vector<int> v = {3, 1, 4};
    for (int& x : v) {
        x *= 10;                  // changes the vector itself
    }
    for (const int& x : v) {
        std::cout << x << ' ';    // 30 10 40
    }
    std::cout << '\\n';
    return 0;
}`,
        caption: 'With `int x`, the vector would still be 3, 1, 4. The `&` makes `x` an alias for each element.',
        callout: {
          tone: 'warning',
          title: 'Missing `&` copies silently',
          body: '`for (int x : v) { x *= 2; }` compiles and does nothing to `v`, because `x` is a copy. Use `int&` when you mean to modify elements and `const auto&` when you only read.',
        },
      },
      {
        id: 'm4-iterators-and-algorithms-concept-2',
        kind: 'concept',
        title: 'Iterators and the half-open range [begin, end)',
        body: 'An **iterator** is a generalised index that can move over any container. `v.begin()` points at the first element; `v.end()` points **one past the last element** and is not an element itself. The range `[begin, end)` includes `begin` and excludes `end`. That is why the loop condition is `it != v.end()`.\n\n`*it` is the element, `++it` moves forward, and `it - v.begin()` gives the index. The range-based `for` loop is just shorthand for this loop.',
        code: `#include <iostream>
#include <vector>

int main() {
    std::vector<int> v = {10, 20, 30, 40};
    for (auto it = v.begin(); it != v.end(); ++it) {
        std::cout << *it << '@' << (it - v.begin()) << ' ';
    }
    std::cout << '\\n';   // 10@0 20@1 30@2 40@3
    return 0;
}`,
        caption: 'When the iterator reaches end(), every element has been visited exactly once.',
      },
      {
        id: 'm4-iterators-and-algorithms-concept-3',
        kind: 'concept',
        title: 'Standard algorithms replace hand-written loops',
        body: 'Include `<algorithm>` and call the algorithm on a range. `std::sort` orders the range, `std::reverse` flips it, `std::count` counts values equal to a given one, and `std::find` returns an iterator to the first match (or `end()` if there is none).\n\n`std::binary_search` answers \"is this value present?\" in O(log n), but **only on a sorted range**. On unsorted data it silently returns the wrong answer. Sort first with `std::sort`, then search.',
        code: `#include <algorithm>
#include <iostream>
#include <vector>

int main() {
    std::vector<int> v = {5, 1, 4, 1, 3};
    std::sort(v.begin(), v.end());                      // 1 1 3 4 5
    std::reverse(v.begin(), v.end());                   // 5 4 3 1 1
    std::cout << std::count(v.begin(), v.end(), 1) << '\\n';             // 2
    std::cout << (std::find(v.begin(), v.end(), 4) - v.begin()) << '\\n'; // 1
    std::sort(v.begin(), v.end());                      // sorted again
    std::cout << std::binary_search(v.begin(), v.end(), 3) << '\\n';     // 1
    return 0;
}`,
        caption: 'Algorithms take the range, so they work on vectors, arrays, strings and more.',
        callout: {
          tone: 'tip',
          title: 'Read the name, not the loop',
          body: '`std::sort(v.begin(), v.end())` says what happens. A hand-written sorting loop says how, and takes longer to read and to trust. Prefer the named algorithm unless you need something it cannot do.',
        },
      },
      {
        id: 'm4-iterators-and-algorithms-demo-1',
        kind: 'demo',
        title: 'Walking a half-open range',
        body: 'Click through the cells. A loop visits indexes 0 to size - 1. The iterator loop stops when it reaches a position one past the last cell: that position is `end()`, and it is never read.',
        demo: { widget: 'arrayIndex', values: [5, 2, 9, 1] },
      },
      {
        id: 'm4-iterators-and-algorithms-predict-1',
        kind: 'predict',
        title: 'Predict what is printed',
        prompt: 'The vector is sorted before the search. What does the program print?',
        code: `#include <algorithm>
#include <iostream>
#include <vector>

int main() {
    std::vector<int> v = {5, 1, 4};
    std::sort(v.begin(), v.end());
    auto it = std::find(v.begin(), v.end(), 4);
    std::cout << (it - v.begin()) << ' ' << std::count(v.begin(), v.end(), 1) << '\\n';
    return 0;
}`,
        options: ['1 1', '2 1', '1 2', '2 2'],
        correctIndex: 0,
        explanation: 'After sorting, `v` is `{1, 4, 5}`. `find` returns an iterator to `4`, which sits at index 1, so `it - v.begin()` is 1. The value `1` appears once, so `count` is 1.',
        optionFeedback: {
          1: 'You used the original position of `4` (index 2). After sorting, `4` is at index 1.',
          2: '`count` does not count the value passed to `find`. The vector `{1, 4, 5}` contains `1` exactly once.',
          3: 'Both values are smaller than you think: `4` is at index 1 after sorting, and `1` appears once in `{1, 4, 5}`.',
        },
      },
      {
        id: 'm4-iterators-and-algorithms-guided-1',
        kind: 'guided',
        title: 'Guided practice: sort and count evens',
        prompt: 'Read an integer `n` (`1 <= n <= 100000`) and then `n` integers. Print two lines:\n\n1. the values sorted in **ascending order**, separated by single spaces,\n2. how many of them are even.\n\nUse `std::sort` for the order. Complete the missing lines.',
        starterCode: `#include <algorithm>
#include <iostream>
#include <vector>

int main() {
    int n = 0;
    std::cin >> n;
    std::vector<int> v(n);
    for (int i = 0; i < n; ++i) {
        std::cin >> v[i];
    }

    // TODO: sort v in ascending order with std::sort.

    int evens = 0;
    for (int i = 0; i < n; ++i) {
        if (i > 0) {
            std::cout << ' ';
        }
        std::cout << v[i];
        // TODO: count v[i] when it is even.
    }
    std::cout << '\\n';

    std::cout << evens << '\\n';
    return 0;
}`,
        solution: `#include <algorithm>
#include <iostream>
#include <vector>

int main() {
    int n = 0;
    std::cin >> n;
    std::vector<int> v(n);
    for (int i = 0; i < n; ++i) {
        std::cin >> v[i];
    }

    std::sort(v.begin(), v.end());

    int evens = 0;
    for (int i = 0; i < n; ++i) {
        if (i > 0) {
            std::cout << ' ';
        }
        std::cout << v[i];
        if (v[i] % 2 == 0) {
            ++evens;
        }
    }
    std::cout << '\\n';

    std::cout << evens << '\\n';
    return 0;
}`,
        hints: [
          'Only one line is missing for the sort: the algorithm takes the range from the first element to one past the last.',
          '`std::sort(v.begin(), v.end());` sorts in place in ascending order. For the count, test `v[i] % 2 == 0`; this also works for negative even numbers, because `-4 % 2` is `0`.',
          'Add `if (v[i] % 2 == 0) { ++evens; }` inside the existing print loop, after printing the value.',
          '```\nstd::sort(v.begin(), v.end())\nfor each v[i]:\n  print value with spaces\n  if v[i] % 2 == 0: evens++\n```',
        ],
        explanation: '`std::sort` orders the range `[v.begin(), v.end())` in place and runs in O(n log n) time. Because the print loop runs after the sort, it prints the ascending order without any extra work.\n\nThe even check is `v[i] % 2 == 0`, which is true for negative even numbers too (`-4 % 2` is `0`). The sort is the slowest part, so the whole program is O(n log n) time and O(n) space for the vector.',
        tests: [
          { id: 't1', name: 'Example', input: '5\n5 1 4 2 3\n', expectedOutput: '1 2 3 4 5\n2' },
          { id: 't2', name: 'Negative values', input: '4\n-2 -1 0 3\n', expectedOutput: '-2 -1 0 3\n2' },
          { id: 't3', name: 'Single odd value', input: '1\n7\n', expectedOutput: '7\n0' },
          { id: 't4', name: 'Already sorted descending', input: '6\n10 9 8 7 6 5\n', expectedOutput: '5 6 7 8 9 10\n3', hidden: true },
          { id: 't5', name: 'All negative even', input: '3\n-4 -6 -8\n', expectedOutput: '-8 -6 -4\n3', hidden: true },
        ],
        xp: 20,
      },
      {
        id: 'm4-iterators-and-algorithms-challenge-1',
        kind: 'challenge',
        title: 'Challenge: count elements smaller than each query',
        prompt: 'Read an integer `n` (`1 <= n <= 100000`) and then `n` integers. Next read an integer `q` (`1 <= q <= 100000`) and then `q` query values. For each query value `x`, print on its own line how many elements of the array are **strictly less than** `x`.\n\nA linear scan for every query is too slow: O(n × q) is about 10^10 steps at the limits. Sort the array once, then answer each query in O(log n) with `std::lower_bound`, which returns an iterator to the first element that is not less than `x`. The number of elements less than `x` is `lower_bound(...) - v.begin()`.',
        starterCode: `#include <algorithm>
#include <iostream>
#include <vector>

int main() {
    int n = 0;
    std::cin >> n;
    std::vector<int> v(n);
    for (int i = 0; i < n; ++i) {
        std::cin >> v[i];
    }

    // TODO: sort v once before answering the queries.

    int q = 0;
    std::cin >> q;
    for (int i = 0; i < q; ++i) {
        long long x = 0;
        std::cin >> x;
        // TODO: use std::lower_bound on v to find how many elements are < x,
        // then print the count on its own line.
        (void)x;
    }
    return 0;
}`,
        solution: `#include <algorithm>
#include <iostream>
#include <vector>

int main() {
    int n = 0;
    std::cin >> n;
    std::vector<long long> v(n);
    for (int i = 0; i < n; ++i) {
        std::cin >> v[i];
    }

    std::sort(v.begin(), v.end());

    int q = 0;
    std::cin >> q;
    for (int i = 0; i < q; ++i) {
        long long x = 0;
        std::cin >> x;
        auto it = std::lower_bound(v.begin(), v.end(), x);
        std::cout << (it - v.begin()) << '\\n';
    }
    return 0;
}`,
        hints: [
          'Sort the array once. In sorted order, every element smaller than `x` sits at the front, so the answer is the length of that front part.',
          '`std::lower_bound(first, last, x)` returns an iterator to the first element that is greater than or equal to `x`. Everything before it is strictly less than `x`.',
          'The count is the distance from the start: `std::lower_bound(v.begin(), v.end(), x) - v.begin()`. Print it with `std::cout << count << \'\\n\';`. Make the vector and `x` `long long` so large query values compare cleanly.',
          '```\nsort(v)\nfor each query x:\n  pos = lower_bound(v, x)\n  print pos - v.begin()\n```',
        ],
        explanation: 'After sorting, the elements less than `x` form a prefix of the array. `std::lower_bound` finds the first position where the value is not less than `x` with binary search, using O(log n) comparisons. The distance from `v.begin()` to that position is exactly the number of elements strictly less than `x`; equal elements are not counted.\n\nSorting costs O(n log n) once, and each of the q queries costs O(log n), so the total time is O(n log n + q log n), well within the limits for 100,000. The vector uses O(n) memory. Using `long long` for the values and the query avoids trouble if a query is outside the range of the array values, such as `1000000000` against small array values.',
        tests: [
          { id: 't1', name: 'Example', input: '5\n8 1 5 3 9\n3\n5 10 0\n', expectedOutput: '2\n5\n0' },
          { id: 't2', name: 'All equal', input: '4\n2 2 2 2\n2\n2 3\n', expectedOutput: '0\n4' },
          { id: 't3', name: 'Negative values', input: '1\n-5\n3\n-5 0 -6\n', expectedOutput: '0\n1\n0' },
          { id: 't4', name: 'Queries at the boundaries', input: '6\n1 2 3 4 5 6\n4\n7 1 3 6\n', expectedOutput: '6\n0\n2\n5', hidden: true },
          { id: 't5', name: 'Unsorted input', input: '5\n10 20 30 40 50\n3\n25 50 100\n', expectedOutput: '2\n4\n5', hidden: true },
          { id: 't6', name: 'Repeated values', input: '3\n5 5 5\n2\n5 6\n', expectedOutput: '0\n3', hidden: true },
        ],
        xp: 40,
      },
      {
        id: 'm4-iterators-and-algorithms-check-1',
        kind: 'check',
        title: 'Knowledge check',
        questions: [
          {
            id: 'm4-iterators-q1',
            question: 'What is the difference between `for (int x : v)` and `for (int& x : v)`?',
            options: [
              'The first copies each element into `x`; the second makes `x` refer to the element, so assignments change the vector.',
              'The first visits only some elements; the second visits all of them.',
              'The first works only with vectors; the second works with any container.',
              'There is no difference; `&` is optional syntax.',
            ],
            correctIndex: 0,
            explanation: 'Without `&`, `x` is a separate local copy of each element, so writing `x = 0` changes only the copy. With `int&`, `x` is a reference bound to the element itself, and assignments are written into the container. Both loops visit every element.',
            optionFeedback: {
              1: 'Both loops visit every element exactly once. The difference is whether `x` is a copy or a reference to the element.',
              2: 'Both are range-based loops and both work with vectors, arrays, strings and any container with `begin()` and `end()`.',
              3: 'The `&` matters. Without it, `for (int x : v) { x *= 2; }` leaves `v` unchanged.',
            },
          },
          {
            id: 'm4-iterators-q2',
            question: 'What happens if you call `std::binary_search(v.begin(), v.end(), x)` on a vector that is not sorted?',
            options: [
              'It can return a wrong answer, because binary search relies on the data being in order.',
              'It sorts the vector first and then searches.',
              'It throws `std::out_of_range`.',
              'It returns an iterator to the element instead of a `bool`.',
            ],
            correctIndex: 0,
            explanation: 'Binary search halves the range by comparing with the middle element. That is only valid when everything to the left is smaller and everything to the right is larger. On unsorted data it may miss a value that is present, and it reports no error. Sort first, or use `std::find`.',
            optionFeedback: {
              1: '`binary_search` never modifies the range. It assumes the range is already sorted.',
              2: '`binary_search` does not throw for unsorted data. It silently returns a wrong result, which is more dangerous than a crash.',
              3: '`binary_search` returns a `bool`. `std::lower_bound` and `std::find` return iterators.',
            },
          },
          {
            id: 'm4-iterators-q3',
            question: 'A vector has 4 elements. Where does `v.end()` point?',
            options: [
              'One position past the last element; it must not be dereferenced.',
              'At the last element, index 3.',
              'At the first element, index 0.',
              'At a null pointer.',
            ],
            correctIndex: 0,
            explanation: 'Ranges in the standard library are half-open: `[begin, end)`. `end()` is the position after the last element, so a loop that runs while `it != end()` visits each element once and stops before reading past the array.',
            optionFeedback: {
              1: 'Index 3 is the last element, which is `v.begin() + 3`. `end()` is one step beyond it.',
              2: '`v.begin()` points at index 0. `end()` is at the other end of the range.',
              3: '`end()` is a valid iterator position for the container, not a null pointer. It simply cannot be dereferenced.',
            },
          },
        ],
      },
    ],
  },

  /* ================================================================== */
  /* 4.5 Frequency counting and collection patterns                      */
  /* ================================================================== */
  {
    id: 'm4-frequency-and-problems',
    moduleId: 'm4',
    title: 'Frequency counting and collection patterns',
    subtitle: 'Count first, then decide: the idea behind many array and string problems.',
    estimatedMinutes: 24,
    xp: 110,
    objectives: [
      'Count character occurrences with a small frequency array in O(n)',
      'Count numbers with a vector sized to the value range, or an unordered_map for arbitrary keys',
      'Explain the count-then-decide pattern and apply it to anagrams and modes',
      'Choose the right counting structure from the value range',
    ],
    concepts: ['frequency-counting', 'vectors', 'strings'],
    steps: [
      {
        id: 'm4-frequency-and-problems-hook',
        kind: 'hook',
        title: 'Who won the vote?',
        body: 'Five candidates and ten thousand votes. One way to find the winner: for each candidate, loop over all the votes and count matches. That is 50,000 comparisons, and with 100 candidates and a million votes it becomes 100 million.\n\nOne pass over the votes can count every candidate at once. What data structure lets you turn a value into a counter in one step?',
        question: 'If votes are numbers 0 to 4, which array index would store the count for candidate 3?',
      },
      {
        id: 'm4-frequency-and-problems-concept-1',
        kind: 'concept',
        title: 'A frequency array: index by value',
        body: 'A **frequency array** stores the count for each value at the index equal to that value. For lowercase letters, subtract `\'a\'` to map `a` to 0, `b` to 1, and so on up to `z` to 25.\n\n`std::array<int, 26> freq{};` starts with 26 zeros. Then one pass over the string does all the counting: `++freq[c - \'a\'];`. The cost is O(n) for n characters plus a fixed table of 26 counters.',
        code: `#include <array>
#include <iostream>
#include <string>

int main() {
    std::string s = "abacaba";
    std::array<int, 26> freq{};        // 26 zeros
    for (char c : s) {
        ++freq[c - 'a'];               // a -> 0, b -> 1, ..., z -> 25
    }
    std::cout << freq[0] << ' ' << freq[1] << ' ' << freq[2] << '\\n';  // 4 2 1
    return 0;
}`,
        caption: 'Character codes are consecutive, so `c - \'a\'` turns a letter into a small index.',
        callout: {
          tone: 'tip',
          title: 'Why start with `{}`',
          body: '`std::array<int, 26> freq{};` sets every counter to 0. Without the braces the counters hold junk, and incrementing junk gives a wrong answer that looks random.',
        },
      },
      {
        id: 'm4-frequency-and-problems-concept-2',
        kind: 'concept',
        title: 'Counting numbers: size the table to the value range',
        body: 'If the values are integers in a known small range, such as `0` to `maxValue`, use `std::vector<int> count(maxValue + 1, 0);` and increment `count[x]`. The table costs O(maxValue) memory, so this is best when the range is small.\n\nIf values can be negative, very large, or are not numbers at all, use `std::unordered_map<Key, int>`: it handles any key type, with average O(1) lookup. The cost is extra memory and no ordering of keys.',
        code: `#include <iostream>
#include <unordered_map>
#include <vector>

int main() {
    std::vector<int> votes = {2, 1, 2, 0, 2, 1};

    std::vector<int> count(3, 0);       // values are in 0..2
    for (int v : votes) {
        ++count[v];
    }
    std::cout << count[2] << '\\n';      // 3

    std::unordered_map<int, int> big;
    for (int v : votes) {
        ++big[v * 100000];              // arbitrary keys are fine
    }
    std::cout << big[200000] << '\\n';   // 3
    return 0;
}`,
        caption: 'A vector table is faster and smaller for a small range; unordered_map works for any key.',
      },
      {
        id: 'm4-frequency-and-problems-concept-3',
        kind: 'concept',
        title: 'The pattern: count first, then decide',
        body: 'Many problems become easy once you have the counts. Two words are **anagrams** when every letter occurs the same number of times: add the counts of one word and subtract the counts of the other; all zeros means anagram. A **mode** is the value with the largest count. A duplicate exists when some count is at least 2.\n\nOne pass to count, one small scan to decide. This is much faster than comparing every pair of elements.',
        code: `#include <array>
#include <iostream>
#include <string>

bool isAnagram(const std::string& a, const std::string& b) {
    if (a.size() != b.size()) return false;
    std::array<int, 26> freq{};
    for (char c : a) ++freq[c - 'a'];
    for (char c : b) --freq[c - 'a'];
    for (int f : freq) {
        if (f != 0) return false;
    }
    return true;
}

int main() {
    std::cout << isAnagram("listen", "silent") << '\\n';  // 1
    std::cout << isAnagram("hello", "world") << '\\n';    // 0
    return 0;
}`,
        caption: 'After adding and subtracting, the table is all zeros exactly when the words are anagrams.',
        callout: {
          tone: 'insight',
          title: 'Counting turns O(n²) into O(n)',
          body: 'Comparing each character of one word with every character of the other costs O(n²). Counting costs O(n): one pass for each word and one pass over 26 counters.',
        },
      },
      {
        id: 'm4-frequency-and-problems-demo-1',
        kind: 'demo',
        title: 'Reading the votes',
        body: 'Each cell holds one vote: 1, 3, 1, 2, 1. Click the cells to walk through the array. Count how many times each value appears: that count is your frequency table.',
        demo: { widget: 'arrayIndex', values: [1, 3, 1, 2, 1] },
      },
      {
        id: 'm4-frequency-and-problems-predict-1',
        kind: 'predict',
        title: 'Predict what is printed',
        prompt: 'Which counts does the frequency table hold after the loop?',
        code: `#include <array>
#include <iostream>
#include <string>

int main() {
    std::array<int, 3> freq{};
    std::string s = "abac";
    for (char c : s) {
        ++freq[c - 'a'];
    }
    std::cout << freq[0] << ' ' << freq[1] << ' ' << freq[2] << '\\n';
    return 0;
}`,
        options: ['2 1 1', '2 2 1', '1 1 2', '3 1 0'],
        correctIndex: 0,
        explanation: '`"abac"` has two `a` characters, one `b` and one `c`. `a` maps to index 0, `b` to 1, `c` to 2, so the table is `2 1 1`.',
        optionFeedback: {
          1: '`b` appears only once in `"abac"`. The two `a` characters are both at index 0.',
          2: 'The order of the printed indexes is 0, 1, 2, which matches `a`, `b`, `c`. `a` is the most frequent letter, so `2` comes first.',
          3: 'There are four characters, not five. The three counters add up to 4: 2 + 1 + 1.',
        },
      },
      {
        id: 'm4-frequency-and-problems-guided-1',
        kind: 'guided',
        title: 'Guided practice: anagram check',
        prompt: 'Read two lowercase words separated by a space. Print `yes` if they are anagrams (same letters, same counts, any order), otherwise `no`.\n\nComplete the counting code. If the words have different lengths they cannot be anagrams, so print `no` straight away.',
        starterCode: `#include <array>
#include <iostream>
#include <string>

int main() {
    std::string a, b;
    std::cin >> a >> b;

    if (a.size() != b.size()) {
        std::cout << "no" << '\\n';
        return 0;
    }

    std::array<int, 26> freq{};
    for (char c : a) {
        // TODO: add one to the count for c.
        (void)c;
    }
    for (char c : b) {
        // TODO: subtract one from the count for c.
        (void)c;
    }

    // TODO: if any counter is not zero, print "no" and return.
    std::cout << "yes" << '\\n';
    return 0;
}`,
        solution: `#include <array>
#include <iostream>
#include <string>

int main() {
    std::string a, b;
    std::cin >> a >> b;

    if (a.size() != b.size()) {
        std::cout << "no" << '\\n';
        return 0;
    }

    std::array<int, 26> freq{};
    for (char c : a) {
        ++freq[c - 'a'];
    }
    for (char c : b) {
        --freq[c - 'a'];
    }

    for (int f : freq) {
        if (f != 0) {
            std::cout << "no" << '\\n';
            return 0;
        }
    }

    std::cout << "yes" << '\\n';
    return 0;
}`,
        hints: [
          'Use one table of 26 counters. Count the letters of the first word up, then count the letters of the second word down.',
          'Map each letter with `c - \'a\'`. After both loops, every letter that occurs equally often in both words leaves its counter at 0.',
          'After the two loops, scan the table with a range loop: if any value is not `0`, print `no` and `return 0;`. If the scan finishes, print `yes`.',
          '```\nfor c in a: ++freq[c - \'a\']\nfor c in b: --freq[c - \'a\']\nfor f in freq:\n  if f != 0: print no; return\nprint yes\n```',
        ],
        explanation: 'Adding the counts of `a` and subtracting the counts of `b` into the same table is equivalent to checking `countA[ch] == countB[ch]` for every letter, with half the memory. A counter is non-zero at the end exactly when some letter appears more often in one word than the other. The early length check is not strictly needed for this table (extra letters would leave non-zero counters), but it makes the intent clear and saves work.\n\nThe time is O(n) for the two words plus 26 checks, and the space is a fixed 26 counters. The early `return 0` inside the `main` function ends the program immediately after printing `no`.',
        tests: [
          { id: 't1', name: 'Anagram pair', input: 'listen silent\n', expectedOutput: 'yes' },
          { id: 't2', name: 'Not an anagram', input: 'hello world\n', expectedOutput: 'no' },
          { id: 't3', name: 'Repeated letters', input: 'aabb abab\n', expectedOutput: 'yes' },
          { id: 't4', name: 'Different lengths', input: 'abc abcd\n', expectedOutput: 'no', hidden: true },
          { id: 't5', name: 'All same letter', input: 'zzz zzz\n', expectedOutput: 'yes', hidden: true },
          { id: 't6', name: 'Short pair', input: 'ab ba\n', expectedOutput: 'yes', hidden: true },
        ],
        xp: 20,
      },
      {
        id: 'm4-frequency-and-problems-challenge-1',
        kind: 'challenge',
        title: 'Challenge: mode of the numbers',
        prompt: 'Read an integer `n` (`1 <= n <= 100000`) and then `n` integers, each between `0` and `100`. Print the value that appears **most often**. If several values tie for the highest count, print the **smallest** of them.\n\nFor example, for `3 1 3 2 3 1 2` the counts are `1: 2`, `2: 2`, `3: 3`, so the answer is `3`. For `5 5 1 1` the values `1` and `5` both appear twice, so the answer is `1`.',
        starterCode: `#include <iostream>
#include <vector>

int main() {
    int n = 0;
    std::cin >> n;

    // Values are in 0..100, so a table of 101 counters is enough.
    std::vector<int> freq(101, 0);
    for (int i = 0; i < n; ++i) {
        int x = 0;
        std::cin >> x;
        // TODO: count x.
        (void)x;
    }

    // TODO: find the value with the largest count.
    // Scan from 0 to 100 and update the best only on a STRICTLY larger count,
    // so that ties keep the smaller value.
    int bestValue = 0;
    int bestCount = 0;

    std::cout << bestValue << '\\n';
    return 0;
}`,
        solution: `#include <iostream>
#include <vector>

int main() {
    int n = 0;
    std::cin >> n;

    std::vector<int> freq(101, 0);
    for (int i = 0; i < n; ++i) {
        int x = 0;
        std::cin >> x;
        ++freq[x];
    }

    int bestValue = 0;
    int bestCount = 0;
    for (int value = 0; value <= 100; ++value) {
        if (freq[value] > bestCount) {
            bestCount = freq[value];
            bestValue = value;
        }
    }

    std::cout << bestValue << '\\n';
    return 0;
}`,
        hints: [
          'The values are limited to 0 to 100, so count them in a vector of 101 counters instead of comparing pairs of elements.',
          'Increment `freq[x]` as you read each value. Then scan the table from `0` to `100` and remember the value with the largest counter.',
          'To break ties toward the smaller value, scan in increasing order and replace the best only when `freq[value] > bestCount` (strict). On a tie the earlier, smaller value stays.',
          '```\nfreq = 101 zeros\nfor each x: ++freq[x]\nbestValue = 0; bestCount = 0\nfor value = 0..100:\n  if freq[value] > bestCount:\n    bestCount = freq[value]; bestValue = value\nprint bestValue\n```',
        ],
        explanation: 'Because every value is in `[0, 100]`, a vector of 101 counters holds the whole frequency table. Counting takes one pass over the input. The second pass walks the values in increasing order: each time a counter is **strictly** larger than the best so far, it becomes the new best. A value with an equal count comes later and is larger, so it does not replace the best, which gives the smallest value on a tie. For example, in `5 5 1 1` the table is `freq[1] = 2`, `freq[5] = 2`; value 1 is seen first and value 5 does not beat it.\n\nThe time is O(n + 101), which is O(n), and the space is O(1), because the table has a fixed size. If the values could be any 64-bit integer, a vector table would be too large and you would use `std::unordered_map` with the same counting idea, comparing keys to break ties.',
        tests: [
          { id: 't1', name: 'Clear winner', input: '7\n3 1 3 2 3 1 2\n', expectedOutput: '3' },
          { id: 't2', name: 'Tie: smaller wins', input: '4\n5 5 1 1\n', expectedOutput: '1' },
          { id: 't3', name: 'Single element', input: '1\n100\n', expectedOutput: '100' },
          { id: 't4', name: 'Three-way tie at zero', input: '6\n0 1 0 1 2 2\n', expectedOutput: '0', hidden: true },
          { id: 't5', name: 'All the same', input: '5\n99 99 99 99 99\n', expectedOutput: '99', hidden: true },
          { id: 't6', name: 'Two leaders tie', input: '10\n7 7 8 8 8 9 9 9 10 10\n', expectedOutput: '8', hidden: true },
        ],
        xp: 40,
      },
      {
        id: 'm4-frequency-and-problems-check-1',
        kind: 'check',
        title: 'Knowledge check',
        questions: [
          {
            id: 'm4-frequency-and-problems-q1',
            question: 'What is the time complexity of counting the letters of a string of length n with a 26-element frequency array?',
            options: ['O(n)', 'O(n log n)', 'O(n²)', 'O(26 × n)'],
            correctIndex: 0,
            explanation: 'One pass over n characters increments one counter each time: n steps. The final scan of 26 counters is constant work, so the total is O(n).',
            optionFeedback: {
              1: 'Nothing is sorted or halved. One pass over the characters is enough, so there is no log factor.',
              2: 'Counting compares nothing with anything else. Each character maps straight to one counter, so one pass suffices.',
              3: 'You loop over the string once, not once per letter. Incrementing `freq[c - \'a\']` takes constant time per character.',
            },
          },
          {
            id: 'm4-frequency-and-problems-q2',
            question: 'In a frequency array for lowercase letters, why does `++freq[c - \'a\']` work?',
            options: [
              'Character codes for `a` to `z` are consecutive, so subtracting `a` maps every lowercase letter to 0–25.',
              'It compares the letters alphabetically and sorts them first.',
              'It converts the letter to its position in the string.',
              'It works only for the letter `a`.',
            ],
            correctIndex: 0,
            explanation: 'Characters are stored as numeric codes, and the lowercase letters occupy consecutive codes. `\'a\' - \'a\'` is 0, `\'b\' - \'a\'` is 1, up to `\'z\' - \'a\'` is 25. The subtraction gives a small non-negative index for any lowercase letter.',
            optionFeedback: {
              1: 'No sorting happens. The arithmetic on character codes produces the index directly.',
              2: 'The index comes from the value of the character, not from where it appears in the string.',
              3: 'Every lowercase letter works: `b` gives 1, `c` gives 2, and so on up to `z` at 25.',
            },
          },
          {
            id: 'm4-frequency-and-problems-q3',
            question: 'When is `std::unordered_map` a better choice than a vector of counters?',
            options: [
              'When the keys are not small non-negative integers, such as names or very large numbers.',
              'When the values must be printed in sorted order.',
              'When you need the smallest possible memory use.',
              'When the keys are all in the range 0 to 10.',
            ],
            correctIndex: 0,
            explanation: 'A vector of counters needs an index derived from the key, so it fits small non-negative integer ranges. `unordered_map` accepts any hashable key, such as strings or large integers, at the cost of more memory and average O(1) rather than guaranteed O(1) lookup.',
            optionFeedback: {
              1: '`unordered_map` stores keys in no particular order. If you need sorted order, sort the keys afterwards or use `std::map`.',
              2: 'An `unordered_map` uses more memory than a compact vector table because each entry stores a key, a value and hash overhead.',
              3: 'For keys in 0 to 10 a vector of 11 counters is faster, smaller and simpler. That is exactly the case where the map is not needed.',
            },
          },
        ],
      },
    ],
  },
];
