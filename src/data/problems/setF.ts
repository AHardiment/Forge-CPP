import type { Problem } from '../../types';

/**
 * Set F (Module 7): auto, lambdas, move semantics, optional/variant
 * and modern idioms.
 */
export const setFProblems: Problem[] = [
  /* ------------------------------------------------------------------ */
  /* 1. Stable Score Ranking                                             */
  /* ------------------------------------------------------------------ */
  {
    id: 'stable-score-ranking',
    title: 'Stable Score Ranking',
    difficulty: 'easy',
    topics: ['lambdas', 'sorting-basics'],
    techniques: ['stable_sort', 'lambda comparator'],
    estimatedMinutes: 15,
    xp: 25,
    statement:
      'Players are listed with a name and a score. Build the leaderboard: highest score first. When two players have the **same score**, keep them in the order they were listed.\n\n`std::sort` is not stable: equal elements may change places. Use `std::stable_sort` with a comparator that returns `true` when the first score is larger than the second, and equal elements keep their original order.\n\nFor example, with `Ada 90`, `Ben 80`, `Cleo 90`, the result is `Ada`, then `Cleo`, then `Ben`: Ada and Cleo tie, and Ada was listed first.',
    inputFormat: 'Line 1: `n`, the number of players.\nNext `n` lines: a name (lowercase letters, no spaces) and an integer score.',
    outputFormat: '`n` lines: the player names in leaderboard order.',
    constraints: ['1 <= n <= 100000', '-1000000000 <= score <= 1000000000', 'Names are unique and up to 20 lowercase letters'],
    examples: [
      {
        input: '3\nada 90\nben 80\ncleo 90',
        output: 'ada\ncleo\nben',
        explanation: '`ada` and `cleo` tie on 90 and keep their input order; `ben` has the lower score.',
      },
      {
        input: '4\nzoe 70\nmax 70\nli 95\nann 70',
        output: 'li\nzoe\nmax\nann',
        explanation: '`li` is first with 95. The three 70-point players stay in input order: `zoe`, `max`, `ann`.',
      },
    ],
    edgeCases: [
      'Every score is equal: the order must not change',
      'All scores are negative',
      'A single player',
      'Scores of 0 and negative values mixed with large values',
      'Ties at the top and at the bottom at the same time',
    ],
    starterCode: `#include <algorithm>
#include <iostream>
#include <string>
#include <utility>
#include <vector>

int main() {
    int n = 0;
    std::cin >> n;
    std::vector<std::pair<std::string, int>> players;
    players.reserve(n);
    for (int i = 0; i < n; ++i) {
        std::string name;
        int score = 0;
        std::cin >> name >> score;
        players.emplace_back(name, score);
    }

    // TODO: sort by score from highest to lowest, keeping equal scores in
    // their original order. std::sort is not stable; choose the right algorithm.

    for (const auto& [name, score] : players) {
        (void)score;
        std::cout << name << '\\n';
    }
    return 0;
}`,
    solution: `#include <algorithm>
#include <iostream>
#include <string>
#include <utility>
#include <vector>

int main() {
    int n = 0;
    std::cin >> n;
    std::vector<std::pair<std::string, int>> players;
    players.reserve(n);
    for (int i = 0; i < n; ++i) {
        std::string name;
        int score = 0;
        std::cin >> name >> score;
        players.emplace_back(name, score);
    }

    std::stable_sort(players.begin(), players.end(),
                     [](const auto& a, const auto& b) { return a.second > b.second; });

    for (const auto& [name, score] : players) {
        (void)score;
        std::cout << name << '\\n';
    }
    return 0;
}`,
    solutionExplanation:
      'Each player is stored as a `std::pair<std::string, int>`, so the score travels with the name. `std::stable_sort` guarantees that elements the comparator considers equal keep their relative input order. That is exactly the tie rule: the comparator only looks at `score`, so two equal scores are "equivalent", and stable sort preserves the original order for them. The lambda uses generic `auto` parameters, which deduces the pair type and avoids spelling it out.\n\n`std::sort` would usually produce the right answer for small inputs but gives no guarantee; hidden tests with many ties can expose the difference. Stability costs O(n) extra memory inside `stable_sort`, and the time is O(n log n).\n\nCommon mistakes: comparing names in the tie-break (that changes the rule to alphabetical order), returning `a.second >= b.second` (the comparator must be false for equal elements), and printing inside the comparator (it runs many times and must have no side effects).',
    complexity: { time: 'O(n log n)', space: 'O(n)' },
    hints: [
      'The tie rule is about preserving input order. Which sorting algorithm in `<algorithm>` promises to keep equal elements in order?',
      'Use `std::stable_sort` and compare only the scores: `a.second > b.second`. Do not add a tie-break on the name.',
      'Read all players into a `std::vector<std::pair<std::string, int>>`, call `std::stable_sort` with a descending-score lambda, then print each `.first`.',
      '```\nplayers = []\nfor each name, score: players.push_back((name, score))\nstable_sort(players, lambda a, b: a.score > b.score)\nfor each (name, score) in players: print name\n```',
    ],
    tests: [
      { id: 't1', name: 'Example', input: '3\nada 90\nben 80\ncleo 90\n', expectedOutput: 'ada\ncleo\nben' },
      { id: 't2', name: 'Three-way tie', input: '4\nzoe 70\nmax 70\nli 95\nann 70\n', expectedOutput: 'li\nzoe\nmax\nann' },
      { id: 't3', name: 'All negative', input: '2\nsam -1\nkim -5\n', expectedOutput: 'sam\nkim', hidden: true },
      { id: 't4', name: 'Single player', input: '1\nsolo 0\n', expectedOutput: 'solo', hidden: true },
      { id: 't5', name: 'Interleaved ties', input: '5\na 1\nb 2\nc 1\nd 2\ne 1\n', expectedOutput: 'b\nd\na\nc\ne', hidden: true },
      { id: 't6', name: 'Extreme scores', input: '4\na 1000000000\nb -1000000000\nc 1000000000\nd 0\n', expectedOutput: 'a\nc\nd\nb', hidden: true },
    ],
  },

  /* ------------------------------------------------------------------ */
  /* 2. Optional Safe Division                                           */
  /* ------------------------------------------------------------------ */
  {
    id: 'optional-safe-divide',
    title: 'Optional Safe Division',
    difficulty: 'easy',
    topics: ['optional-variant'],
    techniques: ['std::optional', 'sentinel-free error handling'],
    estimatedMinutes: 12,
    xp: 25,
    statement:
      'Read `n` pairs of integers `a b` and print the integer quotient `a / b` for each pair. Dividing by zero has no answer, so print `a/b: undefined` instead of crashing or returning a fake number.\n\nModel the result with `std::optional<int>`: return `std::nullopt` when `b` is `0`, otherwise the quotient. For each pair print one line:\n\n- when `b != 0`: `7/2 = 3`\n- when `b == 0`: `5/0: undefined`\n\nInteger division truncates toward zero, as usual in C++.',
    inputFormat: 'Line 1: `n`.\nNext `n` lines: two integers `a` and `b`.',
    outputFormat: '`n` lines, either `a/b = q` or `a/b: undefined`.',
    constraints: ['1 <= n <= 100000', '-1000000000 <= a, b <= 1000000000', 'When b is not zero, a / b fits in a 32-bit int'],
    examples: [
      {
        input: '3\n7 2\n5 0\n-9 3',
        output: '7/2 = 3\n5/0: undefined\n-9/3 = -3',
        explanation: '`7/2` truncates to 3, `5/0` is undefined, and `-9/3` is exactly -3.',
      },
      {
        input: '2\n6 -2\n0 5',
        output: '6/-2 = -3\n0/5 = 0',
        explanation: 'A negative divisor is fine; `0` divided by `5` is 0.',
      },
    ],
    edgeCases: [
      'Zero divided by zero is undefined',
      'Negative dividend and negative divisor',
      'Zero dividend with non-zero divisor gives 0',
      'A positive and a negative divisor together',
      'Large values that still fit in int',
    ],
    starterCode: `#include <iostream>
#include <optional>

std::optional<int> safeDivide(int a, int b) {
    // TODO: return std::nullopt when b is 0, otherwise a / b.
    (void)a;
    (void)b;
    return std::nullopt;
}

int main() {
    int n = 0;
    std::cin >> n;
    for (int i = 0; i < n; ++i) {
        int a = 0;
        int b = 0;
        std::cin >> a >> b;
        auto q = safeDivide(a, b);
        if (q) {
            std::cout << a << '/' << b << " = " << *q << '\\n';
        } else {
            std::cout << a << '/' << b << ": undefined\\n";
        }
    }
    return 0;
}`,
    solution: `#include <iostream>
#include <optional>

std::optional<int> safeDivide(int a, int b) {
    if (b == 0) {
        return std::nullopt;
    }
    return a / b;
}

int main() {
    int n = 0;
    std::cin >> n;
    for (int i = 0; i < n; ++i) {
        int a = 0;
        int b = 0;
        std::cin >> a >> b;
        auto q = safeDivide(a, b);
        if (q) {
            std::cout << a << '/' << b << " = " << *q << '\\n';
        } else {
            std::cout << a << '/' << b << ": undefined\\n";
        }
    }
    return 0;
}`,
    solutionExplanation:
      'The function returns `std::optional<int>`. When `b` is `0`, there is no quotient, so it returns `std::nullopt`. Otherwise it returns the integer quotient. The caller checks `if (q)`, which is true only when a value is present, and reads the value with `*q`; in the other branch it prints the "undefined" line. No sentinel value such as `-1` is needed, so every int stays a valid real answer.\n\nEach pair is handled once, so the time is O(n) and the space is O(1). The important habit is checking before reading: calling `q.value()` on an empty optional throws `std::bad_optional_access`, and dereferencing `*q` without a check is undefined behaviour. The `if (q)` check makes both safe.',
    complexity: { time: 'O(n)', space: 'O(1)' },
    hints: [
      'In `safeDivide`, test the divisor before dividing. What should the function return when `b == 0`?',
      'Return `std::nullopt` when `b == 0`; otherwise return `a / b`. The `main` function already prints the two cases correctly.',
      'The caller already uses `if (q)`. You only need to fix `safeDivide`.',
      '```\noptional<int> safeDivide(a, b):\n  if b == 0: return nullopt\n  return a / b\n```',
    ],
    tests: [
      { id: 't1', name: 'Example', input: '3\n7 2\n5 0\n-9 3\n', expectedOutput: '7/2 = 3\n5/0: undefined\n-9/3 = -3' },
      { id: 't2', name: 'Negative divisor', input: '2\n6 -2\n0 5\n', expectedOutput: '6/-2 = -3\n0/5 = 0' },
      { id: 't3', name: 'Zero over zero', input: '1\n0 0\n', expectedOutput: '0/0: undefined', hidden: true },
      { id: 't4', name: 'Sign combinations', input: '4\n1 1\n-1 1\n1 -1\n-1 -1\n', expectedOutput: '1/1 = 1\n-1/1 = -1\n1/-1 = -1\n-1/-1 = 1', hidden: true },
      { id: 't5', name: 'Large values', input: '2\n1000000000 3\n-1000000000 7\n', expectedOutput: '1000000000/3 = 333333333\n-1000000000/7 = -142857142', hidden: true },
    ],
  },

  /* ------------------------------------------------------------------ */
  /* 3. Clamp and Count                                                  */
  /* ------------------------------------------------------------------ */
  {
    id: 'clamp-and-count',
    title: 'Clamp and Count',
    difficulty: 'easy',
    topics: ['modern-idioms', 'auto'],
    techniques: ['std::clamp', 'range check'],
    estimatedMinutes: 12,
    xp: 25,
    statement:
      'A sensor reports values that must stay inside a safe range `low` to `high`. For every value below `low`, report `low`; for every value above `high`, report `high`; values already inside the range stay unchanged. This operation is called **clamping**.\n\nRead `n` values and a range, clamp each value, then print:\n\n1. the clamped values on one line, separated by spaces,\n2. on the second line, how many values were **changed** by clamping.\n\nUse `std::clamp` from `<algorithm>` instead of writing two `if` statements by hand.\n\nFor example, with `1 5 10 15 20` and the range `6` to `12`, the clamped values are `6 6 10 12 12`, and four values changed (`1`, `5`, `15`, `20`).',
    inputFormat: 'Line 1: `n`.\nLine 2: `n` space-separated integers.\nLine 3: `low` and `high`.',
    outputFormat: 'Line 1: the clamped values separated by spaces.\nLine 2: the number of values that changed.',
    constraints: ['1 <= n <= 100000', '-1000000000 <= value, low, high <= 1000000000', 'low <= high'],
    examples: [
      {
        input: '5\n1 5 10 15 20\n6 12',
        output: '6 6 10 12 12\n4',
        explanation: '`1` and `5` rise to 6, `10` stays, and `15` and `20` drop to 12. Four values changed.',
      },
      {
        input: '3\n-2 0 2\n0 0',
        output: '0 0 0\n2',
        explanation: 'With `low == high == 0`, every value becomes 0. `-2` and `2` changed; the existing `0` did not.',
      },
    ],
    edgeCases: [
      'low equals high: every value becomes low',
      'All values already inside the range: count is 0',
      'Values exactly equal to low or high do not count as changed',
      'Negative ranges and negative values',
      'Values far outside the range in both directions',
    ],
    starterCode: `#include <algorithm>
#include <iostream>
#include <vector>

int main() {
    int n = 0;
    std::cin >> n;
    std::vector<long long> values(n);
    for (long long& v : values) {
        std::cin >> v;
    }
    long long low = 0;
    long long high = 0;
    std::cin >> low >> high;

    long long changed = 0;
    for (long long& value : values) {
        long long clamped = value;   // TODO: use std::clamp(value, low, high)
        if (clamped != value) {
            ++changed;
        }
        value = clamped;
    }

    for (int i = 0; i < n; ++i) {
        if (i > 0) std::cout << ' ';
        std::cout << values[i];
    }
    std::cout << '\\n' << changed << '\\n';
    return 0;
}`,
    solution: `#include <algorithm>
#include <iostream>
#include <vector>

int main() {
    int n = 0;
    std::cin >> n;
    std::vector<long long> values(n);
    for (long long& v : values) {
        std::cin >> v;
    }
    long long low = 0;
    long long high = 0;
    std::cin >> low >> high;

    long long changed = 0;
    for (long long& value : values) {
        long long clamped = std::clamp(value, low, high);
        if (clamped != value) {
            ++changed;
        }
        value = clamped;
    }

    for (int i = 0; i < n; ++i) {
        if (i > 0) std::cout << ' ';
        std::cout << values[i];
    }
    std::cout << '\\n' << changed << '\\n';
    return 0;
}`,
    solutionExplanation:
      '`std::clamp(value, low, high)` returns `low` when `value < low`, `high` when `value > high`, and `value` otherwise. The result is compared with the original value before overwriting it: if they differ, that value was changed by clamping and `changed` is incremented. Counting before the write matters; after `value = clamped`, the original is gone.\n\nEvery value is clamped once, so the time is O(n) and the space is O(n) for the vector (O(1) extra beyond it). Values equal to `low` or `high` are not changed, and correctness depends on `low <= high`, which the constraints guarantee. `std::clamp` avoids the classic wrong rewrite `if (v < low) v = low; if (v > high) v = high;` with a typo in one bound, and it is clear at a glance which range applies.',
    complexity: { time: 'O(n)', space: 'O(n)' },
    hints: [
      '`std::clamp(value, low, high)` does the whole decision in one call. Where should the count be incremented?',
      'Compute `clamped`, compare it with the original `value` to update `changed`, then store it back.',
      'Replace the placeholder line `long long clamped = value;` with `long long clamped = std::clamp(value, low, high);`.',
      '```\nclamped = std::clamp(value, low, high)\nif clamped != value: changed++\nvalue = clamped\n```',
    ],
    tests: [
      { id: 't1', name: 'Example', input: '5\n1 5 10 15 20\n6 12\n', expectedOutput: '6 6 10 12 12\n4' },
      { id: 't2', name: 'Zero-width range', input: '3\n-2 0 2\n0 0\n', expectedOutput: '0 0 0\n2' },
      { id: 't3', name: 'Single value inside', input: '1\n5\n5 5\n', expectedOutput: '5\n0', hidden: true },
      { id: 't4', name: 'Negative range', input: '4\n-10 -5 0 5\n-5 -1\n', expectedOutput: '-5 -5 -1 -1\n3', hidden: true },
      { id: 't5', name: 'Large positive values', input: '6\n100 200 300 400 500 600\n150 450\n', expectedOutput: '150 200 300 400 450 450\n3', hidden: true },
    ],
  },

  /* ------------------------------------------------------------------ */
  /* 4. Variant Mean Report                                              */
  /* ------------------------------------------------------------------ */
  {
    id: 'variant-mean-report',
    title: 'Variant Mean Report',
    difficulty: 'easy',
    topics: ['optional-variant', 'modern-idioms'],
    techniques: ['std::variant', 'std::monostate', 'fixed formatting'],
    estimatedMinutes: 15,
    xp: 30,
    statement:
      'Read `n` tokens. Each token is either an integer or the word `na` (a missing measurement). Compute the **average** of the integer tokens and how many there were. `na` tokens are ignored.\n\nPrint one line:\n\n- if there are no integers: `avg=none count=0`\n- otherwise: `avg=<average with exactly two decimal places> count=<number of integers>`\n\nStore each token as a `std::variant<long long, std::monostate>`, where `std::monostate` marks `na`. Use `std::holds_alternative` to tell them apart, and print the average with `std::fixed` and `std::setprecision(2)`.\n\nFor example, with `4 na 6 10`, the integers are `4, 6, 10`, which average to `6.666...`, so the line is `avg=6.67 count=3`.',
    inputFormat: 'Line 1: `n`.\nLine 2: `n` space-separated tokens, each an integer or `na`.',
    outputFormat: 'One line: `avg=<value or none> count=<k>`.',
    constraints: ['1 <= n <= 100000', 'Each integer fits in a signed 32-bit int', 'Each token is either an integer or the lowercase word `na`'],
    examples: [
      {
        input: '4\n4 na 6 10',
        output: 'avg=6.67 count=3',
        explanation: '`na` is skipped. `4 + 6 + 10 = 20` over `3` values is `6.666...`, rounded to two decimals: `6.67`.',
      },
      {
        input: '3\nna na na',
        output: 'avg=none count=0',
        explanation: 'No integer tokens: there is no average to print.',
      },
    ],
    edgeCases: [
      'All tokens are na',
      'No token is na',
      'A negative average',
      'An average with trailing zeros such as 5.00',
      'A single integer token',
    ],
    starterCode: `#include <iomanip>
#include <iostream>
#include <string>
#include <variant>
#include <vector>

int main() {
    int n = 0;
    std::cin >> n;
    std::vector<std::variant<long long, std::monostate>> tokens;
    tokens.reserve(n);
    for (int i = 0; i < n; ++i) {
        std::string raw;
        std::cin >> raw;
        if (raw == "na") {
            tokens.emplace_back(std::monostate{});
        } else {
            tokens.emplace_back(std::stoll(raw));
        }
    }

    long long sum = 0;
    long long count = 0;
    // TODO: visit each token. If it holds a long long, add it to sum and increment count.

    if (count == 0) {
        std::cout << "avg=none count=0\\n";
    } else {
        double average = static_cast<double>(sum) / static_cast<double>(count);
        std::cout << "avg=" << std::fixed << std::setprecision(2) << average << " count=" << count << '\\n';
    }
    return 0;
}`,
    solution: `#include <iomanip>
#include <iostream>
#include <string>
#include <variant>
#include <vector>

int main() {
    int n = 0;
    std::cin >> n;
    std::vector<std::variant<long long, std::monostate>> tokens;
    tokens.reserve(n);
    for (int i = 0; i < n; ++i) {
        std::string raw;
        std::cin >> raw;
        if (raw == "na") {
            tokens.emplace_back(std::monostate{});
        } else {
            tokens.emplace_back(std::stoll(raw));
        }
    }

    long long sum = 0;
    long long count = 0;
    for (const auto& token : tokens) {
        if (std::holds_alternative<long long>(token)) {
            sum += std::get<long long>(token);
            ++count;
        }
    }

    if (count == 0) {
        std::cout << "avg=none count=0\\n";
    } else {
        double average = static_cast<double>(sum) / static_cast<double>(count);
        std::cout << "avg=" << std::fixed << std::setprecision(2) << average << " count=" << count << '\\n';
    }
    return 0;
}`,
    solutionExplanation:
      'Each token is stored either as `long long` or as `std::monostate`, a type with no data used purely to mark "nothing here". That gives a closed set of two alternatives: the variant knows which one is active. The loop asks `std::holds_alternative<long long>(token)` and only then sums with `std::get<long long>(token)`, so `na` can never be read as a number. The sum is kept in `long long` to avoid overflow on many large values.\n\nThe average is computed in `double` after casting both sides, so the division is floating point. `std::fixed` with `std::setprecision(2)` always prints two decimals (`5.00`, not `5`). With `count == 0` the program prints the `none` line instead of dividing by zero.\n\nTime is O(n) and the space is O(n) for the stored tokens; a single pass without the vector would use O(1) space. Rounding is done by the stream formatter to the nearest value; for the test values the two-decimal result is unambiguous.',
    complexity: { time: 'O(n)', space: 'O(n)' },
    hints: [
      'A variant holds exactly one alternative. How can you ask which one is active before reading it?',
      'Inside the loop, check `std::holds_alternative<long long>(token)`. When it is true, read `std::get<long long>(token)` and add it.',
      'Add the token to `sum` and increment `count` only in the `long long` branch. The printing code is already complete.',
      '```\nfor token in tokens:\n  if holds_alternative<long long>(token):\n    sum += get<long long>(token)\n    count++\n```',
    ],
    tests: [
      { id: 't1', name: 'Example', input: '4\n4 na 6 10\n', expectedOutput: 'avg=6.67 count=3' },
      { id: 't2', name: 'All missing', input: '3\nna na na\n', expectedOutput: 'avg=none count=0' },
      { id: 't3', name: 'Exact average', input: '2\n5 5\n', expectedOutput: 'avg=5.00 count=2', hidden: true },
      { id: 't4', name: 'Zero average', input: '3\n-2 0 2\n', expectedOutput: 'avg=0.00 count=3', hidden: true },
      { id: 't5', name: 'Mixed with na', input: '5\n10 na 20 na 30\n', expectedOutput: 'avg=20.00 count=3', hidden: true },
      { id: 't6', name: 'Half', input: '2\n1 2\n', expectedOutput: 'avg=1.50 count=2', hidden: true },
    ],
  },

  /* ------------------------------------------------------------------ */
  /* 5. Swap Without Copies                                              */
  /* ------------------------------------------------------------------ */
  {
    id: 'move-swap-counts',
    title: 'Swap Without Copies',
    difficulty: 'intermediate',
    topics: ['move-semantics', 'rule-of-five'],
    techniques: ['std::move', 'move assignment', 'swap'],
    estimatedMinutes: 20,
    xp: 40,
    statement:
      'The program defines a `Box` class that counts every copy and every move it performs. It reads two words `a` and `b` into two boxes, then should **swap** the two boxes using only moves.\n\nComplete the swap in `main` so the boxes exchange labels with **exactly 3 moves and 0 copies**. Then print the labels in order (`a.label b.label`, which after a correct swap are swapped) and `moves=M copies=C` on one line.\n\nFor example, with `alpha beta`, the output is `beta alpha moves=3 copies=0`.\n\nUse a temporary `Box` and move assignment: `Box temp = std::move(a); a = std::move(b); b = std::move(temp);`. The starter uses copies, which prints the same labels but `copies=3 moves=0`.',
    inputFormat: 'One line: two words `a` and `b` separated by a space.',
    outputFormat: 'One line: `<label of first box> <label of second box> moves=<M> copies=<C>`.',
    constraints: ['Each word is 1 to 20 lowercase letters', 'The two words are different', 'Exactly one swap is performed'],
    examples: [
      {
        input: 'alpha beta',
        output: 'beta alpha moves=3 copies=0',
        explanation: 'After swapping, the first box holds `beta` and the second holds `alpha`. One move constructs the temporary and two move assignments finish the swap.',
      },
      {
        input: 'code cpp',
        output: 'cpp code moves=3 copies=0',
        explanation: 'The same three moves, whatever the labels are.',
      },
    ],
    edgeCases: [
      'Different words of different lengths',
      'One-letter words',
      'Counters must be exact: 3 moves and 0 copies',
      'Using copies or a fourth move fails the tests',
      'Assigning `a = b` without moving adds copies',
    ],
    starterCode: `#include <iostream>
#include <string>
#include <utility>

struct Box {
    std::string label;

    inline static int moves = 0;
    inline static int copies = 0;

    explicit Box(std::string text) : label(std::move(text)) {}
    Box(const Box& other) : label(other.label) { ++copies; }
    Box(Box&& other) noexcept : label(std::move(other.label)) { ++moves; }

    Box& operator=(const Box& other) {
        label = other.label;
        ++copies;
        return *this;
    }
    Box& operator=(Box&& other) noexcept {
        label = std::move(other.label);
        ++moves;
        return *this;
    }
};

int main() {
    std::string first;
    std::string second;
    std::cin >> first >> second;

    Box a(first);
    Box b(second);

    // TODO: swap a and b with a temporary Box and std::move.
    // This version copies: it needs exactly 3 moves and 0 copies.
    Box temp = a;
    a = b;
    b = temp;

    std::cout << a.label << ' ' << b.label
              << " moves=" << Box::moves << " copies=" << Box::copies << '\\n';
    return 0;
}`,
    solution: `#include <iostream>
#include <string>
#include <utility>

struct Box {
    std::string label;

    inline static int moves = 0;
    inline static int copies = 0;

    explicit Box(std::string text) : label(std::move(text)) {}
    Box(const Box& other) : label(other.label) { ++copies; }
    Box(Box&& other) noexcept : label(std::move(other.label)) { ++moves; }

    Box& operator=(const Box& other) {
        label = other.label;
        ++copies;
        return *this;
    }
    Box& operator=(Box&& other) noexcept {
        label = std::move(other.label);
        ++moves;
        return *this;
    }
};

int main() {
    std::string first;
    std::string second;
    std::cin >> first >> second;

    Box a(first);
    Box b(second);

    Box temp = std::move(a);
    a = std::move(b);
    b = std::move(temp);

    std::cout << a.label << ' ' << b.label
              << " moves=" << Box::moves << " copies=" << Box::copies << '\\n';
    return 0;
}`,
    solutionExplanation:
      'The three-step swap with a temporary is the same algorithm whether it copies or moves; what changes is which special member function each line selects. `Box temp = std::move(a);` passes an rvalue reference, so the move constructor runs and increments `moves`. `a = std::move(b);` and `b = std::move(temp);` select the move assignment operator, which does not require the target to own any buffer yet; each increments `moves` again. The total is exactly 3 moves and 0 copies. After the moves, `a` holds `beta`, `b` holds `alpha`, and `temp` holds a moved-from label that is never read again.\n\nThe starter copies because a named variable such as `a` is an lvalue: `Box temp = a;` selects the copy constructor and `a = b;` the copy assignment. The labels look right, but the counters show the hidden cost.\n\nTime and space are O(L) per move for a label of length L because `std::string` moves its buffer pointer in O(1); the moves themselves are O(1). In production code prefer `std::swap(a, b)`, which performs the same move-based exchange for types that are move constructible and move assignable.',
    complexity: { time: 'O(1) moves', space: 'O(1)' },
    hints: [
      'A named `Box` is an lvalue, so `Box temp = a;` copies. How do you turn `a` into an rvalue?',
      'Use `std::move` on every right-hand side: the temporary construction and the two assignments.',
      'Write `Box temp = std::move(a);`, `a = std::move(b);`, then `b = std::move(temp);`.',
      '```\nBox temp = std::move(a);\na = std::move(b);\nb = std::move(temp);\n```',
    ],
    tests: [
      { id: 't1', name: 'Example', input: 'alpha beta\n', expectedOutput: 'beta alpha moves=3 copies=0' },
      { id: 't2', name: 'Different lengths', input: 'code cpp\n', expectedOutput: 'cpp code moves=3 copies=0' },
      { id: 't3', name: 'Short words', input: 'x y\n', expectedOutput: 'y x moves=3 copies=0', hidden: true },
      { id: 't4', name: 'Other words', input: 'left right\n', expectedOutput: 'right left moves=3 copies=0', hidden: true },
      { id: 't5', name: 'Number words', input: 'one two\n', expectedOutput: 'two one moves=3 copies=0', hidden: true },
    ],
  },

  /* ------------------------------------------------------------------ */
  /* 6. Calculator Commands                                              */
  /* ------------------------------------------------------------------ */
  {
    id: 'enum-calculator-commands',
    title: 'Calculator Commands',
    difficulty: 'easy',
    topics: ['modern-idioms', 'auto'],
    techniques: ['enum class', 'switch', 'command parsing'],
    estimatedMinutes: 15,
    xp: 25,
    statement:
      'A small calculator starts at `0` and applies `n` commands, one per line. Each command is one of:\n\n- `ADD x`: add `x` to the value,\n- `SUB x`: subtract `x` from the value,\n- `MUL x`: multiply the value by `x`,\n- `RESET`: set the value back to `0` (no argument).\n\nPrint the final value on one line.\n\nModel the command kind with a scoped enum (`enum class Command { Add, Sub, Mul, Reset };`) and convert each command word with a helper function. Apply the command with a `switch`. Use `long long` for the value and the argument.\n\nFor example, `ADD 5`, `MUL 3`, `SUB 4`, `RESET`, `ADD 7` gives: `0 → 5 → 15 → 11 → 0 → 7`, so the answer is `7`.',
    inputFormat: 'Line 1: `n`.\nNext `n` lines: a command word and, for `ADD`, `SUB` and `MUL`, an integer argument.',
    outputFormat: 'One integer: the final value.',
    constraints: ['1 <= n <= 1000', '-1000000 <= x <= 1000000', 'The value always fits in a signed 64-bit integer', 'Every command is one of ADD, SUB, MUL, RESET'],
    examples: [
      {
        input: '5\nADD 5\nMUL 3\nSUB 4\nRESET\nADD 7',
        output: '7',
        explanation: '`RESET` clears the previous work, so the final value is just `7`.',
      },
      {
        input: '3\nMUL 9\nSUB 10\nADD 1',
        output: '-9',
        explanation: '`0 * 9 = 0`, `0 - 10 = -10`, `-10 + 1 = -9`.',
      },
    ],
    edgeCases: [
      'A RESET as the first command',
      'A RESET as the last command: the answer is 0',
      'Negative results from SUB',
      'Starting with MUL leaves 0 unchanged',
      'Large arguments combined with MUL',
    ],
    starterCode: `#include <iostream>
#include <string>

enum class Command { Add, Sub, Mul, Reset };

Command parseCommand(const std::string& word) {
    // TODO: map "ADD", "SUB", "MUL", "RESET" to the matching Command.
    (void)word;
    return Command::Reset;
}

int main() {
    int n = 0;
    std::cin >> n;
    long long value = 0;

    for (int i = 0; i < n; ++i) {
        std::string word;
        std::cin >> word;
        Command command = parseCommand(word);
        // TODO: for Add, Sub and Mul read the argument with std::cin
        // and apply it to value. Reset takes no argument.
        (void)command;
    }

    std::cout << value << '\\n';
    return 0;
}`,
    solution: `#include <iostream>
#include <string>

enum class Command { Add, Sub, Mul, Reset };

Command parseCommand(const std::string& word) {
    if (word == "ADD") return Command::Add;
    if (word == "SUB") return Command::Sub;
    if (word == "MUL") return Command::Mul;
    return Command::Reset;
}

int main() {
    int n = 0;
    std::cin >> n;
    long long value = 0;

    for (int i = 0; i < n; ++i) {
        std::string word;
        std::cin >> word;
        Command command = parseCommand(word);
        long long x = 0;
        switch (command) {
            case Command::Add:
                std::cin >> x;
                value += x;
                break;
            case Command::Sub:
                std::cin >> x;
                value -= x;
                break;
            case Command::Mul:
                std::cin >> x;
                value *= x;
                break;
            case Command::Reset:
                value = 0;
                break;
        }
    }

    std::cout << value << '\\n';
    return 0;
}`,
    solutionExplanation:
      'The parser turns each word into a `Command` value once, and the loop switches on that value instead of comparing strings again in every branch. The enum is an `enum class`, so `Add` cannot be confused with an `int` or with another enum. Only the three arithmetic commands read an argument; `RESET` reads nothing, which is why the switch reads `x` inside the cases that need it. That keeps the input stream aligned: reading an argument for `RESET` would consume the next command.\n\n`value` and `x` are `long long`, so chained `MUL` commands do not overflow as quickly as `int`. The work is one parse and one operation per command: O(n) time and O(1) space. A missing `break` would fall through into the next case and apply two operations; the compiler can warn about that when all enum values are handled.',
    complexity: { time: 'O(n)', space: 'O(1)' },
    hints: [
      'Write `parseCommand` with plain string comparisons; it returns a `Command` value. Then switch on that value in the loop.',
      'Only `ADD`, `SUB` and `MUL` have an argument. Read it with `std::cin >> x` inside those cases, not before the switch.',
      'Remember `break` after each case. `RESET` sets `value = 0` and reads nothing.',
      '```\ncommand = parseCommand(word)\nswitch command:\n  Add: read x; value += x\n  Sub: read x; value -= x\n  Mul: read x; value *= x\n  Reset: value = 0\n```',
    ],
    tests: [
      { id: 't1', name: 'Example with reset', input: '5\nADD 5\nMUL 3\nSUB 4\nRESET\nADD 7\n', expectedOutput: '7' },
      { id: 't2', name: 'Negative result', input: '3\nMUL 9\nSUB 10\nADD 1\n', expectedOutput: '-9' },
      { id: 't3', name: 'Reset only', input: '1\nRESET\n', expectedOutput: '0', hidden: true },
      { id: 't4', name: 'Chained arithmetic', input: '4\nADD 100\nADD 23\nSUB 50\nMUL 2\n', expectedOutput: '146', hidden: true },
      { id: 't5', name: 'Start with subtract', input: '3\nSUB 7\nMUL 6\nADD 40\n', expectedOutput: '-2', hidden: true },
    ],
  },
];
