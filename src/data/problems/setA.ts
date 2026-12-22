import type { Problem } from '../../types';

/**
 * Set A: foundations, control flow, functions, arrays and strings.
 * The first 17 problems are library challenges; the last 3 are reserved for
 * mock assessments (`assessmentOnly: true`).
 */

// Small helpers used only to build large, deterministic expected outputs.
const lines = (n: number, fn: (i: number) => string): string =>
  Array.from({ length: n }, (_, i) => fn(i)).join('\n');

const fizzValue = (i: number): string =>
  i % 15 === 0 ? 'FizzBuzz' : i % 3 === 0 ? 'Fizz' : i % 5 === 0 ? 'Buzz' : String(i);

const tempRow = (c: number): string => `${c} C = ${((c * 9) / 5 + 32).toFixed(1)} F`;

const tempTable = (start: number, end: number, step: number): string => {
  const rows: string[] = [];
  for (let c = start; c <= end; c += step) rows.push(tempRow(c));
  return rows.join('\n');
};

export const setAProblems: Problem[] = [
  /* ------------------------------------------------------------------ */
  /* 1. FizzBuzz                                                         */
  /* ------------------------------------------------------------------ */
  {
    id: 'fizzbuzz',
    title: 'FizzBuzz',
    difficulty: 'beginner',
    topics: ['loops', 'conditionals'],
    techniques: ['modulo', 'single pass'],
    estimatedMinutes: 8,
    xp: 15,
    statement: `Print the numbers from 1 to \`n\`, one per line, with a twist:

- For multiples of 3, print \`Fizz\`.
- For multiples of 5, print \`Buzz\`.
- For multiples of both 3 and 5, print \`FizzBuzz\`.
- For every other number, print the number itself.

The rules are checked in that priority. With \`n = 5\` the output is \`1\`, \`2\`, \`Fizz\`, \`4\`, \`Buzz\`.`,
    inputFormat: 'A single line containing the integer `n`.',
    outputFormat: '`n` lines: the value for 1, 2, ..., `n` in order.',
    constraints: ['1 <= n <= 100000'],
    examples: [
      { input: '5', output: '1\n2\nFizz\n4\nBuzz' },
      {
        input: '15',
        output: '1\n2\nFizz\n4\nBuzz\nFizz\n7\n8\nFizz\nBuzz\n11\nFizz\n13\n14\nFizzBuzz',
        explanation: '15 is divisible by 3 and by 5, so it prints `FizzBuzz` once.',
      },
    ],
    edgeCases: [
      'n = 1 prints only `1`.',
      'A multiple of 15 must print `FizzBuzz`, not `Fizz` followed by `Buzz`.',
      'A number like 9 is only divisible by 3, so it prints `Fizz`.',
      'Use `i <= n`, not `i < n`, or the last number is missing.',
    ],
    starterCode: `#include <iostream>

int main() {
    int n;
    std::cin >> n;

    // TODO: apply the Fizz / Buzz / FizzBuzz rules instead of printing every number.
    for (int i = 1; i <= n; ++i) {
        std::cout << i << '\\n';
    }
    return 0;
}
`,
    solution: `#include <iostream>

int main() {
    std::ios::sync_with_stdio(false);
    std::cin.tie(nullptr);

    int n;
    std::cin >> n;

    for (int i = 1; i <= n; ++i) {
        if (i % 15 == 0) {
            std::cout << "FizzBuzz\\n";
        } else if (i % 3 == 0) {
            std::cout << "Fizz\\n";
        } else if (i % 5 == 0) {
            std::cout << "Buzz\\n";
        } else {
            std::cout << i << '\\n';
        }
    }
    return 0;
}
`,
    solutionExplanation: `The whole problem is a chain of conditions inside one loop.

**Approach**

1. Read \`n\`.
2. For each \`i\` from 1 to \`n\` inclusive, test divisibility with the remainder operator \`%\`.
3. Test \`i % 15 == 0\` **first**. If 15 divides \`i\`, then 3 and 5 also divide \`i\`, so this branch must win before the others.
4. Otherwise test \`i % 3 == 0\`, then \`i % 5 == 0\`, and fall back to printing \`i\`.

**Why \`i % 15 == 0\` means "both"**

A number is divisible by 3 and by 5 exactly when it is divisible by their least common multiple. Because 3 and 5 share no prime factor, that is 3 × 5 = 15. The explicit form \`i % 3 == 0 && i % 5 == 0\` is equally correct and arguably easier to read; pick one and stay consistent.

**Complexity**

Time: O(n), with one constant amount of work per number. Space: O(1).

**Common mistakes**

- Checking 3 and 5 before 15, so 15 prints \`Fizz\` and never reaches the \`FizzBuzz\` branch.
- Two separate \`if\` statements that print \`Fizz\` and \`Buzz\` one after the other on different lines. Build one value per number, or use a single \`if / else if\` chain.`,
    complexity: { time: 'O(n)', space: 'O(1)' },
    hints: [
      'A single loop visits every number. Inside it, each rule depends on the **remainder** of a division: `i % 3 == 0` means 3 divides `i` with no remainder.',
      'One number can satisfy more than one rule. Decide which condition must be checked **first** so the most specific rule wins.',
      "1. Read `n`. 2. For `i` from 1 to `n`: if `i` is divisible by 15 print `FizzBuzz`; else if divisible by 3 print `Fizz`; else if divisible by 5 print `Buzz`; else print `i`. 3. Print a newline after each value.",
      '```\nfor i = 1..n:\n    if i % 15 == 0:  print "FizzBuzz"\n    else if i % 3 == 0: print "Fizz"\n    else if i % 5 == 0: print "Buzz"\n    else:               print i\n```',
    ],
    tests: [
      { id: 't1', name: 'n = 5', input: '5', expectedOutput: '1\n2\nFizz\n4\nBuzz' },
      {
        id: 't2',
        name: 'n = 15',
        input: '15',
        expectedOutput: '1\n2\nFizz\n4\nBuzz\nFizz\n7\n8\nFizz\nBuzz\n11\nFizz\n13\n14\nFizzBuzz',
      },
      { id: 't3', name: 'smallest input', hidden: true, input: '1', expectedOutput: '1' },
      { id: 't4', name: 'first Fizz', hidden: true, input: '3', expectedOutput: '1\n2\nFizz' },
      {
        id: 't5',
        name: 'n = 20 checks 15, 18 and 20',
        hidden: true,
        input: '20',
        expectedOutput: lines(20, (i) => fizzValue(i + 1)),
      },
      {
        id: 't6',
        name: 'largest input',
        hidden: true,
        input: '100',
        expectedOutput: lines(100, (i) => fizzValue(i + 1)),
      },
    ],
  },

  /* ------------------------------------------------------------------ */
  /* 2. Leap Year                                                        */
  /* ------------------------------------------------------------------ */
  {
    id: 'leap-year',
    title: 'Leap Year',
    difficulty: 'beginner',
    topics: ['conditionals', 'operators'],
    techniques: ['boolean logic'],
    estimatedMinutes: 8,
    xp: 15,
    statement: `A year is a **leap year** in the Gregorian calendar when:

- it is divisible by 4, **and**
- it is not divisible by 100, **or** it is divisible by 400.

So 2024 is a leap year, 1900 is not (divisible by 100 but not 400), and 2000 is (divisible by 400).

Read a year and print \`Leap year\` or \`Common year\`.`,
    inputFormat: 'A single line containing the integer `year`.',
    outputFormat: 'One line: `Leap year` or `Common year`.',
    constraints: ['1 <= year <= 100000'],
    examples: [
      { input: '2024', output: 'Leap year' },
      { input: '1900', output: 'Common year', explanation: '1900 is divisible by 100 but not by 400.' },
    ],
    edgeCases: [
      'Century years: 1700, 1800, 1900 and 2100 are common years; 2000 and 2400 are leap years.',
      'A year divisible by 4 but not by 100, such as 2024, is a leap year.',
      'Keep the two rules grouped correctly: `&&` binds tighter than `||`.',
    ],
    starterCode: `#include <iostream>

bool isLeapYear(int year) {
    // TODO: return true only for Gregorian leap years.
    return year % 4 == 0;
}

int main() {
    int year;
    std::cin >> year;
    std::cout << (isLeapYear(year) ? "Leap year" : "Common year") << '\\n';
    return 0;
}
`,
    solution: `#include <iostream>

bool isLeapYear(int year) {
    return (year % 4 == 0 && year % 100 != 0) || (year % 400 == 0);
}

int main() {
    int year;
    std::cin >> year;
    std::cout << (isLeapYear(year) ? "Leap year" : "Common year") << '\\n';
    return 0;
}
`,
    solutionExplanation: `Translate the English rule directly into a boolean expression:

\`\`\`cpp
(year % 4 == 0 && year % 100 != 0) || (year % 400 == 0)
\`\`\`

Read it as: "divisible by 4 but not by 100, **or** divisible by 400".

**Why the parentheses matter**

\`&&\` binds tighter than \`||\`, so \`a && b || c\` already means \`(a && b) || c\`. The parentheses are not strictly needed, but they show the two cases of the rule at a glance. The nested form \`year % 4 == 0 && (year % 100 != 0 || year % 400 == 0)\` is logically equivalent, because every multiple of 400 is also a multiple of 4. Prefer the form that mirrors the English rule; it is easier to check by hand.

**Complexity**

Time: O(1). Space: O(1).

**Common mistakes**

- Writing only \`year % 4 == 0\`, which accepts 1900.
- Writing \`(year % 4 == 0 || year % 400 == 0) && year % 100 != 0\`, which rejects 2000 because 2000 is divisible by 100.
- Using \`=\` instead of \`==\` inside a condition: \`year % 4 = 0\` does not even compile, which is a useful safety net.`,
    complexity: { time: 'O(1)', space: 'O(1)' },
    hints: [
      'You need three divisibility tests: by 4, by 100 and by 400. Join them with `&&` and `||` exactly as the English sentence does.',
      'Split the rule into two cases joined by OR: "divisible by 4 and not by 100", or "divisible by 400".',
      '1. Return `(year % 4 == 0 && year % 100 != 0) || (year % 400 == 0)`. 2. In `main`, print the correct label with a ternary or an `if`.',
      '```\nleap = (year % 4 == 0 and year % 100 != 0) or (year % 400 == 0)\nprint leap ? "Leap year" : "Common year"\n```',
    ],
    tests: [
      { id: 't1', name: '2024', input: '2024', expectedOutput: 'Leap year' },
      { id: 't2', name: '1900', input: '1900', expectedOutput: 'Common year' },
      { id: 't3', name: '2000 (divisible by 400)', hidden: true, input: '2000', expectedOutput: 'Leap year' },
      { id: 't4', name: '2023', hidden: true, input: '2023', expectedOutput: 'Common year' },
      { id: 't5', name: '2100', hidden: true, input: '2100', expectedOutput: 'Common year' },
      { id: 't6', name: '2400', hidden: true, input: '2400', expectedOutput: 'Leap year' },
      { id: 't7', name: 'year 1', hidden: true, input: '1', expectedOutput: 'Common year' },
    ],
  },

  /* ------------------------------------------------------------------ */
  /* 3. Temperature Table                                                */
  /* ------------------------------------------------------------------ */
  {
    id: 'temperature-conversion',
    title: 'Temperature Table',
    difficulty: 'beginner',
    topics: ['operators', 'conversions', 'io'],
    techniques: ['loops', 'floating-point', 'output formatting'],
    estimatedMinutes: 10,
    xp: 20,
    statement: `Print a Celsius-to-Fahrenheit conversion table for every temperature in a range.

The conversion formula is \`F = C * 9 / 5 + 32\`. Print each Celsius **integer** together with the Fahrenheit value rounded to **one decimal place**:

\`\`\`
0 C = 32.0 F
10 C = 50.0 F
\`\`\`

For the input \`0 20 10\` the table lists 0, 10 and 20 degrees Celsius.`,
    inputFormat:
      'One line with three integers: `start`, `end` and `step`. The table starts at `start` and adds `step` while the value is less than or equal to `end`.',
    outputFormat: 'One line per temperature in the form `<C> C = <F> F`, where `<F>` has exactly one digit after the decimal point.',
    constraints: ['-100 <= start <= end <= 200', '1 <= step <= 50'],
    examples: [
      { input: '0 20 10', output: '0 C = 32.0 F\n10 C = 50.0 F\n20 C = 68.0 F' },
      {
        input: '-40 -40 5',
        output: '-40 C = -40.0 F',
        explanation: '-40 is the point where Celsius and Fahrenheit meet; a single row is printed.',
      },
    ],
    edgeCases: [
      'The range may contain a single value (`start == end`).',
      '`step` may not divide `end - start` exactly: for `0 10 4` print 0, 4 and 8, then stop.',
      'Negative temperatures must keep their minus sign in both columns.',
      'Use floating point for the conversion. `c * 9 / 5` with integers truncates: for 36 it gives 64 instead of 64.8.',
    ],
    starterCode: `#include <iomanip>
#include <iostream>

int main() {
    int start, end, step;
    std::cin >> start >> end >> step;

    // TODO: visit every temperature from start to end and print a correctly formatted row.
    for (int c = start; c < end; c += step) {
        int f = c * 9 / 5 + 32;
        std::cout << c << " C = " << f << " F\\n";
    }
    return 0;
}
`,
    solution: `#include <iomanip>
#include <iostream>

int main() {
    int start, end, step;
    std::cin >> start >> end >> step;

    for (int c = start; c <= end; c += step) {
        double f = c * 9.0 / 5.0 + 32.0;
        std::cout << c << " C = " << std::fixed << std::setprecision(1) << f << " F\\n";
    }
    return 0;
}
`,
    solutionExplanation: `Two details decide whether this passes: the loop boundary and the arithmetic type.

**The loop**

\`for (int c = start; c <= end; c += step)\` uses \`<=\` so that the final temperature \`end\` is included when it lands on the sequence. For \`0 10 4\` it visits 0, 4, 8 and then 12 > 10 stops the loop.

**The arithmetic**

\`c * 9 / 5\` evaluates left to right in \`int\`, so \`36 * 9 / 5\` is \`324 / 5 = 64\`: the fractional part is thrown away. Writing \`9.0\` (a \`double\` literal) converts \`c\` to \`double\` before the multiplication, and the whole expression stays in \`double\`. The alternative is \`static_cast<double>(c)\`.

**Formatting**

\`std::fixed\` switches floating-point output to fixed notation and \`std::setprecision(1)\` then means "one digit after the decimal point". Without \`fixed\`, \`setprecision(1)\` means "one significant digit" and 32.0 would print as \`3e+01\`. Both manipulators stay active for later output until you change them.

**Complexity**

Time: O((end − start) / step + 1) rows; space: O(1).

**Common mistakes**

- \`c < end\` skips the last row.
- \`c * 9 / 5 + 32\` stored in an \`int\` turns 96.8 into 96.
- Using \`setprecision(1)\` without \`fixed\`, which produces scientific notation for larger values.`,
    complexity: { time: 'O((end - start) / step + 1) rows', space: 'O(1)' },
    hints: [
      'Loop from `start` while the value is `<= end`, increasing by `step`. For the value, watch the types: `9 / 5` is integer division.',
      'Make one operand a `double` (write `9.0` and `5.0`, or use `static_cast<double>(c)`). For the output, combine `std::fixed` with `std::setprecision(1)` from `<iomanip>`.',
      '1. Read `start`, `end`, `step`. 2. For `c = start; c <= end; c += step`: compute `f = c * 9.0 / 5.0 + 32.0`. 3. Print `c`, `" C = "`, `f` with one decimal, `" F"`, newline.',
      '```\nfor c = start; c <= end; c += step:\n    f = c * 9.0 / 5.0 + 32.0\n    print c, " C = ", fixed(1, f), " F"\n```',
    ],
    tests: [
      { id: 't1', name: '0 to 20 by 10', input: '0 20 10', expectedOutput: tempTable(0, 20, 10) },
      { id: 't2', name: 'single value at -40', input: '-40 -40 5', expectedOutput: '-40 C = -40.0 F' },
      { id: 't3', name: 'step that does not divide the range', hidden: true, input: '0 10 4', expectedOutput: tempTable(0, 10, 4) },
      { id: 't4', name: 'fractional Fahrenheit', hidden: true, input: '36 37 1', expectedOutput: tempTable(36, 37, 1) },
      { id: 't5', name: 'negative to positive', hidden: true, input: '-50 50 5', expectedOutput: tempTable(-50, 50, 5) },
      { id: 't6', name: 'boiling point only', hidden: true, input: '100 100 50', expectedOutput: '100 C = 212.0 F' },
      { id: 't7', name: 'larger table', hidden: true, input: '-100 200 3', expectedOutput: tempTable(-100, 200, 3) },
    ],
  },

  /* ------------------------------------------------------------------ */
  /* 4. Multiplication Table                                             */
  /* ------------------------------------------------------------------ */
  {
    id: 'multiplication-table',
    title: 'Multiplication Table',
    difficulty: 'beginner',
    topics: ['loop-patterns', 'loops'],
    techniques: ['counting loop', 'formatted output'],
    estimatedMinutes: 6,
    xp: 15,
    statement: `Read an integer \`n\` and print the first \`n\` multiples of \`n\`, one per line, in the form:

\`\`\`
1 x 3 = 3
2 x 3 = 6
3 x 3 = 9
\`\`\`

Each line shows the multiplier (from 1 to \`n\`), the letter \`x\`, the number \`n\`, an equals sign and the product, separated by single spaces.`,
    inputFormat: 'A single line containing the integer `n`.',
    outputFormat: '`n` lines of the form `<i> x <n> = <i*n>` for `i` from 1 to `n`.',
    constraints: ['1 <= n <= 100'],
    examples: [
      { input: '3', output: '1 x 3 = 3\n2 x 3 = 6\n3 x 3 = 9' },
      { input: '1', output: '1 x 1 = 1' },
    ],
    edgeCases: [
      'n = 1 prints a single line.',
      'The first multiplier is 1, not 0 (a table starting at 0 is a different exercise).',
      'Spacing matters: exactly one space around `x` and `=`.',
    ],
    starterCode: `#include <iostream>

int main() {
    int n;
    std::cin >> n;

    // TODO: print the table rows one by one.
    std::cout << n << '\\n';
    return 0;
}
`,
    solution: `#include <iostream>

int main() {
    int n;
    std::cin >> n;

    for (int i = 1; i <= n; ++i) {
        std::cout << i << " x " << n << " = " << i * n << '\\n';
    }
    return 0;
}
`,
    solutionExplanation: `A counting loop from 1 to \`n\` produces every row. On row \`i\` the printed label uses \`i\` and \`n\`, while the result is the product \`i * n\`.

Taking the loop bound as \`i <= n\` gives exactly \`n\` rows, starting at the 1× row. Choosing \`i < n\` gives one row too few. That is a classic off-by-one error.

**Complexity**

Time: O(n). Space: O(1).

**Common mistakes**

- Printing \`n * n\` on every line instead of \`i * n\`.
- Forgetting the newline, which puts the whole table on one line.`,
    complexity: { time: 'O(n)', space: 'O(1)' },
    hints: [
      'You need a loop whose counter takes each value from 1 to `n` once. The counter is the first number on each line.',
      'Inside the loop, print the counter, `" x "`, `n`, `" = "`, the product, and a newline.',
      '1. Read `n`. 2. For `i = 1` to `n`: print `i`, `" x "`, `n`, `" = "`, `i * n`. 3. Print `\\n` after each row.',
      '```\nfor i = 1..n:\n    print i, " x ", n, " = ", i * n, newline\n```',
    ],
    tests: [
      { id: 't1', name: 'n = 3', input: '3', expectedOutput: '1 x 3 = 3\n2 x 3 = 6\n3 x 3 = 9' },
      { id: 't2', name: 'n = 1', input: '1', expectedOutput: '1 x 1 = 1' },
      { id: 't3', name: 'n = 5', hidden: true, input: '5', expectedOutput: lines(5, (i) => `${i + 1} x 5 = ${(i + 1) * 5}`) },
      { id: 't4', name: 'n = 9', hidden: true, input: '9', expectedOutput: lines(9, (i) => `${i + 1} x 9 = ${(i + 1) * 9}`) },
      { id: 't5', name: 'n = 12', hidden: true, input: '12', expectedOutput: lines(12, (i) => `${i + 1} x 12 = ${(i + 1) * 12}`) },
      { id: 't6', name: 'n = 100', hidden: true, input: '100', expectedOutput: lines(100, (i) => `${i + 1} x 100 = ${(i + 1) * 100}`) },
    ],
  },

  /* ------------------------------------------------------------------ */
  /* 5. Sum of Digits                                                    */
  /* ------------------------------------------------------------------ */
  {
    id: 'sum-of-digits',
    title: 'Sum of Digits',
    difficulty: 'easy',
    topics: ['loops', 'conversions'],
    techniques: ['digit extraction', 'while loop'],
    estimatedMinutes: 8,
    xp: 20,
    statement: `Read a non-negative integer \`n\` and print the sum of its decimal digits.

For example, \`12345\` has digit sum \`1 + 2 + 3 + 4 + 5 = 15\`. The number \`0\` has digit sum \`0\`.`,
    inputFormat: 'A single line containing the integer `n`.',
    outputFormat: 'One line with the digit sum.',
    constraints: ['0 <= n <= 2147483647'],
    examples: [
      { input: '12345', output: '15' },
      { input: '0', output: '0', explanation: 'Zero has a single digit, 0, so the sum is 0.' },
    ],
    edgeCases: [
      '`n = 0` must print 0. A loop written as `while (n > 0)` runs zero times and a `sum` initialised to 0 still gives the right answer.',
      'Numbers ending in zeros, such as 1000, must contribute those zeros (sum = 1).',
      'The largest allowed value, 2147483647, has ten digits; the sum (46) fits easily in `int`.',
    ],
    starterCode: `#include <iostream>

int main() {
    long long n;
    std::cin >> n;

    int sum = 0;
    // TODO: add every digit of n to sum.
    sum = static_cast<int>(n % 10);

    std::cout << sum << '\\n';
    return 0;
}
`,
    solution: `#include <iostream>

int main() {
    long long n;
    std::cin >> n;

    int sum = 0;
    while (n > 0) {
        sum += static_cast<int>(n % 10);  // last digit
        n /= 10;                            // remove the last digit
    }

    std::cout << sum << '\\n';
    return 0;
}
`,
    solutionExplanation: `The two operations that peel a number apart are \`% 10\` and \`/ 10\` on an integer.

- \`n % 10\` gives the last decimal digit.
- \`n / 10\` removes the last digit, because integer division truncates towards zero.

Repeat while digits remain. For 12345: take 5 and leave 1234; take 4 and leave 123; take 3 and leave 12; take 2 and leave 1; take 1 and leave 0. The sum is 15 and the loop stops because \`n\` is 0.

**Why \`while (n > 0)\` works for 0**

With \`n = 0\` the loop body never runs. \`sum\` was initialised to 0, which is the correct answer. The loop handles all non-negative values without a special case.

**Complexity**

Time: O(d) where d is the number of digits (at most 10 here, so effectively O(1)). Space: O(1).

**Common mistakes**

- Using floating-point division \`n / 10.0\`, which never reaches 0.
- Forgetting to update \`n\`, which makes the loop run forever.
- Declaring \`sum\` as \`long long\` and reading \`n\` as \`int\`: both work, but be consistent so the \`static_cast\` does not hide anything.`,
    complexity: { time: 'O(d) digits (d <= 10)', space: 'O(1)' },
    hints: [
      'You need to look at one decimal digit at a time. Which two operators split off the last digit and then remove it?',
      '`% 10` gives the last digit; `/ 10` removes it. Keep adding digits to a running sum until no digits are left.',
      '1. Start `sum = 0`. 2. While `n > 0`: add `n % 10` to `sum`; set `n = n / 10`. 3. Print `sum`.',
      '```\nsum = 0\nwhile n > 0:\n    sum = sum + (n % 10)\n    n = n / 10        // integer division\nprint sum\n```',
    ],
    tests: [
      { id: 't1', name: '12345', input: '12345', expectedOutput: '15' },
      { id: 't2', name: 'zero', input: '0', expectedOutput: '0' },
      { id: 't3', name: 'single digit', hidden: true, input: '9', expectedOutput: '9' },
      { id: 't4', name: 'trailing zeros', hidden: true, input: '1000', expectedOutput: '1' },
      { id: 't5', name: 'all nines', hidden: true, input: '999999999', expectedOutput: '81' },
      { id: 't6', name: 'largest int', hidden: true, input: '2147483647', expectedOutput: '46' },
      { id: 't7', name: 'patterned number', hidden: true, input: '505050505', expectedOutput: '25' },
    ],
  },

  /* ------------------------------------------------------------------ */
  /* 6. Reverse an Integer                                               */
  /* ------------------------------------------------------------------ */
  {
    id: 'reverse-integer',
    title: 'Reverse an Integer',
    difficulty: 'easy',
    topics: ['loops', 'operators'],
    techniques: ['digit extraction', 'accumulation'],
    estimatedMinutes: 10,
    xp: 25,
    statement: `Read an integer \`n\` and print its decimal digits in reverse order as an integer.

- The sign is kept: \`-120\` becomes \`-21\`.
- Zeros that end up at the front after reversing disappear: \`1200\` becomes \`21\`.
- \`0\` stays \`0\`.

The reversed value is guaranteed to fit in a 32-bit signed integer for the given constraints.`,
    inputFormat: 'A single line containing the integer `n`.',
    outputFormat: 'One line with the reversed integer (or `-0` avoided: zero prints as `0`).',
    constraints: ['-1000000000 <= n <= 1000000000'],
    examples: [
      { input: '12345', output: '54321' },
      { input: '-120', output: '-21', explanation: 'The digits become 021, which is the number 21; the minus sign is kept.' },
    ],
    edgeCases: [
      'Negative numbers: reverse the digits of the absolute value and restore the sign.',
      'Trailing zeros become leading zeros after reversal and vanish automatically when building the result numerically.',
      '`n = 0` must print `0`, not `-0`.',
      '`1000000000` reverses to `1`.',
    ],
    starterCode: `#include <iostream>

int main() {
    long long n;
    std::cin >> n;

    // TODO: build the reversed number digit by digit.
    // Remember that n may be negative or zero.
    long long reversed = 0;
    reversed = n % 10;

    std::cout << reversed << '\\n';
    return 0;
}
`,
    solution: `#include <iostream>

int main() {
    long long n;
    std::cin >> n;

    bool negative = n < 0;
    long long value = negative ? -n : n;

    long long reversed = 0;
    while (value > 0) {
        reversed = reversed * 10 + value % 10;
        value /= 10;
    }

    std::cout << (negative ? -reversed : reversed) << '\\n';
    return 0;
}
`,
    solutionExplanation: `Build the answer from left to right as you peel digits off the right of the input.

**Building the number**

Each step shifts everything already built one decimal place to the left (\`reversed * 10\`) and appends the next digit (\`+ value % 10\`).

For 12345:

| step | value | digit | reversed |
| --- | --- | --- | --- |
| 1 | 1234 | 5 | 5 |
| 2 | 123 | 4 | 54 |
| 3 | 12 | 3 | 543 |
| 4 | 1 | 2 | 5432 |
| 5 | 0 | 1 | 54321 |

**Handling the sign and zeros**

Work on the absolute value so the loop condition \`value > 0\` is simple. Trailing zeros of the input produce leading zeros in the reversed digit string, but leading zeros are not stored in an integer: 1200 → digits 0, 0, 2, 1 → \`reversed\` goes 0, 0, 2, 21. Finally, restore the minus sign if the input was negative. For \`n = 0\`, \`reversed\` stays 0 and the sign flag is false, so the output is \`0\`.

**Complexity**

Time: O(d) for d digits. Space: O(1).

**Common mistakes**

- Returning early for zero and printing \`-0\` for negative inputs.
- Using \`int\` for the accumulation when the reversed value might overflow. Here the constraints guarantee it fits, but \`long long\` costs nothing and keeps the intermediate \`reversed * 10\` safe.
- Reversing digits of a signed number without separating the sign: \`-123 % 10\` is \`-3\` in C++, so the arithmetic gets confusing.`,
    complexity: { time: 'O(d) digits', space: 'O(1)' },
    hints: [
      'Peel digits from the right with `% 10` and `/ 10`. Instead of storing them, grow an integer so that each new digit is appended on the right.',
      'To append digit `d` to a number `r`, compute `r = r * 10 + d`. Handle the sign separately: reverse the absolute value, then negate if the input was negative.',
      '1. Remember whether `n` is negative and set `value = |n|`. 2. `reversed = 0`. 3. While `value > 0`: `reversed = reversed * 10 + value % 10`; `value /= 10`. 4. Print `reversed` with the original sign.',
      '```\nneg = n < 0\nvalue = abs(n)\nrev = 0\nwhile value > 0:\n    rev = rev * 10 + value % 10\n    value = value / 10\nprint neg ? -rev : rev\n```',
    ],
    tests: [
      { id: 't1', name: '12345', input: '12345', expectedOutput: '54321' },
      { id: 't2', name: '-120', input: '-120', expectedOutput: '-21' },
      { id: 't3', name: 'zero', hidden: true, input: '0', expectedOutput: '0' },
      { id: 't4', name: 'trailing zeros', hidden: true, input: '1200', expectedOutput: '21' },
      { id: 't5', name: 'negative single digit', hidden: true, input: '-7', expectedOutput: '-7' },
      { id: 't6', name: 'power of ten', hidden: true, input: '1000000000', expectedOutput: '1' },
      { id: 't7', name: 'negative power of ten', hidden: true, input: '-1000000000', expectedOutput: '-1' },
    ],
  },

  /* ------------------------------------------------------------------ */
  /* 7. Count Primes                                                     */
  /* ------------------------------------------------------------------ */
  {
    id: 'count-primes',
    title: 'Count Primes',
    difficulty: 'easy',
    topics: ['loops', 'functions'],
    techniques: ['sieve', 'primality'],
    estimatedMinutes: 15,
    xp: 30,
    statement: `A **prime** is an integer greater than 1 whose only positive divisors are 1 and itself. The first primes are 2, 3, 5, 7, 11.

Read an integer \`n\` and print how many primes are less than or equal to \`n\`.

With \`n = 10\` the answer is 4 (2, 3, 5 and 7). \`n\` can be as large as one million, so testing every pair of numbers is too slow: an O(n²) or O(n√n) approach will time out.`,
    inputFormat: 'A single line containing the integer `n`.',
    outputFormat: 'One line with the number of primes `<= n`.',
    constraints: ['1 <= n <= 1000000'],
    examples: [
      { input: '10', output: '4', explanation: 'The primes up to 10 are 2, 3, 5 and 7.' },
      { input: '1', output: '0', explanation: '1 is not prime, and there are no primes below it.' },
    ],
    edgeCases: [
      '`n = 1` and `n = 2`: the answer is 0 and 1.',
      'A sieve loop written as `p * p <= n` with `int p` is fine for n up to one million (p ≤ 1000), but `p * p` can overflow for larger limits; use `1LL * p * p` or `p <= n / p` in general.',
      'Marking composites starting at `p * p` rather than `2 * p` saves work because smaller multiples are already marked.',
    ],
    starterCode: `#include <iostream>
#include <vector>

int main() {
    int n;
    std::cin >> n;

    // TODO: use a sieve to mark composite numbers, then count what is left.
    int count = 0;
    std::cout << count << '\\n';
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

    std::vector<char> isPrime(n + 1, true);
    isPrime[0] = false;
    if (n >= 1) isPrime[1] = false;

    for (int p = 2; 1LL * p * p <= n; ++p) {
        if (!isPrime[p]) continue;
        for (long long multiple = 1LL * p * p; multiple <= n; multiple += p) {
            isPrime[static_cast<std::size_t>(multiple)] = false;
        }
    }

    int count = 0;
    for (int i = 2; i <= n; ++i) {
        if (isPrime[i]) ++count;
    }

    std::cout << count << '\\n';
    return 0;
}
`,
    solutionExplanation: `Use the **Sieve of Eratosthenes**.

**Idea**

Start by assuming every number from 2 to \`n\` is prime. Take the smallest unmarked number \`p\`; it must be prime, because no smaller prime divided it. Cross out every multiple of \`p\` starting from \`p * p\`. Repeat until \`p * p > n\`; any remaining unmarked number is prime.

**Why start at \`p * p\`**

Multiples \`2p, 3p, ..., (p-1)p\` have a factor smaller than \`p\`, so an earlier prime already crossed them out. Starting at \`p * p\` avoids repeated work.

**Why the outer loop stops at \`p * p > n\`**

If \`p * p > n\`, then every composite number up to \`n\` has a prime factor smaller than \`p\` and has already been crossed out. Because floating-point \`sqrt\` can round unpredictably, the integer test \`p * p <= n\` (written with \`long long\` to avoid overflow) is the safe form.

**Complexity**

Time: O(n log log n), from the harmonic sum over primes. Space: O(n) for the sieve.

Trial division per number would cost O(n√n), around 10⁹ operations for n = 10⁶, and would time out.

**Common mistakes**

- Forgetting to mark 0 and 1 as not prime.
- Using \`std::vector<bool>\`, which is a packed bit proxy type: it works here, but \`std::vector<char>\` avoids surprises when passing elements by reference.
- Counting 2 as composite by starting the sieve at 4 and forgetting it.`,
    complexity: { time: 'O(n log log n)', space: 'O(n)' },
    hints: [
      'You need primality for every number up to `n` at once. Instead of testing each number separately, mark all multiples of each prime as composite.',
      'Use a boolean array of size `n + 1`, initially "prime". For every `p` from 2 while `p * p <= n` and `p` is still marked prime, mark `p*p, p*p + p, ...` as composite. Then count the marks that remain.',
      '1. Create `isPrime` filled with `true`; set indices 0 and 1 to `false`. 2. For `p = 2; 1LL*p*p <= n; ++p`: if `isPrime[p]`, mark every multiple from `p*p` step `p` as `false`. 3. Count `true` entries from 2 to `n` and print.',
      '```\nisPrime[0..n] = true\nisPrime[0] = isPrime[1] = false\nfor p = 2 while p*p <= n:\n    if isPrime[p]:\n        for m = p*p; m <= n; m += p:\n            isPrime[m] = false\ncount = number of true entries in isPrime[2..n]\n```',
    ],
    tests: [
      { id: 't1', name: 'n = 10', input: '10', expectedOutput: '4' },
      { id: 't2', name: 'n = 1', input: '1', expectedOutput: '0' },
      { id: 't3', name: 'n = 2', hidden: true, input: '2', expectedOutput: '1' },
      { id: 't4', name: 'n = 100', hidden: true, input: '100', expectedOutput: '25' },
      { id: 't5', name: 'n = 1000', hidden: true, input: '1000', expectedOutput: '168' },
      { id: 't6', name: 'n = 100000', hidden: true, input: '100000', expectedOutput: '9592' },
      { id: 't7', name: 'n = 1000000', hidden: true, input: '1000000', expectedOutput: '78498' },
    ],
  },

  /* ------------------------------------------------------------------ */
  /* 8. GCD and LCM                                                      */
  /* ------------------------------------------------------------------ */
  {
    id: 'gcd-lcm',
    title: 'GCD and LCM',
    difficulty: 'easy',
    topics: ['functions', 'loops'],
    techniques: ['euclidean algorithm', 'math'],
    estimatedMinutes: 12,
    xp: 25,
    statement: `The **greatest common divisor** (GCD) of two positive integers is the largest integer that divides both. The **least common multiple** (LCM) is the smallest positive integer that both divide.

Read two integers \`a\` and \`b\` and print their GCD and LCM separated by a space. For 12 and 18 the GCD is 6 and the LCM is 36. Note that \`12 * 18 = 6 * 36\`.

Both inputs can be close to one billion, so testing candidate divisors one by one is far too slow. Look for a method that shrinks the numbers quickly.`,
    inputFormat: 'One line with two positive integers `a` and `b`.',
    outputFormat: 'One line with `gcd` and `lcm`, separated by a single space.',
    constraints: [
      '1 <= a, b <= 1000000000',
      'The LCM can be as large as 10^18 and fits in a 64-bit signed integer; `int` overflows.',
    ],
    examples: [
      { input: '12 18', output: '6 36', explanation: '6 divides both 12 and 18; 36 is the smallest number divisible by both.' },
      { input: '7 13', output: '1 91', explanation: '7 and 13 are coprime, so the GCD is 1 and the LCM is their product.' },
    ],
    edgeCases: [
      'a = b: both the GCD and the LCM equal that number.',
      'Coprime inputs (for example 7 and 13): the GCD is 1 and the LCM is `a * b`.',
      'Large coprime inputs near 10^9: the LCM approaches 10^18, so use `long long`.',
      'One number divides the other: the GCD is the smaller number and the LCM is the larger one.',
    ],
    starterCode: `#include <iostream>

long long gcd(long long a, long long b) {
    // TODO: compute the greatest common divisor without trying every divisor.
    return 1;
}

int main() {
    long long a, b;
    std::cin >> a >> b;

    long long g = gcd(a, b);
    // TODO: compute the LCM from g and print both values.
    std::cout << g << ' ' << 0 << '\\n';
    return 0;
}
`,
    solution: `#include <iostream>

long long gcd(long long a, long long b) {
    while (b != 0) {
        long long r = a % b;
        a = b;
        b = r;
    }
    return a;
}

int main() {
    long long a, b;
    std::cin >> a >> b;

    long long g = gcd(a, b);
    long long lcm = (a / g) * b;  // divide first to keep intermediate values small
    std::cout << g << ' ' << lcm << '\\n';
    return 0;
}
`,
    solutionExplanation: `Use **Euclid's algorithm**.

**The key fact**

For positive \`a\` and \`b\`, \`gcd(a, b) = gcd(b, a % b)\`. Any common divisor of \`a\` and \`b\` also divides \`a % b\`, because \`a % b = a - q * b\`. And any common divisor of \`b\` and \`a % b\` divides \`a = q * b + (a % b)\`. So the set of common divisors never changes while the numbers shrink quickly.

**Algorithm**

Repeat \`(a, b) <- (b, a % b)\` while \`b != 0\`. When \`b\` becomes 0, \`a\` is the GCD. For 12 and 18: (12, 18) → (18, 12) → (12, 6) → (6, 0); the GCD is 6. The loop also handles \`a = b\`: (a, a) → (a, 0).

**Getting the LCM**

The product \`a * b\` counts each common factor twice, so \`lcm(a, b) = a / gcd(a, b) * b\`. Doing the division first keeps the intermediate product as small as possible. Here the inputs are at most 10^9, so the LCM is at most 10^18 and needs \`long long\`.

**Complexity**

Time: O(log(min(a, b))). Every two steps at least halve the smaller number. Space: O(1). Trying every candidate divisor would take up to 10^9 steps.

**Common mistakes**

- Returning \`b\` instead of \`a\` after the loop; the answer is in \`a\` when \`b\` reaches 0.
- Computing the LCM in \`int\`: for two numbers near 10^9 the product overflows.
- Subtracting instead of taking the remainder: slow when one number is tiny (for example 1 and 10^9).

**In modern C++**

\`<numeric>\` provides \`std::gcd\` and \`std::lcm\` (C++17). Use them in production code. Writing the algorithm yourself is still expected in interviews and assessments, because it shows you understand why it works.`,
    complexity: { time: 'O(log(min(a, b)))', space: 'O(1)' },
    hints: [
      'If one number divides the other, the answer is the smaller one. For general inputs, you want to replace the pair with a smaller pair that has the **same** common divisors.',
      "Euclid's observation: a common divisor of `a` and `b` is also a divisor of `a % b`. Replace `(a, b)` with `(b, a % b)` and repeat until the second number is 0.",
      '1. While `b != 0`: `r = a % b; a = b; b = r`. 2. The GCD is `a`. 3. Compute `lcm = (a / gcd) * b` from the original values in `long long`, and print both.',
      '```\ngcd(a, b):\n    while b != 0:\n        r = a % b\n        a = b\n        b = r\n    return a\n\ng = gcd(a, b)\nlcm = (a / g) * b\nprint g, lcm\n```',
    ],
    tests: [
      { id: 't1', name: '12 and 18', input: '12 18', expectedOutput: '6 36' },
      { id: 't2', name: 'coprime pair', input: '7 13', expectedOutput: '1 91' },
      { id: 't3', name: 'equal numbers', hidden: true, input: '999999937 999999937', expectedOutput: '999999937 999999937' },
      { id: 't4', name: 'one divides the other', hidden: true, input: '1 1000000000', expectedOutput: '1 1000000000' },
      { id: 't5', name: 'shared factors', hidden: true, input: '1071 462', expectedOutput: '21 23562' },
      { id: 't6', name: 'large coprime pair', hidden: true, input: '999999999 1000000000', expectedOutput: '1 999999999000000000' },
      { id: 't7', name: 'powers of two', hidden: true, input: '536870912 1073741824', expectedOutput: '536870912 1073741824' },
    ],
  },

  /* ------------------------------------------------------------------ */
  /* 9. Collatz Steps                                                    */
  /* ------------------------------------------------------------------ */
  {
    id: 'collatz-steps',
    title: 'Collatz Steps',
    difficulty: 'easy',
    topics: ['loops'],
    techniques: ['simulation', 'while loop'],
    estimatedMinutes: 8,
    xp: 20,
    statement: `Start with a positive integer \`n\` and repeat this rule until the value reaches 1:

- If the value is even, replace it with half of it.
- If the value is odd, replace it with \`3 * value + 1\`.

Print how many steps it takes to reach 1. For \`n = 6\`: 6 → 3 → 10 → 5 → 16 → 8 → 4 → 2 → 1, which is **8** steps. For \`n = 1\` the answer is **0** because the value is already 1.`,
    inputFormat: 'A single line containing the integer `n`.',
    outputFormat: 'One line with the number of steps needed to reach 1.',
    constraints: [
      '1 <= n <= 1000000',
      'Intermediate values can exceed the 32-bit `int` range (for n = 837799 the peak is 2974984576), so store `n` in `long long`.',
    ],
    examples: [
      { input: '6', output: '8', explanation: '6 → 3 → 10 → 5 → 16 → 8 → 4 → 2 → 1: eight transformations.' },
      { input: '1', output: '0', explanation: 'The starting value is already 1, so no step is needed.' },
    ],
    edgeCases: [
      'n = 1 takes 0 steps; count transformations, not visited values.',
      'n = 2 takes 1 step.',
      'Small inputs can grow far above their start: 27 takes 111 steps, and 837799 peaks above 2^31 − 1.',
      'Use `if / else`, not two separate `if` statements (see the explanation).',
    ],
    starterCode: `#include <iostream>

int main() {
    long long n;
    std::cin >> n;

    int steps = 0;
    // TODO: apply the Collatz rule until n is 1, counting each update.

    std::cout << steps << '\\n';
    return 0;
}
`,
    solution: `#include <iostream>

int main() {
    long long n;
    std::cin >> n;

    int steps = 0;
    while (n != 1) {
        if (n % 2 == 0) {
            n /= 2;
        } else {
            n = 3 * n + 1;
        }
        ++steps;
    }

    std::cout << steps << '\\n';
    return 0;
}
`,
    solutionExplanation: `Simulate the process directly: one loop iteration is one step.

- Loop condition \`n != 1\` stops as soon as the target is reached, so \`n = 1\` performs zero iterations and prints 0.
- An \`if / else\` applies exactly one rule per iteration.

**Why \`long long\`**

The value often climbs far above its starting point. \`n = 27\` reaches 9232, and \`n = 837799\` reaches 2 974 984 576, which is larger than the largest 32-bit signed integer (2 147 483 647). If \`n\` were an \`int\`, that addition would overflow. The program then counts a wrong (or endless) path instead of the right one.

**Complexity**

Time: O(steps), where steps is the length of the sequence. Proving that every start reaches 1 is the open Collatz conjecture; for n ≤ 10^6 the count stays under a few hundred. Space: O(1).

**Common mistakes**

- Writing two separate \`if\` statements:

\`\`\`cpp
if (n % 2 == 0) n = n / 2;
if (n % 2 == 1) n = 3 * n + 1;   // fires in the same iteration if n / 2 is odd
\`\`\`

  For \`n = 6\` the first \`if\` sets \`n = 3\`, which is odd, so the second \`if\` fires **in the same iteration** and sets \`n = 10\`. Two transformations happen, but the counter only increases once. Use \`if / else\`.
- Counting visited values instead of steps: that gives 1 for \`n = 1\`.
- Using \`int\` and overflowing on large peaks.`,
    complexity: { time: 'O(steps)', space: 'O(1)' },
    hints: [
      'The two rules are given. Decide when the process stops and what exactly you are counting.',
      'Repeat while the value is not 1. Apply exactly one rule per iteration, then add 1 to a counter.',
      '1. Read `n` into a `long long`, set `steps = 0`. 2. While `n != 1`: if `n` is even set `n = n / 2`, otherwise set `n = 3 * n + 1`; then `++steps`. 3. Print `steps`.',
      '```\nsteps = 0\nwhile n != 1:\n    if n % 2 == 0: n = n / 2\n    else:          n = 3 * n + 1\n    steps = steps + 1\nprint steps\n```',
    ],
    tests: [
      { id: 't1', name: 'n = 6', input: '6', expectedOutput: '8' },
      { id: 't2', name: 'n = 1', input: '1', expectedOutput: '0' },
      { id: 't3', name: 'n = 2', hidden: true, input: '2', expectedOutput: '1' },
      { id: 't4', name: 'n = 27', hidden: true, input: '27', expectedOutput: '111' },
      { id: 't5', name: 'n = 100', hidden: true, input: '100', expectedOutput: '25' },
      { id: 't6', name: 'n = 97', hidden: true, input: '97', expectedOutput: '118' },
      { id: 't7', name: 'record peak below one million', hidden: true, input: '837799', expectedOutput: '524' },
    ],
  },

  /* ------------------------------------------------------------------ */
  /* 10. Palindrome Number                                               */
  /* ------------------------------------------------------------------ */
  {
    id: 'is-palindrome-number',
    title: 'Palindrome Number',
    difficulty: 'easy',
    topics: ['loops', 'conversions'],
    techniques: ['digit extraction', 'two pointers'],
    estimatedMinutes: 10,
    xp: 20,
    statement: `A number is a **palindrome** when it reads the same forwards and backwards. Read an integer \`n\` and print \`true\` if it is a palindrome in base 10, otherwise \`false\`.

Negative numbers are never palindromes. For example, 121 is a palindrome, while -121 and 10 are not.`,
    inputFormat: 'A single line containing the integer `n`.',
    outputFormat: 'One line: `true` or `false`.',
    constraints: ['-1000000000 <= n <= 1000000000'],
    examples: [
      { input: '121', output: 'true' },
      { input: '-121', output: 'false', explanation: 'The minus sign breaks the symmetry: read backwards, -121 is 121-.' },
    ],
    edgeCases: [
      '0 is a palindrome.',
      'Every negative number prints `false`. Do not just reverse its absolute value.',
      'A positive number ending in 0, such as 10, is never a palindrome, because a palindrome cannot start with 0.',
      'Single-digit numbers are always palindromes.',
    ],
    starterCode: `#include <iostream>

int main() {
    long long n;
    std::cin >> n;

    // TODO: this only compares the first and last digit. Handle the whole number,
    // including zero and negative inputs.
    bool palindrome = (n % 10 == n / 10 % 10);

    std::cout << (palindrome ? "true" : "false") << '\\n';
    return 0;
}
`,
    solution: `#include <iostream>

int main() {
    long long n;
    std::cin >> n;

    if (n < 0) {
        std::cout << "false\\n";
        return 0;
    }

    long long original = n;
    long long reversed = 0;
    while (n > 0) {
        reversed = reversed * 10 + n % 10;
        n /= 10;
    }

    std::cout << (reversed == original ? "true" : "false") << '\\n';
    return 0;
}
`,
    solutionExplanation: `A number equals its own reverse exactly when it is a palindrome, so the simplest approach is to reverse the digits and compare.

**Steps**

1. If \`n < 0\`, print \`false\` and stop.
2. Save \`original = n\`, because the loop destroys \`n\`.
3. Reverse the digits into \`reversed\` using \`reversed = reversed * 10 + n % 10\` and \`n /= 10\`.
4. Print \`true\` when \`reversed == original\`.

For 121 the loop builds 1, then 12, then 121. For \`n = 0\` the loop does not run and \`reversed\` stays 0, which equals \`original\`, so 0 is correctly reported as a palindrome. For 10 the reversed value is 1, which differs from 10.

**Why negate early**

Reversing the absolute value of -121 gives 121, which differs from -121, so the answer is false either way, but returning early states the rule clearly and avoids sign surprises with \`%\` on negative numbers (\`-121 % 10\` is \`-1\` in C++).

**Complexity**

Time: O(d) for d digits (at most 10 here). Space: O(1).

**Alternative**

Convert to \`std::string\` and compare it with its reverse. That is shorter to write and costs O(d) extra memory, which is irrelevant for a number but matters if you process huge inputs.

**Common mistakes**

- Reversing \`n\` and then comparing \`n == reversed\`: \`n\` is 0 after the loop, so only 0 passes.
- Treating -121 as a palindrome by ignoring the minus sign.
- Reversing into an \`int\` when the input range is larger than 10^9: the reversed value can overflow. \`long long\` avoids that.`,
    complexity: { time: 'O(d) digits', space: 'O(1)' },
    hints: [
      'A number is a palindrome if it is equal to its own reverse. How can you reverse an integer using `% 10` and `/ 10`?',
      'Reject negatives first. Copy the value, reverse the copy into a new variable, and compare the two at the end.',
      '1. If `n < 0`, print `false`. 2. `original = n`, `reversed = 0`. 3. While `n > 0`: `reversed = reversed * 10 + n % 10`; `n /= 10`. 4. Print `reversed == original`.',
      '```\nif n < 0: print false; stop\noriginal = n\nrev = 0\nwhile n > 0:\n    rev = rev * 10 + n % 10\n    n = n / 10\nprint rev == original\n```',
    ],
    tests: [
      { id: 't1', name: '121', input: '121', expectedOutput: 'true' },
      { id: 't2', name: '-121', input: '-121', expectedOutput: 'false' },
      { id: 't3', name: 'zero', hidden: true, input: '0', expectedOutput: 'true' },
      { id: 't4', name: 'trailing zero', hidden: true, input: '10', expectedOutput: 'false' },
      { id: 't5', name: 'five digits', hidden: true, input: '12321', expectedOutput: 'true' },
      { id: 't6', name: 'non-palindrome', hidden: true, input: '123456789', expectedOutput: 'false' },
      { id: 't7', name: 'all nines', hidden: true, input: '999999999', expectedOutput: 'true' },
    ],
  },

  /* ------------------------------------------------------------------ */
  /* 11. Second Largest                                                  */
  /* ------------------------------------------------------------------ */
  {
    id: 'second-largest',
    title: 'Second Largest Value',
    difficulty: 'easy',
    topics: ['arrays', 'edge-cases'],
    techniques: ['single pass', 'running maxima'],
    estimatedMinutes: 12,
    xp: 25,
    statement: `Read \`n\` integers and find the **second largest distinct** value.

Distinct means the value must be strictly smaller than the largest. For the list \`3 1 4 1 5\` the largest value is 5 and the second largest is 4. Duplicates of the maximum do not count: for \`7 7 7\` there is no second largest value, so print \`NONE\`.

Values can be negative. Do not assume the answer is positive, and do not assume the list is sorted.`,
    inputFormat: 'The first line contains the integer `n`. The second line contains `n` integers separated by single spaces.',
    outputFormat: 'One line with the second largest distinct value, or `NONE` if every value is equal.',
    constraints: ['2 <= n <= 100000', '-1000000000 <= value <= 1000000000'],
    examples: [
      { input: '5\n3 1 4 1 5', output: '4', explanation: 'Sorted descending the distinct values are 5, 4, 3, 1; the second is 4.' },
      { input: '3\n7 7 7', output: 'NONE', explanation: 'Every value equals the maximum, so no second largest distinct value exists.' },
    ],
    edgeCases: [
      'All values equal: print `NONE`.',
      'The maximum appears several times, for example `2 9 5 9`: the answer is 5, not 9.',
      'All values are negative: the answer must still be found (a running maximum initialised to 0 fails).',
      'The second largest value appears before the largest one.',
      'The second largest value can be the smallest possible value, -1000000000, so use a sentinel below it.',
    ],
    starterCode: `#include <climits>
#include <iostream>

int main() {
    int n;
    std::cin >> n;

    long long largest = LLONG_MIN;
    for (int i = 0; i < n; ++i) {
        long long x;
        std::cin >> x;
        if (x > largest) largest = x;
    }

    // TODO: also track the second largest DISTINCT value and print it (or NONE).
    std::cout << largest << '\\n';
    return 0;
}
`,
    solution: `#include <climits>
#include <iostream>

int main() {
    std::ios::sync_with_stdio(false);
    std::cin.tie(nullptr);

    int n;
    std::cin >> n;

    long long largest = LLONG_MIN;
    long long second = LLONG_MIN;

    for (int i = 0; i < n; ++i) {
        long long x;
        std::cin >> x;
        if (x > largest) {
            second = largest;  // the old maximum becomes the best candidate for second place
            largest = x;
        } else if (x < largest && x > second) {
            second = x;
        }
    }

    if (second == LLONG_MIN) {
        std::cout << "NONE\\n";
    } else {
        std::cout << second << '\\n';
    }
    return 0;
}
`,
    solutionExplanation: `Track the two best distinct values in a single pass.

**Invariant**

After reading each value, \`largest\` is the biggest value seen so far and \`second\` is the biggest value seen so far that is strictly smaller than \`largest\` (or the sentinel if none exists).

For each new value \`x\`:

1. If \`x > largest\`: the old \`largest\` becomes the new \`second\`, and \`x\` becomes the new \`largest\`.
2. Else if \`x < largest && x > second\`: \`x\` is a new candidate for second place.
3. Otherwise (\`x == largest\`, or \`x <= second\`): ignore \`x\`.

Tracing \`2 9 5 9\`: \`largest\` becomes 2; then 9 (\`second = 2\`); then 5 (\`second = 5\`); then the final 9 is equal to \`largest\` and ignored. Answer: 5.

**The sentinel**

\`LLONG_MIN\` is below every allowed input value, so if \`second\` is still \`LLONG_MIN\` at the end, no second distinct value was found and we print \`NONE\`. Initialising \`second\` to 0 would break negative-only lists such as \`-5 -2\` (it would report 0, which is not even in the list).

**Complexity**

Time: O(n). One pass, each value handled once. Space: O(1).

Sorting first would take O(n log n) time and then you would still need to skip duplicates of the maximum. The single pass is simpler and faster.

**Common mistakes**

- Using only \`x > second\` in the \`else if\` without \`x < largest\`: a repeated maximum then overwrites \`second\` with the maximum itself.
- Updating \`second = x\` before \`largest = x\` in the first branch: that loses the old maximum. Save \`second = largest\` first.
- Forgetting the all-equal case.`,
    complexity: { time: 'O(n)', space: 'O(1)' },
    hints: [
      'Sorting works but costs O(n log n) and you would still need to skip duplicates of the maximum. Try to find the answer in one pass with two running values.',
      'Keep `largest` and `second` as you read. When a new value beats `largest`, the old `largest` becomes the new `second`. A value between the two becomes the new `second`.',
      '1. Initialise `largest` and `second` to a sentinel below every possible input. 2. For each `x`: if `x > largest`, set `second = largest` then `largest = x`; else if `x < largest` and `x > second`, set `second = x`. 3. If `second` is still the sentinel print `NONE`, else print `second`.',
      '```\nlargest = second = -infinity\nfor each x:\n    if x > largest:        second = largest; largest = x\n    else if x < largest and x > second: second = x\nprint second == -infinity ? "NONE" : second\n```',
    ],
    tests: [
      { id: 't1', name: 'mixed positives', input: '5\n3 1 4 1 5', expectedOutput: '4' },
      { id: 't2', name: 'all equal', input: '3\n7 7 7', expectedOutput: 'NONE' },
      { id: 't3', name: 'two negative values', hidden: true, input: '2\n-5 -2', expectedOutput: '-5' },
      { id: 't4', name: 'duplicate maximum', hidden: true, input: '4\n2 9 5 9', expectedOutput: '5' },
      { id: 't5', name: 'strictly decreasing', hidden: true, input: '6\n10 9 8 7 6 5', expectedOutput: '9' },
      { id: 't6', name: 'extreme values', hidden: true, input: '2\n1000000000 -1000000000', expectedOutput: '-1000000000' },
      {
        id: 't7',
        name: 'large list',
        hidden: true,
        input: '100000\n' + Array.from({ length: 100000 }, (_, i) => 1 + (i % 50000)).join(' '),
        expectedOutput: '49999',
      },
    ],
  },

  /* ------------------------------------------------------------------ */
  /* 12. Reverse an Array                                                */
  /* ------------------------------------------------------------------ */
  {
    id: 'reverse-array',
    title: 'Reverse an Array',
    difficulty: 'beginner',
    topics: ['arrays'],
    techniques: ['indexing', 'backward traversal'],
    estimatedMinutes: 6,
    xp: 15,
    statement: `Read \`n\` integers and print them in reverse order on a single line, separated by single spaces.

For the list \`1 2 3 4 5\` the output is \`5 4 3 2 1\`. Store the values first, then walk them backwards.`,
    inputFormat: 'The first line contains the integer `n`. The second line contains `n` integers separated by single spaces.',
    outputFormat: 'One line with the `n` integers in reverse order, separated by single spaces.',
    constraints: ['1 <= n <= 100000', '-1000000000 <= value <= 1000000000'],
    examples: [
      { input: '5\n1 2 3 4 5', output: '5 4 3 2 1' },
      { input: '1\n42', output: '42', explanation: 'A single element reverses to itself.' },
    ],
    edgeCases: [
      'A single element prints unchanged.',
      'Duplicate values stay duplicated and keep their relative reversed positions.',
      'Negative numbers must keep their sign.',
      'Do not print a space **before** the first value or an extra separator between values; a trailing space is tolerated by the checker but clean output is better.',
    ],
    starterCode: `#include <iostream>
#include <vector>

int main() {
    int n;
    std::cin >> n;

    std::vector<long long> values(n);
    for (long long &x : values) std::cin >> x;

    // TODO: print the values in reverse order, separated by single spaces.
    for (int i = 0; i < n; ++i) {
        if (i > 0) std::cout << ' ';
        std::cout << values[static_cast<std::size_t>(i)];
    }
    std::cout << '\\n';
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

    std::vector<long long> values(n);
    for (long long &x : values) std::cin >> x;

    for (int i = n - 1; i >= 0; --i) {
        if (i != n - 1) std::cout << ' ';
        std::cout << values[static_cast<std::size_t>(i)];
    }
    std::cout << '\\n';
    return 0;
}
`,
    solutionExplanation: `Read all values, then print them from the last index down to 0.

**The loop**

\`for (int i = n - 1; i >= 0; --i)\` starts at the last valid index and stops after index 0. The counter is a signed \`int\`, so \`i--\` from 0 gives -1 and the condition \`i >= 0\` ends the loop.

**Separators**

There are \`n - 1\` separators between \`n\` values. Printing a space before every value except the first one printed (here \`i == n - 1\`) gives clean output.

**Alternative**

Reverse the range in place with two pointers (swap \`values[l]\` and \`values[r]\` while \`l < r\`), then print forwards. Both versions take O(n) time. The in-place version avoids a second loop over the data and is useful when you must actually change the array rather than just display it. C++ also has \`std::reverse(values.begin(), values.end())\` from \`<algorithm>\`.

**Complexity**

Time: O(n). Space: O(n) for the stored input (O(1) extra beyond it).

**Common mistakes**

- Writing \`for (int i = values.size() - 1; i >= 0; --i)\`: \`size()\` is unsigned, so \`size() - 1\` for an empty vector wraps to a huge number. Using \`int n\` avoids this.
- Starting at \`n\` (out of range) or stopping at \`i > 0\` (drops the first element).
- Printing a space after every value including the last; harmless for this checker, but many graders are strict.`,
    complexity: { time: 'O(n)', space: 'O(n)' },
    hints: [
      'You cannot print in reverse while reading unless you store the values first. Which container should hold them?',
      'Read everything into a `std::vector`, then loop with the index starting at the last position and decreasing to 0.',
      '1. Read `n`, then `n` values into a vector. 2. For `i = n - 1` down to `0`: print a space unless this is the first printed value, then print `values[i]`. 3. Print a newline.',
      '```\nread values[0..n-1]\nfirst = true\nfor i = n-1 down to 0:\n    if not first: print " "\n    print values[i]\n    first = false\nprint newline\n```',
    ],
    tests: [
      { id: 't1', name: 'five values', input: '5\n1 2 3 4 5', expectedOutput: '5 4 3 2 1' },
      { id: 't2', name: 'single value', input: '1\n42', expectedOutput: '42' },
      { id: 't3', name: 'duplicates and negatives', hidden: true, input: '6\n-1 0 7 -3 2 2', expectedOutput: '2 2 -3 7 0 -1' },
      { id: 't4', name: 'multiples of ten', hidden: true, input: '4\n10 20 30 40', expectedOutput: '40 30 20 10' },
      { id: 't5', name: 'grouped duplicates', hidden: true, input: '8\n5 5 5 1 1 9 9 9', expectedOutput: '9 9 9 1 1 5 5 5' },
      { id: 't6', name: 'extreme values', hidden: true, input: '2\n-1000000000 1000000000', expectedOutput: '1000000000 -1000000000' },
      {
        id: 't7',
        name: 'large array',
        hidden: true,
        input: '20000\n' + Array.from({ length: 20000 }, (_, i) => (i % 1000) + 1).join(' '),
        expectedOutput: Array.from({ length: 20000 }, (_, i) => ((19999 - i) % 1000) + 1).join(' '),
      },
    ],
  },

  /* ------------------------------------------------------------------ */
  /* 13. Rotate Array Right                                              */
  /* ------------------------------------------------------------------ */
  {
    id: 'rotate-array-right',
    title: 'Rotate Array Right',
    difficulty: 'intermediate',
    topics: ['arrays', 'vectors'],
    techniques: ['index arithmetic', 'modulo'],
    estimatedMinutes: 15,
    xp: 35,
    statement: `Read an array of \`n\` integers and rotate it to the **right** by \`k\` positions, then print the result.

Rotating right by one moves the last element to the front: \`[1, 2, 3, 4, 5]\` rotated by 1 becomes \`[5, 1, 2, 3, 4]\`. Rotating by \`n\` positions returns the original array, so only the remainder \`k % n\` matters. With \`k = 2\` the example becomes \`4 5 1 2 3\`. \`k\` can be much larger than \`n\`.`,
    inputFormat: 'The first line contains the integers `n` and `k`. The second line contains `n` integers separated by single spaces.',
    outputFormat: 'One line with the rotated array, separated by single spaces.',
    constraints: ['1 <= n <= 100000', '0 <= k <= 1000000000', '-1000000000 <= value <= 1000000000'],
    examples: [
      { input: '5 2\n1 2 3 4 5', output: '4 5 1 2 3' },
      { input: '5 7\n1 2 3 4 5', output: '4 5 1 2 3', explanation: '7 % 5 = 2, so this is the same rotation as k = 2.' },
    ],
    edgeCases: [
      'k = 0: the array is unchanged.',
      'k is a multiple of n: the array is unchanged.',
      'n = 1: any rotation leaves the single element in place.',
      'k is huge (up to 10^9): reduce it with `k % n` before using it as an index.',
      'k = n - 1 rotates left by one: the output starts at the second element and ends with the first.',
    ],
    starterCode: `#include <iostream>
#include <vector>

int main() {
    int n;
    long long k;
    std::cin >> n >> k;

    std::vector<long long> values(n);
    for (long long &x : values) std::cin >> x;

    // TODO: rotate right by k (remember k may be larger than n) instead of printing the input.
    for (int i = 0; i < n; ++i) {
        if (i > 0) std::cout << ' ';
        std::cout << values[static_cast<std::size_t>(i)];
    }
    std::cout << '\\n';
    return 0;
}
`,
    solution: `#include <iostream>
#include <vector>

int main() {
    std::ios::sync_with_stdio(false);
    std::cin.tie(nullptr);

    int n;
    long long k;
    std::cin >> n >> k;

    std::vector<long long> values(n);
    for (long long &x : values) std::cin >> x;

    int shift = static_cast<int>(k % n);
    for (int i = 0; i < n; ++i) {
        int source = (i + n - shift) % n;  // never negative
        if (i > 0) std::cout << ' ';
        std::cout << values[static_cast<std::size_t>(source)];
    }
    std::cout << '\\n';
    return 0;
}
`,
    solutionExplanation: `Instead of moving elements, work out which original element belongs at each output position.

**Reduce k first**

Every \`n\` shifts bring the array back to its start, so rotating by \`k\` is the same as rotating by \`shift = k % n\`. This also keeps \`shift\` small enough to use as an index. Use \`long long\` for \`k\` because it can be 10^9, which fits in \`int\`, but the habit avoids trouble when limits grow.

**Where does each output element come from?**

After rotating right by \`shift\`, the element that was at index \`source\` lands at index \`(source + shift) % n\`. Solving for \`source\` gives \`source = (i - shift) mod n\`, which we write as \`(i + n - shift) % n\` so the value is never negative.

For \`n = 5\`, \`shift = 2\`: output 0 reads index (0 + 5 - 2) % 5 = 3 → 4; output 1 reads 4 → 5; output 2 reads 0 → 1; and so on, giving \`4 5 1 2 3\`.

**Alternative: reverse three times in place**

To rotate in place with O(1) extra space: reverse the whole array, reverse the first \`shift\` elements, then reverse the rest. For \`[1 2 3 4 5]\` with shift 2: reverse all → \`[5 4 3 2 1]\`, reverse first 2 → \`[4 5 3 2 1]\`, reverse last 3 → \`[4 5 1 2 3]\`. Use it when memory is tight or the array must physically change.

**Complexity**

Time: O(n). One pass. Space: O(n) for the stored input; the direct-print version needs O(1) extra memory, the in-place reversal O(1) as well.

**Common mistakes**

- Using \`k\` directly in the index when \`k > n\`, which reads out of range.
- Writing \`(i - shift) % n\`: in C++ a negative remainder stays negative (\`(0 - 2) % 5 == -2\`), so the index is invalid. Add \`n\` before taking the remainder.
- Rotating left (moving elements toward lower indices) instead of right. Read the example again if the output looks mirrored.`,
    complexity: { time: 'O(n)', space: 'O(n)' },
    hints: [
      'You do not have to move anything. For each output position, ask: which original index ends up here after shifting right by `k`?',
      'First reduce `k` with `k % n`, because every `n` shifts is a full turn. Then the element that was at index `source` moves to `(source + shift) % n`; solve that for the source index of output position `i`.',
      '1. Read `n`, `k`, and the array. 2. `shift = k % n`. 3. For `i = 0` to `n - 1`: `source = (i + n - shift) % n`; print `values[source]` with spaces between values.',
      '```\nshift = k % n\nfor i = 0..n-1:\n    source = (i + n - shift) % n\n    print values[source]\n```',
    ],
    tests: [
      { id: 't1', name: 'rotate by 2', input: '5 2\n1 2 3 4 5', expectedOutput: '4 5 1 2 3' },
      { id: 't2', name: 'k larger than n', input: '5 7\n1 2 3 4 5', expectedOutput: '4 5 1 2 3' },
      { id: 't3', name: 'no rotation', hidden: true, input: '4 0\n1 2 3 4', expectedOutput: '1 2 3 4' },
      { id: 't4', name: 'single element with huge k', hidden: true, input: '1 1000000000\n42', expectedOutput: '42' },
      { id: 't5', name: 'rotate by half', hidden: true, input: '6 3\n1 2 3 4 5 6', expectedOutput: '4 5 6 1 2 3' },
      { id: 't6', name: 'k equals n', hidden: true, input: '6 6\n1 2 3 4 5 6', expectedOutput: '1 2 3 4 5 6' },
      {
        id: 't7',
        name: 'large array rotated left by one',
        hidden: true,
        input: '20000 19999\n' + Array.from({ length: 20000 }, (_, i) => i + 1).join(' '),
        expectedOutput: Array.from({ length: 20000 }, (_, i) => ((i + 1) % 20000) + 1).join(' '),
      },
    ],
  },

  /* ------------------------------------------------------------------ */
  /* 14. Merge Two Sorted Arrays                                         */
  /* ------------------------------------------------------------------ */
  {
    id: 'merge-sorted-arrays',
    title: 'Merge Two Sorted Arrays',
    difficulty: 'easy',
    topics: ['arrays', 'two-pointers'],
    techniques: ['two pointers', 'merge step'],
    estimatedMinutes: 15,
    xp: 30,
    statement: `Two arrays sorted in non-decreasing order are given. Merge them into one sorted array and print it.

Do not concatenate and sort the result. Instead, walk both arrays **once**, the same way the merge step of merge sort works: keep a pointer at the front of each array, output the smaller of the two current values, and advance that pointer. When one array runs out, output the rest of the other one.

For \`[1, 3, 5]\` and \`[2, 4, 6]\` the merged output is \`1 2 3 4 5 6\`. Equal values are kept: \`[1, 2, 2, 3]\` and \`[2, 2, 4, 7]\` merge to \`1 2 2 2 2 3 4 7\`.`,
    inputFormat:
      'The first line contains `n` and `m`. The second line contains the `n` sorted integers of the first array (an empty line when `n = 0`). The third line contains the `m` sorted integers of the second array (an empty line when `m = 0`). At least one of `n` and `m` is positive.',
    outputFormat: 'One line with the `n + m` merged values in non-decreasing order, separated by single spaces.',
    constraints: ['0 <= n, m <= 100000', '1 <= n + m <= 100000', '-1000000000 <= value <= 1000000000'],
    examples: [
      { input: '3 3\n1 3 5\n2 4 6', output: '1 2 3 4 5 6' },
      { input: '4 4\n1 2 2 3\n2 2 4 7', output: '1 2 2 2 2 3 4 7', explanation: 'Every occurrence is kept, including the equal values from both arrays.' },
    ],
    edgeCases: [
      'One array is empty (`n = 0` or `m = 0`): the other array is printed as it is.',
      'One array is entirely smaller than the other: the second array is copied only after the first is exhausted.',
      'Equal values appear in both arrays: use `<=` when comparing so the first array wins ties (stable merge).',
      'All values are negative.',
      'Each array has a single element.',
    ],
    starterCode: `#include <iostream>
#include <vector>

int main() {
    int n, m;
    std::cin >> n >> m;

    std::vector<long long> a(n), b(m);
    for (long long &x : a) std::cin >> x;
    for (long long &x : b) std::cin >> x;

    // TODO: merge a and b into one sorted array with two pointers.
    // This starter only prints the first array.
    for (int i = 0; i < n; ++i) {
        if (i > 0) std::cout << ' ';
        std::cout << a[static_cast<std::size_t>(i)];
    }
    std::cout << '\\n';
    return 0;
}
`,
    solution: `#include <iostream>
#include <vector>

int main() {
    std::ios::sync_with_stdio(false);
    std::cin.tie(nullptr);

    int n, m;
    std::cin >> n >> m;

    std::vector<long long> a(n), b(m);
    for (long long &x : a) std::cin >> x;
    for (long long &x : b) std::cin >> x;

    std::vector<long long> merged;
    merged.reserve(static_cast<std::size_t>(n + m));

    int i = 0, j = 0;
    while (i < n && j < m) {
        if (a[static_cast<std::size_t>(i)] <= b[static_cast<std::size_t>(j)]) {
            merged.push_back(a[static_cast<std::size_t>(i++)]);
        } else {
            merged.push_back(b[static_cast<std::size_t>(j++)]);
        }
    }
    while (i < n) merged.push_back(a[static_cast<std::size_t>(i++)]);
    while (j < m) merged.push_back(b[static_cast<std::size_t>(j++)]);

    for (std::size_t k = 0; k < merged.size(); ++k) {
        if (k > 0) std::cout << ' ';
        std::cout << merged[k];
    }
    std::cout << '\\n';
    return 0;
}
`,
    solutionExplanation: `The arrays are already sorted, so the next value to output is always sitting at the front of the **unused part** of one of them.

**Two pointers**

Keep indices \`i\` (next unused in \`a\`) and \`j\` (next unused in \`b\`). While both arrays still have values, compare \`a[i]\` with \`b[j]\` and output the smaller one, advancing that pointer. When one array is exhausted, every remaining element of the other is already in sorted order, so copy it with the two final loops.

**Why this is correct**

Invariant: before each iteration, \`merged\` contains the \`i + j\` smallest elements of both arrays together, in sorted order, and all of them are ≤ every unused element. The smaller of \`a[i]\` and \`b[j]\` is therefore the smallest unused element overall, so appending it keeps the invariant. When either pointer reaches the end, the remaining elements are the largest ones and are already sorted.

**Why \`<=\`**

On a tie either choice keeps the output sorted. Taking from \`a\` first makes the merge **stable**: equal values keep their original order, which matters when you merge records sorted by one key.

**Why not sort after concatenating?**

\`std::sort\` would take O((n + m) log(n + m)) time and throw away the order you were given. The merge uses O(n + m) time and is the reason merge sort is fast.

**Complexity**

Time: O(n + m). Each element is pushed exactly once. Space: O(n + m) for the merged vector; you could print directly and use O(1) extra instead.

**Common mistakes**

- Checking \`i <= n\` or \`j <= m\`: that reads past the end of the vector.
- Forgetting one of the two trailing loops, which drops the tail of the longer array.
- Using \`if\` instead of \`while\` for the tails, which drops all but one remaining element.
- Starting \`i\` or \`j\` at 1 instead of 0, losing the first element.`,
    complexity: { time: 'O(n + m)', space: 'O(n + m)' },
    hints: [
      'Both arrays are sorted, so you never need to look further than the next unused element of each one. Keep two indices.',
      'Compare `a[i]` and `b[j]`, copy the smaller one to the result and advance that index. When one index reaches the end of its array, copy the remainder of the other array.',
      '1. Read both arrays. 2. `i = 0`, `j = 0`. 3. While `i < n` and `j < m`: if `a[i] <= b[j]` append `a[i]` and `++i`; else append `b[j]` and `++j`. 4. While `i < n` append `a[i++]`; while `j < m` append `b[j++]`. 5. Print the result with spaces.',
      '```\ni = j = 0\nwhile i < n and j < m:\n    if a[i] <= b[j]: result.push(a[i]); i++\n    else:            result.push(b[j]); j++\nwhile i < n: result.push(a[i]); i++\nwhile j < m: result.push(b[j]); j++\n```',
    ],
    tests: [
      { id: 't1', name: 'interleaved arrays', input: '3 3\n1 3 5\n2 4 6', expectedOutput: '1 2 3 4 5 6' },
      { id: 't2', name: 'duplicates', input: '4 4\n1 2 2 3\n2 2 4 7', expectedOutput: '1 2 2 2 2 3 4 7' },
      { id: 't3', name: 'second array empty', hidden: true, input: '2 0\n5 9\n', expectedOutput: '5 9' },
      { id: 't4', name: 'first array empty', hidden: true, input: '0 3\n\n1 2 3', expectedOutput: '1 2 3' },
      { id: 't5', name: 'negative values', hidden: true, input: '3 2\n-5 -1 0\n-3 2', expectedOutput: '-5 -3 -1 0 2' },
      { id: 't6', name: 'one large value', hidden: true, input: '1 5\n100\n1 2 3 4 5', expectedOutput: '1 2 3 4 5 100' },
      {
        id: 't7',
        name: 'large arrays',
        hidden: true,
        input:
          '20000 20000\n' +
          Array.from({ length: 20000 }, (_, i) => 2 * (i + 1)).join(' ') +
          '\n' +
          Array.from({ length: 20000 }, (_, i) => 2 * i + 1).join(' '),
        expectedOutput: Array.from({ length: 40000 }, (_, i) => i + 1).join(' '),
      },
    ],
  },

  /* ------------------------------------------------------------------ */
  /* 15. Valid Anagram                                                   */
  /* ------------------------------------------------------------------ */
  {
    id: 'valid-anagram',
    title: 'Valid Anagram',
    difficulty: 'easy',
    topics: ['strings', 'frequency-counting'],
    techniques: ['frequency counting', 'hash map'],
    estimatedMinutes: 10,
    xp: 20,
    statement: `Two words are **anagrams** when one can be formed by rearranging the letters of the other, using every letter exactly once. \`listen\` and \`silent\` are anagrams; \`hello\` and \`world\` are not.

Read two lowercase words and print \`true\` if they are anagrams, otherwise \`false\`.`,
    inputFormat: 'Two lines, each containing one non-empty word made of lowercase English letters (`a`–`z`).',
    outputFormat: 'One line: `true` or `false`.',
    constraints: ['1 <= length of each word <= 100000'],
    examples: [
      { input: 'listen\nsilent', output: 'true', explanation: 'Both words contain the letters e, i, l, n, s and t exactly once.' },
      { input: 'hello\nworld', output: 'false', explanation: 'The letter counts differ (hello has two l characters, world has none).' },
    ],
    edgeCases: [
      'Words of different lengths are never anagrams.',
      'Repeated letters must be counted, not just checked for presence: `aacc` and `ccac` have the same set of letters but different counts.',
      'Two identical words are anagrams of each other.',
      'The words can be 100000 characters long, so an O(n^2) character-matching loop times out.',
    ],
    starterCode: `#include <iostream>
#include <string>

int main() {
    std::string a, b;
    std::cin >> a >> b;

    // TODO: compare the letter counts of both words. Checking lengths alone is not enough.
    bool same = a.size() == b.size();

    std::cout << (same ? "true" : "false") << '\\n';
    return 0;
}
`,
    solution: `#include <array>
#include <iostream>
#include <string>

int main() {
    std::ios::sync_with_stdio(false);
    std::cin.tie(nullptr);

    std::string a, b;
    std::cin >> a >> b;

    if (a.size() != b.size()) {
        std::cout << "false\\n";
        return 0;
    }

    std::array<int, 26> balance{};
    for (char c : a) ++balance[static_cast<std::size_t>(c - 'a')];
    for (char c : b) --balance[static_cast<std::size_t>(c - 'a')];

    for (int count : balance) {
        if (count != 0) {
            std::cout << "false\\n";
            return 0;
        }
    }
    std::cout << "true\\n";
    return 0;
}
`,
    solutionExplanation: `Two words are anagrams exactly when every letter appears the same number of times in both.

**Frequency count**

Because the words contain only \`a\`–\`z\`, an array of 26 counters is enough. Increment the counter for each letter of the first word and decrement it for each letter of the second. If every counter returns to 0, the counts match. \`c - 'a'\` turns \`'a'\` into 0, \`'b'\` into 1, and so on.

**Shortcuts that are correct**

- If the lengths differ, the words cannot be anagrams; return \`false\` immediately.
- Because every increment is matched by a decrement, checking that all counters are 0 is enough to prove the multisets are equal.

**Complexity**

Time: O(n), where n is the word length. Each character is touched a constant number of times, plus one pass over 26 counters. Space: O(1) extra (26 integers), independent of the input size.

**Alternatives**

- Sort both words and compare: O(n log n) time, simple to write, fine for short strings.
- \`std::unordered_map<char, int>\`: O(n) average time and works for any character set, at the cost of hashing overhead and O(distinct letters) memory.

**Common mistakes**

- Comparing lengths only (the starter does this), which accepts \`ab\` and \`cd\`.
- Using sorted strings without checking length: still correct, just slower.
- Forgetting to zero-initialise the counters: \`std::array<int, 26> balance{};\` with the braces does that; without them the values are garbage.
- Using \`c - 'a'\` as an index for uppercase letters or spaces, which reads outside the array.`,
    complexity: { time: 'O(n)', space: 'O(1)' },
    hints: [
      'Anagrams have the same letters in different orders. What simple summary of each word is identical for both? You need per-letter counts, not just the set of letters.',
      'There are only 26 possible lowercase letters. Count each letter of the first word in an array of 26 integers, subtract the counts of the second word, and check that all entries are zero. Return `false` early if the lengths differ.',
      '1. Read `a` and `b`. 2. If `a.size() != b.size()`, print `false`. 3. `count[26] = {0}`. 4. For each char `c` in `a`: `++count[c - \'a\']`. For each char `c` in `b`: `--count[c - \'a\']`. 5. If any entry is non-zero print `false`, otherwise `true`.',
      '```\nif a.length != b.length: print false; stop\nbalance[26] = zeros\nfor c in a: balance[c - \'a\']++\nfor c in b: balance[c - \'a\']--\nprint all(balance[i] == 0) ? "true" : "false"\n```',
    ],
    tests: [
      { id: 't1', name: 'listen / silent', input: 'listen\nsilent', expectedOutput: 'true' },
      { id: 't2', name: 'hello / world', input: 'hello\nworld', expectedOutput: 'false' },
      { id: 't3', name: 'different lengths', hidden: true, input: 'a\nab', expectedOutput: 'false' },
      { id: 't4', name: 'anagram / nagaram', hidden: true, input: 'anagram\nnagaram', expectedOutput: 'true' },
      { id: 't5', name: 'same letters, wrong counts', hidden: true, input: 'aacc\nccac', expectedOutput: 'false' },
      { id: 't6', name: 'identical letters, reversed', hidden: true, input: 'abc\ncba', expectedOutput: 'true' },
      {
        id: 't7',
        name: 'long words',
        hidden: true,
        input: 'a'.repeat(60000) + 'b'.repeat(40000) + '\n' + 'b'.repeat(40000) + 'a'.repeat(60000),
        expectedOutput: 'true',
      },
    ],
  },

  /* ------------------------------------------------------------------ */
  /* 16. Reverse Words                                                   */
  /* ------------------------------------------------------------------ */
  {
    id: 'reverse-words',
    title: 'Reverse Words',
    difficulty: 'intermediate',
    topics: ['strings', 'iterators'],
    techniques: ['string stream', 'two pointers'],
    estimatedMinutes: 15,
    xp: 30,
    statement: `Read one line of text containing words separated by single spaces, and print the words in reverse order, still separated by single spaces.

The letters inside each word keep their order: \`the quick brown fox\` becomes \`fox brown quick the\`. The line contains at least one word and no leading or trailing spaces.`,
    inputFormat: 'One line containing one or more words separated by single spaces. Words contain printable non-space characters and may include symbols such as `C++`.',
    outputFormat: 'One line with the words in reverse order, separated by single spaces.',
    constraints: ['1 <= number of words <= 20000', '1 <= total length of the line <= 200000'],
    examples: [
      { input: 'the quick brown fox', output: 'fox brown quick the' },
      { input: 'hello', output: 'hello', explanation: 'A single word is its own reverse.' },
    ],
    edgeCases: [
      'A single word prints unchanged.',
      'Punctuation and symbols inside words, such as `C++`, stay attached to their word.',
      'Capital letters keep their case and position inside each word.',
      '`std::cin >> word` stops at the first space, so it cannot read the whole line by itself.',
      'Do not print a space before the first word or after the last one.',
    ],
    starterCode: `#include <iostream>
#include <sstream>
#include <string>
#include <vector>

int main() {
    std::string line;
    std::getline(std::cin, line);

    std::istringstream stream(line);
    std::vector<std::string> words;
    for (std::string word; stream >> word;) {
        words.push_back(word);
    }

    // TODO: print the stored words in reverse order, separated by single spaces.
    for (const std::string &word : words) {
        std::cout << word << ' ';
    }
    std::cout << '\\n';
    return 0;
}
`,
    solution: `#include <iostream>
#include <sstream>
#include <string>
#include <vector>

int main() {
    std::ios::sync_with_stdio(false);
    std::cin.tie(nullptr);

    std::string line;
    std::getline(std::cin, line);

    std::istringstream stream(line);
    std::vector<std::string> words;
    for (std::string word; stream >> word;) {
        words.push_back(std::move(word));
    }

    for (int i = static_cast<int>(words.size()) - 1; i >= 0; --i) {
        if (i != static_cast<int>(words.size()) - 1) std::cout << ' ';
        std::cout << words[static_cast<std::size_t>(i)];
    }
    std::cout << '\\n';
    return 0;
}
`,
    solutionExplanation: `Reversing the **order of words** is different from reversing the characters of the line. The cleanest way to separate the two jobs is to split the line into words first.

**Steps**

1. \`std::getline(std::cin, line)\` reads everything up to the newline, including spaces. Plain \`std::cin >> token\` would stop at the first space.
2. An \`std::istringstream\` treats the string as a stream. \`stream >> word\` extracts one whitespace-separated word at a time, so the words are split without any manual index handling.
3. Print the vector backwards, putting a space **between** words only.

**Alternative: reverse twice in place**

Reverse the whole line, then reverse each word individually. \`the quick\` reversed is \`kciuq eht\`, and reversing each run of letters gives \`quick the\`. That version uses O(1) extra space beyond the string and is what an interviewer often wants when they ask you to do it in place.

**Complexity**

Time: O(L), where L is the total number of characters. Every character is read and written a constant number of times. Space: O(L) for the stored words (O(1) extra in the in-place version).

**Common mistakes**

- Using \`std::cin >> word\` in a loop: the first read consumes only the first word.
- Mixing \`std::cin >> n\` with \`std::getline\`: if other code read a number first, the leftover newline makes \`getline\` return an empty line. This problem reads only the line, so it is safe here.
- A space after every word (trailing space) or before every word (leading space). Build the separator from the position instead.
- Reversing each word's letters along with the word order.`,
    complexity: { time: 'O(L) total characters', space: 'O(L)' },
    hints: [
      'You must reverse the order of the words, not the letters. Read the entire line first. Which input function reads up to the newline?',
      'Split the line into words (a string stream that extracts whitespace-separated tokens does this for you), store them in a vector, then print the vector from the last word to the first.',
      '1. Read the line with `std::getline`. 2. Put the line into an `std::istringstream` and extract words into a `std::vector<std::string>`. 3. For `i` from `words.size() - 1` down to 0: print a space unless it is the first printed word, then print `words[i]`. 4. Newline.',
      '```\nline = getline()\nwords = split(line) by spaces\nfor i = words.size - 1 down to 0:\n    if i != words.size - 1: print " "\n    print words[i]\nprint newline\n```',
    ],
    tests: [
      { id: 't1', name: 'four words', input: 'the quick brown fox', expectedOutput: 'fox brown quick the' },
      { id: 't2', name: 'single word', input: 'hello', expectedOutput: 'hello' },
      { id: 't3', name: 'single letters', hidden: true, input: 'a b c d', expectedOutput: 'd c b a' },
      { id: 't4', name: 'symbols inside words', hidden: true, input: 'C++ is fun', expectedOutput: 'fun is C++' },
      { id: 't5', name: 'mixed case', hidden: true, input: 'Do or do not', expectedOutput: 'not do or Do' },
      { id: 't6', name: 'two words', hidden: true, input: 'first second', expectedOutput: 'second first' },
      {
        id: 't7',
        name: 'many words',
        hidden: true,
        input: Array.from({ length: 20000 }, (_, i) => 'w' + (i + 1)).join(' '),
        expectedOutput: Array.from({ length: 20000 }, (_, i) => 'w' + (20000 - i)).join(' '),
      },
    ],
  },

  /* ------------------------------------------------------------------ */
  /* 17. Run-Length Encode                                               */
  /* ------------------------------------------------------------------ */
  {
    id: 'run-length-encode',
    title: 'Run-Length Encode',
    difficulty: 'intermediate',
    topics: ['strings', 'loops'],
    techniques: ['run detection', 'string building'],
    estimatedMinutes: 12,
    xp: 30,
    statement: `**Run-length encoding** replaces each run of equal consecutive characters with the character followed by the length of the run.

For \`aaabbc\` the encoded form is \`a3b2c1\`. Every run gets a count, including runs of length 1: \`abcd\` becomes \`a1b1c1d1\`. The count is written in decimal, so a run of twelve \`b\` characters becomes \`b12\`.

Read a non-empty lowercase string and print its run-length encoding. The input can be 100000 characters long, so avoid rebuilding the output string with repeated copies.`,
    inputFormat: 'A single line containing a non-empty string of lowercase English letters.',
    outputFormat: 'One line with the encoded string.',
    constraints: ['1 <= length of the string <= 100000'],
    examples: [
      { input: 'aaabbc', output: 'a3b2c1', explanation: 'Three a characters, two b characters and one c character.' },
      { input: 'abcd', output: 'a1b1c1d1', explanation: 'Every run has length 1, so every character gets the count 1.' },
    ],
    edgeCases: [
      'A single character encodes to two characters: `a` → `a1`.',
      'A run of ten or more characters needs a multi-digit count: ten `z` characters → `z10`. You cannot turn the count into a single digit with char arithmetic.',
      'The same character can appear in separate runs: `aabbaa` → `a2b2a2`.',
      'A string of 100000 alternating characters produces 200000 output characters. Build the result in a `std::string` that grows in amortised O(1) per character.',
      'Do not forget the final run: there is no following character to trigger it.',
    ],
    starterCode: `#include <iostream>
#include <string>

int main() {
    std::string s;
    std::cin >> s;

    // TODO: group equal neighbouring characters and write each run as <char><count>.
    std::cout << s << '\\n';
    return 0;
}
`,
    solution: `#include <iostream>
#include <string>

int main() {
    std::ios::sync_with_stdio(false);
    std::cin.tie(nullptr);

    std::string s;
    std::cin >> s;

    std::string encoded;
    encoded.reserve(s.size() * 2);

    const std::size_t n = s.size();
    std::size_t i = 0;
    while (i < n) {
        std::size_t j = i;
        while (j < n && s[j] == s[i]) ++j;          // j stops at the first character of the next run
        encoded.push_back(s[i]);
        encoded += std::to_string(j - i);
        i = j;
    }

    std::cout << encoded << '\\n';
    return 0;
}
`,
    solutionExplanation: `Scan the string once and handle one complete run per outer iteration.

**Two indices**

- \`i\` is the start of the current run.
- \`j\` starts at \`i\` and moves forward while the characters still equal \`s[i]\`. When the inner loop stops, \`j - i\` is the run length and \`j\` is the start of the next run.

Append the character and \`std::to_string(j - i)\` (which handles counts like 12 correctly), then set \`i = j\`. The outer loop ends when \`i == n\`. Because the run is emitted when it is detected, the last run is handled like every other run. No special case after the loop.

**Why every character is touched once**

\`i\` only ever jumps to \`j\`, and \`j\` only moves forward. Each character is inspected a constant number of times, so the total work is O(n).

**Building the output**

\`std::string::push_back\` and \`+=\` are amortised O(1) per appended character, and \`reserve\` avoids repeated reallocations. Avoid expressions like \`encoded = encoded + s[i] + ...\`, which copy the entire string on every run and become O(n²).

**Complexity**

Time: O(n). Space: O(n) for the encoded output (at most twice the input length).

**Common mistakes**

- Using char arithmetic for the count: \`char('0' + count)\` breaks as soon as a run reaches length 10. Use \`std::to_string\`.
- Emitting a run when the character changes but using \`j - i - 1\` or \`j - i + 1\` as the length (off by one).
- Handling the last run only inside the loop over changes, so the tail of the string is dropped.
- Comparing against the previous character with an uninitialised \`prev\`, which makes the first run wrong.`,
    complexity: { time: 'O(n)', space: 'O(n)' },
    hints: [
      'A run is a maximal block of equal neighbouring characters. You need the character and the number of times it repeats before the next different character (or the end) appears.',
      'Use two positions: `i` marks the start of a run and `j` walks forward while the characters stay equal to `s[i]`. The run length is `j - i`. Print the character and the length, then continue from `j`.',
      '1. `i = 0`. 2. While `i < n`: set `j = i`; while `j < n` and `s[j] == s[i]`, `++j`. 3. Append `s[i]` and `to_string(j - i)` to the result. 4. Set `i = j`. 5. Print the result.',
      '```\nresult = ""\ni = 0\nwhile i < n:\n    j = i\n    while j < n and s[j] == s[i]: j++\n    result += s[i] + to_string(j - i)\n    i = j\nprint result\n```',
    ],
    tests: [
      { id: 't1', name: 'aaabbc', input: 'aaabbc', expectedOutput: 'a3b2c1' },
      { id: 't2', name: 'all runs of length one', input: 'abcd', expectedOutput: 'a1b1c1d1' },
      { id: 't3', name: 'two-digit run', hidden: true, input: 'zzzzzzzzzz', expectedOutput: 'z10' },
      { id: 't4', name: 'character appears in separate runs', hidden: true, input: 'aabbaa', expectedOutput: 'a2b2a2' },
      { id: 't5', name: 'long run, long count', hidden: true, input: 'a'.repeat(40000) + 'b', expectedOutput: 'a40000b1' },
      { id: 't6', name: 'all runs of length one, large', hidden: true, input: 'ab'.repeat(50000), expectedOutput: 'a1b1'.repeat(50000) },
      { id: 't7', name: 'mixed runs', hidden: true, input: 'xyzzyx', expectedOutput: 'x1y1z2y1x1' },
    ],
  },

  /* ------------------------------------------------------------------ */
  /* 18. Ransom Note (assessment only)                                   */
  /* ------------------------------------------------------------------ */
  {
    id: 'assess-ransom-note',
    title: 'Ransom Note',
    difficulty: 'easy',
    topics: ['strings', 'frequency-counting'],
    techniques: ['frequency counting'],
    estimatedMinutes: 10,
    xp: 25,
    assessmentOnly: true,
    statement: `A ransom note is assembled by cutting individual letters out of a magazine article. Each letter in the magazine can be used **at most once**.

Given the text of the magazine and the text of the note, decide whether the note can be built. **Spaces are free**: they do not need to come from the magazine, so ignore every space in both texts. All letters are lowercase and case-sensitive.

For example, magazine \`give me the money\` can build the note \`me money\` (true). The note \`me money now\` needs letters the magazine does not have in sufficient quantity (false).`,
    inputFormat: 'Two lines. The first line is the magazine text, the second line is the note text. Both contain only lowercase letters and spaces; either line may be empty.',
    outputFormat: 'One line: `true` if the note can be built, otherwise `false`.',
    constraints: ['0 <= length of each line <= 100000', 'Both lines contain only `a`–`z` and spaces', 'An empty note can always be built'],
    examples: [
      { input: 'give me the money\nme money', output: 'true', explanation: 'The magazine has m×2, e×4, o, n and y, which is enough for the note. Extra letters are fine.' },
      { input: 'a b\nabc', output: 'false', explanation: 'The note needs a letter c, which the magazine does not contain.' },
    ],
    edgeCases: [
      'A note that repeats a letter more times than the magazine contains (for example two `b` characters from a magazine with one).',
      'An empty note: always `true`.',
      'Spaces in the note do not consume anything from the magazine.',
      'The magazine may contain many letters that the note never uses.',
      'Both lines can be 100000 characters, so counting must be linear.',
    ],
    starterCode: `#include <iostream>
#include <string>

int main() {
    std::string magazine, note;
    std::getline(std::cin, magazine);
    std::getline(std::cin, note);

    // TODO: count the available letters in the magazine and spend them on the note.
    bool possible = note.size() <= magazine.size();

    std::cout << (possible ? "true" : "false") << '\\n';
    return 0;
}
`,
    solution: `#include <array>
#include <iostream>
#include <string>

int main() {
    std::ios::sync_with_stdio(false);
    std::cin.tie(nullptr);

    std::string magazine, note;
    std::getline(std::cin, magazine);
    std::getline(std::cin, note);

    std::array<int, 26> available{};
    for (char c : magazine) {
        if (c != ' ') ++available[static_cast<std::size_t>(c - 'a')];
    }

    for (char c : note) {
        if (c == ' ') continue;
        int &count = available[static_cast<std::size_t>(c - 'a')];
        if (count == 0) {
            std::cout << "false\\n";
            return 0;
        }
        --count;
    }

    std::cout << "true\\n";
    return 0;
}
`,
    solutionExplanation: `Count what the magazine offers, then spend it on the note.

**Approach**

1. Read both whole lines with \`std::getline\`, because the texts contain spaces.
2. Build a supply table: for every non-space character in the magazine, increment \`available[c - 'a']\`.
3. Go through the note. For each non-space character, use one unit of supply. If the supply is already 0, the note cannot be built: print \`false\` and stop.
4. If the whole note is consumed, print \`true\`.

**Why greedy spending works**

Letters are independent: using an \`e\` for one position in the note never makes another letter harder to place. So any order of spending succeeds exactly when the totals are sufficient. Equivalently, the note is buildable iff for every letter, \`count_in_note(letter) <= count_in_magazine(letter)\`.

**Complexity**

Time: O(M + N) for the magazine length M and note length N, with a single pass over each line. Space: O(1) extra (26 counters), independent of input size.

**Common mistakes**

- Reading with \`std::cin >> magazine >> note\`: that stops at the first space and loses the rest of the line.
- Counting spaces as letters, so notes with many spaces appear impossible.
- Checking only whether each note letter appears **somewhere** in the magazine instead of counting how many times: this accepts \`meeting\` from \`m e t i n g\` even though two \`e\` characters are needed.
- Comparing lengths only (the starter does this), which ignores the actual letters.`,
    complexity: { time: 'O(M + N)', space: 'O(1)' },
    hints: [
      'You need to know how many times each letter is available in the magazine and how many times each is needed by the note. What data structure stores counts for 26 letters?',
      'Read both lines with `getline`. Count the magazine letters in an array of 26 counters (skip spaces). Then walk the note and decrement the counter for each letter; if a counter is already 0 when needed, the answer is `false`.',
      '1. Read `magazine` and `note` with `getline`. 2. `available[26] = {0}`; for each non-space char `c` in `magazine`, `++available[c - \'a\']`. 3. For each non-space char `c` in `note`: if `available[c - \'a\'] == 0`, print `false` and stop; else decrement it. 4. Print `true`.',
      '```\nread line magazine\nread line note\nsupply[26] = zeros\nfor c in magazine: if c != \' \': supply[c]++\nfor c in note:\n    if c == \' \': continue\n    if supply[c] == 0: print false; stop\n    supply[c]--\nprint true\n```',
    ],
    tests: [
      { id: 't1', name: 'enough letters', input: 'give me the money\nme money', expectedOutput: 'true' },
      { id: 't2', name: 'missing letter', input: 'a b\nabc', expectedOutput: 'false' },
      { id: 't3', name: 'exact reuse of every letter', hidden: true, input: 'abc\nabc', expectedOutput: 'true' },
      { id: 't4', name: 'not enough repeated letters', hidden: true, input: 'aabb\nabbb', expectedOutput: 'false' },
      { id: 't5', name: 'empty note', hidden: true, input: 'the quick brown fox jumps over the lazy dog\n', expectedOutput: 'true' },
      {
        id: 't6',
        name: 'large texts, one letter short',
        hidden: true,
        input:
          'a'.repeat(60000) + 'b'.repeat(30000) + '\n' + 'a'.repeat(60000) + 'b'.repeat(30001),
        expectedOutput: 'false',
      },
      { id: 't7', name: 'whole alphabet reversed', hidden: true, input: 'abcdefghijklmnopqrstuvwxyz\nzyxwvutsrqponmlkjihgfedcba', expectedOutput: 'true' },
    ],
  },

  /* ------------------------------------------------------------------ */
  /* 19. Product of Array Except Self (assessment only)                  */
  /* ------------------------------------------------------------------ */
  {
    id: 'assess-product-except-self',
    title: 'Product of Array Except Self',
    difficulty: 'intermediate',
    topics: ['arrays', 'prefix-sums'],
    techniques: ['prefix and suffix products', 'array traversal'],
    estimatedMinutes: 15,
    xp: 40,
    assessmentOnly: true,
    statement: `Given an array of \`n\` integers, print \`n\` values: the i-th value is the product of **every element except** the i-th one.

For \`[1, 2, 3, 4]\` the output is \`24 12 8 6\`, because 2×3×4 = 24, 1×3×4 = 12, 1×2×4 = 8 and 1×2×3 = 6.

Do the calculation **without division**. The array may contain zeros, so division is not safe. An O(n²) solution is too slow for \`n = 100000\`; aim for O(n) time.`,
    inputFormat: 'The first line contains the integer `n`. The second line contains `n` integers separated by single spaces.',
    outputFormat: 'One line with the `n` products separated by single spaces, in the original order.',
    constraints: [
      '2 <= n <= 100000',
      '-10 <= each value <= 10',
      'Every product of n - 1 elements fits in a signed 64-bit integer (for the given tests), so use `long long`.',
    ],
    examples: [
      { input: '4\n1 2 3 4', output: '24 12 8 6' },
      {
        input: '5\n-1 1 0 -3 3',
        output: '0 0 9 0 0',
        explanation: 'The product of the non-zero values is (-1) × 1 × (-3) × 3 = 9. Only the position of the zero gets 9; every other position includes the zero, so it gets 0.',
      },
    ],
    edgeCases: [
      'Exactly one zero: its own position gets the product of all other values; every other position is 0.',
      'Two or more zeros: every product includes at least one zero, so the output is all zeros.',
      'Negative values: an odd number of negative factors gives a negative product.',
      '`n = 2`: each position is simply the other element.',
      'Large `n` with many non-unit values: the product can be huge, so accumulate in `long long`.',
    ],
    starterCode: `#include <iostream>
#include <vector>

int main() {
    int n;
    std::cin >> n;

    std::vector<long long> values(n);
    for (long long &x : values) std::cin >> x;

    // TODO: compute each product without division and without a nested loop.
    for (int i = 0; i < n; ++i) {
        if (i > 0) std::cout << ' ';
        std::cout << values[static_cast<std::size_t>(i)];
    }
    std::cout << '\\n';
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

    std::vector<long long> values(n);
    for (long long &x : values) std::cin >> x;

    std::vector<long long> result(static_cast<std::size_t>(n), 1);

    long long prefix = 1;
    for (int i = 0; i < n; ++i) {
        result[static_cast<std::size_t>(i)] = prefix;  // product of everything left of i
        prefix *= values[static_cast<std::size_t>(i)];
    }

    long long suffix = 1;
    for (int i = n - 1; i >= 0; --i) {
        result[static_cast<std::size_t>(i)] *= suffix;  // times everything right of i
        suffix *= values[static_cast<std::size_t>(i)];
    }

    for (int i = 0; i < n; ++i) {
        if (i > 0) std::cout << ' ';
        std::cout << result[static_cast<std::size_t>(i)];
    }
    std::cout << '\\n';
    return 0;
}
`,
    solutionExplanation: `For each position \`i\`, the answer is:\n\n\`(product of values[0..i-1]) * (product of values[i+1..n-1])\`.\n\nInstead of recomputing those products for every \`i\`, compute all of them in two passes.\n\n**Left-to-right pass (prefix products)**\n\nKeep \`prefix\` = product of everything strictly left of \`i\`. Store it in \`result[i]\`, then multiply \`prefix\` by \`values[i]\`. After this pass, \`result[i]\` holds the product of all elements before \`i\` (and \`result[0]\` is 1, the empty product).\n\n**Right-to-left pass (suffix products)**\n\nKeep \`suffix\` = product of everything strictly right of \`i\`. Multiply \`result[i]\` by \`suffix\`, then multiply \`suffix\` by \`values[i]\`. After this pass, \`result[i]\` is the product of everything except \`values[i]\`.\n\n**Why zeros need no special case**\n\nThe algorithm never divides. A zero simply makes the prefix or suffix zero where it belongs, which is exactly the product of that side. For \`[-1, 1, 0, -3, 3]\` the prefix before the zero is -1 and the suffix after it is -9, so position 2 gets 9; every other position is multiplied by a prefix or suffix that contains the zero.\n\n**Alternative: count zeros**\n\nLet \`total\` be the product of all non-zero values and \`zeros\` the number of zeros. If \`zeros == 0\`, answer \`i\` is \`total / values[i]\` (division is safe here). If \`zeros == 1\`, only the zero position gets \`total\`. If \`zeros >= 2\`, every answer is 0. This is also O(n) and uses O(1) extra space, but the prefix/suffix version generalises to any associative operation.\n\n**Complexity**\n\nTime: O(n). Two linear passes. Space: O(n) for the result (O(1) extra beyond it; the output array is unavoidable).\n\n**Common mistakes**\n\n- Dividing the total product by \`values[i]\`: crashes or gives wrong answers when a zero is present.\n- Multiplying \`values[j]\` for every \`j != i\`: O(n²), which times out at \`n = 100000\`.\n- Using \`int\`: the product of 99999 values of 10 is astronomically larger than needed here, but even the given tests overflow 32 bits, so accumulate in \`long long\`.\n- Forgetting to initialise \`result\` entries to 1 before multiplying by the suffix.`,
    complexity: { time: 'O(n)', space: 'O(n)' },
    hints: [
      'For each position you need the product of everything on its left times the product of everything on its right. Can you precompute those left and right products for all positions in linear time?',
      'Do a left-to-right pass that stores the product of all earlier elements, then a right-to-left pass that multiplies in the product of all later elements. You never divide, so zeros take care of themselves.',
      '1. Create `result` of size `n`, filled with 1. 2. `prefix = 1`; for `i = 0..n-1`: `result[i] = prefix`; `prefix *= values[i]`. 3. `suffix = 1`; for `i = n-1` down to `0`: `result[i] *= suffix`; `suffix *= values[i]`. 4. Print `result`.',
      '```\nresult = [1] * n\nprefix = 1\nfor i = 0..n-1:\n    result[i] = prefix\n    prefix = prefix * values[i]\nsuffix = 1\nfor i = n-1 down to 0:\n    result[i] = result[i] * suffix\n    suffix = suffix * values[i]\nprint result\n```',
    ],
    tests: [
      { id: 't1', name: 'positive values', input: '4\n1 2 3 4', expectedOutput: '24 12 8 6' },
      { id: 't2', name: 'single zero', input: '5\n-1 1 0 -3 3', expectedOutput: '0 0 9 0 0' },
      { id: 't3', name: 'two elements', hidden: true, input: '2\n2 2', expectedOutput: '2 2' },
      { id: 't4', name: 'two zeros', hidden: true, input: '3\n0 5 0', expectedOutput: '0 0 0' },
      { id: 't5', name: 'all ones', hidden: true, input: '5\n1 1 1 1 1', expectedOutput: '1 1 1 1 1' },
      { id: 't6', name: 'all negative', hidden: true, input: '4\n-2 -3 -4 -5', expectedOutput: '-60 -40 -30 -24' },
      {
        id: 't7',
        name: 'large input',
        hidden: true,
        input: '100000\n2 ' + Array.from({ length: 99999 }, () => '1').join(' '),
        expectedOutput: '1 ' + Array.from({ length: 99999 }, () => '2').join(' '),
      },
    ],
  },

  /* ------------------------------------------------------------------ */
  /* 20. Merge Intervals (assessment only)                               */
  /* ------------------------------------------------------------------ */
  {
    id: 'assess-merge-intervals',
    title: 'Merge Intervals',
    difficulty: 'intermediate',
    topics: ['sorting', 'arrays'],
    techniques: ['sorting', 'sweep', 'interval merging'],
    estimatedMinutes: 15,
    xp: 40,
    assessmentOnly: true,
    statement: `Given \`n\` closed intervals \`[l, r]\`, merge every pair that overlaps or touches, and print the merged intervals sorted by their start point.\n\nIntervals that only touch are merged too: \`[1, 3]\` and \`[3, 5]\` share the point 3, so together they form \`[1, 5]\`. The input is **not** sorted. For the intervals \`[1, 3]\`, \`[2, 6]\` and \`[8, 10]\` the output is \`[1, 6]\` and \`[8, 10]\`.\n\nWith \`n\` up to 100000, an O(n log n) solution is expected.`,
    inputFormat: 'The first line contains the integer `n`. Each of the next `n` lines contains two integers `l` and `r` with `l <= r`.',
    outputFormat: 'One merged interval per line as `l r`, sorted by increasing `l`.',
    constraints: ['1 <= n <= 100000', '0 <= l <= r <= 1000000000'],
    examples: [
      { input: '3\n1 3\n2 6\n8 10', output: '1 6\n8 10', explanation: '`[1, 3]` and `[2, 6]` overlap and become `[1, 6]`; `[8, 10]` does not touch it.' },
      { input: '2\n5 7\n1 5', output: '1 7', explanation: '`[1, 5]` and `[5, 7]` share the point 5, so they merge into `[1, 7]`.' },
    ],
    edgeCases: [
      'Input intervals are in arbitrary order.',
      'Two intervals that only touch at one endpoint merge: `r1 == l2` counts as overlapping.',
      'A short interval inside a long one (`[2, 3]` inside `[1, 10]`) must not shrink the merged end.',
      'All intervals disjoint: every interval is printed unchanged, in sorted order.',
      'Duplicate intervals, a single interval, and several intervals that share the same start.',
    ],
    starterCode: `#include <iostream>
#include <utility>
#include <vector>

int main() {
    int n;
    std::cin >> n;

    std::vector<std::pair<long long, long long>> intervals(n);
    for (auto &[l, r] : intervals) std::cin >> l >> r;

    // TODO: sort the intervals, then merge overlapping or touching ones and print them.
    for (const auto &[l, r] : intervals) {
        std::cout << l << ' ' << r << '\\n';
    }
    return 0;
}
`,
    solution: `#include <algorithm>
#include <iostream>
#include <utility>
#include <vector>

int main() {
    std::ios::sync_with_stdio(false);
    std::cin.tie(nullptr);

    int n;
    std::cin >> n;

    std::vector<std::pair<long long, long long>> intervals(static_cast<std::size_t>(n));
    for (auto &[l, r] : intervals) std::cin >> l >> r;

    std::sort(intervals.begin(), intervals.end());  // by start, then by end

    long long currentStart = intervals[0].first;
    long long currentEnd = intervals[0].second;

    for (int i = 1; i < n; ++i) {
        auto [l, r] = intervals[static_cast<std::size_t>(i)];
        if (l <= currentEnd) {
            currentEnd = std::max(currentEnd, r);  // overlap or touch: extend if this interval reaches further
        } else {
            std::cout << currentStart << ' ' << currentEnd << '\\n';
            currentStart = l;
            currentEnd = r;
        }
    }
    std::cout << currentStart << ' ' << currentEnd << '\\n';
    return 0;
}
`,
    solutionExplanation: `**Step 1: sort by start point.** Once intervals are ordered by their left endpoint, any interval that overlaps the current merged block must come right after the others that started before or inside it. \`std::sort\` on \`std::pair<long long, long long>\` orders by \`first\`, then by \`second\`, which is exactly what we need.\n\n**Step 2: one sweep.** Keep the block currently being built as \`[currentStart, currentEnd]\`, starting with the first interval. For each next interval \`[l, r]\`:\n\n- If \`l <= currentEnd\`, it overlaps (or touches) the block. The union is \`[currentStart, max(currentEnd, r)]\`. The \`max\` matters: a short interval contained in the block must not pull the end backwards.\n- If \`l > currentEnd\`, no later interval can overlap the current block either, because every later interval starts at least as far right as \`l\`. Print the block and begin a new one with \`[l, r]\`.\n\nAfter the loop, print the final block.\n\n**Why greedy merging is correct**\n\nAfter sorting, intervals form groups where each interval starts at or before the furthest end reached so far. Merging each group into one interval is the only possible result: the group is connected, and the next group starts strictly after the current end, so it cannot join.\n\n**Complexity**\n\nTime: O(n log n) for the sort plus O(n) for the sweep. Space: O(n) for the interval list (plus the sort stack). A pairwise O(n²) comparison approach would be far too slow for \`n = 100000\`.\n\n**Common mistakes**\n\n- Using \`l < currentEnd\` instead of \`l <= currentEnd\`: touching intervals such as \`[1, 5]\` and \`[5, 7]\` then stay separate.\n- Setting \`currentEnd = r\` on overlap instead of \`max(currentEnd, r)\`: a contained interval like \`[2, 3]\` inside \`[1, 10]\` would shrink the block to \`[1, 3]\`.\n- Forgetting the final print after the loop, which drops the last merged interval.\n- Sorting by right endpoint by mistake, which breaks the single sweep.\n- Not sorting at all: the input order is arbitrary.`,
    complexity: { time: 'O(n log n)', space: 'O(n)' },
    hints: [
      'If the intervals are unsorted, you cannot tell whether an earlier interval extends far enough to overlap the current one. What preprocessing makes overlapping intervals appear next to each other?',
      'Sort the intervals by their left endpoint. Then sweep left to right, keeping the interval currently being built. If the next interval starts at or before the current right end, extend the right end (with `max`); otherwise print the current interval and start a new one.',
      '1. Read the intervals into a vector of pairs and sort it. 2. `currentStart`, `currentEnd` = first interval. 3. For each following `[l, r]`: if `l <= currentEnd`, set `currentEnd = max(currentEnd, r)`; else print `currentStart currentEnd`, then set the current interval to `[l, r]`. 4. Print the last interval.',
      '```\nsort intervals by (l, r)\ncs = intervals[0].l; ce = intervals[0].r\nfor i = 1..n-1:\n    (l, r) = intervals[i]\n    if l <= ce: ce = max(ce, r)\n    else: print cs, ce; cs = l; ce = r\nprint cs, ce\n```',
    ],
    tests: [
      { id: 't1', name: 'one overlap and one gap', input: '3\n1 3\n2 6\n8 10', expectedOutput: '1 6\n8 10' },
      { id: 't2', name: 'touching intervals, unsorted', input: '2\n5 7\n1 5', expectedOutput: '1 7' },
      { id: 't3', name: 'all disjoint', hidden: true, input: '4\n1 2\n3 4\n5 6\n7 8', expectedOutput: '1 2\n3 4\n5 6\n7 8' },
      { id: 't4', name: 'contained intervals', hidden: true, input: '3\n1 10\n2 3\n9 12', expectedOutput: '1 12' },
      { id: 't5', name: 'single point interval', hidden: true, input: '1\n0 0', expectedOutput: '0 0' },
      { id: 't6', name: 'chain of touches, unsorted', hidden: true, input: '5\n5 6\n1 2\n2 3\n8 9\n6 8', expectedOutput: '1 3\n5 9' },
      {
        id: 't7',
        name: 'large overlapping chain',
        hidden: true,
        input: '100000\n' + Array.from({ length: 100000 }, (_, i) => i + ' ' + (i + 2)).join('\n'),
        expectedOutput: '0 100001',
      },
    ],
  },
];
