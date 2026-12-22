import type { Problem } from '../../types';

/**
 * Set J (Module 11): debugging, testing, edge cases, undefined
 * behaviour and clean code.
 */
export const setJProblems: Problem[] = [
  /* ------------------------------------------------------------------ */
  /* 1. Inclusive Range Sum                                              */
  /* ------------------------------------------------------------------ */
  {
    id: 'debug-off-by-one-range',
    title: 'Inclusive Range Sum',
    difficulty: 'easy',
    topics: ['debugging', 'loops', 'edge-cases'],
    techniques: ['off-by-one', 'loop bounds'],
    estimatedMinutes: 10,
    xp: 20,
    statement:
      'The starter program should print the sum of every integer from `a` to `b` **inclusive**: `a + (a + 1) + ... + b`. It compiles, but it stops one term early.\n\nFor example, with `a = 3` and `b = 6` the answer is `3 + 4 + 5 + 6 = 18`. Find the loop bound that is wrong and fix it. Remember that `a` and `b` may be negative or equal.',
    inputFormat: 'One line: two integers `a` and `b` with `a <= b`.',
    outputFormat: 'One integer: the sum from `a` to `b` inclusive.',
    constraints: ['-1000000 <= a <= b <= 1000000', 'b - a <= 2000000', 'The sum fits in a signed 64-bit integer'],
    examples: [
      { input: '3 6', output: '18', explanation: '`3 + 4 + 5 + 6 = 18`.' },
      { input: '5 5', output: '5', explanation: 'With `a == b` the loop must still add the single value.' },
    ],
    edgeCases: [
      'a == b: a single term',
      'Both limits negative',
      'Range crossing zero',
      'Large range where the loop runs two million times',
    ],
    starterCode: `#include <iostream>

int main() {
    long long a = 0, b = 0;
    std::cin >> a >> b;

    long long sum = 0;
    for (long long x = a; x < b; ++x) {   // BUG: stops one number early
        sum += x;
    }

    std::cout << sum << '\\n';
    return 0;
}`,
    solution: `#include <iostream>

int main() {
    long long a = 0, b = 0;
    std::cin >> a >> b;

    long long sum = 0;
    for (long long x = a; x <= b; ++x) {
        sum += x;
    }

    std::cout << sum << '\\n';
    return 0;
}`,
    solutionExplanation:
      'The loop visits `x` from `a` while `x < b`, so the value `b` itself is never added. Changing the condition to `x <= b` includes the last term. With `a == b` the loop runs once and adds that value; with negative limits the same condition works because only the comparison between `x` and `b` matters.\n\nThe loop runs `b - a + 1` times, so the time is O(b - a) and the space is O(1). The limits here are small enough for the loop. A closed-form answer exists: `(a + b) * (b - a + 1) / 2`, which is O(1), but the product must be computed in `long long` and one of the two factors is always even so the division is exact.',
    complexity: { time: 'O(b - a)', space: 'O(1)' },
    hints: [
      'Compare the loop condition with the definition of the sum: the sum ends at `b`, but does the loop?',
      'Run the loop in your head with `a = 5` and `b = 5`. The sum should be 5, yet the loop body never runs.',
      'Change `x < b` to `x <= b` so the last iteration uses `x == b`.',
      '```\nfor x = a to b inclusive:\n  sum += x\n```',
    ],
    tests: [
      { id: 't1', name: 'Example', input: '3 6\n', expectedOutput: '18' },
      { id: 't2', name: 'Single value', input: '5 5\n', expectedOutput: '5' },
      { id: 't3', name: 'Crossing zero', input: '-3 2\n', expectedOutput: '-3', hidden: true },
      { id: 't4', name: 'All negative', input: '-5 -3\n', expectedOutput: '-12', hidden: true },
      { id: 't5', name: 'One to one hundred', input: '1 100\n', expectedOutput: '5050', hidden: true },
      { id: 't6', name: 'Around zero', input: '-1 1\n', expectedOutput: '0', hidden: true },
    ],
  },

  /* ------------------------------------------------------------------ */
  /* 2. Safe Mean of a List                                              */
  /* ------------------------------------------------------------------ */
  {
    id: 'safe-mean-of-list',
    title: 'Safe Mean of a List',
    difficulty: 'easy',
    topics: ['edge-cases', 'testing', 'conversions'],
    techniques: ['integer division', 'guard clause'],
    estimatedMinutes: 12,
    xp: 20,
    statement:
      'Read `n` and then `n` integers. Print their **mean** as an integer using truncating division (the way `sum / n` behaves in C++), or print `empty` when `n` is 0.\n\nMost first versions forget the empty list and divide by zero, which is undefined behaviour. Decide the empty case first.\n\nFor example, `4` values `2 4 5 5` sum to 16, so the mean is `16 / 4 = 4`. With `-7` and `-2` the sum is `-9`, and `-9 / 2` truncates toward zero to `-4`.',
    inputFormat: 'Line 1: `n`. Line 2 (when `n > 0`): `n` space-separated integers.',
    outputFormat: 'One line: the integer mean, or `empty` when `n = 0`.',
    constraints: ['0 <= n <= 100000', '-1000000 <= a[i] <= 1000000', 'The sum fits in a signed 64-bit integer'],
    examples: [
      { input: '4\n2 4 5 5', output: '4', explanation: 'The total is 16 and `16 / 4 = 4`.' },
      { input: '0\n', output: 'empty', explanation: 'There is no value to average, so no division happens.' },
    ],
    edgeCases: [
      'n = 0 must not divide by zero',
      'A single value',
      'All values negative (truncation toward zero)',
      'A sum larger than `int` for large n',
      'A sum that is not divisible by n',
    ],
    starterCode: `#include <iostream>

int main() {
    int n = 0;
    std::cin >> n;

    long long sum = 0;
    for (int i = 0; i < n; ++i) {
        long long x = 0;
        std::cin >> x;
        sum += x;
    }

    // TODO: print "empty" when n is 0, otherwise the integer mean.
    std::cout << sum / n << '\\n';
    return 0;
}`,
    solution: `#include <iostream>

int main() {
    int n = 0;
    std::cin >> n;

    long long sum = 0;
    for (int i = 0; i < n; ++i) {
        long long x = 0;
        std::cin >> x;
        sum += x;
    }

    if (n == 0) {
        std::cout << "empty\\n";
        return 0;
    }
    std::cout << sum / n << '\\n';
    return 0;
}`,
    solutionExplanation:
      'The sum is accumulated into `long long` so that 100,000 values near one million (a total near `10^11`) cannot overflow. Before dividing, the guard checks `n == 0` and prints `empty`, so the division is only reached when there is at least one value. For negative totals, C++ division truncates toward zero: `-9 / 2` is `-4`, which is what the specification asks for.\n\nTime is O(n) and space is O(1). The common mistake is dividing first and checking later: `sum / n` with `n == 0` is undefined behaviour, and the program may crash before any check runs.',
    complexity: { time: 'O(n)', space: 'O(1)' },
    hints: [
      'Read and sum all values the same way the starter does. The bug is the division, which must not happen when there is nothing to average.',
      'Check `n == 0` after reading the input, print `empty`, and leave the program before the division.',
      'Use an `if (n == 0) { ... return 0; }` guard, then print `sum / n`. The sum is already `long long`, so the division is 64-bit.',
      '```\nif n == 0:\n  print "empty"\n  stop\nprint sum / n\n```',
    ],
    tests: [
      { id: 't1', name: 'Example', input: '4\n2 4 5 5\n', expectedOutput: '4' },
      { id: 't2', name: 'Empty list', input: '0\n', expectedOutput: 'empty' },
      { id: 't3', name: 'Single value', input: '1\n-7\n', expectedOutput: '-7', hidden: true },
      { id: 't4', name: 'All negative', input: '2\n-7 -2\n', expectedOutput: '-4', hidden: true },
      { id: 't5', name: 'Not divisible', input: '3\n1 1 2\n', expectedOutput: '1', hidden: true },
      { id: 't6', name: 'Large values', input: '3\n1000000 1000000 1000000\n', expectedOutput: '1000000', hidden: true },
    ],
  },

  /* ------------------------------------------------------------------ */
  /* 3. Balance After Transactions                                       */
  /* ------------------------------------------------------------------ */
  {
    id: 'overflow-safe-balance',
    title: 'Balance After Transactions',
    difficulty: 'easy',
    topics: ['undefined-behaviour', 'variables-types', 'edge-cases'],
    techniques: ['64-bit arithmetic', 'overflow'],
    estimatedMinutes: 12,
    xp: 25,
    statement:
      'An account starts at `0`. Read `n` transactions and then `n` integers: a positive amount is a deposit and a negative amount is a withdrawal. Print the final balance.\n\nEach amount can be up to one billion in magnitude, so after a few transactions the total no longer fits in a 32-bit `int`. The starter adds into an `int`, which is signed overflow: undefined behaviour, not a guaranteed wrap. Store the running total in `long long` and widen before you add.\n\nFor example, the transactions `1000000000 1000000000 -5` leave a balance of `1999999995`.',
    inputFormat: 'Line 1: `n`. Line 2: `n` space-separated integers (positive deposits, negative withdrawals).',
    outputFormat: 'One integer: the final balance.',
    constraints: ['1 <= n <= 100000', '-1000000000 <= amount <= 1000000000', 'The final balance fits in a signed 64-bit integer'],
    examples: [
      { input: '3\n1000000000 1000000000 -5', output: '1999999995', explanation: 'The two deposits alone sum to two billion, which already exceeds the largest `int`.' },
      { input: '4\n50 -20 100 -30', output: '100', explanation: '`50 - 20 + 100 - 30 = 100`.' },
    ],
    edgeCases: [
      'Total exceeds the 32-bit `int` range',
      'A single transaction',
      'All withdrawals: a negative balance',
      'A balance that returns to zero',
    ],
    starterCode: `#include <iostream>

int main() {
    int n = 0;
    std::cin >> n;

    int balance = 0;   // BUG: a 32-bit total overflows with large amounts
    for (int i = 0; i < n; ++i) {
        int amount = 0;
        std::cin >> amount;
        balance += amount;   // TODO: accumulate in 64-bit instead
    }

    std::cout << balance << '\\n';
    return 0;
}`,
    solution: `#include <iostream>

int main() {
    int n = 0;
    std::cin >> n;

    long long balance = 0;
    for (int i = 0; i < n; ++i) {
        long long amount = 0;
        std::cin >> amount;
        balance += amount;
    }

    std::cout << balance << '\\n';
    return 0;
}`,
    solutionExplanation:
      'The only loop is already correct in shape; the bug is the type of the total. A typical `int` holds about `-2.1 * 10^9` to `2.1 * 10^9`, and five deposits of one billion reach `5 * 10^9`. Signed overflow is undefined behaviour, so the starter is not even guaranteed to wrap. Making `balance` (and `amount`) a `long long` gives a range of about `+-9.2 * 10^18`, which easily covers 100,000 transactions of one billion.\n\nTime is O(n), space is O(1). A common mistake is casting only when printing: `static_cast<long long>(balance)` is too late if the addition already overflowed inside the `int` variable.',
    complexity: { time: 'O(n)', space: 'O(1)' },
    hints: [
      'Read each amount and add it to a running balance. The bug is the type of the balance, not the loop.',
      'An `int` usually holds about plus or minus 2.1 billion. Two deposits of one billion each already go past that, and signed overflow is undefined behaviour.',
      'Make `balance` (and preferably `amount` too) a `long long`, then print it. Nothing else needs to change.',
      '```\nlong long balance = 0\nrepeat n times:\n  read long long amount\n  balance += amount\nprint balance\n```',
    ],
    tests: [
      { id: 't1', name: 'Example', input: '3\n1000000000 1000000000 -5\n', expectedOutput: '1999999995' },
      { id: 't2', name: 'Small amounts', input: '4\n50 -20 100 -30\n', expectedOutput: '100' },
      { id: 't3', name: 'Single withdrawal', input: '1\n-1000000000\n', expectedOutput: '-1000000000', hidden: true },
      {
        id: 't4',
        name: 'Five billion',
        input: '5\n1000000000 1000000000 1000000000 1000000000 1000000000\n',
        expectedOutput: '5000000000',
        hidden: true,
      },
      { id: 't5', name: 'Back to zero', input: '4\n100 -100 100 -100\n', expectedOutput: '0', hidden: true },
      { id: 't6', name: 'Three billion down', input: '3\n-1000000000 -1000000000 -1000000000\n', expectedOutput: '-3000000000', hidden: true },
    ],
  },

  /* ------------------------------------------------------------------ */
  /* 4. Defensive Integer Parser                                         */
  /* ------------------------------------------------------------------ */
  {
    id: 'defensive-integer-parser',
    title: 'Defensive Integer Parser',
    difficulty: 'intermediate',
    topics: ['edge-cases', 'strings', 'debugging'],
    techniques: ['input validation', 'exception handling'],
    estimatedMinutes: 20,
    xp: 40,
    statement:
      'A configuration file should contain whole numbers, but real files contain mistakes: `12abc`, an empty line, a lone `+`, `--5`, or a value too large for 64 bits. Write a small validator.\n\nRead lines until the end of input. Each line is one token. A token is a **valid integer** when it is not empty, has an optional single leading `+` or `-`, contains only decimal digits after that sign, and its value fits in a signed 64-bit `long long`. Print `valid X` for a valid token, where `X` is the value, or `invalid` otherwise.\n\nFor example, `-42` prints `valid -42`; `12abc` prints `invalid`; `+7` prints `valid 7`. Leading zeros such as `007` are valid and print as `valid 7`.',
    inputFormat: 'One token per line, until the end of input. A line may be empty.',
    outputFormat: 'One line per input line: `valid X` or `invalid`.',
    constraints: [
      '1 <= number of lines <= 1000',
      'Each line has at most 30 characters',
      'Valid values fit in signed 64-bit `long long`: -9223372036854775808 to 9223372036854775807',
    ],
    examples: [
      {
        input: '42\n-17\n+7',
        output: 'valid 42\nvalid -17\nvalid 7',
        explanation: 'All three tokens have an optional sign followed by digits.',
      },
      {
        input: '12abc\n\n--5\n9223372036854775808',
        output: 'invalid\ninvalid\ninvalid\ninvalid',
        explanation: 'A letter after digits, an empty line, two signs, and a number one past the 64-bit limit.',
      },
    ],
    edgeCases: [
      'A token with letters or spaces',
      'An empty line',
      'A lone sign `+` or `-`',
      'Two signs `--5`',
      'A number one past the 64-bit limit',
      '`-0` and leading zeros are valid',
    ],
    starterCode: `#include <iostream>
#include <string>

int main() {
    std::string line;
    while (std::getline(std::cin, line)) {
        // TODO: decide whether line is a valid integer.
        // Print "valid X" with the value, or "invalid".
        std::cout << "invalid\\n";
    }
    return 0;
}`,
    solution: `#include <iostream>
#include <string>

bool parseInteger(const std::string& text, long long& out) {
    if (text.empty()) {
        return false;
    }
    std::size_t i = 0;
    if (text[0] == '+' || text[0] == '-') {
        i = 1;
    }
    if (i == text.size()) {
        return false;                      // a lone sign
    }
    for (std::size_t j = i; j < text.size(); ++j) {
        if (text[j] < '0' || text[j] > '9') {
            return false;
        }
    }
    try {
        std::size_t used = 0;
        long long value = std::stoll(text, &used);
        if (used != text.size()) {
            return false;
        }
        out = value;
        return true;
    } catch (const std::exception&) {
        return false;                      // out of range for long long
    }
}

int main() {
    std::string line;
    while (std::getline(std::cin, line)) {
        long long value = 0;
        if (parseInteger(line, value)) {
            std::cout << "valid " << value << '\\n';
        } else {
            std::cout << "invalid\\n";
        }
    }
    return 0;
}`,
    solutionExplanation:
      'Validating before converting is the key idea. First the empty line is rejected. Then an optional single sign is skipped, and the code requires at least one character after it, so `+` and `-` on their own fail. Every remaining character must be a decimal digit: this rejects letters, spaces, decimal points and a second sign. Finally `std::stoll` converts the token and throws `std::out_of_range` when the value does not fit in a signed 64-bit integer; the `catch` turns that into `invalid`. The `used` check guarantees the whole token was consumed.\n\nThe work for a token of length L is O(L), and the extra space is O(1). Common mistakes: calling `std::stoll` without checking the characters first, because it accepts leading spaces and stops at the first bad character (`stoll("12abc")` returns 12 instead of throwing); and reading `text[0]` on an empty string, which is an out-of-bounds read.',
    complexity: { time: 'O(L) per token, O(total characters)', space: 'O(1)' },
    hints: [
      'Split the job into checks: a sign at the start, then at least one digit, then only digits for the rest. If any check fails, print `invalid`.',
      '`std::stoll` converts a string to `long long` and throws `std::invalid_argument` or `std::out_of_range`. It also allows leading spaces, so verify the characters yourself first.',
      'Write a helper `bool parseInteger(const std::string&, long long& out)`: check the characters, then convert inside `try` / `catch`, catch `std::exception`, and store the result in `out`.',
      '```\nfor each line:\n  if line has a sign first: start = 1 else start = 0\n  if start == length or any char from start is not a digit: print invalid, continue\n  try value = stoll(line)\n  catch: print invalid, continue\n  print "valid " << value\n```',
    ],
    tests: [
      { id: 't1', name: 'Valid tokens', input: '42\n-17\n+7\n', expectedOutput: 'valid 42\nvalid -17\nvalid 7' },
      {
        id: 't2',
        name: 'Invalid tokens',
        input: '12abc\n\n--5\n9223372036854775808\n',
        expectedOutput: 'invalid\ninvalid\ninvalid\ninvalid',
      },
      { id: 't3', name: 'Zero and leading zeros', input: '0\n-0\n007\n', expectedOutput: 'valid 0\nvalid 0\nvalid 7', hidden: true },
      {
        id: 't4',
        name: 'Signs and spaces',
        input: '+\n-\n 5\n7 8\n',
        expectedOutput: 'invalid\ninvalid\ninvalid\ninvalid',
        hidden: true,
      },
      {
        id: 't5',
        name: '64-bit limits',
        input: '9223372036854775807\n-9223372036854775808\n9223372036854775807\n',
        expectedOutput: 'valid 9223372036854775807\nvalid -9223372036854775808\nvalid 9223372036854775807',
        hidden: true,
      },
      { id: 't6', name: 'Decimals and hex', input: '1.5\n1e3\n0x10\n', expectedOutput: 'invalid\ninvalid\ninvalid', hidden: true },
    ],
  },

  /* ------------------------------------------------------------------ */
  /* 5. Normalise Spacing                                                */
  /* ------------------------------------------------------------------ */
  {
    id: 'normalise-spacing',
    title: 'Normalise Spacing',
    difficulty: 'easy',
    topics: ['clean-code', 'strings', 'edge-cases'],
    techniques: ['single pass', 'string building', 'state flag'],
    estimatedMinutes: 15,
    xp: 25,
    statement:
      'Typed text often has extra spaces: leading spaces, trailing spaces and runs of several spaces between words. Read one line of text and print it **normalised**: words separated by exactly one space, with no space at either end.\n\nFor example, the line `"  hello   world  "` prints `hello world`. A line of only spaces prints an empty line.\n\nTabs count as separators too.',
    inputFormat: 'One line of text (it may be empty and may contain spaces and tabs; at most 10000 characters).',
    outputFormat: 'One line: the text with collapsed and trimmed spaces, or an empty line if there are no words.',
    constraints: [
      '0 <= length of the line <= 10000',
      'The line contains printable ASCII characters, spaces and tabs',
      'Words are separated by one or more spaces or tabs',
    ],
    examples: [
      {
        input: '  hello   world  ',
        output: 'hello world',
        explanation: 'The leading and trailing spaces are removed, and the three spaces between the words become one.',
      },
      { input: '   ', output: '', explanation: 'There are no words, so the output line is empty.' },
    ],
    edgeCases: [
      'Empty line',
      'A line of only spaces',
      'Leading and trailing spaces',
      'Tabs count as separators',
      'A single word with no spaces',
    ],
    starterCode: `#include <iostream>
#include <string>

int main() {
    std::string line;
    std::getline(std::cin, line);

    // TODO: print the words of line separated by single spaces,
    // with no leading or trailing space.
    std::cout << line << '\\n';
    return 0;
}`,
    solution: `#include <iostream>
#include <string>

int main() {
    std::string line;
    std::getline(std::cin, line);

    std::string result;
    bool inWord = false;
    for (char ch : line) {
        if (ch == ' ' || ch == '\\t') {
            inWord = false;
        } else {
            if (!inWord && !result.empty()) {
                result += ' ';
            }
            result += ch;
            inWord = true;
        }
    }

    std::cout << result << '\\n';
    return 0;
}`,
    solutionExplanation:
      'The program builds the answer in a second string, one character at a time. A flag `inWord` remembers whether the previous character was part of a word. A space or tab simply clears the flag. Any other character starts or continues a word: if it starts a new word and the result is not empty, one space is added first, then the character. Because spaces are only added before a new word, there is never a leading space, never a trailing space and never two in a row.\n\nThe line is read with `std::getline`; `std::cin >> word` would stop at the first space and lose the rest of the line. The time is O(n) and the extra space is O(n) for the result. A common mistake is deleting spaces with `erase` inside a loop, which is O(n²) and easy to get wrong at the ends; another is using `line.find("  ")` repeatedly, which misses mixed tabs and spaces.',
    complexity: { time: 'O(n)', space: 'O(n)' },
    hints: [
      'Read the whole line with `std::getline`, not `std::cin >> word`, because you need the spaces to decide where words begin.',
      'Build the answer in a second `std::string`. Track whether the previous character was part of a word, so you know when a new word starts.',
      'When you see a non-space character and the previous character was a separator, append one space first unless the result is still empty. Then append the character. Spaces and tabs are skipped entirely.',
      '```\nresult = ""\ninWord = false\nfor ch in line:\n  if ch is space or tab: inWord = false\n  else:\n    if not inWord and result not empty: result += " "\n    result += ch\n    inWord = true\nprint result\n```',
    ],
    tests: [
      { id: 't1', name: 'Example', input: '  hello   world  \n', expectedOutput: 'hello world' },
      { id: 't2', name: 'Only spaces', input: '   \n', expectedOutput: '' },
      { id: 't3', name: 'Single word', input: 'one\n', expectedOutput: 'one', hidden: true },
      { id: 't4', name: 'Empty line', input: '', expectedOutput: '', hidden: true },
      { id: 't5', name: 'Tabs and spaces', input: 'a\t\tb   c\td\n', expectedOutput: 'a b c d', hidden: true },
      { id: 't6', name: 'Leading and interior runs', input: '  one  two  three  \n', expectedOutput: 'one two three', hidden: true },
    ],
  },

  /* ------------------------------------------------------------------ */
  /* 6. Fix the Running Minimum                                          */
  /* ------------------------------------------------------------------ */
  {
    id: 'fix-running-minimum',
    title: 'Fix the Running Minimum',
    difficulty: 'easy',
    topics: ['debugging', 'loops', 'edge-cases'],
    techniques: ['bug fixing', 'initialisation'],
    estimatedMinutes: 12,
    xp: 25,
    statement:
      'The starter program reads `n` integers and should print the **smallest** value. It works when a negative value appears, but it fails on lists where every value is positive.\n\nFind the bug and fix it. The result must be correct for every sign: all positive, all negative, a single value and repeated values.\n\nFor example, with the values `4 9 1 7 3` the answer is `1`. With `6 2 8` the starter wrongly prints `0`, a value that is not in the list.',
    inputFormat: 'Line 1: `n`. Line 2: `n` space-separated integers.',
    outputFormat: 'One integer: the smallest value.',
    constraints: ['1 <= n <= 100000', '-1000000000 <= a[i] <= 1000000000'],
    examples: [
      { input: '5\n4 9 1 7 3', output: '1', explanation: 'The smallest value is 1.' },
      { input: '3\n6 2 8', output: '2', explanation: 'The starter prints `0` here because `0` is smaller than every value it compares.' },
    ],
    edgeCases: [
      'All values positive (the starter fails here)',
      'All values negative',
      'Single value',
      'Duplicates of the minimum',
      'The minimum is the first or the last value',
    ],
    starterCode: `#include <iostream>

int main() {
    int n = 0;
    std::cin >> n;

    int smallest = 0;   // BUG: 0 is wrong when every value is positive
    for (int i = 0; i < n; ++i) {
        int x = 0;
        std::cin >> x;
        if (x < smallest) {
            smallest = x;
        }
    }

    std::cout << smallest << '\\n';
    return 0;
}`,
    solution: `#include <iostream>

int main() {
    int n = 0;
    std::cin >> n;

    int smallest = 0;
    std::cin >> smallest;          // the first value is the starting guess
    for (int i = 1; i < n; ++i) {
        int x = 0;
        std::cin >> x;
        if (x < smallest) {
            smallest = x;
        }
    }

    std::cout << smallest << '\\n';
    return 0;
}`,
    solutionExplanation:
      '`smallest` starts at `0`, which is not a neutral starting value for a minimum. If every value is positive, no value is smaller than 0, so the variable never changes and the program prints 0. The fix is to start from a value that is guaranteed not to exceed the real minimum: the first input value is the natural choice. Reading it directly into `smallest` and then looping from the second value keeps the comparison unchanged and works for positive, negative and zero inputs.\n\nThe time is O(n) and the space is O(1). Another valid fix is `int smallest = std::numeric_limits<int>::max();`, which is larger than every possible input value. A common wrong fix is to change the comparison to `<=`: it still never updates `smallest` when the values are positive.',
    complexity: { time: 'O(n)', space: 'O(1)' },
    hints: [
      'Trace the failing input `3` and `6 2 8` by hand. `smallest` starts at `0`, and no value is smaller than `0`, so it stays `0`.',
      'The starting guess for a minimum must be a real value from the input, or a value larger than any input. `0` is neither.',
      'Read the first number straight into `smallest`, then loop from the second number to the last.',
      '```\nread n\nread smallest   // the first value\nfor i = 1 to n-1:\n  read x\n  if x < smallest: smallest = x\nprint smallest\n```',
    ],
    tests: [
      { id: 't1', name: 'Example', input: '5\n4 9 1 7 3\n', expectedOutput: '1' },
      { id: 't2', name: 'All positive', input: '3\n6 2 8\n', expectedOutput: '2' },
      { id: 't3', name: 'All negative', input: '3\n-5 -2 -8\n', expectedOutput: '-8', hidden: true },
      { id: 't4', name: 'Single value', input: '1\n42\n', expectedOutput: '42', hidden: true },
      { id: 't5', name: 'All equal', input: '4\n5 5 5 5\n', expectedOutput: '5', hidden: true },
      {
        id: 't6',
        name: 'Extremes',
        input: '6\n1000000000 1000000000 -1000000000 0 1 2\n',
        expectedOutput: '-1000000000',
        hidden: true,
      },
    ],
  },
];
