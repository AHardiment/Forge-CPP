import type { Lesson } from '../../types';

/** Large test input helper: `count` copies of `value`, space-separated. */
function repeated(value: string, count: number): string {
  return Array.from({ length: count }, () => value).join(' ');
}

/**
 * Module 11: Debugging, Testing and Software Quality.
 * Prerequisites: Modules 1–10 (types, loops, functions, collections, memory,
 * classes and the standard library).
 */
export const module11Lessons: Lesson[] = [
  /* ================================================================== */
  /* 11.1 Reading errors and debugging                                  */
  /* ================================================================== */
  {
    id: 'm11-reading-errors-and-debugging',
    moduleId: 'm11',
    title: 'Reading errors and debugging with a method',
    subtitle: 'Turn a compiler message or a wrong answer into a precise fix.',
    estimatedMinutes: 20,
    xp: 100,
    objectives: [
      'Read the first compiler error and locate the line it names',
      'Apply a repeatable debugging method: reproduce, locate, hypothesise, fix, re-test',
      'Recognise common bug patterns such as off-by-one loops and stale starting values',
      'Trace a loop by hand with a table of variables',
    ],
    concepts: ['debugging'],
    steps: [
      {
        id: 'm11-reading-errors-and-debugging-hook',
        kind: 'hook',
        title: 'Twenty errors, one mistake',
        body: 'You forget one semicolon in a 60-line program and the compiler prints twenty errors. Most of them point at lines that are completely correct.\n\nThis is normal. The compiler keeps parsing after the first problem and reports the confusion that follows. The first error is almost always the real one; the rest are echoes.\n\nA wrong answer is the same kind of puzzle, without the helpful line numbers. Both get easier with a method instead of guessing.',
        question: 'When the compiler shows ten errors, which one should you read first?',
      },
      {
        id: 'm11-reading-errors-and-debugging-concept-1',
        kind: 'concept',
        title: 'Read the first error and act on it',
        body: 'A compiler message names a line, a column and what it expected. Read the first `error:` line, open that line and fix just that. Then compile again: several later errors often vanish on their own.\n\nA `warning:` does not stop the build, but warnings about unused variables or uninitialised values often mark real bugs. Treat them as errors you have not met yet. A `note:` gives context for the error above it.',
        code: `#include <iostream>

int main() {
    int total = 0;                 // one missing ';' here causes errors below
    total = total + 5;
    std::cout << total << '\\n';     // 5
    return 0;
}`,
        caption: 'One missing ; usually produces several errors on the lines that follow it.',
        callout: {
          tone: 'tip',
          title: 'Fix one, recompile',
          body: 'Never fix every reported error at once. Fix the first, compile again and read the new output. Errors often move or disappear after one change.',
        },
      },
      {
        id: 'm11-reading-errors-and-debugging-concept-2',
        kind: 'concept',
        title: 'A debugging method that always works',
        body: 'A wrong answer is easier when you follow the same steps every time:\n\n1. **Reproduce** it with the smallest input that shows the bug, such as `n = 3` instead of `100`.\n2. **Locate** the line that first produces a wrong value. Print the variables just before it.\n3. **Hypothesise**: write down what you expect that line to do and why.\n4. **Fix** one thing.\n5. **Re-test** the same small input and one edge input.\n\nPrinting to `std::cerr` keeps the real output clean while you watch the values change.',
        code: `#include <iostream>

int main() {
    int n = 5;
    int sum = 0;
    for (int i = 1; i < n; ++i) {
        sum += i;
        std::cerr << "i=" << i << " sum=" << sum << '\\n';   // trace, remove later
    }
    std::cout << sum << '\\n';   // 10, but 1+2+3+4+5 is 15: the trap is i < n
    return 0;
}`,
        caption: 'The trace prints on stderr, so it does not mix with the program output.',
        callout: {
          tone: 'warning',
          title: 'A trace is a tool, not the fix',
          body: 'A trace shows where the wrong value comes from. Remove the debug prints before you submit, and fix the cause rather than the symptom.',
        },
      },
      {
        id: 'm11-reading-errors-and-debugging-concept-3',
        kind: 'concept',
        title: 'Four bug patterns worth recognising',
        body: 'Most wrong answers come from a small set of patterns:\n\n- **Off-by-one**: `i < n` when the last value `n` is needed, or `<=` when it is not.\n- **Wrong starting value**: a maximum that starts at `0` fails when every value is negative.\n- **Stale state**: a temporary total that is not reset between iterations.\n- **Assignment instead of comparison**: `if (x = 5)` assigns and is always true. The compiler warns about it in a condition; another reason to read warnings.',
        code: `#include <iostream>

int main() {
    int a = -3, b = -7, c = -5;
    int largest = a;          // start from real data, not from 0
    if (b > largest) largest = b;
    if (c > largest) largest = c;
    std::cout << largest << '\\n';   // -3
    return 0;
}`,
        caption: 'Starting from the first value works even when every value is negative.',
      },
      {
        id: 'm11-reading-errors-and-debugging-demo-1',
        kind: 'demo',
        title: 'Trace the loop by hand',
        body: 'Before you press play, predict the final total of this loop. Then step through it and watch each variable. If your prediction was wrong, the table shows the exact iteration where your picture of the loop differs from the real one.',
        demo: { widget: 'loop', mode: 'sum', from: 1, to: 5, step: 1 },
      },
      {
        id: 'm11-reading-errors-and-debugging-predict-1',
        kind: 'predict',
        title: 'Predict what is printed',
        prompt: 'The loop condition includes 5. What does the program print?',
        code: `#include <iostream>

int main() {
    int count = 0;
    for (int i = 0; i <= 5; ++i) {
        if (i % 2 == 1) {
            ++count;
        }
    }
    std::cout << count << '\\n';
    return 0;
}`,
        options: ['3', '2', '6', '0'],
        correctIndex: 0,
        explanation: '`i` takes the values 0, 1, 2, 3, 4 and 5. `i % 2 == 1` is true only for the odd values 1, 3 and 5, so `count` ends at 3.',
        optionFeedback: {
          1: 'You treated the loop as `i < 5` (0 to 4). With `i <= 5` the value 5 is also visited, so the odd values are 1, 3 and 5: three in total.',
          2: 'The loop runs six times, but the `if` only increments `count` for odd values. Even values are visited and ignored.',
          3: 'The condition counts odd numbers, not all iterations. Three values in 0 to 5 are odd.',
        },
      },
      {
        id: 'm11-reading-errors-and-debugging-guided-1',
        kind: 'guided',
        title: 'Guided practice: fix the off-by-one',
        prompt: 'This program should read `n` and print the sum `1 + 2 + ... + n`.\n\nIt compiles, but the answer is short by the last number. Find the loop condition that stops one iteration early, fix it, and check `n = 1` and `n = 5` in your head.',
        starterCode: `#include <iostream>

int main() {
    int n = 0;
    std::cin >> n;

    int sum = 0;
    for (int i = 1; i < n; ++i) {   // BUG: stops one number early
        sum += i;
    }

    std::cout << sum << '\\n';
    return 0;
}`,
        solution: `#include <iostream>

int main() {
    int n = 0;
    std::cin >> n;

    int sum = 0;
    for (int i = 1; i <= n; ++i) {
        sum += i;
    }

    std::cout << sum << '\\n';
    return 0;
}`,
        hints: [
          'Run it with `n = 1`. The answer is `0`, which tells you the loop body never ran at all.',
          'With `n = 5` the loop should add 1, 2, 3, 4 and 5. Trace which value is missing when the condition is `i < n`.',
          'The loop runs while `i < n`, so the last value added is `n - 1`. Change the condition so that the last value added is `n` itself.',
          '```\nfor i = 1 to n inclusive:\n  sum += i\n```',
        ],
        explanation: '`i < n` stops when `i` reaches `n`, so the loop visits `1` to `n - 1`. Changing the condition to `i <= n` includes `n`. This is the classic off-by-one: the loop bound and the last wanted value disagree by one.\n\nFor the test range here (`n <= 10000`) the sum fits in `int`. For `n` above about 65535 the total exceeds the largest `int`, so real code should accumulate into `long long`.',
        tests: [
          { id: 't1', name: 'Example', input: '5\n', expectedOutput: '15' },
          { id: 't2', name: 'Smallest input', input: '1\n', expectedOutput: '1' },
          { id: 't3', name: 'Ten terms', input: '10\n', expectedOutput: '55' },
          { id: 't4', name: 'Hundred terms', input: '100\n', expectedOutput: '5050', hidden: true },
          { id: 't5', name: 'No terms', input: '0\n', expectedOutput: '0', hidden: true },
          { id: 't6', name: 'Largest test', input: '10000\n', expectedOutput: '50005000', hidden: true },
        ],
        xp: 20,
      },
      {
        id: 'm11-reading-errors-and-debugging-challenge-1',
        kind: 'challenge',
        title: 'Challenge: debug the digit counter',
        prompt: 'This program reads a non-negative integer `n` (`0 <= n <= 2,000,000,000`) and should print how many decimal digits it has: `0` has one digit, `7` has one, `1000` has four.\n\nThe starter compiles and is right for positive numbers, but it prints `0` for the number `0`. Fix the bug. More than one fix is valid: change the loop so it always runs once, or handle `0` separately.\n\nFor example, the input `407` prints `3`.',
        starterCode: `#include <iostream>

int main() {
    long long n = 0;
    std::cin >> n;

    int digits = 0;
    while (n > 0) {          // BUG: when n is 0 this loop never runs
        ++digits;
        n /= 10;
    }

    std::cout << digits << '\\n';
    return 0;
}`,
        solution: `#include <iostream>

int main() {
    long long n = 0;
    std::cin >> n;

    int digits = 0;
    do {
        ++digits;
        n /= 10;
    } while (n > 0);

    std::cout << digits << '\\n';
    return 0;
}`,
        hints: [
          'Test the input `0`. The condition `n > 0` is false before the first iteration, so no digit is ever counted.',
          'Every number, including 0, has at least one digit. The loop body must run once even when `n` is 0.',
          'Either use a `do { ... } while (n > 0);` loop, which checks the condition after the body, or handle `n == 0` with a separate line before the loop.',
          '```\ndigits = 0\ndo:\n  digits++\n  n = n / 10\nwhile n > 0\nprint digits\n```',
        ],
        explanation: 'A `while` loop checks its condition before the body, so `n = 0` skips the body completely and counts nothing. But `0` is a single digit. A `do-while` loop runs the body at least once and then checks, so it counts the digit for `0` and still counts correctly for every positive number: each division by 10 removes one digit and the loop stops when nothing is left.\n\nThe alternative fix is to add `if (n == 0) { std::cout << 1 << \'\\n\'; return 0; }` before the loop. Both fixes are correct; the `do-while` keeps the rule in one place. The time is O(number of digits), at most 10 here.',
        tests: [
          { id: 't1', name: 'Example', input: '407\n', expectedOutput: '3' },
          { id: 't2', name: 'Zero has one digit', input: '0\n', expectedOutput: '1' },
          { id: 't3', name: 'Single digit', input: '7\n', expectedOutput: '1', hidden: true },
          { id: 't4', name: 'Power of ten', input: '1000\n', expectedOutput: '4', hidden: true },
          { id: 't5', name: 'Upper boundary', input: '2000000000\n', expectedOutput: '10', hidden: true },
          { id: 't6', name: 'Nine digits', input: '999999999\n', expectedOutput: '9', hidden: true },
        ],
        xp: 40,
      },
      {
        id: 'm11-reading-errors-and-debugging-check-1',
        kind: 'check',
        title: 'Knowledge check',
        questions: [
          {
            id: 'm11-reading-errors-and-debugging-q1',
            question: 'The compiler prints 15 errors after you delete one semicolon. What should you do first?',
            options: [
              'Fix the first error, then compile again.',
              'Fix all 15 errors before compiling again.',
              'Ignore them: the program will still run.',
              'Delete the lines that the last errors point to.',
            ],
            correctIndex: 0,
            explanation: 'Later errors are usually consequences of the first one. Fix it, compile again, and many of the others will disappear without any edit.',
            optionFeedback: {
              1: 'Fixing all at once makes it hard to tell which change helped. Most of the later errors are echoes of the first one and vanish when it is fixed.',
              2: 'A compile error means no executable is produced, so the program cannot run until the errors are gone.',
              3: 'The last errors point at correct lines. Deleting them creates more errors.',
            },
          },
          {
            id: 'm11-reading-errors-and-debugging-q2',
            question: 'This loop should sum every element of `a`, but it misses `a[0]`. Which change is the correct fix?',
            code: `int total = 0;
for (int i = 1; i < n; ++i) {
    total += a[i];
}`,
            options: [
              'Start `i` at 0.',
              'Change `i < n` to `i <= n`.',
              'Add `a[0]` to `total` inside the loop.',
              'Start `total` at 1.',
            ],
            correctIndex: 0,
            explanation: 'The loop starts at index 1, so `a[0]` is never visited. Starting at 0 includes every valid index `0` to `n - 1`.',
            optionFeedback: {
              1: '`i <= n` would read `a[n]`, which is one past the last element. That is out of bounds: undefined behaviour, not a fix.',
              2: 'Adding `a[0]` on every iteration would add the first element many times, not once.',
              3: 'Starting the total at 1 makes every answer one too large. It does not include `a[0]`.',
            },
          },
          {
            id: 'm11-reading-errors-and-debugging-q3',
            question: 'A loop finds a maximum with `int largest = 0;`. Which input makes it produce the wrong answer?',
            options: [
              'Every value is negative.',
              'Every value is positive.',
              'The list has one positive value.',
              'The list is sorted in increasing order.',
            ],
            correctIndex: 0,
            explanation: 'No negative value is greater than the starting value 0, so `largest` never changes and the program prints 0, which is not in the list. Start from the first element instead.',
            optionFeedback: {
              1: 'Positive values are greater than 0, so they update `largest` correctly. The bug hides on positive inputs.',
              2: 'A single positive value is greater than 0 and is stored. The bug needs an input where nothing beats the starting value.',
              3: 'Order does not matter here: every element is compared with `largest`. The problem is the starting value, not the order.',
            },
          },
        ],
      },
    ],
  },

  /* ================================================================== */
  /* 11.2 Testing                                                       */
  /* ================================================================== */
  {
    id: 'm11-testing',
    moduleId: 'm11',
    title: 'Testing: evidence that your code is right',
    subtitle: 'Write checks that would fail if the code were wrong.',
    estimatedMinutes: 20,
    xp: 100,
    objectives: [
      'Write a small `expect` helper that prints PASS or FAIL',
      'Choose test inputs from the specification, not from your implementation',
      'Test boundaries and typical values, not only easy cases',
      'Explain what a failing test tells you',
    ],
    concepts: ['testing', 'edge-cases'],
    steps: [
      {
        id: 'm11-testing-hook',
        kind: 'hook',
        title: 'It worked when I tried it',
        body: 'You write a function, run it once with `5`, see the right answer and move on. The next day it fails on a hidden test with a list of negative numbers.\n\nOne run is not evidence. A test is a claim about how the code should behave, written down so it runs again every time. And a test that only uses comfortable inputs gives you comfortable confidence.',
        question: 'What inputs would you try to prove that a program which sorts numbers is right?',
      },
      {
        id: 'm11-testing-concept-1',
        kind: 'concept',
        title: 'A test has three parts',
        body: 'Every test has: the **input** (and any setup), the **action** you call, and the **expected result** taken from the specification. Then you compare what actually happened with what should have happened.\n\nThe expected value must come from the problem statement, not from the output of your function. If you copy the output of a buggy function into the test, the test will happily protect the bug.',
        code: `#include <iostream>

int square(int x) { return x * x; }

int main() {
    int expected = 25;             // from the specification: 5 * 5
    int actual = square(5);        // what the code really does
    std::cout << (actual == expected ? "PASS" : "FAIL") << '\\n';   // PASS
    return 0;
}`,
        caption: 'The expected value comes from the problem statement, not from running your function.',
        callout: {
          tone: 'tip',
          title: 'Make sure the test can fail',
          body: 'If a check passes the first time, break the code on purpose once and confirm the test reports FAIL. A check that can never fail is decoration.',
        },
      },
      {
        id: 'm11-testing-concept-2',
        kind: 'concept',
        title: 'Test the boundaries, not only the middle',
        body: 'Bugs gather at the edges: empty input, one element, all values equal, zero, negative numbers, the largest allowed value, and values just outside a range. For a function `clamp(x, lo, hi)` that limits `x` to the range `[lo, hi]`, test `x` below `lo`, at `lo`, between, at `hi`, and above `hi`.\n\nAlso include one typical case so the normal path is exercised. A table of cases keeps each input next to its expected result.',
        code: `#include <iostream>

int clamp(int x, int lo, int hi) {
    if (x < lo) return lo;
    if (x > hi) return hi;
    return x;
}

int main() {
    struct Case { int x, lo, hi, expected; };
    Case cases[] = {
        {5, 0, 10, 5},     // typical
        {-1, 0, 10, 0},    // below
        {0, 0, 10, 0},     // at the lower boundary
        {10, 0, 10, 10},   // at the upper boundary
        {11, 0, 10, 10},   // above
    };
    int failures = 0;
    for (const Case& c : cases) {
        if (clamp(c.x, c.lo, c.hi) != c.expected) {
            ++failures;
        }
    }
    std::cout << failures << '\\n';   // 0 when clamp is correct
    return 0;
}`,
        caption: 'Each row of the table is one test. The program prints the number of failures: 0 means every check passed.',
      },
      {
        id: 'm11-testing-concept-3',
        kind: 'concept',
        title: 'A small expect helper',
        body: 'A helper function turns any check into one readable line. It compares what you got with what you expected and prints `PASS` or `FAIL` with a label. The label tells you which check failed without opening the file.\n\nKeep the expected value in the call: `expect("empty", count, 0);`. When a check fails, print both numbers so you can see the difference immediately.',
        code: `#include <iostream>
#include <string>

void expect(const std::string& label, long long actual, long long expected) {
    if (actual == expected) {
        std::cout << "PASS " << label << '\\n';
    } else {
        std::cout << "FAIL " << label << ": expected " << expected
                  << ", got " << actual << '\\n';
    }
}

int main() {
    expect("2 + 2", 2 + 2, 4);        // PASS 2 + 2
    expect("10 / 3", 10 / 3, 3);      // PASS 10 / 3
    return 0;
}`,
        caption: 'One helper keeps every test to a single line, and a failure shows both values.',
      },
      {
        id: 'm11-testing-demo-1',
        kind: 'demo',
        title: 'Watch the boundary branch',
        body: 'Set the score to each value and watch which branch runs. A score of 60 sits exactly on the pass boundary, while 0 and 100 are the ends of the range. Values like these are the first tests to write: a change from `>=` to `>` would be caught here and nowhere else.',
        demo: { widget: 'branch', kind: 'grade', value: 60 },
      },
      {
        id: 'm11-testing-predict-1',
        kind: 'predict',
        title: 'Predict what is printed',
        prompt: 'Two checks run. Which lines does the program print?',
        code: `#include <iostream>

void expect(const char* label, int actual, int expected) {
    std::cout << (actual == expected ? "PASS " : "FAIL ") << label << '\\n';
}

int main() {
    expect("div", 7 / 2, 3);
    expect("mod", 7 % 2, 0);
    return 0;
}`,
        options: [
          'PASS div\nFAIL mod',
          'PASS div\nPASS mod',
          'FAIL div\nFAIL mod',
          'FAIL div\nPASS mod',
        ],
        correctIndex: 0,
        explanation: '`7 / 2` is integer division, which gives 3, so the first check matches and prints `PASS div`. `7 % 2` is the remainder 1, which is not 0, so the second check prints `FAIL mod`.',
        optionFeedback: {
          1: 'You expected `7 % 2` to be 0. The remainder of 7 divided by 2 is 1, so the check fails.',
          2: '`7 / 2` is integer division and gives 3, which matches the expected value. Only the remainder check fails.',
          3: 'The first check is correct: integer division `7 / 2` is 3. `7 % 2` is 1, so only the second check fails.',
        },
      },
      {
        id: 'm11-testing-guided-1',
        kind: 'guided',
        title: 'Guided practice: write the checks',
        prompt: 'The functions `maxOf` and `absOf` are provided. Each `expect` call compares the real result with an expected value that is currently `0`. Fill in the expected values so the program prints exactly these four lines:\n\n```\nPASS max\nPASS max negative\nPASS abs\nPASS zero abs\n```\n\nRead each call carefully: the second argument is what the function really returns. Compare it with what the function should return. The negative case is the important one: it catches a maximum that starts from `0`.',
        starterCode: `#include <iostream>

void expect(const char* label, int actual, int expected) {
    std::cout << (actual == expected ? "PASS " : "FAIL ") << label << '\\n';
}

int maxOf(int a, int b) { return a > b ? a : b; }
int absOf(int x) { return x < 0 ? -x : x; }

int main() {
    expect("max", maxOf(3, 9), 0);                 // TODO: fill in the expected 9
    expect("max negative", maxOf(-4, -9), 0);      // TODO: fill in the expected -4
    expect("abs", absOf(-7), 0);                   // TODO: fill in the expected 7
    expect("zero abs", absOf(0), 0);               // expected value is already right
    return 0;
}`,
        solution: `#include <iostream>

void expect(const char* label, int actual, int expected) {
    std::cout << (actual == expected ? "PASS " : "FAIL ") << label << '\\n';
}

int maxOf(int a, int b) { return a > b ? a : b; }
int absOf(int x) { return x < 0 ? -x : x; }

int main() {
    expect("max", maxOf(3, 9), 9);
    expect("max negative", maxOf(-4, -9), -4);
    expect("abs", absOf(-7), 7);
    expect("zero abs", absOf(0), 0);
    return 0;
}`,
        hints: [
          'Read each call from left to right: label, the value the function really returns, then the value you expect. The first check should pass when the expected value is `9`.',
          'For negative numbers the larger value is the one closer to zero: `-4` is larger than `-9`. `absOf(-7)` removes the sign, so it should return `7`.',
          'Replace the placeholder `0` arguments with `9`, `-4` and `7`. The last call is already correct, because the absolute value of 0 is 0.',
          '```\nmaxOf(3, 9)      -> 9\nmaxOf(-4, -9)    -> -4\nabsOf(-7)        -> 7\n```',
        ],
        explanation: 'Each call compares the value the function really returned with the value it should return according to its name and specification. The negative case is the valuable test: the common bug `int largest = 0;` passes `maxOf(3, 9)` but fails `maxOf(-4, -9)`, because 0 is larger than both arguments. Tests chosen from the specification, including boundaries and negative inputs, catch bugs that typical inputs hide.',
        tests: [
          {
            id: 't1',
            name: 'All four checks pass',
            input: '',
            expectedOutput: 'PASS max\nPASS max negative\nPASS abs\nPASS zero abs',
          },
        ],
        xp: 20,
      },
      {
        id: 'm11-testing-challenge-1',
        kind: 'challenge',
        title: 'Challenge: run the test cases',
        prompt: 'A triangle classifier maps three side lengths to one of four words:\n\n- `none`: not a triangle (any side is `<= 0`, or the two shorter sides do not add up to more than the longest)\n- `equilateral`: all three sides equal\n- `isosceles`: exactly two sides equal\n- `scalene`: all three sides different\n\nWrite a program that plays the role of a test runner. Read `t` (`1 <= t <= 1000`) test cases. Each case is a line with three integers `a b c` and an `expected` word. Compute the classifier\u2019s answer for `a b c` and compare it with `expected`. Print `PASS` or `FAIL` on its own line for each case, then print `passed X of Y` on the last line, where `Y` is `t`.\n\nCheck the order of the rules: a valid equilateral triangle also has two equal sides, so equilateral must be tested before isosceles, and validity before both. For example, `2 2 3 isosceles` gives `PASS`, and `1 2 3 none` gives `PASS` because 1 + 2 is not more than 3.',
        starterCode: `#include <iostream>
#include <string>

std::string classify(int a, int b, int c) {
    // TODO: return "none", "equilateral", "isosceles" or "scalene".
    return "none";
}

int main() {
    int t = 0;
    std::cin >> t;
    int passed = 0;
    for (int i = 0; i < t; ++i) {
        int a = 0, b = 0, c = 0;
        std::string expected;
        std::cin >> a >> b >> c >> expected;

        std::string actual = classify(a, b, c);
        // TODO: compare actual with expected, print PASS or FAIL, and count passes.
    }
    // TODO: print "passed X of Y".
    return 0;
}`,
        solution: `#include <iostream>
#include <string>

std::string classify(int a, int b, int c) {
    if (a <= 0 || b <= 0 || c <= 0) {
        return "none";
    }
    if (a + b <= c || a + c <= b || b + c <= a) {
        return "none";
    }
    if (a == b && b == c) {
        return "equilateral";
    }
    if (a == b || b == c || a == c) {
        return "isosceles";
    }
    return "scalene";
}

int main() {
    int t = 0;
    std::cin >> t;
    int passed = 0;
    for (int i = 0; i < t; ++i) {
        int a = 0, b = 0, c = 0;
        std::string expected;
        std::cin >> a >> b >> c >> expected;

        std::string actual = classify(a, b, c);
        if (actual == expected) {
            std::cout << "PASS\\n";
            ++passed;
        } else {
            std::cout << "FAIL\\n";
        }
    }
    std::cout << "passed " << passed << " of " << t << '\\n';
    return 0;
}`,
        hints: [
          'A triangle is valid only when every side is positive and the sum of any two sides is greater than the third. A short test for the second part is `a + b <= c || a + c <= b || b + c <= a`.',
          'Check in this order: validity first, then all three sides equal, then any two equal, else scalene. Order matters: an equilateral triangle is also isosceles.',
          'Inside the loop compare `actual == expected`. When they match, print `PASS` and increment `passed`; otherwise print `FAIL`. After the loop print `passed ` followed by `passed`, ` of ` and `t`.',
          '```\nclassify(a, b, c):\n  if any side <= 0 or two sides do not beat the third: "none"\n  if a == b and b == c: "equilateral"\n  if any two sides equal: "isosceles"\n  else: "scalene"\n```',
        ],
        explanation: 'The classifier is the code under test, and the loop is the test runner. Each case is an input plus an expected answer, and the runner reports PASS or FAIL and counts the passes. Checking validity first means `1 2 3` and `0 5 5` both return `none` before the equal-side rules can match. Testing equilateral before isosceles matters because an equilateral triangle also has two equal sides; the reverse order would label it isosceles.\n\nEach case takes O(1) time and the program uses O(1) extra space. A common mistake is to compare only two sides for the triangle inequality, which misses inputs such as `5 2 2` where `a` is the longest side.',
        tests: [
          {
            id: 't1',
            name: 'All pass',
            input: '4\n2 2 3 isosceles\n3 3 3 equilateral\n3 4 5 scalene\n1 2 3 none\n',
            expectedOutput: 'PASS\nPASS\nPASS\nPASS\npassed 4 of 4',
          },
          {
            id: 't2',
            name: 'One failing expectation',
            input: '3\n3 3 3 equilateral\n1 2 3 isosceles\n4 5 6 scalene\n',
            expectedOutput: 'PASS\nFAIL\nPASS\npassed 2 of 3',
          },
          {
            id: 't3',
            name: 'Zero and negative sides',
            input: '4\n0 5 5 none\n-1 2 2 none\n5 5 8 isosceles\n5 6 7 scalene\n',
            expectedOutput: 'PASS\nPASS\nPASS\nPASS\npassed 4 of 4',
            hidden: true,
          },
          {
            id: 't4',
            name: 'Degenerate triangles',
            input: '3\n1 1 2 none\n2 3 5 none\n6 6 6 scalene\n',
            expectedOutput: 'PASS\nPASS\nFAIL\npassed 2 of 3',
            hidden: true,
          },
          {
            id: 't5',
            name: 'Single failing case',
            input: '1\n2 2 2 isosceles\n',
            expectedOutput: 'FAIL\npassed 0 of 1',
            hidden: true,
          },
        ],
        xp: 40,
      },
      {
        id: 'm11-testing-check-1',
        kind: 'check',
        title: 'Knowledge check',
        questions: [
          {
            id: 'm11-testing-q1',
            question: 'What are the three parts of a test?',
            options: [
              'The input, the action that runs the code, and the expected result.',
              'The input, the compiler flags, and the run time.',
              'The expected result, the code coverage, and the log file.',
              'The function name, the return type, and the comment.',
            ],
            correctIndex: 0,
            explanation: 'A test prepares an input, runs the code on it, and compares the result with the value the specification requires.',
            optionFeedback: {
              1: 'Compiler flags and run time are measurements, not the test itself. A test needs something to compare against.',
              2: 'Coverage and logs can help you inspect tests, but the essence is input, action and expected result.',
              3: 'Names and type comments help reading the code, but they do not check anything.',
            },
          },
          {
            id: 'm11-testing-q2',
            question: 'A function finds a maximum in a loop that starts with `int largest = 0;`. Which test case catches this bug?',
            code: `int largest = 0;
for (int x : values) {
    if (x > largest) largest = x;
}`,
            options: [
              'A list where every value is negative.',
              'A list where every value is positive.',
              'A list with exactly one positive value.',
              'A list of two equal positive values.',
            ],
            correctIndex: 0,
            explanation: 'With only negative values, nothing is greater than the starting value 0, so the function returns 0, which is not even in the list. The other inputs all contain a positive value that beats 0.',
            optionFeedback: {
              1: 'Positive values beat 0 and update `largest`. The bug stays hidden.',
              2: 'One positive value beats 0 and is stored. The bug needs an input with no value above 0.',
              3: 'Equal positive values still beat 0, so the first one is stored. They do not reveal the bug.',
            },
          },
          {
            id: 'm11-testing-q3',
            question: 'A new test passes every time you run it. What should you try next?',
            options: [
              'Break the code on purpose and check that the test reports FAIL.',
              'Delete the test to save time.',
              'Run the same test several more times.',
              'Change the expected value to match the output.',
            ],
            correctIndex: 0,
            explanation: 'If the code is deliberately broken and the test still passes, the test is not checking what you think. Watching a test fail once is the proof that it can detect the bug.',
            optionFeedback: {
              1: 'A passing test is useful only if it would fail for a wrong implementation. Deleting it removes the evidence.',
              2: 'Running an already passing test again gives the same result. It does not show whether the test can fail.',
              3: 'Copying the output into the expected value makes the test agree with the bug, not with the specification.',
            },
          },
        ],
      },
    ],
  },

  /* ================================================================== */
  /* 11.3 Edge cases                                                    */
  /* ================================================================== */
  {
    id: 'm11-edge-cases',
    moduleId: 'm11',
    title: 'Edge cases: where the bugs live',
    subtitle: 'Empty input, single values, extremes and boundaries.',
    estimatedMinutes: 18,
    xp: 100,
    objectives: [
      'List the boundary cases for a given problem',
      'Handle empty and single-element inputs explicitly',
      'Avoid overflow by choosing the right integer type',
      'Design tests that cover the edges and one normal case',
    ],
    concepts: ['edge-cases', 'testing'],
    steps: [
      {
        id: 'm11-edge-cases-hook',
        kind: 'hook',
        title: 'The average of nothing',
        body: 'A score report reads the number of students, sums their scores and prints total / count. It gets great marks in a demo with three students.\n\nThen a class has no students yet. Count is 0, the division is undefined, and the program crashes or prints a number from nowhere. The middle of the range was never the problem; the edge was.',
        question: 'What should the report print when there are no scores? And can your code even reach that line without dividing by zero?',
      },
      {
        id: 'm11-edge-cases-concept-1',
        kind: 'concept',
        title: 'Boundary values are the first test cases',
        body: 'Every problem has edges: the smallest and largest allowed input, zero, one element, all elements equal, all negative, and values right at a threshold. Bugs concentrate at the edges because the middle of the range is what you tested by hand.\n\nWrite the edges down before you code. For "find the largest of `n` numbers" the list is: `n = 1`, all numbers equal, all numbers negative, and the largest at the first or last position.',
        code: `#include <iostream>
#include <vector>

int main() {
    int n = 0;
    std::cin >> n;                    // n may be 0
    std::vector<int> a(n);
    for (int& x : a) std::cin >> x;

    if (n == 0) {
        std::cout << "none\\n";        // handle the edge explicitly
        return 0;
    }
    int largest = a[0];
    for (int x : a) {
        if (x > largest) largest = x;
    }
    std::cout << largest << '\\n';
    return 0;
}`,
        caption: 'Guard the empty case first, then write the normal path without an `if` inside the loop.',
        callout: {
          tone: 'tip',
          title: 'Empty is a real input',
          body: 'If `n = 0` is allowed by the constraints, it will be tested. Decide what the program prints and put that check before the loop.',
        },
      },
      {
        id: 'm11-edge-cases-concept-2',
        kind: 'concept',
        title: 'Thresholds: check both sides',
        body: 'When a rule changes at a value, test that value and its neighbours. A score of 60 passes, 59 fails, 100 is the maximum and 0 the minimum. "Strictly greater than the average" excludes values equal to the average.\n\nWrite the operator you mean: `>=` includes the boundary and `>` does not. Wrong-answer tests on assessments very often come from a threshold tested with the wrong operator.',
        code: `#include <iostream>

int main() {
    int score = 60;
    // Three different questions, three different answers at the boundary.
    std::cout << (score >= 60) << '\\n';   // 1: 60 passes
    std::cout << (score > 60) << '\\n';    // 0: 60 is not above the pass mark
    std::cout << (score == 60) << '\\n';   // 1: exactly on the mark
    return 0;
}`,
        caption: 'At the boundary, `>=` and `>` disagree. Decide which one the specification means.',
      },
      {
        id: 'm11-edge-cases-concept-3',
        kind: 'concept',
        title: 'Extremes: overflow and big counts',
        body: 'An `int` usually holds about -2.1 billion to 2.1 billion. A sum of 100,000 values near one billion is 10^14, which needs `long long` (up to about 9.2 * 10^18). Multiplication runs out of room sooner: `50000 * 50000` is 2.5 billion and already overflows an `int`.\n\nSigned overflow is undefined behaviour, so the compiler may do anything at all. Use `long long` for totals, and widen at least one operand **before** the multiplication. The constraint section of a problem tells you how big the answer can get.',
        code: `#include <iostream>

int main() {
    int n = 0, x = 0;
    std::cin >> n;
    long long sum = 0;             // accumulate into 64-bit
    for (int i = 0; i < n; ++i) {
        std::cin >> x;
        sum += static_cast<long long>(x) * x;   // multiply after widening
    }
    std::cout << sum << '\\n';      // n = 100000 with x = 100000 -> 1000000000000000
    return 0;
}`,
        caption: 'Cast before the multiplication. Casting the product afterwards is too late: the overflow already happened.',
      },
      {
        id: 'm11-edge-cases-demo-1',
        kind: 'demo',
        title: 'Both ends of an array',
        body: 'Click the first and last cells, then try an index past the end. Off-by-one errors happen at both ends: the first index is 0 and the last is `size - 1`. With an empty collection, even index 0 does not exist.',
        demo: { widget: 'arrayIndex', values: [7, 3, 9, 4] },
      },
      {
        id: 'm11-edge-cases-predict-1',
        kind: 'predict',
        title: 'Predict what is printed',
        prompt: 'Every value in the array is negative. What does the program print?',
        code: `#include <iostream>

int main() {
    int numbers[] = {-4, -9, -2};
    int largest = 0;
    for (int x : numbers) {
        if (x > largest) {
            largest = x;
        }
    }
    std::cout << largest << '\\n';
    return 0;
}`,
        options: ['0', '-2', '-4', '-9'],
        correctIndex: 0,
        explanation: '`largest` starts at 0. None of -4, -9 or -2 is greater than 0, so the condition is never true and `largest` stays 0. The program prints 0, a value that is not even in the array.',
        optionFeedback: {
          1: '`-2` is the largest value in the array, which is what the code *should* print. But `largest` starts at `0`, and no value is greater than `0`, so the variable never changes.',
          2: '`-4` is the first element, not the largest. The comparison never succeeds because `largest` starts at `0`.',
          3: '`-9` is the smallest value, and it still does not update `largest`, because -9 is not greater than 0.',
        },
      },
      {
        id: 'm11-edge-cases-guided-1',
        kind: 'guided',
        title: 'Guided practice: largest, or none',
        prompt: 'Read `n` (`0 <= n <= 100000`) and then `n` integers.\n\nPrint the **largest** integer, or `none` when `n` is 0. Starting `largest` from `0` is wrong here: all the numbers may be negative, and with `n = 0` there is nothing to compare. Complete the program.',
        starterCode: `#include <iostream>
#include <vector>

int main() {
    int n = 0;
    std::cin >> n;
    std::vector<int> a(n);
    for (int i = 0; i < n; ++i) {
        std::cin >> a[i];
    }

    int largest = 0;   // TODO: start from a[0] so all-negative lists work

    for (int i = 0; i < n; ++i) {
        if (a[i] > largest) {
            largest = a[i];
        }
    }

    std::cout << largest << '\\n';   // TODO: print "none" when n is 0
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

    if (n == 0) {
        std::cout << "none\\n";
        return 0;
    }

    int largest = a[0];
    for (int i = 1; i < n; ++i) {
        if (a[i] > largest) {
            largest = a[i];
        }
    }

    std::cout << largest << '\\n';
    return 0;
}`,
        hints: [
          'Check `n == 0` before you touch `a[0]`: with an empty vector, even `a[0]` is out of bounds.',
          'When `n >= 1`, `a[0]` is a real value, so starting from it works for every sign. Loop over the rest and keep the bigger value.',
          'Add `if (n == 0) { std::cout << "none\\n"; return 0; }` after reading the input, then set `int largest = a[0];`.',
          '```\nif n == 0:\n  print "none"\n  stop\nlargest = a[0]\nfor i in 1..n-1:\n  if a[i] > largest: largest = a[i]\nprint largest\n```',
        ],
        explanation: 'An empty vector has no elements, so `a[0]` would read outside it. The guard handles `n = 0` first and returns. For `n >= 1`, `a[0]` is a real value, which makes it the correct starting point for every possible sign; starting from `0` would fail when every value is negative. Looping from index 1 compares each remaining value with the current largest, so the maximum is found in O(n) time with O(1) extra space.',
        tests: [
          { id: 't1', name: 'Example', input: '5\n4 9 1 7 3\n', expectedOutput: '9' },
          { id: 't2', name: 'Empty list', input: '0\n', expectedOutput: 'none' },
          { id: 't3', name: 'All negative', input: '3\n-5 -2 -8\n', expectedOutput: '-2', hidden: true },
          { id: 't4', name: 'Single value', input: '1\n-7\n', expectedOutput: '-7', hidden: true },
          { id: 't5', name: 'All equal', input: '4\n10 10 10 10\n', expectedOutput: '10', hidden: true },
          {
            id: 't6',
            name: 'Mixed extremes',
            input: '6\n1000000000 -1000000000 500000000 -500000000 0 1\n',
            expectedOutput: '1000000000',
            hidden: true,
          },
        ],
        xp: 20,
      },
      {
        id: 'm11-edge-cases-challenge-1',
        kind: 'challenge',
        title: 'Challenge: smallest, largest and the middle count',
        prompt: 'Read `n` (`0 <= n <= 100000`) and then `n` integers, each between -1,000,000,000 and 1,000,000,000.\n\nPrint:\n\n- `empty` if `n` is 0,\n- otherwise one line with three numbers: the **smallest** value, the **largest** value, and how many values are **strictly between** them (neither equal to the smallest nor equal to the largest).\n\nFor example, the five values `4 9 1 7 3` have smallest 1, largest 9, and three values between them (3, 4 and 7), so the output is `1 9 3`. If every value is equal, the smallest equals the largest and the middle count is 0.',
        starterCode: `#include <iostream>
#include <vector>

int main() {
    int n = 0;
    std::cin >> n;
    std::vector<long long> a(n);
    for (int i = 0; i < n; ++i) {
        std::cin >> a[i];
    }

    // TODO: handle n == 0 by printing "empty" and stopping.

    // TODO: find the smallest and the largest value.
    long long smallest = 0;
    long long largest = 0;

    // TODO: count values strictly greater than smallest and strictly smaller than largest.

    std::cout << smallest << ' ' << largest << ' ' << 0 << '\\n';
    return 0;
}`,
        solution: `#include <iostream>
#include <vector>

int main() {
    int n = 0;
    std::cin >> n;
    std::vector<long long> a(n);
    for (int i = 0; i < n; ++i) {
        std::cin >> a[i];
    }

    if (n == 0) {
        std::cout << "empty\\n";
        return 0;
    }

    long long smallest = a[0];
    long long largest = a[0];
    for (int i = 1; i < n; ++i) {
        if (a[i] < smallest) smallest = a[i];
        if (a[i] > largest) largest = a[i];
    }

    long long middle = 0;
    for (int i = 0; i < n; ++i) {
        if (a[i] > smallest && a[i] < largest) {
            ++middle;
        }
    }

    std::cout << smallest << ' ' << largest << ' ' << middle << '\\n';
    return 0;
}`,
        hints: [
          'Decide what the empty list prints before you find anything. After that, `a[0]` is safe to use as the starting value for both the smallest and the largest.',
          'Two passes are easiest: find the smallest and largest first, then count the values strictly inside the open interval `(smallest, largest)`.',
          'Use `a[0]` for both extremes and loop from index 1. Then loop over all values and increment the count when `a[i] > smallest && a[i] < largest`.',
          '```\nif n == 0: print "empty", stop\nsmallest = largest = a[0]\nfor each x: update smallest and largest\nmiddle = 0\nfor each x: if smallest < x < largest: middle++\nprint smallest, largest, middle\n```',
        ],
        explanation: 'The empty list is handled first: there is no `a[0]` to start from, and the specification says to print `empty`. With at least one value, `a[0]` is a safe starting guess for both extremes, which also works when every value is negative or all values are equal. A second pass counts values strictly greater than the smallest and strictly smaller than the largest; using `>` and `<` excludes the extremes, so equal values at the minimum or maximum are not counted.\n\nTime is O(n) and space is O(n) for the vector. Common mistakes: starting from 0 (fails on all-positive lists), counting `>=` and `<=` (counts the extremes too), and forgetting the `n = 1` case where the smallest equals the largest and the count is 0.',
        tests: [
          { id: 't1', name: 'Example', input: '5\n4 9 1 7 3\n', expectedOutput: '1 9 3' },
          { id: 't2', name: 'Empty list', input: '0\n', expectedOutput: 'empty' },
          { id: 't3', name: 'Single value', input: '1\n42\n', expectedOutput: '42 42 0', hidden: true },
          { id: 't4', name: 'All equal', input: '4\n7 7 7 7\n', expectedOutput: '7 7 0', hidden: true },
          { id: 't5', name: 'Two values', input: '2\n-1 1\n', expectedOutput: '-1 1 0', hidden: true },
          {
            id: 't6',
            name: 'Extremes and duplicates',
            input: '6\n-1000000000 1000000000 0 0 -5 5\n',
            expectedOutput: '-1000000000 1000000000 4',
            hidden: true,
          },
        ],
        xp: 40,
      },
      {
        id: 'm11-edge-cases-check-1',
        kind: 'check',
        title: 'Knowledge check',
        questions: [
          {
            id: 'm11-edge-cases-q1',
            question: 'For "find the largest of n numbers", which input is the most valuable edge case?',
            options: [
              'Two elements, both negative.',
              'Ten positive numbers in increasing order.',
              'Five positive numbers with no repeats.',
              'Ten positive numbers in random order.',
            ],
            correctIndex: 0,
            explanation: 'Negative values expose a maximum that starts from 0. The other inputs are typical cases that a buggy implementation usually passes.',
            optionFeedback: {
              1: 'A sorted positive list exercises only the normal path. Every value is above 0, so a buggy starting value stays hidden.',
              2: 'Positive values are exactly the inputs a starting value of 0 handles correctly.',
              3: 'Order does not matter for finding a maximum, and positive values do not test the starting guess.',
            },
          },
          {
            id: 'm11-edge-cases-q2',
            question: 'A program computes `int total = n * (n + 1) / 2;` with `n = 200000`. What goes wrong?',
            code: `int n = 200000;
int total = n * (n + 1) / 2;   // 200000 * 200001 = 40000200000`,
            options: [
              '`n * (n + 1)` overflows `int`, and signed overflow is undefined behaviour.',
              'The answer is correct because the final result is divided by 2.',
              'The program fails to compile at that line.',
              'The division truncates, so the answer is off by one half.',
            ],
            correctIndex: 0,
            explanation: 'The product `200000 * 200001` is about 40 billion, far above the largest `int` (about 2.1 billion). The overflow happens in the multiplication, before the division. Use `1LL * n * (n + 1) / 2` or a `long long` for `n`.',
            optionFeedback: {
              1: 'The division happens after the multiplication. The product already overflowed while being computed, so the divided value is meaningless.',
              2: 'Overflow is a run-time event. The code is valid C++ and compiles; the compiler does not have to check the value of `n`.',
              3: 'Integer division does drop a remainder, and `n * (n + 1)` is always even. But here the problem is the overflow in the product.',
            },
          },
          {
            id: 'm11-edge-cases-q3',
            question: 'A score passes when it is "at least 60". Which comparison is correct?',
            options: ['`score >= 60`', '`score > 60`', '`score < 60`', '`score == 60`'],
            correctIndex: 0,
            explanation: '"At least 60" includes 60 itself, so `>=` is the right operator. `> 60` would fail a score of exactly 60.',
            optionFeedback: {
              1: '`score > 60` excludes 60. A score of exactly 60 should pass under "at least 60".',
              2: '`score < 60` tests the opposite condition: failing, not passing.',
              3: '`score == 60` would pass only the exact score 60 and fail every higher score.',
            },
          },
        ],
      },
    ],
  },

  /* ================================================================== */
  /* 11.4 Undefined behaviour                                           */
  /* ================================================================== */
  {
    id: 'm11-undefined-behaviour',
    moduleId: 'm11',
    title: 'Undefined behaviour: when the language stops promising',
    subtitle: 'Out-of-bounds access, signed overflow and dangling pointers have no guaranteed result.',
    estimatedMinutes: 22,
    xp: 100,
    objectives: [
      'Define undefined behaviour and give three examples',
      'Explain why out-of-bounds access and signed overflow are dangerous',
      'Avoid undefined behaviour with bounds checks, initialisation and the right types',
      'Use `std::vector::at` and sanitizers to find mistakes',
    ],
    concepts: ['undefined-behaviour', 'edge-cases'],
    steps: [
      {
        id: 'm11-undefined-behaviour-hook',
        kind: 'hook',
        title: 'It worked on my machine',
        body: 'A program reads one element past the end of a vector. Some days it prints a number that looks plausible. Some days it crashes. On another computer, or with different compiler settings, the same code passes your tests.\n\nNothing in the C++ standard says what that program does. It is not "wrong but predictable"; the language stops making promises about it.',
        question: 'If a program with this bug printed the right answer once, is it correct?',
      },
      {
        id: 'm11-undefined-behaviour-concept-1',
        kind: 'concept',
        title: 'Undefined behaviour has no rules',
        body: 'C++ defines the meaning of some programs and says nothing about others. When a program does something the standard calls **undefined behaviour**, any result is possible: a value, a crash, nothing at all, or the compiler assuming the bug cannot happen and removing code near it.\n\nThe most common causes in everyday code are reading outside an array or vector, reading an uninitialised variable, signed integer overflow, dereferencing `nullptr` or a pointer to freed memory, and dividing by zero. Once undefined behaviour has run, the rest of the program is unreliable too.',
        code: `#include <iostream>
#include <vector>

int main() {
    std::vector<int> v = {10, 20, 30};
    int i = 3;                          // one past the last index
    if (i >= 0 && i < static_cast<int>(v.size())) {
        std::cout << v[i] << '\\n';      // only reached when i is in range
    } else {
        std::cout << "out of range\\n";  // printed for i = 3
    }
    return 0;
}`,
        caption: 'Check the index before you use it. `v[3]` on a vector of size 3 is undefined behaviour.',
        callout: {
          tone: 'warning',
          title: 'No message, no help',
          body: 'Undefined behaviour usually gives no error at the moment it happens. Tests can pass on your machine and fail on another compiler, another optimisation level or another day.',
        },
      },
      {
        id: 'm11-undefined-behaviour-concept-2',
        kind: 'concept',
        title: 'Reading and writing out of bounds',
        body: '`operator[]` checks nothing: `v[i]` is just "the memory `i` steps from the start". `at(i)` checks the index and throws `std::out_of_range`. Common mistakes: loops using `i <= v.size()`, reading `a[n]` before checking `n > 0`, and using a negative index (which becomes a huge unsigned value).\n\nPrefer `int` for index variables that count down: with an unsigned index, `i >= 0` is always true and the loop never ends. Use `at(i)` when the index comes from input and you cannot prove it is in range.',
        code: `#include <iostream>
#include <stdexcept>
#include <vector>

int main() {
    std::vector<int> v = {10, 20, 30};
    std::cout << v.at(2) << '\\n';       // 30: checked, in range
    try {
        std::cout << v.at(3) << '\\n';   // throws std::out_of_range
    } catch (const std::out_of_range&) {
        std::cout << "caught out of range\\n";
    }
    return 0;
}`,
        caption: '`v.at(i)` throws `std::out_of_range` instead of reading memory that belongs to something else.',
      },
      {
        id: 'm11-undefined-behaviour-concept-3',
        kind: 'concept',
        title: 'Signed overflow and uninitialised values',
        body: 'Signed integers have a finite range; going past it (`int x = 2147483647; x = x + 1;`) is undefined behaviour, not a guaranteed wrap. For totals and products, widen to `long long` before multiplying: `1LL * a * b`.\n\nA local variable without an initialiser holds whatever bytes were in that memory. Reading it is undefined behaviour, and the value can differ between builds. Write `int x = 0;` unless you assign before reading.\n\nSanitizers find these bugs: compiling with `-fsanitize=address,undefined` stops the program at the first out-of-bounds access, overflow or use of freed memory.',
        code: `#include <iostream>

int main() {
    int a = 50000;
    int b = 50000;
    long long good = 1LL * a * b;       // 2500000000, correct
    // int bad = a * b;                 // overflows int: undefined behaviour
    std::cout << good << '\\n';          // 2500000000
    return 0;
}`,
        caption: 'Multiply after widening one operand to `long long`. Casting the product afterwards is too late: the overflow already happened.',
      },
      {
        id: 'm11-undefined-behaviour-demo-1',
        kind: 'demo',
        title: 'A pointer after the memory is freed',
        body: 'Step through this scenario and watch the pointer after its memory is freed. The arrow still holds the old address, and the old bytes may still look like a value. Reading through that pointer is undefined behaviour: the memory now belongs to something else, or to nothing. Run this before and after reading the "dangling" rule and see why "it printed the old value" proves nothing.',
        demo: { widget: 'memory', scenario: 'dangling' },
      },
      {
        id: 'm11-undefined-behaviour-predict-1',
        kind: 'predict',
        title: 'Predict what happens',
        prompt: 'The variable is at the top of the `int` range. What does this program do?',
        code: `#include <iostream>

int main() {
    int x = 2147483647;   // the largest int on common platforms
    x = x + 1;
    std::cout << x << '\\n';
    return 0;
}`,
        options: [
          'Undefined behaviour: it may print -2147483648 today, but the standard guarantees nothing.',
          'It always prints -2147483648.',
          'It always prints 2147483648.',
          'It fails to compile.',
        ],
        correctIndex: 0,
        explanation: 'Adding 1 to the largest `int` overflows a signed integer. Signed overflow is undefined behaviour: current compilers usually wrap to -2147483648, but that is not a promise, and optimisations may assume overflow never happens. The program is wrong even when the print looks predictable.',
        optionFeedback: {
          1: 'Two\u2019s complement hardware usually produces -2147483648, and that is what you may see. But signed overflow is undefined behaviour, so the standard offers no guaranteed result.',
          2: '`int` cannot hold 2147483648 on a 32-bit `int`; the addition overflows before the value is printed.',
          3: 'Overflow is a run-time event. The compiler accepts the program; `-Wall` may warn, but it is not required to stop the build.',
        },
      },
      {
        id: 'm11-undefined-behaviour-guided-1',
        kind: 'guided',
        title: 'Guided practice: a guarded lookup',
        prompt: 'The program reads `n`, then `n` integers, then an index `k`. It should print the element at `k`, or `out of range` when `k` is not a valid index (`0 <= k < n`).\n\nThe starter reads `v[k]` without checking, so `k = -1` or `k = n` reads memory outside the vector. Add the check so no invalid index reaches the vector.',
        starterCode: `#include <iostream>
#include <vector>

int main() {
    int n = 0;
    std::cin >> n;
    std::vector<int> v(n);
    for (int i = 0; i < n; ++i) {
        std::cin >> v[i];
    }

    int k = 0;
    std::cin >> k;

    // TODO: check that 0 <= k < n before using v[k].
    std::cout << v[k] << '\\n';   // BUG when k is negative or k >= n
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

    int k = 0;
    std::cin >> k;

    if (k < 0 || k >= n) {
        std::cout << "out of range\\n";
    } else {
        std::cout << v[k] << '\\n';
    }
    return 0;
}`,
        hints: [
          'A valid index for a vector of size `n` is `0` through `n - 1`. Negative indexes are invalid too.',
          'Check `k < 0 || k >= n` before the read. Print `out of range` in that case, and use `v[k]` only in the other branch.',
          'Use an `if / else`: in the `else` branch `0 <= k < n` is guaranteed, so `v[k]` (or the checked `v.at(k)`) is safe.',
          '```\nif k < 0 or k >= n:\n  print "out of range"\nelse:\n  print v[k]\n```',
        ],
        explanation: '`v[k]` performs no check, so the program must establish that `k` is a valid index before using it. The condition `k < 0 || k >= n` catches both ends: a negative index becomes a huge unsigned offset in pointer arithmetic, and `k == n` is one past the last element. The `else` branch is then the only place `v[k]` runs, and there the index is provably in range. The same program with `v.at(k)` would throw `std::out_of_range` instead, which you could catch; an explicit check gives a clear message without exceptions.\n\nWith `n = 0` the condition is true for every `k` (because `k >= 0`), so the program prints `out of range` and never touches the empty vector.',
        tests: [
          { id: 't1', name: 'Example', input: '5\n10 20 30 40 50\n2\n', expectedOutput: '30' },
          { id: 't2', name: 'Index equal to size', input: '5\n10 20 30 40 50\n5\n', expectedOutput: 'out of range' },
          { id: 't3', name: 'Negative index', input: '5\n10 20 30 40 50\n-1\n', expectedOutput: 'out of range', hidden: true },
          { id: 't4', name: 'Single element', input: '1\n7\n0\n', expectedOutput: '7', hidden: true },
          { id: 't5', name: 'Last valid index', input: '3\n1 2 3\n2\n', expectedOutput: '3', hidden: true },
          { id: 't6', name: 'Empty vector', input: '0\n0\n', expectedOutput: 'out of range', hidden: true },
        ],
        xp: 20,
      },
      {
        id: 'm11-undefined-behaviour-challenge-1',
        kind: 'challenge',
        title: 'Challenge: sum of squares without overflow',
        prompt: 'Read `n` (`1 <= n <= 100000`) and then `n` integers, each between -100000 and 100000.\n\nPrint the sum of their squares: `a[0]\u00b2 + a[1]\u00b2 + ...`. A single square can be 10^10 and the total can reach 10^15, which does not fit in `int`. Compute every square and the total in 64-bit (`long long`), and widen before you multiply.\n\nFor example, the input `3` and `-2 3 4` gives `4 + 9 + 16 = 29`.',
        starterCode: `#include <iostream>

int main() {
    int n = 0;
    std::cin >> n;
    long long total = 0;
    for (int i = 0; i < n; ++i) {
        long long x = 0;
        std::cin >> x;
        // TODO: add x * x to total. x is already long long,
        // so the multiplication is done in 64-bit.
        total += 0;
    }
    std::cout << total << '\\n';
    return 0;
}`,
        solution: `#include <iostream>

int main() {
    int n = 0;
    std::cin >> n;
    long long total = 0;
    for (int i = 0; i < n; ++i) {
        long long x = 0;
        std::cin >> x;
        total += x * x;
    }
    std::cout << total << '\\n';
    return 0;
}`,
        hints: [
          '`x` is read as `long long`. Multiplying two `long long` values gives a `long long`, so `x * x` cannot overflow for these inputs.',
          'One pass is enough: read each value, add its square to the total, and move on.',
          'Replace `total += 0;` with `total += x * x;`. Negative values work naturally: a negative number times itself is positive.',
          '```\ntotal = 0\nrepeat n times:\n  read x\n  total += x * x\nprint total\n```',
        ],
        explanation: 'The largest square in the input range is `100000 * 100000 = 10^10`, which is already larger than the biggest `int` (about `2.1 * 10^9`). If `x` were an `int`, `x * x` would overflow and the result would be undefined behaviour. Because `x` is a `long long`, the multiplication is done in 64-bit arithmetic, and the total can reach `10^15` safely: `long long` holds up to about `9.2 * 10^18`.\n\nOne pass is enough, so the time is O(n) and the space is O(1). A common mistake is reading into an `int`, adding the squares into a `long long` total, and expecting the total to be right: the overflow already happened inside `x * x`. Another is using `std::abs` first; it is unnecessary because squaring removes the sign.',
        tests: [
          { id: 't1', name: 'Example', input: '3\n-2 3 4\n', expectedOutput: '29' },
          { id: 't2', name: 'Large square', input: '3\n100000 -100000 1\n', expectedOutput: '20000000001' },
          { id: 't3', name: 'Zero', input: '1\n0\n', expectedOutput: '0', hidden: true },
          { id: 't4', name: 'All negative', input: '4\n-1 -1 -1 -1\n', expectedOutput: '4', hidden: true },
          {
            id: 't5',
            name: 'Large total',
            input: `1000\n${repeated('100000', 1000)}\n`,
            expectedOutput: '10000000000000',
            hidden: true,
          },
        ],
        xp: 40,
      },
      {
        id: 'm11-undefined-behaviour-check-1',
        kind: 'check',
        title: 'Knowledge check',
        questions: [
          {
            id: 'm11-undefined-behaviour-q1',
            question: 'Which of these is undefined behaviour in C++?',
            options: [
              'Reading `v[10]` on a `std::vector` of size 5.',
              'Reading `v[4]` on a `std::vector` of size 5.',
              'Computing `5 / 2`.',
              'Comparing two `int` values with `<`.',
            ],
            correctIndex: 0,
            explanation: 'The valid indexes are `0` to `4`. Index 10 is outside the vector, so the read is out of bounds and has no defined result. The other three operations are completely defined.',
            optionFeedback: {
              1: '`v[4]` is the last valid element of a vector of size 5. That read is fine.',
              2: '`5 / 2` is integer division and gives `2`. It is defined.',
              3: 'Comparing two integers is always defined.',
            },
          },
          {
            id: 'm11-undefined-behaviour-q2',
            question: 'What is wrong with `int a = 100000; int total = a * a;`?',
            options: [
              '`a * a` is computed as `int` and overflows; widen before multiplying.',
              'Nothing: `int` holds values up to 10^10.',
              'The compiler reports an error at that line.',
              '`a * a` divides instead of multiplying.',
            ],
            correctIndex: 0,
            explanation: '`a * a` is 10^10, far beyond the largest `int` (about 2.1 * 10^9). Both operands are `int`, so the multiplication overflows before the result is stored. Write `1LL * a * a` or make `a` a `long long`.',
            optionFeedback: {
              1: 'A 32-bit `int` tops out at about 2.1 * 10^9. 10^10 needs 64 bits.',
              2: 'Signed overflow is a run-time effect, not a compile error. The compiler may warn, but it accepts the code.',
              3: '`*` always multiplies. The issue is the type and range of the result, not the operator.',
            },
          },
          {
            id: 'm11-undefined-behaviour-q3',
            question: 'What does this program do?',
            code: `std::vector<int> v = {1, 2, 3};
int k = -1;
std::cout << v[k] << '\\n';`,
            options: [
              'Nothing reliable: `v[-1]` is out of bounds, so the read is undefined behaviour.',
              'It prints `1`, because negative indexes start from the end.',
              'It always prints `0`.',
              'It prints `3`, wrapping around to the last element.',
            ],
            correctIndex: 0,
            explanation: 'A negative index is outside the valid range `0` to `2`. `vector::operator[]` does not check anything, so the program reads unrelated memory and the result is undefined. `v.at(k)` would throw `std::out_of_range` instead.',
            optionFeedback: {
              1: 'Some languages count negative indexes from the end. C++ does not: `-1` becomes a huge offset and the read is out of bounds.',
              2: 'Nothing guarantees a `0`. Reading out of bounds has no defined result.',
              3: 'There is no wrap-around for `operator[]`. The expression is undefined behaviour.',
            },
          },
        ],
      },
    ],
  },

  /* ================================================================== */
  /* 11.5 Clean code                                                    */
  /* ================================================================== */
  {
    id: 'm11-clean-code',
    moduleId: 'm11',
    title: 'Clean code: names, small functions and clear intent',
    subtitle: 'Write code that the next reader, including future you, can trust.',
    estimatedMinutes: 20,
    xp: 100,
    objectives: [
      'Give variables and functions names that state their purpose',
      'Remove duplication by extracting a helper function',
      'Replace magic numbers with named constants',
      'Use guard clauses and early returns to flatten nested logic',
    ],
    concepts: ['clean-code'],
    steps: [
      {
        id: 'm11-clean-code-hook',
        kind: 'hook',
        title: 'The three-screen function',
        body: 'You open a function written six months ago. It is 120 lines long, the variable `temp` is reused for three different meanings, and one number `60` appears in five places. To change the pass mark, you have to read all of it.\n\nNothing is technically broken. Yet every change feels risky, because you cannot see the whole idea at once.',
        question: 'What would you rename first, and what would you pull out into its own function?',
      },
      {
        id: 'm11-clean-code-concept-1',
        kind: 'concept',
        title: 'Names carry the design',
        body: 'A good name tells the reader what value it holds or what work it does without a comment above it. Prefer `passingScore` over `x`, `isLeapYear` over `check`, `totalSeconds` over `t`. Booleans read like questions: `isValid`, `hasDuplicates`. If a name needs a long comment to explain it, the function probably does more than one thing.\n\nDo not encode the type in the name (`strName`, `iCount`); the type is already in the declaration. Keep one consistent style.',
        code: `#include <iostream>
#include <vector>

int main() {
    std::vector<int> scores = {72, 48, 95, 60};
    int passingScore = 60;
    int passed = 0;
    for (int score : scores) {
        if (score >= passingScore) {
            ++passed;
        }
    }
    std::cout << passed << " of " << scores.size() << " passed\\n";
    return 0;
}`,
        caption: '`scores`, `passingScore` and `passed` say what they hold. The loop reads like the sentence it implements.',
      },
      {
        id: 'm11-clean-code-concept-2',
        kind: 'concept',
        title: 'One job per function, and no duplication',
        body: 'If you copy the same five lines to a second place, the next rule change means two edits, and one of them will be forgotten. Extract the repeated work into a function with a name, and call it from both places.\n\nA function should do one thing at one level of detail. `main` reads as a list of steps; the arithmetic inside `mean` is a separate, testable piece. Passing the data by `const` reference avoids a copy and promises not to change the caller.',
        code: `#include <iostream>
#include <vector>

double mean(const std::vector<int>& values) {
    long long total = 0;
    for (int v : values) {
        total += v;
    }
    return values.empty() ? 0.0
                          : static_cast<double>(total) / static_cast<double>(values.size());
}

int main() {
    std::vector<int> morning = {3, 8, 4};
    std::vector<int> evening = {7, 2};
    std::cout << mean(morning) << '\\n';    // 5
    std::cout << mean(evening) << '\\n';    // 4.5
    return 0;
}`,
        caption: 'The average is written once. Both lists use it, and the empty-list rule lives in one place.',
        callout: {
          tone: 'tip',
          title: 'The rule of three uses',
          body: 'When you are about to copy a block of code, stop and name it instead. The name is usually better documentation than the comment you were going to write.',
        },
      },
      {
        id: 'm11-clean-code-concept-3',
        kind: 'concept',
        title: 'Guard clauses and named constants',
        body: 'Deep nesting is hard to follow because you hold several conditions in your head at once. Handle the unexpected cases first and `return` (or `continue`): after the guards, the main path is flat. This is often called an early return or a guard clause.\n\nNumbers whose meaning is not obvious (`60`, `3.14159`, `100`) should be named constants. `constexpr int passingScore = 60;` gives the number one place to change and a name at every use. `constexpr` also lets the compiler use the value at compile time.',
        code: `#include <iostream>
#include <string>

std::string describeScore(int score) {
    constexpr int passingScore = 60;
    if (score < 0 || score > 100) {
        return "invalid";          // guard: handle the unexpected first
    }
    if (score >= passingScore) {
        return "pass";
    }
    return "fail";
}

int main() {
    std::cout << describeScore(85) << '\\n';   // pass
    std::cout << describeScore(59) << '\\n';   // fail
    std::cout << describeScore(-5) << '\\n';   // invalid
    return 0;
}`,
        caption: 'After the guard, the rest of the function knows the score is between 0 and 100. Each branch returns, so no nested if is needed.',
      },
      {
        id: 'm11-clean-code-demo-1',
        kind: 'demo',
        title: 'Conditions checked in order',
        body: 'This widget checks conditions top to bottom and stops at the first match, exactly like a chain of guard clauses. Slide the value through negative, zero and positive. Notice how the order of the checks decides which branch wins, and how an early return ends the function immediately.',
        demo: { widget: 'branch', kind: 'sign', value: -5 },
      },
      {
        id: 'm11-clean-code-predict-1',
        kind: 'predict',
        title: 'Predict what is printed',
        prompt: 'The `continue` skips the rest of the loop body. What does the program print?',
        code: `#include <iostream>
#include <vector>

int main() {
    std::vector<int> v = {4, -2, 7, 0, -5};
    int sum = 0;
    for (int x : v) {
        if (x <= 0) {
            continue;          // skip non-positive values
        }
        sum += x;
    }
    std::cout << sum << '\\n';
    return 0;
}`,
        options: ['11', '4', '7', '0'],
        correctIndex: 0,
        explanation: '`continue` jumps to the next iteration whenever `x <= 0`. Only the positive values 4 and 7 reach `sum += x`, so the total is 11.',
        optionFeedback: {
          1: '4 is the sum of every value (4 - 2 + 7 + 0 - 5). The `continue` skips any value that is zero or negative, so only 4 and 7 are added.',
          2: 'You added only 7. Both positive values, 4 and 7, pass the filter and are added.',
          3: '`sum` starts at 0, but two positive values reach the addition, so it does not stay 0.',
        },
      },
      {
        id: 'm11-clean-code-guided-1',
        kind: 'guided',
        title: 'Guided practice: one helper, two callers',
        prompt: 'The program reads two lists of integers and prints the integer average of each on its own line. Both averages go through the same function `mean`, which is still a stub.\n\nComplete `mean` so it returns the integer average of any `std::vector<int>`, and `0` for an empty vector. `main` already calls it twice, so the calculation lives in one place only.\n\nThe input is: `n1`, then `n1` values, then `n2`, then `n2` values. Integer division truncates toward zero, so the average of `1 1 2` is `1`.',
        starterCode: `#include <iostream>
#include <vector>

// TODO: return the integer average of the values, or 0 when the vector is empty.
int mean(const std::vector<int>& values) {
    return 0;
}

int main() {
    int n1 = 0;
    std::cin >> n1;
    std::vector<int> first(n1);
    for (int i = 0; i < n1; ++i) std::cin >> first[i];

    int n2 = 0;
    std::cin >> n2;
    std::vector<int> second(n2);
    for (int i = 0; i < n2; ++i) std::cin >> second[i];

    std::cout << mean(first) << '\\n';
    std::cout << mean(second) << '\\n';
    return 0;
}`,
        solution: `#include <iostream>
#include <vector>

int mean(const std::vector<int>& values) {
    if (values.empty()) {
        return 0;
    }
    long long total = 0;
    for (int x : values) {
        total += x;
    }
    return static_cast<int>(total / static_cast<long long>(values.size()));
}

int main() {
    int n1 = 0;
    std::cin >> n1;
    std::vector<int> first(n1);
    for (int i = 0; i < n1; ++i) std::cin >> first[i];

    int n2 = 0;
    std::cin >> n2;
    std::vector<int> second(n2);
    for (int i = 0; i < n2; ++i) std::cin >> second[i];

    std::cout << mean(first) << '\\n';
    std::cout << mean(second) << '\\n';
    return 0;
}`,
        hints: [
          'Write one function that takes any `const std::vector<int>&` and returns its integer average. Both lists call it, so the logic appears once.',
          'Guard the empty vector first: return 0 so you never divide by zero.',
          'Sum the values into a `long long`, then divide by the size converted to `long long`. Both are integers, so the division truncates toward zero.',
          '```\nif values is empty: return 0\ntotal = 0\nfor each x: total += x\nreturn total / values.size()\n```',
        ],
        explanation: '`mean` takes the vector by `const` reference: no copy is made and the caller\u2019s data cannot change. The guard returns 0 for an empty vector before any division by zero can happen. Summing into `long long` avoids overflow for large lists, and dividing by the size gives the integer average. `main` now reads as two calls, and there is one place to fix if the rule changes.\n\nA common mistake is dividing by `values.size()` while `total` is an `int`: the sum can overflow even though the average would fit. The `static_cast<int>` at the end is safe because an average of `int` values always fits in `int`.',
        tests: [
          { id: 't1', name: 'Example', input: '3 2 4 6\n2 7 2\n', expectedOutput: '4\n4' },
          { id: 't2', name: 'Empty first list', input: '0\n3 -3 -6 0\n', expectedOutput: '0\n-3' },
          { id: 't3', name: 'Single values', input: '1 42\n4 1 2 3 4\n', expectedOutput: '42\n2', hidden: true },
          { id: 't4', name: 'Larger numbers', input: '5 10 20 30 40 50\n2 -4 -2\n', expectedOutput: '30\n-3', hidden: true },
          { id: 't5', name: 'Zeros and negatives', input: '3 0 0 0\n1 -7\n', expectedOutput: '0\n-7', hidden: true },
        ],
        xp: 20,
      },
      {
        id: 'm11-clean-code-challenge-1',
        kind: 'challenge',
        title: 'Challenge: grade report with named rules',
        prompt: 'Read `n` (`1 <= n <= 10000`) scores, each an integer from 0 to 100. Print:\n\n- one line per grade in the order `A B C D F`, each as `X count`, where A is 90 to 100, B is 80 to 89, C is 70 to 79, D is 60 to 69 and F is below 60,\n- a final line `pass p fail f`, where a score passes when it is at least 60.\n\nFor example, the scores `95 82 60 59 0` give:\n\n```\nA 1\nB 1\nC 0\nD 1\nF 2\npass 3 fail 2\n```\n\nUse named constants for the thresholds instead of writing bare numbers in several places.',
        starterCode: `#include <iostream>

int main() {
    int n = 0;
    std::cin >> n;

    // TODO: count how many scores fall in each grade band and how many pass.
    // Use constexpr threshold values so each number appears once.

    for (int i = 0; i < n; ++i) {
        int score = 0;
        std::cin >> score;
        // TODO: classify score.
    }

    std::cout << "A 0\\nB 0\\nC 0\\nD 0\\nF 0\\npass 0 fail 0\\n";
    return 0;
}`,
        solution: `#include <iostream>

int main() {
    constexpr int gradeA = 90;
    constexpr int gradeB = 80;
    constexpr int gradeC = 70;
    constexpr int gradeD = 60;

    int n = 0;
    std::cin >> n;

    int countA = 0, countB = 0, countC = 0, countD = 0, countF = 0;
    for (int i = 0; i < n; ++i) {
        int score = 0;
        std::cin >> score;
        if (score >= gradeA) {
            ++countA;
        } else if (score >= gradeB) {
            ++countB;
        } else if (score >= gradeC) {
            ++countC;
        } else if (score >= gradeD) {
            ++countD;
        } else {
            ++countF;
        }
    }

    int passed = countA + countB + countC + countD;
    int failed = countF;
    std::cout << "A " << countA << '\\n';
    std::cout << "B " << countB << '\\n';
    std::cout << "C " << countC << '\\n';
    std::cout << "D " << countD << '\\n';
    std::cout << "F " << countF << '\\n';
    std::cout << "pass " << passed << " fail " << failed << '\\n';
    return 0;
}`,
        hints: [
          'The grade bands are checked from the top down: a score of 95 is at least 90, so it is an A and you do not ask further. An `else if` chain does that for you.',
          'Declare `constexpr int` constants for 90, 80, 70 and 60 once. Count each band in its own counter, then print the five lines in order.',
          'For every score test `score >= 90`, else `>= 80`, else `>= 70`, else `>= 60`, else F. A score passes when it is not an F, which is `passed = n - countF`.',
          '```\nread n\ncounters A B C D F = 0\nrepeat n times:\n  read score\n  if score >= 90: A++\n  else if score >= 80: B++\n  else if score >= 70: C++\n  else if score >= 60: D++\n  else: F++\npass = A + B + C + D, fail = F\nprint each band, then pass and fail\n```',
        ],
        explanation: 'An `else if` chain matching the thresholds from the top down assigns each score to exactly one band: a score that reaches 90 never checks the lower thresholds. That order is the same as the written rules and avoids five separate range tests that could disagree at the boundaries. The thresholds live in `constexpr` constants, so a rule change edits one line.\n\nThe pass count does not need a separate check: every score that is not an F passed, so `passed = countA + countB + countC + countD` (or `n - countF`). Time is O(n) and extra space is O(1). Common mistakes: writing `score > 90` and failing the boundary, and printing the bands in the wrong order.',
        tests: [
          {
            id: 't1',
            name: 'Example',
            input: '5\n95 82 60 59 0\n',
            expectedOutput: 'A 1\nB 1\nC 0\nD 1\nF 2\npass 3 fail 2',
          },
          {
            id: 't2',
            name: 'All pass at boundaries',
            input: '6\n90 80 70 60 100 89\n',
            expectedOutput: 'A 2\nB 2\nC 1\nD 1\nF 0\npass 6 fail 0',
          },
          {
            id: 't3',
            name: 'Only a zero',
            input: '1\n0\n',
            expectedOutput: 'A 0\nB 0\nC 0\nD 0\nF 1\npass 0 fail 1',
            hidden: true,
          },
          {
            id: 't4',
            name: 'Perfect and failing',
            input: '2\n100 59\n',
            expectedOutput: 'A 1\nB 0\nC 0\nD 0\nF 1\npass 1 fail 1',
            hidden: true,
          },
          {
            id: 't5',
            name: 'Mixed bands',
            input: '7\n79 69 59 89 99 49 75\n',
            expectedOutput: 'A 1\nB 1\nC 2\nD 1\nF 2\npass 5 fail 2',
            hidden: true,
          },
        ],
        xp: 40,
      },
      {
        id: 'm11-clean-code-check-1',
        kind: 'check',
        title: 'Knowledge check',
        questions: [
          {
            id: 'm11-clean-code-q1',
            question: 'Which name is clearest for a variable that holds the minimum score needed to pass?',
            options: ['`passingScore`', '`x`', '`temp2`', '`intValue`'],
            correctIndex: 0,
            explanation: '`passingScore` says exactly what the value means. The reader does not need to look at the initialiser or a comment.',
            optionFeedback: {
              1: '`x` says nothing about the meaning. You would have to read every use to find out what it is.',
              2: '`temp2` says the value is temporary, which it is not, and gives no clue about the pass mark.',
              3: '`intValue` repeats the type, which the declaration already shows, and hides the purpose.',
            },
          },
          {
            id: 'm11-clean-code-q2',
            question: 'You are about to copy the same 8 lines into a second function. What is the better move?',
            options: [
              'Extract the lines into a named function and call it from both places.',
              'Copy them and add a comment saying the copies must stay in sync.',
              'Copy them and rename the local variables slightly.',
              'Paste them and mark one copy with a TODO.',
            ],
            correctIndex: 0,
            explanation: 'One function with a name means one place to change and one place to test. The comment in the second option is an agreement that will be forgotten.',
            optionFeedback: {
              1: 'A comment asking people to keep two copies in sync does not enforce anything. The next rule change will update one copy only.',
              2: 'Renaming local variables does not remove the duplication: both bodies still contain the same logic to maintain.',
              3: 'A TODO records a problem without fixing it. The extracted function removes the problem now.',
            },
          },
          {
            id: 'm11-clean-code-q3',
            question: 'What does a guard clause do at the top of a function?',
            options: [
              'It handles an invalid or special case and returns early, so the rest of the function stays flat.',
              'It hides the function from other source files.',
              'It checks the parameter types at run time.',
              'It guarantees the function cannot throw an exception.',
            ],
            correctIndex: 0,
            explanation: 'A guard checks the exceptional cases first and returns immediately. After it, the reader knows those cases are gone, so the main logic needs no extra nesting.',
            optionFeedback: {
              1: 'Visibility to other files is controlled by `static`, namespaces and headers, not by a guard clause.',
              2: 'C++ checks parameter types at compile time. A guard clause is ordinary `if` code with an early `return`.',
              3: 'A guard can prevent some throws by checking first, but it is not a language guarantee about exceptions.',
            },
          },
        ],
      },
    ],
  },
];
