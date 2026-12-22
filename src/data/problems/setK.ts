import type { Problem } from '../../types';

/* ------------------------------------------------------------------ */
/* Large test builders                                                 */
/* ------------------------------------------------------------------ */

/** Two 10,000-letter words with a consistent letter-to-letter mapping. */
function isomorphicLargeCase(): { input: string; expectedOutput: string } {
  const a = 'abcdefghij';
  const b = 'zyxwvutsrq';
  let s = '';
  let t = '';
  for (let i = 0; i < 1000; i++) {
    s += a;
    t += b;
  }
  return { input: `${s}\n${t}\n`, expectedOutput: 'YES' };
}

/** 100,000 non-overlapping one-unit meetings: greedy can attend all of them. */
function meetingCase(): { input: string; expectedOutput: string } {
  const lines: string[] = [];
  for (let i = 0; i < 100000; i++) lines.push(`${2 * i} ${2 * i + 1}`);
  return { input: `100000\n${lines.join('\n')}\n`, expectedOutput: '100000' };
}

/**
 * Set K (Module 12): assessment-style problems that reward clean
 * decoding, a deliberate structure choice and an incremental solution.
 */
export const setKProblems: Problem[] = [
  /* ------------------------------------------------------------------ */
  /* 1. Spiral Matrix Order                                              */
  /* ------------------------------------------------------------------ */
  {
    id: 'spiral-order',
    title: 'Spiral Matrix Order',
    difficulty: 'intermediate',
    topics: ['arrays', 'problem-decomposition'],
    techniques: ['boundaries', 'simulation'],
    estimatedMinutes: 22,
    xp: 40,
    statement:
      'You are given a grid with `r` rows and `c` columns. Starting at the top-left cell, walk around the grid in a **clockwise spiral**: across the top row, down the right column, back along the bottom row, up the left column, then the same pattern on the inner rectangle that remains.\n\nPrint every cell in the order you visit it, on one line, separated by single spaces. Each cell appears exactly once.\n\nFor example, in\n\n```\n1 2 3\n4 5 6\n7 8 9\n```\n\nthe order is `1 2 3 6 9 8 7 4 5`: top row, right column, bottom row, left column, then the centre.',
    inputFormat: 'Line 1: `r` and `c`.\\nNext `r` lines: `c` space-separated integers each.',
    outputFormat: 'One line: all `r * c` values in clockwise spiral order, separated by single spaces.',
    constraints: ['1 <= r, c <= 300', '-1000000000 <= grid[i][j] <= 1000000000'],
    examples: [
      {
        input: '3 3\n1 2 3\n4 5 6\n7 8 9',
        output: '1 2 3 6 9 8 7 4 5',
        explanation: 'Top row `1 2 3`, right column `6 9`, bottom row `8 7`, left column `4`, then the centre `5`.',
      },
      {
        input: '2 4\n1 2 3 4\n5 6 7 8',
        output: '1 2 3 4 8 7 6 5',
        explanation: 'Top row `1 2 3 4`, then the right column goes down to `8`, and the bottom row returns `7 6 5`.',
      },
    ],
    edgeCases: [
      'A single row: the spiral is just that row',
      'A single column: the spiral is just that column',
      'A 1 × 1 grid',
      'A grid whose inner rectangle disappears between layers',
      'Non-square grids, where the last layer may be only a row or only a column',
    ],
    starterCode: `#include <iostream>
#include <vector>

int main() {
    int r = 0, c = 0;
    std::cin >> r >> c;
    std::vector<std::vector<long long>> g(r, std::vector<long long>(c));
    for (int i = 0; i < r; ++i) {
        for (int j = 0; j < c; ++j) {
            std::cin >> g[i][j];
        }
    }

    // TODO: keep four boundaries (top, bottom, left, right) and walk the
    // outer ring, then shrink the boundaries until they cross.
    // Print each value with a single space between values (no space after the last).

    return 0;
}`,
    solution: `#include <iostream>
#include <vector>

int main() {
    std::ios::sync_with_stdio(false);
    std::cin.tie(nullptr);

    int r = 0, c = 0;
    std::cin >> r >> c;
    std::vector<std::vector<long long>> g(r, std::vector<long long>(c));
    for (int i = 0; i < r; ++i) {
        for (int j = 0; j < c; ++j) {
            std::cin >> g[i][j];
        }
    }

    int top = 0, bottom = r - 1, left = 0, right = c - 1;
    std::vector<long long> order;
    order.reserve(static_cast<std::size_t>(r) * c);

    while (top <= bottom && left <= right) {
        for (int j = left; j <= right; ++j) order.push_back(g[top][j]);
        ++top;
        for (int i = top; i <= bottom; ++i) order.push_back(g[i][right]);
        --right;
        if (top <= bottom) {
            for (int j = right; j >= left; --j) order.push_back(g[bottom][j]);
            --bottom;
        }
        if (left <= right) {
            for (int i = bottom; i >= top; --i) order.push_back(g[i][left]);
            ++left;
        }
    }

    for (std::size_t k = 0; k < order.size(); ++k) {
        if (k > 0) std::cout << ' ';
        std::cout << order[k];
    }
    std::cout << '\\n';
    return 0;
}`,
    solutionExplanation:
      'Keep four boundaries: `top`, `bottom`, `left` and `right`. One turn of the loop walks the outer ring in four straight runs (top row left to right, right column top to bottom, bottom row right to left, left column bottom to top), then moves the boundaries one step inward.\n\nThe two `if` guards before the bottom row and the left column are what make the algorithm work for non-square grids and thin layers. After taking the top row and the right column, the remaining layer may be empty, or a single row, or a single column. Without the guards, a single row would be printed twice (once left to right, once right to left).\n\nEvery cell is appended once, so the time is `O(r * c)` and the output vector uses `O(r * c)` space (it could be printed straight away with a `first` flag to save the vector).\n\nCommon mistakes: forgetting the guards and duplicating the middle row or column; printing a trailing space after the last number; and writing four separate loops that assume `r == c`. Statement constraints here are small (300 × 300), but the same boundary pattern scales to much larger grids.',
    complexity: { time: 'O(r * c)', space: 'O(r * c)' },
    hints: [
      'You do not need to move a robot cell by cell. Think of the grid as layers, each with a top, bottom, left and right edge.',
      'Walk one ring with four straight `for` loops, then move `top++`, `bottom--`, `left++`, `right--` and repeat while `top <= bottom` and `left <= right`.',
      'Before the bottom-row loop, check `top <= bottom`, so a single remaining row is not printed twice. Before the left-column loop, check `left <= right`, so a single remaining column is not printed twice.',
      '```\nwhile top <= bottom and left <= right:\n  print row top, j = left..right; top++\n  print col right, i = top..bottom; right--\n  if top <= bottom: print row bottom reversed; bottom--\n  if left <= right: print col left reversed; left++\n```',
    ],
    tests: [
      { id: 't1', name: '3 x 3 example', input: '3 3\n1 2 3\n4 5 6\n7 8 9\n', expectedOutput: '1 2 3 6 9 8 7 4 5' },
      { id: 't2', name: '2 x 4 example', input: '2 4\n1 2 3 4\n5 6 7 8\n', expectedOutput: '1 2 3 4 8 7 6 5' },
      { id: 't3', name: '1 x 1 grid', input: '1 1\n7\n', expectedOutput: '7', hidden: true },
      { id: 't4', name: 'Single column', input: '3 1\n1\n2\n3\n', expectedOutput: '1 2 3', hidden: true },
      { id: 't5', name: '4 x 3 grid', input: '4 3\n1 2 3\n4 5 6\n7 8 9\n10 11 12\n', expectedOutput: '1 2 3 6 9 12 11 10 7 4 5 8', hidden: true },
      { id: 't6', name: '5 x 2 grid', input: '5 2\n1 2\n3 4\n5 6\n7 8\n9 10\n', expectedOutput: '1 2 4 6 8 10 9 7 5 3', hidden: true },
      { id: 't7', name: 'Negative values', input: '2 2\n-1 -2\n-3 -4\n', expectedOutput: '-1 -2 -4 -3', hidden: true },
    ],
  },

  /* ------------------------------------------------------------------ */
  /* 2. Rotate Matrix 90 Degrees                                         */
  /* ------------------------------------------------------------------ */
  {
    id: 'rotate-matrix-90',
    title: 'Rotate Matrix 90 Degrees',
    difficulty: 'intermediate',
    topics: ['arrays', 'problem-decomposition'],
    techniques: ['index mapping', '2D grid'],
    estimatedMinutes: 18,
    xp: 40,
    statement:
      'You are given a square grid with `n` rows and `n` columns. Rotate it **90 degrees clockwise** and print the result.\n\nThe cell that was at row `i`, column `j` moves to row `j`, column `n - 1 - i`. Equivalently, the first row of the result is the first column of the input read from bottom to top.\n\nFor example, `1 2 / 3 4` becomes `3 1 / 4 2`.',
    inputFormat: 'Line 1: `n`.\\nNext `n` lines: `n` space-separated integers each.',
    outputFormat: '`n` lines, each with `n` space-separated integers: the rotated grid.',
    constraints: ['1 <= n <= 300', '-1000000000 <= grid[i][j] <= 1000000000'],
    examples: [
      {
        input: '2\n1 2\n3 4',
        output: '3 1\n4 2',
        explanation: 'The first row `1 2` becomes the right column `1` over `2`; the second row `3 4` becomes the left column `3` over `4`.',
      },
      {
        input: '3\n1 2 3\n4 5 6\n7 8 9',
        output: '7 4 1\n8 5 2\n9 6 3',
        explanation: 'The first column read bottom to top is `7 4 1`, which becomes the first row.',
      },
    ],
    edgeCases: [
      'A 1 × 1 grid stays the same',
      'Negative values and zero',
      'Large values must be copied, not summed, so they stay in range',
      'The grid is always square, so output row and column counts match the input',
    ],
    starterCode: `#include <iostream>
#include <vector>

int main() {
    int n = 0;
    std::cin >> n;
    std::vector<std::vector<long long>> g(n, std::vector<long long>(n));
    for (int i = 0; i < n; ++i) {
        for (int j = 0; j < n; ++j) {
            std::cin >> g[i][j];
        }
    }

    // TODO: print the rotated grid. Result cell (i, j) is input cell (n - 1 - j, i).

    return 0;
}`,
    solution: `#include <iostream>
#include <vector>

int main() {
    std::ios::sync_with_stdio(false);
    std::cin.tie(nullptr);

    int n = 0;
    std::cin >> n;
    std::vector<std::vector<long long>> g(n, std::vector<long long>(n));
    for (int i = 0; i < n; ++i) {
        for (int j = 0; j < n; ++j) {
            std::cin >> g[i][j];
        }
    }

    for (int i = 0; i < n; ++i) {
        for (int j = 0; j < n; ++j) {
            if (j > 0) std::cout << ' ';
            std::cout << g[n - 1 - j][i];
        }
        std::cout << '\\n';
    }
    return 0;
}`,
    solutionExplanation:
      'Derive the index mapping from one example. In the input, `1` is at `(0, 0)` and lands at `(0, 1)` in the result; `3` is at `(1, 0)` and lands at `(0, 0)`. Reading that off: the result cell `(i, j)` holds the input cell `(n - 1 - j, i)`. Rotating the whole grid clockwise is the same as transposing (swap `i` and `j`) and then reversing the rows.\n\nChecking the other way round is easier to remember: input cell `(i, j)` moves to `(j, n - 1 - i)`. Plug in `(1, 0)`: it moves to `(0, n - 1)` for `n = 2`, which is `(0, 1)`. That checks out. Inverting the mapping gives the formula the code prints.\n\nTime is `O(n^2)` and extra space is `O(n^2)` for the stored input (the rotated output is printed directly). An in-place version rotates layer by layer with four-way swaps in `O(n^2)` time and `O(1)` extra space, which is the usual follow-up question.\n\nCommon mistakes: using `g[n - 1 - i][j]` (that flips vertically), transposing only (that reflects across the diagonal, not a rotation), and using `g[j][n - 1 - i]` for the output; that is the counter-clockwise rotation.',
    complexity: { time: 'O(n^2)', space: 'O(n^2)' },
    hints: [
      'Work out where one cell goes in your example: what is the relationship between its old row and column and its new ones?',
      'Input cell `(i, j)` moves to `(j, n - 1 - i)`. For printing, you need the reverse: result cell `(i, j)` comes from input cell `(n - 1 - j, i)`.',
      'Loop `i` over the new rows and `j` over the new columns of that row, and print `g[n - 1 - j][i]` with spaces between values.',
      '```\nfor i in 0..n-1:\n  for j in 0..n-1:\n    print g[n-1-j][i]\n  print newline\n```',
    ],
    tests: [
      { id: 't1', name: '2 x 2 example', input: '2\n1 2\n3 4\n', expectedOutput: '3 1\n4 2' },
      { id: 't2', name: '3 x 3 example', input: '3\n1 2 3\n4 5 6\n7 8 9\n', expectedOutput: '7 4 1\n8 5 2\n9 6 3' },
      { id: 't3', name: '1 x 1 grid', input: '1\n5\n', expectedOutput: '5', hidden: true },
      {
        id: 't4',
        name: '4 x 4 grid',
        input: '4\n1 2 3 4\n5 6 7 8\n9 10 11 12\n13 14 15 16\n',
        expectedOutput: '13 9 5 1\n14 10 6 2\n15 11 7 3\n16 12 8 4',
        hidden: true,
      },
      { id: 't5', name: 'Negative values', input: '2\n-1 2\n3 -4\n', expectedOutput: '3 -1\n-4 2', hidden: true },
      { id: 't6', name: 'Zeros', input: '3\n0 0 1\n0 1 0\n1 0 0\n', expectedOutput: '1 0 0\n0 1 0\n0 0 1', hidden: true },
    ],
  },

  /* ------------------------------------------------------------------ */
  /* 3. Isomorphic Words                                                 */
  /* ------------------------------------------------------------------ */
  {
    id: 'isomorphic-strings',
    title: 'Isomorphic Words',
    difficulty: 'easy',
    topics: ['strings', 'problem-decomposition'],
    techniques: ['character mapping', 'frequency counting'],
    estimatedMinutes: 15,
    xp: 25,
    statement:
      'Two words are **isomorphic** if you can replace the letters of the first word, one letter at a time, to get the second word, following two rules:\n\n- every occurrence of a letter must be replaced by the **same** letter every time,\n- **two different letters** may not be replaced by the **same** letter.\n\nThe length must match. Print `YES` if the words are isomorphic, otherwise `NO`.\n\nFor example, `egg` and `add` are isomorphic (`e → a`, `g → d`), `foo` and `bar` are not (`o` would have to become both `a` and `r`), and `paper` and `title` are isomorphic.',
    inputFormat: 'Line 1: the first word `s`.\\nLine 2: the second word `t`.\n(Each word has 1 to 10,000 lowercase letters.)',
    outputFormat: '`YES` if the words are isomorphic, otherwise `NO`.',
    constraints: ['1 <= |s|, |t| <= 10000', 'Both words contain only lowercase English letters', 'If the lengths differ, the answer is NO'],
    examples: [
      {
        input: 'egg\nadd',
        output: 'YES',
        explanation: '`e → a` and `g → d`. Every `g` becomes `d`, and no other letter becomes `d`.',
      },
      {
        input: 'foo\nbar',
        output: 'NO',
        explanation: 'The first `o` would need `a` and the second `o` would need `r`, so one letter would map to two letters.',
      },
    ],
    edgeCases: [
      'Single-letter words: always YES',
      'A repeated letter in the second word where the first has different letters (`ab` and `aa` → NO)',
      'The same letter pattern in both words (`paper` and `title` → YES)',
      'Words of different lengths → NO',
      'The mapping must be checked in both directions: one letter to many, and many letters to one',
    ],
    starterCode: `#include <iostream>
#include <string>
#include <unordered_map>

int main() {
    std::string s, t;
    std::cin >> s >> t;

    // TODO: check both directions of the mapping.
    // fwd[s[i]] must always equal t[i], and back[t[i]] must always equal s[i].

    std::cout << "NO" << '\\n';
    return 0;
}`,
    solution: `#include <iostream>
#include <string>

int main() {
    std::ios::sync_with_stdio(false);
    std::cin.tie(nullptr);

    std::string s, t;
    std::cin >> s >> t;
    if (s.size() != t.size()) {
        std::cout << "NO" << '\\n';
        return 0;
    }

    int fwd[256] = {};
    int back[256] = {};
    for (std::size_t i = 0; i < s.size(); ++i) {
        unsigned char a = static_cast<unsigned char>(s[i]);
        unsigned char b = static_cast<unsigned char>(t[i]);
        if (fwd[a] == 0 && back[b] == 0) {
            fwd[a] = b;
            back[b] = a;
        } else if (fwd[a] != b || back[b] != a) {
            std::cout << "NO" << '\\n';
            return 0;
        }
    }

    std::cout << "YES" << '\\n';
    return 0;
}`,
    solutionExplanation:
      'Keep two mappings: `fwd` from a letter of `s` to its letter in `t`, and `back` from a letter of `t` to its letter in `s`. For each position, the pair `(a, b)` is consistent only if `fwd[a]` is either unset or equal to `b`, **and** `back[b]` is either unset or equal to `a`. A fresh pair records both directions. If `fwd[a] == b` but `back[b] == a` fails, then two different letters of `s` are both trying to become `b` (like `ab` and `aa`), and the answer is `NO`.\n\nBecause the alphabet is small and fixed, two 256-entry `int` arrays with `0` as "unset" are faster and simpler than hash maps. Using the character code as an index is the same frequency-array trick as counting letters. Time is `O(n)` and extra space is `O(1)` (the two fixed arrays).\n\nCommon mistakes: checking only `fwd` (that accepts `ab` and `aa`), forgetting the length check, and using `char` as the array index without casting: a negative `char` (on platforms where `char` is signed) would index far outside the array. The `unsigned char` cast makes the index safe for every byte.',
    complexity: { time: 'O(n)', space: 'O(1)' },
    hints: [
      'One mapping is not enough: think about `ab` and `aa`. What goes wrong, and which second mapping would catch it?',
      'Keep `fwd` for letters of the first word and `back` for letters of the second. Both directions must agree at every position.',
      'Because the letters are lowercase, use `int fwd[256] = {};` and `int back[256] = {};`. First position of a pair records both mappings; later positions must match both. Cast each character to `unsigned char` before using it as an index.',
      '```\nif len(s) != len(t): NO\nfor i in 0..len(s)-1:\n  a = s[i], b = t[i]\n  if fwd[a] == unset and back[b] == unset:\n    fwd[a] = b; back[b] = a\n  else if fwd[a] != b or back[b] != a: NO\nYES\n```',
    ],
    tests: [
      { id: 't1', name: 'Example YES', input: 'egg\nadd\n', expectedOutput: 'YES' },
      { id: 't2', name: 'Example NO', input: 'foo\nbar\n', expectedOutput: 'NO' },
      { id: 't3', name: 'Single letters', input: 'a\na\n', expectedOutput: 'YES', hidden: true },
      { id: 't4', name: 'Two letters to one', input: 'ab\naa\n', expectedOutput: 'NO', hidden: true },
      { id: 't5', name: 'One letter to two', input: 'badc\nbaba\n', expectedOutput: 'NO', hidden: true },
      { id: 't6', name: 'Same pattern', input: 'paper\ntitle\n', expectedOutput: 'YES', hidden: true },
      {
        id: 't7',
        name: 'Large consistent mapping',
        input: isomorphicLargeCase().input,
        expectedOutput: isomorphicLargeCase().expectedOutput,
        hidden: true,
      },
    ],
  },

  /* ------------------------------------------------------------------ */
  /* 4. Longest Common Prefix                                            */
  /* ------------------------------------------------------------------ */
  {
    id: 'longest-common-prefix',
    title: 'Longest Common Prefix',
    difficulty: 'easy',
    topics: ['strings', 'problem-decomposition', 'assessment-strategy'],
    techniques: ['vertical scan', 'string comparison'],
    estimatedMinutes: 15,
    xp: 25,
    statement:
      'You are given `n` words, one per line. Find the **longest common prefix**: the longest string that is the start of every word.\n\nFor example, for `flower`, `flow` and `flight` the prefix is `fl`. For `dog` and `racecar` there is no common first letter, so print `NONE`.\n\nA word itself can be the whole prefix: for `aaa`, `aa` and `a` the answer is `a`.',
    inputFormat: 'Line 1: `n`.\\nNext `n` lines: one lowercase word per line.',
    outputFormat: 'The longest common prefix, or `NONE` if there is no common first letter.',
    constraints: ['1 <= n <= 1000', '1 <= length of each word <= 200', 'Words contain only lowercase English letters'],
    examples: [
      {
        input: '3\nflower\nflow\nflight',
        output: 'fl',
        explanation: '`f` matches in all three words, `l` matches in all three, and the third letter differs (`o`, `o`, `i`).',
      },
      {
        input: '2\ndog\nracecar',
        output: 'NONE',
        explanation: 'The first letters differ, so there is no common prefix at all.',
      },
    ],
    edgeCases: [
      'One word: the whole word is the prefix',
      'One word is a prefix of the others (`aaa`, `aa`, `a` → `a`)',
      'No common first letter → `NONE`',
      'All words identical → that word',
      'Words of different lengths',
    ],
    starterCode: `#include <iostream>
#include <string>
#include <vector>

int main() {
    int n = 0;
    std::cin >> n;
    std::vector<std::string> words(n);
    for (std::string& w : words) std::cin >> w;

    // TODO: compare every word with words[0] from the first character.
    // Keep the length of the prefix seen so far; stop early if it reaches 0.

    return 0;
}`,
    solution: `#include <iostream>
#include <string>
#include <vector>

int main() {
    std::ios::sync_with_stdio(false);
    std::cin.tie(nullptr);

    int n = 0;
    std::cin >> n;
    std::vector<std::string> words(n);
    for (std::string& w : words) std::cin >> w;

    std::size_t len = words[0].size();
    for (int i = 1; i < n; ++i) {
        std::size_t j = 0;
        std::size_t limit = std::min(len, words[i].size());
        while (j < limit && words[i][j] == words[0][j]) {
            ++j;
        }
        len = j;
        if (len == 0) {
            break;
        }
    }

    if (len == 0) {
        std::cout << "NONE" << '\\n';
    } else {
        std::cout << words[0].substr(0, len) << '\\n';
    }
    return 0;
}`,
    solutionExplanation:
      'Compare every word against the first word only. `len` is the length of the prefix that all words seen so far share. For each new word, count how many characters match `words[0]` from position 0, up to the shorter of the two lengths, then set `len` to that count. Once `len` drops to 0 no later word can bring it back, so the loop stops early.\n\nTime is `O(n * L)` where `L` is the length of the first word: at most 1000 × 200 comparisons. The comparison stops as soon as a character differs, so the common case is much faster. Extra space is `O(1)` beyond the input plus the prefix string copied for printing.\n\nCommon mistakes: using `sizeof(words[0])` or similar for the length instead of `words[0].size()`; comparing the new word with the previous word instead of the first; and forgetting that reading the words with `std::cin >> w` already strips whitespace, so one word per line needs no `getline`. The `NONE` output is a specification detail: an empty prefix would print an empty line that is hard to distinguish from missing output, so read the output format carefully.',
    complexity: { time: 'O(n * L)', space: 'O(1)' },
    hints: [
      'You only need to compare each word with the first word. The common prefix can never be longer than `words[0]`.',
      'Keep `len`, the current prefix length. For each other word, count matching characters against `words[0]` up to `min(len, word.size())`, and set `len` to that count.',
      'Use `std::min` from `<algorithm>` for the limit. If `len` reaches 0, `break`: the answer is `NONE` whatever the remaining words are.',
      '```\nlen = words[0].size()\nfor i in 1..n-1:\n  j = 0\n  while j < len and j < words[i].size() and words[i][j] == words[0][j]: j++\n  len = j\nif len == 0: print NONE\nelse: print words[0].substr(0, len)\n```',
    ],
    tests: [
      { id: 't1', name: 'Example with prefix', input: '3\nflower\nflow\nflight\n', expectedOutput: 'fl' },
      { id: 't2', name: 'Example with no prefix', input: '2\ndog\nracecar\n', expectedOutput: 'NONE' },
      { id: 't3', name: 'Single word', input: '1\nsolo\n', expectedOutput: 'solo', hidden: true },
      { id: 't4', name: 'One word prefixes the others', input: '3\naaa\naa\na\n', expectedOutput: 'a', hidden: true },
      { id: 't5', name: 'All identical', input: '2\nabc\nabc\n', expectedOutput: 'abc', hidden: true },
      { id: 't6', name: 'No common first letter', input: '2\napple\nbanana\n', expectedOutput: 'NONE', hidden: true },
    ],
  },

  /* ------------------------------------------------------------------ */
  /* 5. Evaluate Reverse Polish Notation                                 */
  /* ------------------------------------------------------------------ */
  {
    id: 'eval-rpn',
    title: 'Evaluate Reverse Polish Notation',
    difficulty: 'advanced',
    topics: ['stacks', 'problem-decomposition'],
    techniques: ['stack', 'token parsing'],
    estimatedMinutes: 30,
    xp: 65,
    statement:
      'Reverse Polish notation (postfix) writes an operator **after** its two operands. The expression `3 4 + 2 *` means `(3 + 4) * 2`, which is `14`; it needs no brackets because the order of tokens fixes the meaning.\n\nRead one line of tokens separated by single spaces. Each token is either an integer (possibly negative) or one of `+`, `-`, `*`, `/`. Evaluate the expression and print the single integer result.\n\nDivision is integer division that **truncates toward zero** (`7 / -3` is `-2`), which is exactly what `/` does on integers in C++. The expression is always valid, and every intermediate and final result fits in a signed 64-bit integer.',
    inputFormat: 'One line: the tokens of the expression, separated by single spaces.',
    outputFormat: 'One integer: the value of the expression.',
    constraints: ['1 <= number of tokens <= 20000', 'Every operand is an integer in [-10^9, 10^9]', 'The expression is always valid: each operator has two operands before it', 'The divisor is never zero', 'All intermediate values fit in a signed 64-bit integer'],
    examples: [
      {
        input: '3 4 + 2 *',
        output: '14',
        explanation: 'Push `3`, push `4`; `+` pops both and pushes `7`; push `2`; `*` pops `7` and `2` and pushes `14`.',
      },
      {
        input: '4 13 5 / +',
        output: '6',
        explanation: '`13 5 /` is `2` (integer division), then `4 + 2 = 6`.',
      },
    ],
    edgeCases: [
      'A single number with no operators (`5` → `5`)',
      'Negative operands (`-2 3 *` → `-6`)',
      'Division with a negative result: `7 / -3` is `-2`, not `-3`',
      'The order of operands matters for `-` and `/`: the right operand is popped first',
      'A long expression that leaves exactly one value on the stack',
    ],
    starterCode: `#include <iostream>
#include <sstream>
#include <string>
#include <vector>

int main() {
    std::string line;
    std::getline(std::cin, line);
    std::istringstream in(line);
    std::vector<long long> st;

    std::string token;
    while (in >> token) {
        // TODO: if token is an operator, pop the right operand then the left,
        // apply it and push the result. Otherwise push std::stoll(token).
    }

    std::cout << st.back() << '\\n';
    return 0;
}`,
    solution: `#include <iostream>
#include <sstream>
#include <string>
#include <vector>

int main() {
    std::ios::sync_with_stdio(false);
    std::cin.tie(nullptr);

    std::string line;
    std::getline(std::cin, line);
    std::istringstream in(line);
    std::vector<long long> st;

    std::string token;
    while (in >> token) {
        if (token == "+" || token == "-" || token == "*" || token == "/") {
            long long right = st.back();
            st.pop_back();
            long long left = st.back();
            st.pop_back();

            long long result = 0;
            if (token == "+") result = left + right;
            else if (token == "-") result = left - right;
            else if (token == "*") result = left * right;
            else result = left / right;

            st.push_back(result);
        } else {
            st.push_back(std::stoll(token));
        }
    }

    std::cout << st.back() << '\\n';
    return 0;
}`,
    solutionExplanation:
      'A stack mirrors the way postfix is evaluated. A number is pushed. An operator takes the two most recent values (the **right** operand was pushed last, so pop it first, then pop the left operand), applies the operator and pushes the result. Because each operator consumes exactly the two values just produced, the stack always holds the values still waiting to be combined.\n\nSplitting the line with `std::istringstream` handles any number of spaces without manual index arithmetic. `std::stoll` parses negative numbers and large values into `long long`. With `N` tokens the loop is `O(N)` and the stack holds at most `O(N)` values.\n\nC++ integer division already truncates toward zero, so `left / right` matches the specification for negative operands too (`-7 / 2` is `-3`). C++ has no special case for negative division here; the result is determined by the sign of the operands, not rounded down like Python\'s `//`.\n\nCommon mistakes: popping the left operand first (that reverses `-` and `/`), using `int` (intermediate products can exceed 32 bits), checking `isaplha`/`isdigit` instead of comparing whole tokens to the four operators, and worrying that `std::cin >> token` cannot read a negative first operand. It reads `-2` fine, which is why the `istringstream` approach works for negative numbers as well.',
    complexity: { time: 'O(N)', space: 'O(N)' },
    hints: [
      'Postfix evaluation is the textbook use of a stack: values go in, an operator replaces the top two values with their result.',
      'Use `std::istringstream` to split the line into tokens. If a token is one of the four operators, pop twice; otherwise convert with `std::stoll` and push.',
      'The first pop is the **right** operand and the second is the **left** operand. So `left - right` and `left / right` need them in that order. Use `long long`.',
      '```\nfor each token:\n  if token is + - * /:\n    r = pop(); l = pop()\n    push(apply(token, l, r))\n  else:\n    push(stoll(token))\nprint top\n```',
    ],
    tests: [
      { id: 't1', name: 'Example with multiplication', input: '3 4 + 2 *\n', expectedOutput: '14' },
      { id: 't2', name: 'Example with division', input: '4 13 5 / +\n', expectedOutput: '6' },
      { id: 't3', name: 'Single number', input: '5\n', expectedOutput: '5', hidden: true },
      { id: 't4', name: 'Negative operand', input: '-2 3 *\n', expectedOutput: '-6', hidden: true },
      { id: 't5', name: 'Truncation toward zero', input: '7 -3 /\n', expectedOutput: '-2', hidden: true },
      { id: 't6', name: 'Order matters for subtraction', input: '10 3 -\n', expectedOutput: '7', hidden: true },
      { id: 't7', name: 'Long expression', input: '10 6 9 3 + -11 * / * 17 + 5 +\n', expectedOutput: '22', hidden: true },
    ],
  },

  /* ------------------------------------------------------------------ */
  /* 6. Maximum Non-Overlapping Meetings                                 */
  /* ------------------------------------------------------------------ */
  {
    id: 'max-non-overlapping-meetings',
    title: 'Maximum Non-Overlapping Meetings',
    difficulty: 'intermediate',
    topics: ['greedy', 'assessment-strategy', 'problem-decomposition'],
    techniques: ['greedy', 'interval scheduling', 'sorting'],
    estimatedMinutes: 25,
    xp: 45,
    statement:
      'You have the start and end time of `n` meetings. You can attend a meeting if it does not overlap with one you already chose; a meeting that starts exactly when another ends **is allowed**.\n\nFind the largest number of meetings you can attend.\n\nFor example, with meetings `1–3`, `2–4`, `3–5` you can attend `1–3` and `3–5` (they touch at time 3), but not all three: the answer is `2`.\n\nThe right greedy rule is to always take the available meeting that **ends earliest**: finishing early leaves the most room for the rest. Sorting by start time instead does not work; try `0–6`, `1–2`, `3–4`.',
    inputFormat: 'Line 1: `n`.\\nNext `n` lines: `start end` for each meeting.',
    outputFormat: 'One integer: the maximum number of non-overlapping meetings you can attend.',
    constraints: ['1 <= n <= 100000', '-1000000000 <= start < end <= 1000000000', 'Two meetings with the same end time may appear in any order'],
    examples: [
      {
        input: '3\n1 3\n2 4\n3 5',
        output: '2',
        explanation: 'Take `1–3`, then `3–5` starts exactly when it ends. `2–4` overlaps both.',
      },
      {
        input: '4\n1 2\n3 4\n0 6\n5 7',
        output: '3',
        explanation: 'Sorted by end: `1–2`, `3–4`, `5–7`. All three fit; `0–6` is skipped because it overlaps the chosen ones.',
      },
    ],
    edgeCases: [
      'One meeting → 1',
      'Every meeting overlaps every other → 1',
      'Meetings that touch end-to-start → all of them fit',
      'A long meeting that covers several short ones → take the short ones',
      'Meetings that start at negative times',
    ],
    starterCode: `#include <iostream>
#include <vector>

int main() {
    int n = 0;
    std::cin >> n;
    std::vector<std::pair<long long, long long>> meetings(n);
    for (auto& m : meetings) std::cin >> m.first >> m.second;

    // TODO: sort by end time, then scan: take a meeting when start >= lastEnd.

    return 0;
}`,
    solution: `#include <algorithm>
#include <iostream>
#include <limits>
#include <utility>
#include <vector>

int main() {
    std::ios::sync_with_stdio(false);
    std::cin.tie(nullptr);

    int n = 0;
    std::cin >> n;
    std::vector<std::pair<long long, long long>> meetings(n);
    for (auto& m : meetings) std::cin >> m.first >> m.second;

    std::sort(meetings.begin(), meetings.end(), [](const auto& a, const auto& b) {
        if (a.second != b.second) return a.second < b.second;
        return a.first < b.first;
    });

    long long lastEnd = std::numeric_limits<long long>::min();
    int count = 0;
    for (const auto& m : meetings) {
        if (m.first >= lastEnd) {
            ++count;
            lastEnd = m.second;
        }
    }

    std::cout << count << '\\n';
    return 0;
}`,
    solutionExplanation:
      'Sort the meetings by end time, earliest first. Then scan: take the next meeting whose start is at least the end of the last meeting you took, and skip everything that overlaps the current choice.\n\nWhy this greedy rule is optimal: in any optimal schedule, the first meeting can be swapped for the earliest-ending meeting without losing any later meeting, because the earlier finish leaves at least as much room for the rest. Applying the same argument to the remaining meetings shows the greedy count equals the optimum. Sorting by start time fails because a long meeting that starts early can block several short ones.\n\nSorting costs `O(n log n)`; the scan is `O(n)`. Extra space is `O(1)` beyond the input. `lastEnd` starts at the smallest possible `long long` so even negative start times are allowed for the first meeting.\n\nCommon mistakes: using `m.first > lastEnd` instead of `>=` (which rejects meetings that touch), sorting by start, and updating `lastEnd` when skipping a meeting (only update it when you take one).',
    complexity: { time: 'O(n log n)', space: 'O(1)' },
    hints: [
      'Think about which meeting to choose first. Does an early start or an early finish leave more room for the rest?',
      'Sort all meetings by end time. Walk through them and take a meeting whenever its start is at least the end of the last one you took.',
      'Use a custom comparator with `std::sort` on `std::pair<long long, long long>` comparing `.second`, then `.first`. Keep `lastEnd` from the last accepted meeting only.',
      '```\nsort meetings by end time\nlastEnd = -infinity, count = 0\nfor each (start, end):\n  if start >= lastEnd:\n    count++\n    lastEnd = end\nprint count\n```',
    ],
    tests: [
      { id: 't1', name: 'Example with touching meetings', input: '3\n1 3\n2 4\n3 5\n', expectedOutput: '2' },
      { id: 't2', name: 'Example where start order fails', input: '4\n1 2\n3 4\n0 6\n5 7\n', expectedOutput: '3' },
      { id: 't3', name: 'Single meeting', input: '1\n5 9\n', expectedOutput: '1', hidden: true },
      { id: 't4', name: 'All overlap', input: '3\n1 10\n2 9\n3 8\n', expectedOutput: '1', hidden: true },
      { id: 't5', name: 'All touch', input: '3\n2 4\n4 6\n6 8\n', expectedOutput: '3', hidden: true },
      {
        id: 't6',
        name: 'Large input',
        input: meetingCase().input,
        expectedOutput: meetingCase().expectedOutput,
        hidden: true,
      },
    ],
  },
];
