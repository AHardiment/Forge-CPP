import type { Problem } from '../../types';

/** Build the input for the large missing-number test. */
function missingNumbersInput(n: number, missing: number): string {
  const out: string[] = [];
  for (let i = 0; i <= n; i++) {
    if (i !== missing) out.push(String(i));
  }
  return `${n}\n${out.join(' ')}\n`;
}

/**
 * Set C. Module 4 problems: arrays, strings, vectors and frequency counting.
 */
export const setCProblems: Problem[] = [
  /* ------------------------------------------------------------------ */
  /* 1. Border Sum of a Matrix                                           */
  /* ------------------------------------------------------------------ */
  {
    id: 'matrix-border-sum',
    title: 'Border Sum of a Matrix',
    difficulty: 'easy',
    topics: ['arrays', 'vectors'],
    techniques: ['2D grid', 'index arithmetic'],
    estimatedMinutes: 15,
    xp: 25,
    statement:
      "You are given a grid with `r` rows and `c` columns. The **border** is every cell in the first row, the last row, the first column or the last column.\n\nFind the sum of all border cells. Each border cell counts **once**, even when it sits in both a border row and a border column (a corner). Cells inside the border do not count.\n\nFor example, in the grid\n\n```\n1 2 3\n4 5 6\n7 8 9\n```\n\nthe border is `1, 2, 3, 6, 9, 8, 7, 4`, which sums to `40`. The centre `5` is not included.",
    inputFormat: 'Line 1: `r` and `c`.\nNext `r` lines: `c` space-separated integers each.',
    outputFormat: 'One integer: the sum of the border cells.',
    constraints: ['1 <= r, c <= 500', '-1000000000 <= grid[i][j] <= 1000000000', 'The sum fits in a signed 64-bit integer'],
    examples: [
      {
        input: '3 3\n1 2 3\n4 5 6\n7 8 9',
        output: '40',
        explanation: 'Top row `1 + 2 + 3`, bottom row `7 + 8 + 9`, and the two side cells `4` and `6` give `40`.',
      },
      {
        input: '1 4\n5 6 7 8',
        output: '26',
        explanation: 'With a single row, every cell is on the border, so the sum is `5 + 6 + 7 + 8 = 26`.',
      },
    ],
    edgeCases: [
      'A single row: every element is on the border',
      'A single column: every element is on the border',
      'A 1 × 1 grid: the one cell is the whole border',
      'Corners must not be counted twice',
      'Negative values on the border reduce the sum',
    ],
    starterCode: `#include <iostream>

int main() {
    int r = 0, c = 0;
    std::cin >> r >> c;

    long long sum = 0;
    for (int i = 0; i < r; ++i) {
        for (int j = 0; j < c; ++j) {
            long long x = 0;
            std::cin >> x;
            // TODO: add x to sum only when the cell is on the border.
        }
    }

    std::cout << sum << '\\n';
    return 0;
}`,
    solution: `#include <iostream>

int main() {
    int r = 0, c = 0;
    std::cin >> r >> c;

    long long sum = 0;
    for (int i = 0; i < r; ++i) {
        for (int j = 0; j < c; ++j) {
            long long x = 0;
            std::cin >> x;
            if (i == 0 || i == r - 1 || j == 0 || j == c - 1) {
                sum += x;
            }
        }
    }

    std::cout << sum << '\\n';
    return 0;
}`,
    solutionExplanation:
      'A cell `(i, j)` is on the border when it is in the first row (`i == 0`), the last row (`i == r - 1`), the first column (`j == 0`) or the last column (`j == c - 1`). Checking those four conditions for each cell as you read it means corners match several conditions but are added only once, because the addition happens once per cell.\n\nThe program needs no grid storage: it reads each value, decides, and discards it. Time is O(r × c) and extra space is O(1). The special shapes (one row, one column, one cell) need no separate code: for `r == 1`, both `i == 0` and `i == r - 1` are true for the only row, and the conditions still add each cell once.\n\nCommon mistakes: adding the first and last rows, then the first and last columns, which counts all four corners twice; and storing the total in `int`, which overflows once the border holds values near one billion.',
    complexity: { time: 'O(r * c)', space: 'O(1)' },
    hints: [
      'For each cell, decide from its coordinates whether it lies on the outer edge of the grid.',
      'A cell is on the border when its row is the first or the last, or its column is the first or the last. Test that when you read the value, so you never add a corner twice.',
      'Loop over every cell once. Use `if (i == 0 || i == r - 1 || j == 0 || j == c - 1) sum += x;`. Read and accumulate into `long long`.',
      '```\nsum = 0\nfor i in 0..r-1:\n  for j in 0..c-1:\n    read x\n    if i == 0 or i == r-1 or j == 0 or j == c-1:\n      sum += x\nprint sum\n```',
    ],
    tests: [
      { id: 't1', name: 'Example 3 x 3', input: '3 3\n1 2 3\n4 5 6\n7 8 9\n', expectedOutput: '40' },
      { id: 't2', name: 'Single row', input: '1 4\n5 6 7 8\n', expectedOutput: '26' },
      { id: 't3', name: 'Two by two', input: '2 2\n1 2\n3 4\n', expectedOutput: '10', hidden: true },
      { id: 't4', name: 'Single negative cell', input: '1 1\n-5\n', expectedOutput: '-5', hidden: true },
      { id: 't5', name: 'Single column', input: '4 1\n1\n2\n3\n4\n', expectedOutput: '10', hidden: true },
      { id: 't6', name: 'Large values', input: '4 4\n1000000000 1 1 1000000000\n1 2 2 1\n1 2 2 1\n1000000000 1 1 1000000000\n', expectedOutput: '4000000008', hidden: true },
    ],
  },

  /* ------------------------------------------------------------------ */
  /* 2. Find the Missing Number                                          */
  /* ------------------------------------------------------------------ */
  {
    id: 'missing-number',
    title: 'Find the Missing Number',
    difficulty: 'easy',
    topics: ['arrays', 'frequency-counting'],
    techniques: ['arithmetic sum', 'single pass'],
    estimatedMinutes: 12,
    xp: 25,
    statement:
      'You are given `n` **distinct** integers, each in the range `0` to `n` inclusive. The range has `n + 1` possible values, so exactly one value is missing.\n\nFind the missing value. You do not need to sort the numbers or use a counting table: the sum of all values from `0` to `n` is known, so the missing value is that total minus the sum of the numbers you were given.\n\nFor example, with `n = 5` and the numbers `0 1 2 3 5`, the total `0 + 1 + 2 + 3 + 4 + 5 = 15`; the given numbers sum to `11`; the missing value is `4`.',
    inputFormat: 'Line 1: `n`.\nLine 2: `n` space-separated distinct integers in `[0, n]`.',
    outputFormat: 'One integer: the missing value.',
    constraints: ['1 <= n <= 100000', '0 <= a[i] <= n', 'All `n` given values are distinct'],
    examples: [
      { input: '5\n0 1 2 3 5', output: '4', explanation: 'The values `0..5` sum to 15; the input sums to 11; `15 - 11 = 4`.' },
      { input: '3\n0 1 2', output: '3', explanation: 'The input contains `0, 1, 2`, so the only value left in `0..3` is `3`.' },
    ],
    edgeCases: [
      'The missing value is 0',
      'The missing value is n (the largest allowed value)',
      'n = 1: one of 0 and 1 is missing',
      'The numbers arrive in any order',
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

    // TODO: compute the sum of 0..n using long long, then print total - sum.
    (void)sum;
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

    long long total = static_cast<long long>(n) * (n + 1) / 2;
    std::cout << total - sum << '\\n';
    return 0;
}`,
    solutionExplanation:
      'The numbers `0, 1, ..., n` add up to `n * (n + 1) / 2`. The input contains every one of them except the missing value, so subtracting the input sum from that total leaves the missing value exactly, with no sorting and no extra storage.\n\nCast to `long long` before multiplying: for `n = 100000`, `n * (n + 1)` is about 10^10, which overflows a 32-bit `int`. The formula `n * (n + 1) / 2` gives an exact integer because one of `n` and `n + 1` is even, so dividing after multiplying loses nothing.\n\nAn alternative is to XOR every number from `0` to `n` together with every input value. Each value that appears twice cancels, leaving the missing one. That also runs in O(n) time and avoids overflow entirely. The sum method is easier to explain. Time is O(n), space is O(1).',
    complexity: { time: 'O(n)', space: 'O(1)' },
    hints: [
      'You know exactly which numbers should be there: every value from 0 to n. What do they add up to?',
      'The sum of `0..n` is `n * (n + 1) / 2`. Sum the input in one pass, then subtract.',
      'Use `long long` for the sums. With `n = 100000` the total is about 5 billion, which does not fit in `int`.',
      '```\nsum = 0\nfor each x in input: sum += x\ntotal = (long long)n * (n + 1) / 2\nprint total - sum\n```',
    ],
    tests: [
      { id: 't1', name: 'Example', input: '5\n0 1 2 3 5\n', expectedOutput: '4' },
      { id: 't2', name: 'Missing the largest', input: '3\n0 1 2\n', expectedOutput: '3' },
      { id: 't3', name: 'Missing zero', input: '1\n1\n', expectedOutput: '0', hidden: true },
      { id: 't4', name: 'Missing one', input: '1\n0\n', expectedOutput: '1', hidden: true },
      { id: 't5', name: 'Unsorted input', input: '8\n8 6 4 2 3 5 7 0\n', expectedOutput: '1', hidden: true },
      { id: 't6', name: 'Missing near the end', input: '9\n0 1 2 3 4 5 6 7 9\n', expectedOutput: '8', hidden: true },
      { id: 't7', name: 'Largest allowed n', input: missingNumbersInput(100000, 12345), expectedOutput: '12345', hidden: true },
    ],
  },

  /* ------------------------------------------------------------------ */
  /* 3. Caesar Shift                                                     */
  /* ------------------------------------------------------------------ */
  {
    id: 'caesar-cipher',
    title: 'Caesar Shift',
    difficulty: 'easy',
    topics: ['strings'],
    techniques: ['string building', 'modular arithmetic'],
    estimatedMinutes: 15,
    xp: 25,
    statement:
      'A Caesar cipher shifts every letter forward by a fixed number of places in the alphabet. With a shift of `k`, `a` becomes the letter `k` places after it, wrapping around so that the letter after `z` is `a`.\n\nRead a shift `k` and a line of text. Shift every **lowercase letter** forward by `k` places with wrap-around. Leave every other character exactly as it is: uppercase letters, digits, spaces and punctuation.\n\nFor example, with `k = 3`, `abc xyz` becomes `def abc`: `x`, `y` and `z` wrap around to `a`, `b` and `c`.',
    inputFormat: 'Line 1: `k` (`0 <= k <= 25`).\nLine 2: a line of at most 1000 characters, read to the end of the line (it may contain spaces).',
    outputFormat: 'One line: the shifted text.',
    constraints: ['0 <= k <= 25', 'The text has at most 1000 characters', 'The text is not empty and is read with getline'],
    examples: [
      { input: '3\nabc xyz', output: 'def abc', explanation: 'Each letter moves 3 forward; `x`, `y`, `z` wrap around to `a`, `b`, `c`.' },
      { input: '25\naz', output: 'zy', explanation: 'A shift of 25 is one step backwards: `a` becomes `z`, `z` becomes `y`.' },
    ],
    edgeCases: [
      'A shift of 0 leaves the text unchanged',
      'Letters near the end of the alphabet wrap around to `a`',
      'Uppercase letters, digits, spaces and punctuation must not change',
      'The whole line must be read, including spaces',
    ],
    starterCode: `#include <iostream>
#include <string>

int main() {
    int k = 0;
    std::cin >> k;

    // TODO: read the rest of the line AFTER the number with getline.
    std::string text;
    std::getline(std::cin, text);

    for (char& c : text) {
        // TODO: if c is a lowercase letter, shift it forward by k with wrap-around.
        (void)c;
    }

    std::cout << text << '\\n';
    return 0;
}`,
    solution: `#include <iostream>
#include <string>

int main() {
    int k = 0;
    std::cin >> k;

    std::string text;
    std::getline(std::cin >> std::ws, text);

    for (char& c : text) {
        if (c >= 'a' && c <= 'z') {
            c = static_cast<char>('a' + (c - 'a' + k) % 26);
        }
    }

    std::cout << text << '\\n';
    return 0;
}`,
    solutionExplanation:
      'Lowercase letters have consecutive character codes. Subtracting `\'a\'` turns a letter into a number from 0 to 25. Adding `k` and taking `% 26` keeps the result in that range and handles the wrap-around from `z` back to `a`. Adding `\'a\'` again turns the number back into a character. The condition `c >= \'a\' && c <= \'z\'` leaves uppercase letters, digits, spaces and punctuation untouched.\n\nReading the line needs care. `std::cin >> k` leaves the newline after the number in the input, and a plain `getline` would read an empty line. `std::getline(std::cin >> std::ws, text)` first skips that whitespace and then reads the whole line, spaces included. Because the loop uses `char& c`, each changed character is written back into the string.\n\nTime is O(n) for n characters and extra space is O(1) beyond the string itself. A quick self-check: with `k = 13`, shifting twice returns the original text (the famous ROT13).',
    complexity: { time: 'O(n)', space: 'O(1)' },
    hints: [
      'Read the whole line, not just one word. Then look at each character: is it a lowercase letter?',
      'Map a lowercase letter to 0 to 25 by subtracting `a`, add `k`, take `% 26`, then add `a` back.',
      'After `std::cin >> k`, use `std::getline(std::cin >> std::ws, text)` so the newline after the number does not give you an empty string.',
      '```\nif c is between a and z:\n  c = \'a\' + (c - \'a\' + k) % 26\n```',
    ],
    tests: [
      { id: 't1', name: 'Example', input: '3\nabc xyz\n', expectedOutput: 'def abc' },
      { id: 't2', name: 'Wrap around', input: '25\naz\n', expectedOutput: 'zy' },
      { id: 't3', name: 'Zero shift', input: '0\nhello world\n', expectedOutput: 'hello world', hidden: true },
      { id: 't4', name: 'ROT13', input: '13\nattack at dawn!\n', expectedOutput: 'nggnpx ng qnja!', hidden: true },
      { id: 't5', name: 'All wrap', input: '1\nzzz\n', expectedOutput: 'aaa', hidden: true },
      { id: 't6', name: 'Mixed characters', input: '4\nHello, World 2026\n', expectedOutput: 'Hipps, Wsvph 2026', hidden: true },
    ],
  },

  /* ------------------------------------------------------------------ */
  /* 4. Longest Word in a Line                                           */
  /* ------------------------------------------------------------------ */
  {
    id: 'longest-word',
    title: 'Longest Word in a Line',
    difficulty: 'beginner',
    topics: ['strings', 'iterators'],
    techniques: ['string scanning', 'single pass'],
    estimatedMinutes: 10,
    xp: 15,
    statement:
      'Read one line of lowercase words separated by single spaces. Find the **longest** word and print it followed by its length, separated by one space.\n\nIf two or more words share the greatest length, print the **first** one. For example, in `the quick brown fox`, `quick` and `brown` both have 5 letters, so the output is `quick 5`.',
    inputFormat: 'One line: at most 1000 characters, lowercase letters and single spaces. There is at least one word.',
    outputFormat: 'One line: `word length`.',
    constraints: ['1 <= number of words <= 500', 'The line has at most 1000 characters', 'Words contain only lowercase letters, separated by single spaces'],
    examples: [
      { input: 'the quick brown fox', output: 'quick 5', explanation: '`quick` and `brown` are both length 5; the first one wins.' },
      { input: 'go to the moon', output: 'moon 4', explanation: '`moon` has 4 letters, which is longer than `the` (3) and `go` (2).' },
    ],
    edgeCases: [
      'A single word',
      'A tie: the first longest word must be printed',
      'All words have one letter',
      'The longest word is the last one',
    ],
    starterCode: `#include <iostream>
#include <sstream>
#include <string>

int main() {
    std::string line;
    std::getline(std::cin, line);

    std::istringstream in(line);
    std::string word;
    std::string best;
    int bestLength = 0;

    while (in >> word) {
        // TODO: if word is longer than bestLength, remember it.
        (void)word;
    }

    std::cout << best << ' ' << bestLength << '\\n';
    return 0;
}`,
    solution: `#include <iostream>
#include <sstream>
#include <string>

int main() {
    std::string line;
    std::getline(std::cin, line);

    std::istringstream in(line);
    std::string word;
    std::string best;
    int bestLength = 0;

    while (in >> word) {
        int length = static_cast<int>(word.size());
        if (length > bestLength) {
            bestLength = length;
            best = word;
        }
    }

    std::cout << best << ' ' << bestLength << '\\n';
    return 0;
}`,
    solutionExplanation:
      '`std::getline` reads the whole line, spaces included. An `std::istringstream` wrapped around the line lets `while (in >> word)` pull out one word at a time, split at spaces, without writing an index loop.\n\nThe update uses a **strict** comparison: `length > bestLength`. A word that ties the current best does not replace it, so the first longest word wins. When the loop ends, `best` and `bestLength` hold the answer.\n\nEach word is scanned once, so the time is O(n) for a line of n characters. The extra space is O(1) beyond the stored words and the stream. If you prefer not to use a stringstream, you can scan the line by hand, starting a new word after every space. The stringstream version is shorter and less error-prone.',
    complexity: { time: 'O(n)', space: 'O(1)' },
    hints: [
      'Read the whole line first. Then split it into words: one way is to wrap the line in a `std::istringstream` and read words with `>>`.',
      'Keep two variables: the best word and its length. For each word, compare its length with the best length so far.',
      'Use a strict `>` comparison so a later word of equal length does not replace the first one. `word.size()` gives the length.',
      '```\nbest = ""; bestLength = 0\nwhile read word from line:\n  len = word.size()\n  if len > bestLength:\n    bestLength = len; best = word\nprint best, bestLength\n```',
    ],
    tests: [
      { id: 't1', name: 'Example with a tie', input: 'the quick brown fox\n', expectedOutput: 'quick 5' },
      { id: 't2', name: 'Last word wins', input: 'go to the moon\n', expectedOutput: 'moon 4' },
      { id: 't3', name: 'Single word', input: 'one\n', expectedOutput: 'one 3', hidden: true },
      { id: 't4', name: 'Many equal lengths', input: 'aa bbb cc dddd ee\n', expectedOutput: 'dddd 4', hidden: true },
      { id: 't5', name: 'Growing lengths', input: 'ab abc abcd\n', expectedOutput: 'abcd 4', hidden: true },
      { id: 't6', name: 'One-letter words', input: 'a b c\n', expectedOutput: 'a 1', hidden: true },
    ],
  },

  /* ------------------------------------------------------------------ */
  /* 5. Median of the Numbers                                            */
  /* ------------------------------------------------------------------ */
  {
    id: 'median-of-array',
    title: 'Median of the Numbers',
    difficulty: 'easy',
    topics: ['vectors', 'sorting-basics'],
    techniques: ['sorting', 'integer arithmetic'],
    estimatedMinutes: 15,
    xp: 30,
    statement:
      'You are given `n` integers. The **median** is the middle value when they are sorted.\n\n- If `n` is odd, print the middle value as an integer.\n- If `n` is even, the median is the average of the two middle values. Print it as an integer when the average is a whole number, otherwise print it with `.5` (for example `2.5` or `-1.5`).\n\nFor example, `9 1 5 3 7` sorts to `1 3 5 7 9`, so the median is `5`. For `1 2 3 4`, the two middle values are `2` and `3`, so the median is `2.5`.',
    inputFormat: 'Line 1: `n`.\nLine 2: `n` space-separated integers.',
    outputFormat: 'One line: the median as described above.',
    constraints: ['1 <= n <= 100000', '-1000000000 <= a[i] <= 1000000000'],
    examples: [
      { input: '5\n9 1 5 3 7', output: '5', explanation: 'Sorted: `1 3 5 7 9`. There are 5 values, so the middle one is `5`.' },
      { input: '4\n1 2 3 4', output: '2.5', explanation: 'The two middle values are `2` and `3`; their average is `2.5`.' },
    ],
    edgeCases: [
      'n = 1: the single value is the median',
      'An even count whose middle values average to a whole number',
      'Negative middle values (the `.5` format must be kept)',
      'The two middle values sum to a negative odd number',
    ],
    starterCode: `#include <algorithm>
#include <iostream>
#include <vector>

int main() {
    int n = 0;
    std::cin >> n;
    std::vector<long long> a(n);
    for (int i = 0; i < n; ++i) {
        std::cin >> a[i];
    }

    // TODO: sort a ascending.

    if (n % 2 == 1) {
        // TODO: print the middle element.
    } else {
        // TODO: average the two middle elements and print it:
        // an integer when the sum is even, otherwise with .5.
        long long sum = a[n / 2 - 1] + a[n / 2];
        (void)sum;
    }
    return 0;
}`,
    solution: `#include <algorithm>
#include <iomanip>
#include <iostream>
#include <vector>

int main() {
    int n = 0;
    std::cin >> n;
    std::vector<long long> a(n);
    for (int i = 0; i < n; ++i) {
        std::cin >> a[i];
    }

    std::sort(a.begin(), a.end());

    if (n % 2 == 1) {
        std::cout << a[n / 2] << '\\n';
    } else {
        long long sum = a[n / 2 - 1] + a[n / 2];
        if (sum % 2 == 0) {
            std::cout << sum / 2 << '\\n';
        } else {
            std::cout << std::fixed << std::setprecision(1)
                      << static_cast<double>(sum) / 2.0 << '\\n';
        }
    }
    return 0;
}`,
    solutionExplanation:
      'Sorting puts the values in order, so the median depends only on the middle positions. For an odd count, the middle index is `n / 2` (integer division), with `(n - 1) / 2` values on each side. For an even count, the two middle values are at indexes `n / 2 - 1` and `n / 2`, and the median is their average.\n\nThe average is printed with integer arithmetic when possible. If `a + b` is even, `(a + b) / 2` is exact. If it is odd, the true average ends in `.5`; dividing as `double` with one decimal place prints `2.5` or `-1.5` correctly. `sum` is `long long` because two values near one billion add up to two billion, which overflows a 32-bit `int` (the answer itself fits, the intermediate sum does not).\n\nSorting dominates: O(n log n) time and O(n) space for the vector. For a faster selection of the middle element without a full sort, `std::nth_element` gives O(n) average time; sorting is simpler and fast enough here.\n\nCommon mistakes: using `n / 2 - 1` and `n / 2 + 1` as the middle pair (the upper middle is `n / 2`, not `n / 2 + 1`), and printing with integer division for the even case, which prints `2` instead of `2.5`.',
    complexity: { time: 'O(n log n)', space: 'O(n)' },
    hints: [
      'The median is defined on sorted order. Sort the values first, then only two positions matter.',
      'For odd `n`, the middle index is `n / 2`. For even `n`, the two middle indexes are `n / 2 - 1` and `n / 2`.',
      'Add the two middle values into a `long long sum`. If `sum % 2 == 0`, print `sum / 2`; otherwise print `sum / 2.0` with one decimal place using `std::fixed` and `std::setprecision(1)`.',
      '```\nsort(a)\nif n is odd: print a[n / 2]\nelse:\n  sum = a[n/2 - 1] + a[n/2]\n  if sum is even: print sum / 2\n  else: print sum / 2.0 with one decimal\n```',
    ],
    tests: [
      { id: 't1', name: 'Odd count', input: '5\n9 1 5 3 7\n', expectedOutput: '5' },
      { id: 't2', name: 'Even count with .5', input: '4\n1 2 3 4\n', expectedOutput: '2.5' },
      { id: 't3', name: 'Even count, whole average', input: '4\n2 4 6 8\n', expectedOutput: '5', hidden: true },
      { id: 't4', name: 'Single value', input: '1\n-7\n', expectedOutput: '-7', hidden: true },
      { id: 't5', name: 'Unsorted even count', input: '6\n10 2 8 4 6 12\n', expectedOutput: '7', hidden: true },
      { id: 't6', name: 'Negative half', input: '4\n-3 -2 -1 0\n', expectedOutput: '-1.5', hidden: true },
      { id: 't7', name: 'Extremes cancel', input: '2\n1000000000 -1000000000\n', expectedOutput: '0', hidden: true },
    ],
  },

  /* ------------------------------------------------------------------ */
  /* 6. Common Values                                                    */
  /* ------------------------------------------------------------------ */
  {
    id: 'intersection-of-arrays',
    title: 'Common Values',
    difficulty: 'easy',
    topics: ['vectors', 'sorting-basics', 'frequency-counting'],
    techniques: ['sort and two pointers', 'deduplication'],
    estimatedMinutes: 18,
    xp: 30,
    statement:
      'You are given two integer arrays. Print every **distinct** value that appears in **both** arrays, in ascending order, separated by single spaces. If the arrays have no value in common, print `none`.\n\nEach common value is printed once, even if it appears several times in either array.\n\nFor example, the arrays `1 2 2 3 4` and `2 4 6` share the distinct values `2` and `4`, so the output is `2 4`.',
    inputFormat: 'Line 1: `n`.\nLine 2: `n` space-separated integers.\nLine 3: `m`.\nLine 4: `m` space-separated integers.',
    outputFormat: 'One line: the common distinct values in ascending order separated by single spaces, or `none`.',
    constraints: ['1 <= n, m <= 100000', '-1000000000 <= a[i], b[i] <= 1000000000'],
    examples: [
      { input: '5\n1 2 2 3 4\n3\n2 4 6', output: '2 4', explanation: 'Both arrays contain `2` and `4`; `2` is printed once even though the first array has it twice.' },
      { input: '3\n1 2 3\n3\n4 5 6', output: 'none', explanation: 'No value appears in both arrays.' },
    ],
    edgeCases: [
      'A value repeated many times in one or both arrays is still printed once',
      'The arrays are already sorted, or sorted in reverse',
      'No value is common: print `none`',
      'Negative values must sort before positive ones',
    ],
    starterCode: `#include <algorithm>
#include <iostream>
#include <vector>

int main() {
    int n = 0;
    std::cin >> n;
    std::vector<long long> a(n);
    for (int i = 0; i < n; ++i) {
        std::cin >> a[i];
    }
    int m = 0;
    std::cin >> m;
    std::vector<long long> b(m);
    for (int i = 0; i < m; ++i) {
        std::cin >> b[i];
    }

    // TODO: sort and deduplicate a and b.
    // TODO: collect the values present in both, in ascending order.

    std::vector<long long> common;
    if (common.empty()) {
        std::cout << "none" << '\\n';
    } else {
        for (std::size_t k = 0; k < common.size(); ++k) {
            if (k > 0) {
                std::cout << ' ';
            }
            std::cout << common[k];
        }
        std::cout << '\\n';
    }
    return 0;
}`,
    solution: `#include <algorithm>
#include <iostream>
#include <vector>

int main() {
    int n = 0;
    std::cin >> n;
    std::vector<long long> a(n);
    for (int i = 0; i < n; ++i) {
        std::cin >> a[i];
    }
    int m = 0;
    std::cin >> m;
    std::vector<long long> b(m);
    for (int i = 0; i < m; ++i) {
        std::cin >> b[i];
    }

    std::sort(a.begin(), a.end());
    a.erase(std::unique(a.begin(), a.end()), a.end());
    std::sort(b.begin(), b.end());
    b.erase(std::unique(b.begin(), b.end()), b.end());

    std::vector<long long> common;
    std::size_t i = 0;
    std::size_t j = 0;
    while (i < a.size() && j < b.size()) {
        if (a[i] == b[j]) {
            common.push_back(a[i]);
            ++i;
            ++j;
        } else if (a[i] < b[j]) {
            ++i;
        } else {
            ++j;
        }
    }

    if (common.empty()) {
        std::cout << "none" << '\\n';
    } else {
        for (std::size_t k = 0; k < common.size(); ++k) {
            if (k > 0) {
                std::cout << ' ';
            }
            std::cout << common[k];
        }
        std::cout << '\\n';
    }
    return 0;
}`,
    solutionExplanation:
      'Sort both arrays and remove their duplicates with the `std::unique` plus `erase` idiom. After that, each array is a strictly increasing list, and the classic two-pointer merge finds the common values: compare the front values of the two remaining parts. If they are equal, the value is common, so push it and advance both pointers. If `a[i] < b[j]`, no remaining element of `b` can equal `a[i]`, so advance `i`. Otherwise advance `j`. Each pointer moves forward only, so the scan is O(n + m).\n\nSorting costs O(n log n + m log m), which is the dominant term. The common vector is already in ascending order because the pointers only move forward through sorted data. The space is O(n + m) for the vectors and the result.\n\nThe erase idiom deserves a close look: `std::unique` moves the distinct values to the front and returns an iterator to the new logical end, but it does not shrink the vector. `erase` removes the leftover tail. Forgetting the `erase` leaves duplicate garbage values after the unique part.\n\nAn alternative is to insert all values of one array into an `std::unordered_set` and test the other array against it. That is O(n + m) expected time, but the output would not be sorted unless you sort it afterwards. Sorting and two pointers give the requested order directly.',
    complexity: { time: 'O(n log n + m log m)', space: 'O(n + m)' },
    hints: [
      'Duplicates in the input make direct comparison messy. Sort both arrays and remove duplicates first.',
      'With two sorted, duplicate-free arrays, compare their current values with two pointers. Equal means common; the smaller one can be skipped.',
      'Use `std::unique` followed by `erase` to deduplicate after sorting. Then advance `i`, `j`, or both depending on the comparison, and push equal values to a result vector.',
      '```\nsort and unique a\nsort and unique b\ni = 0; j = 0\nwhile i < a.size and j < b.size:\n  if a[i] == b[j]: add a[i]; i++; j++\n  else if a[i] < b[j]: i++\n  else: j++\n```',
    ],
    tests: [
      { id: 't1', name: 'Example', input: '5\n1 2 2 3 4\n3\n2 4 6\n', expectedOutput: '2 4' },
      { id: 't2', name: 'No common value', input: '3\n1 2 3\n3\n4 5 6\n', expectedOutput: 'none' },
      { id: 't3', name: 'Repeated values', input: '4\n5 5 5 5\n2\n5 5\n', expectedOutput: '5', hidden: true },
      { id: 't4', name: 'Single common value', input: '1\n7\n1\n7\n', expectedOutput: '7', hidden: true },
      { id: 't5', name: 'Reverse sorted input', input: '5\n10 9 8 7 6\n5\n1 2 3 8 9\n', expectedOutput: '8 9', hidden: true },
      { id: 't6', name: 'Negative values', input: '6\n0 -1 2 3 -1 4\n4\n-1 4 0 100\n', expectedOutput: '-1 0 4', hidden: true },
    ],
  },

  /* ------------------------------------------------------------------ */
  /* 7. String Rotation Check                                            */
  /* ------------------------------------------------------------------ */
  {
    id: 'is-rotation',
    title: 'String Rotation Check',
    difficulty: 'intermediate',
    topics: ['strings', 'frequency-counting'],
    techniques: ['string doubling', 'substring search'],
    estimatedMinutes: 20,
    xp: 35,
    statement:
      'A **rotation** of a string moves some characters from the front to the end, keeping the order of the rest. For example, the rotations of `abcde` include `cdeab` (move `ab`) and `eabcd` (move `abcd`). Rotating by 0 characters is allowed, so a string is a rotation of itself.\n\nRead two lines, `a` and `b`. Print `yes` if `b` is a rotation of `a`, otherwise `no`. Rotations must have the same length as the original.\n\nHint: every rotation of `a` appears as a substring of `a` written twice in a row.',
    inputFormat: 'Line 1: string `a`.\nLine 2: string `b`.\nBoth strings contain only lowercase letters.',
    outputFormat: 'One line: `yes` or `no`.',
    constraints: ['1 <= |a|, |b| <= 100000', 'Both strings contain only lowercase letters'],
    examples: [
      { input: 'abcde\ncdeab', output: 'yes', explanation: 'Move `ab` from the front of `abcde` to the end to get `cdeab`.' },
      { input: 'abcde\nabced', output: 'no', explanation: '`abced` has the same letters but is not a rotation: the order of `e` and `d` is swapped.' },
    ],
    edgeCases: [
      'The two strings have different lengths: always `no`',
      'The strings are identical: `yes` (a rotation by 0)',
      'A rotation that moves one character',
      'Strings with only one character',
      'Repeated letters, such as `aab` and `aba`',
    ],
    starterCode: `#include <iostream>
#include <string>

int main() {
    std::string a, b;
    std::getline(std::cin >> std::ws, a);
    std::getline(std::cin >> std::ws, b);

    // TODO: if the lengths differ, print "no" and return.
    // TODO: search for b inside a written twice in a row.

    std::cout << "no" << '\\n';
    return 0;
}`,
    solution: `#include <iostream>
#include <string>

int main() {
    std::string a, b;
    std::getline(std::cin >> std::ws, a);
    std::getline(std::cin >> std::ws, b);

    if (a.size() != b.size()) {
        std::cout << "no" << '\\n';
        return 0;
    }

    std::string doubled = a + a;
    if (doubled.find(b) != std::string::npos) {
        std::cout << "yes" << '\\n';
    } else {
        std::cout << "no" << '\\n';
    }
    return 0;
}`,
    solutionExplanation:
      'Write `a` twice: `abcdeabcde`. Every rotation of `a` is a contiguous block of length `|a|` inside that doubled string. Starting at index 0 gives `abcde`, at 1 gives `bcdea`, at 2 gives `cdeab`, and so on. There are exactly `|a|` start positions up to and including index `|a|` in the doubled string, so a match of length `|a|` in `a + a` is always a valid rotation.\n\nIf the lengths differ, `b` cannot be a rotation, and the check returns `no` immediately. The doubled string takes O(n) memory, and the substring search takes O(n) typical time; `std::string::find` has no strict linear guarantee in the standard, so its worst case is O(n · m) with naive implementations. For comparison-based search algorithms such as KMP, the search is guaranteed O(n), but that is far more code than this problem needs.\n\nWhy check only a rotation and not an anagram? `abced` has the same letter counts as `abcde` but wrong order, so a frequency check is necessary and not sufficient. The doubled string checks the order too.\n\nCommon mistakes: searching inside `a` alone, which misses every rotation except the original; and forgetting the length check, which lets `b = "abcdeabcde"` match the doubled string even though its length is wrong.',
    complexity: { time: 'O(n^2) worst case, O(n) typical', space: 'O(n)' },
    hints: [
      'Rotations keep the same length and the same letters. First reject different lengths.',
      'All rotations of `a` are hidden inside `a + a`. For example, `abc` written twice is `abcabc`, which contains `abc`, `bca` and `cab`.',
      'Build `std::string doubled = a + a;` and check `doubled.find(b) != std::string::npos`.',
      '```\nif a.size() != b.size(): print no; return\ndoubled = a + a\nif doubled.find(b) != npos: print yes\nelse: print no\n```',
    ],
    tests: [
      { id: 't1', name: 'Example rotation', input: 'abcde\ncdeab\n', expectedOutput: 'yes' },
      { id: 't2', name: 'Anagram but not a rotation', input: 'abcde\nabced\n', expectedOutput: 'no' },
      { id: 't3', name: 'Single character equal', input: 'a\na\n', expectedOutput: 'yes', hidden: true },
      { id: 't4', name: 'Identical strings', input: 'ab\nab\n', expectedOutput: 'yes', hidden: true },
      { id: 't5', name: 'Repeated letters', input: 'aab\naba\n', expectedOutput: 'yes', hidden: true },
      { id: 't6', name: 'Different lengths', input: 'abc\nab\n', expectedOutput: 'no', hidden: true },
      { id: 't7', name: 'All same letter', input: 'aaaa\naaaa\n', expectedOutput: 'yes', hidden: true },
    ],
  },

  /* ------------------------------------------------------------------ */
  /* 8. First Non-Repeating Character                                    */
  /* ------------------------------------------------------------------ */
  {
    id: 'first-unique-char',
    title: 'First Non-Repeating Character',
    difficulty: 'easy',
    topics: ['strings', 'frequency-counting'],
    techniques: ['frequency array', 'two passes'],
    estimatedMinutes: 12,
    xp: 30,
    statement:
      'Read a string of lowercase letters. Print the **first** character that appears exactly once in the whole string.\n\nIf every character appears two or more times, print `-1`. For example, in `aabcc` the first non-repeating character is `b`; in `aabb` every character repeats, so the answer is `-1`.',
    inputFormat: 'One line: a string of lowercase letters with no spaces.',
    outputFormat: 'One line: the first non-repeating character, or `-1`.',
    constraints: ['1 <= length <= 100000', 'The string contains only lowercase letters'],
    examples: [
      { input: 'aabcc', output: 'b', explanation: '`a` and `c` appear twice; `b` appears once, and it is the first character with count 1.' },
      { input: 'aabb', output: '-1', explanation: 'Both `a` and `b` appear twice, so no character is unique.' },
    ],
    edgeCases: [
      'A single character is always unique',
      'Every character repeats: print `-1`',
      'The unique character is the last one',
      'A character that appears once comes before characters that appear twice',
    ],
    starterCode: `#include <array>
#include <iostream>
#include <string>

int main() {
    std::string s;
    std::cin >> s;

    std::array<int, 26> freq{};
    for (char c : s) {
        // TODO: count each character.
        (void)c;
    }

    for (char c : s) {
        // TODO: if the count of c is 1, print c and return.
        (void)c;
    }

    std::cout << -1 << '\\n';
    return 0;
}`,
    solution: `#include <array>
#include <iostream>
#include <string>

int main() {
    std::string s;
    std::cin >> s;

    std::array<int, 26> freq{};
    for (char c : s) {
        ++freq[c - 'a'];
    }

    for (char c : s) {
        if (freq[c - 'a'] == 1) {
            std::cout << c << '\\n';
            return 0;
        }
    }

    std::cout << -1 << '\\n';
    return 0;
}`,
    solutionExplanation:
      'The answer depends on counts from the whole string, so one pass is not enough: a character that looks unique early may appear again later. The first pass fills a frequency array of 26 counters. The second pass walks the string again **in order** and prints the first character whose counter is exactly 1. If no such character exists, the program reaches the final `std::cout << -1`.\n\nTime is O(n) for the two passes, and space is a fixed 26 counters: O(1). The early `return 0` stops the program as soon as the answer is printed, so the characters after the answer are never examined. If the input alphabet could be any character, `std::unordered_map<char, int>` would replace the fixed array; for lowercase letters the array is faster and smaller.\n\nA common mistake is to look only at the last count seen during the first pass. A character with count 1 at some point can become count 2 later, which is why the second pass is needed.',
    complexity: { time: 'O(n)', space: 'O(1)' },
    hints: [
      'You cannot know whether a character is unique until you have seen the whole string. First count every character.',
      'Map each lowercase letter to an index with `c - \'a\'` and keep 26 counters. Then walk the string again from the start.',
      'In the second pass, check `freq[c - \'a\'] == 1` and print the first character that passes. If the loop ends, print `-1`.',
      '```\nfreq = 26 zeros\nfor c in s: ++freq[c - \'a\']\nfor c in s:\n  if freq[c - \'a\'] == 1: print c; return\nprint -1\n```',
    ],
    tests: [
      { id: 't1', name: 'Example', input: 'aabcc\n', expectedOutput: 'b' },
      { id: 't2', name: 'All repeat', input: 'aabb\n', expectedOutput: '-1' },
      { id: 't3', name: 'Single character', input: 'z\n', expectedOutput: 'z', hidden: true },
      { id: 't4', name: 'Unique in the middle', input: 'abacaba\n', expectedOutput: 'c', hidden: true },
      { id: 't5', name: 'Two of each', input: 'abcabc\n', expectedOutput: '-1', hidden: true },
      { id: 't6', name: 'Unique at the end', input: 'aabbccd\n', expectedOutput: 'd', hidden: true },
      { id: 't7', name: 'Mixed word', input: 'leetcode\n', expectedOutput: 'l', hidden: true },
    ],
  },
];
