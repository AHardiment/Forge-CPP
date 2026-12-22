import type { Problem } from '../../types';

/** Join a generated sequence with single spaces (used for large hidden tests). */
function list(n: number, f: (i: number) => number | string): string {
  const out: string[] = [];
  for (let i = 0; i < n; i++) out.push(String(f(i)));
  return out.join(' ');
}

function slidingMax(values: number[], k: number): number[] {
  const out: number[] = [];
  const dq: number[] = [];
  for (let i = 0; i < values.length; i++) {
    while (dq.length > 0 && (dq[0] ?? 0) <= i - k) dq.shift();
    const current = values[i] ?? 0;
    while (dq.length > 0 && (values[dq[dq.length - 1] ?? 0] ?? 0) <= current) dq.pop();
    dq.push(i);
    if (i >= k - 1) out.push(values[dq[0] ?? 0] ?? 0);
  }
  return out;
}

const bigIncreasing = list(20000, (i) => i + 1);
const bigKValues = Array.from({ length: 50000 }, (_, i) => ((i * 7919) % 100000) - 50000);
const bigWindowValues = Array.from({ length: 60000 }, (_, i) => ((i * 7919) % 1000) - 500);

export const setGProblems: Problem[] = [
  /* ------------------------------------------------------------------ */
  /* 1. Most Frequent Word                                               */
  /* ------------------------------------------------------------------ */
  {
    id: 'most-frequent-word',
    title: 'Most Frequent Word',
    difficulty: 'easy',
    topics: ['associative-containers', 'stl-algorithms'],
    techniques: ['unordered_map', 'tie-break', 'single pass'],
    estimatedMinutes: 15,
    xp: 25,
    statement:
      'You are given `n` lowercase words. Find the word that appears most often and its count. If several words share the highest count, choose the one that comes **first alphabetically**.\n\nFor example, in `the cat sat on the mat the`, the word `the` appears 3 times, more than any other word, so the answer is `the 3`. If two words both appeared 3 times, the one earlier in the dictionary would win.',
    inputFormat: 'Line 1: `n`.\nLine 2: `n` space-separated lowercase words.',
    outputFormat: 'Two items separated by one space: the chosen word and how many times it appears.',
    constraints: ['1 <= n <= 100000', 'Each word has 1 to 20 lowercase letters', 'The count fits in a 32-bit int'],
    examples: [
      { input: '7\nthe cat sat on the mat the', output: 'the 3', explanation: '`the` appears 3 times; every other word appears once.' },
      {
        input: '6\npear apple pear apple plum plum',
        output: 'apple 2',
        explanation: '`pear`, `apple` and `plum` all appear twice, so alphabetical order picks `apple`.',
      },
    ],
    edgeCases: [
      'The most frequent word is also alphabetically first',
      'All words are different: every count is 1, so the alphabetically first word wins',
      'One word is repeated many times',
      'The tie is between the last two words alphabetically',
    ],
    starterCode: `#include <iostream>
#include <string>
#include <unordered_map>

int main() {
    int n = 0;
    std::cin >> n;

    // TODO: count each word with an unordered_map<std::string, int>,
    // then find the word with the highest count. On a tie, keep the
    // alphabetically smaller word. Print "word count".

    return 0;
}`,
    solution: `#include <iostream>
#include <string>
#include <unordered_map>

int main() {
    int n = 0;
    std::cin >> n;

    std::unordered_map<std::string, int> count;
    count.reserve(static_cast<size_t>(n) * 2);
    for (int i = 0; i < n; ++i) {
        std::string word;
        std::cin >> word;
        ++count[word];
    }

    std::string bestWord;
    int bestCount = 0;
    for (const auto& [word, times] : count) {
        if (times > bestCount || (times == bestCount && word < bestWord)) {
            bestWord = word;
            bestCount = times;
        }
    }

    std::cout << bestWord << ' ' << bestCount << '\\n';
    return 0;
}`,
    solutionExplanation:
      'Counting is a lookup by word, so an `unordered_map<std::string, int>` gives average O(1) per word. `++count[word]` inserts a new word with value 0 and then adds 1, or updates an existing count.\n\nAfter counting, one pass over the map finds the answer. A candidate replaces the current best when it has a higher count, or the same count and a smaller word. Because `bestCount` starts at 0 and the map contains at least one word, the first entry always sets both values. The tie condition reads as "as frequent as the best so far, but alphabetically earlier".\n\nThe time is O(n × L) for reading and counting, where L is the length of a word, plus O(d) for the final pass over the `d` distinct words. The space is O(d × L) for the map. A map that stores keys in a hash table does not visit them in any particular order, which is why the tie-breaker compares `word < bestWord` instead of relying on iteration order. A common mistake is to keep the last word seen with the best count, which gives the alphabetically wrong answer on ties.',
    complexity: { time: 'O(n * L + d)', space: 'O(d * L)' },
    hints: [
      'You need to know how many times each word occurs, so count first and decide second.',
      'An `unordered_map<std::string, int>` turns each word into a counter. Then walk the map once and keep the best `(word, count)` pair.',
      '1. For each word, `++count[word]`. 2. Start with `bestCount = 0` and an empty `bestWord`. 3. For each pair, replace the best when `times > bestCount` or (`times == bestCount` and `word < bestWord`). 4. Print both.',
      '```\ncount = unordered_map\nfor each word: count[word] += 1\nbestWord = ""; bestCount = 0\nfor (word, times) in count:\n  if times > bestCount or (times == bestCount and word < bestWord):\n    bestWord = word; bestCount = times\nprint bestWord, bestCount\n```',
    ],
    tests: [
      { id: 't1', name: 'Example', input: '7\nthe cat sat on the mat the\n', expectedOutput: 'the 3' },
      { id: 't2', name: 'Three-way tie', input: '6\npear apple pear apple plum plum\n', expectedOutput: 'apple 2' },
      { id: 't3', name: 'Single word', input: '1\nsolo\n', expectedOutput: 'solo 1', hidden: true },
      { id: 't4', name: 'Tie at the top', input: '8\nzebra apple zebra apple mango mango zebra apple\n', expectedOutput: 'apple 3', hidden: true },
      { id: 't5', name: 'All different', input: '10\na b c d e f g h i j\n', expectedOutput: 'a 1', hidden: true },
      { id: 't6', name: 'Repeated winner', input: '9\nb b b a a c c c c\n', expectedOutput: 'c 4', hidden: true },
    ],
  },

  /* ------------------------------------------------------------------ */
  /* 2. Values in Exactly One List                                       */
  /* ------------------------------------------------------------------ */
  {
    id: 'distinct-in-either',
    title: 'Values in Exactly One List',
    difficulty: 'easy',
    topics: ['associative-containers', 'stl-algorithms'],
    techniques: ['set', 'membership test', 'sorted output'],
    estimatedMinutes: 15,
    xp: 25,
    statement:
      'You are given two lists of integers. A value belongs to the answer when it appears in **exactly one** of the two lists. Duplicates inside one list count once: if `7` appears twice in the first list and never in the second, `7` is in the answer once. If `4` appears in both lists, it is not in the answer.\n\nPrint the answer values in ascending order, separated by single spaces. If no value qualifies, print `none`.\n\nFor example, the first list `1 2 3 4 5` and the second list `3 4 6` give `1 2 5 6`: `3` and `4` are in both lists, so they are left out.',
    inputFormat: 'Line 1: `n`.\nLine 2: `n` space-separated integers.\nLine 3: `m`.\nLine 4: `m` space-separated integers.',
    outputFormat: 'The qualifying values in ascending order, separated by single spaces, or `none` when there are none.',
    constraints: ['1 <= n, m <= 100000', '-1000000000 <= value <= 1000000000', 'Values may repeat inside a list'],
    examples: [
      {
        input: '5\n1 2 3 4 5\n3\n3 4 6',
        output: '1 2 5 6',
        explanation: '`3` and `4` are in both lists. `1`, `2` and `5` are only in the first list; `6` is only in the second.',
      },
      {
        input: '2\n1 2\n2\n2 1',
        output: 'none',
        explanation: 'Both lists contain the same values, so no value appears in exactly one list.',
      },
    ],
    edgeCases: [
      'The lists are identical: print `none`',
      'One list contains only values that also appear in the other',
      'A value repeats inside a list and must be printed only once',
      'Negative values sort before positive ones',
    ],
    starterCode: `#include <iostream>
#include <vector>

int main() {
    int n = 0;
    std::cin >> n;
    std::vector<int> a(static_cast<size_t>(n));
    for (int i = 0; i < n; ++i) std::cin >> a[i];

    int m = 0;
    std::cin >> m;
    std::vector<int> b(static_cast<size_t>(m));
    for (int i = 0; i < m; ++i) std::cin >> b[i];

    // TODO: find the values that are in a but not b, and in b but not a.
    // Print them in ascending order separated by spaces, or "none".

    return 0;
}`,
    solution: `#include <algorithm>
#include <iostream>
#include <unordered_set>
#include <vector>

int main() {
    int n = 0;
    std::cin >> n;
    std::vector<int> a(static_cast<size_t>(n));
    for (int i = 0; i < n; ++i) std::cin >> a[i];

    int m = 0;
    std::cin >> m;
    std::vector<int> b(static_cast<size_t>(m));
    for (int i = 0; i < m; ++i) std::cin >> b[i];

    std::unordered_set<int> setA(a.begin(), a.end());
    std::unordered_set<int> setB(b.begin(), b.end());

    std::vector<int> answer;
    for (int x : setA) {
        if (!setB.contains(x)) answer.push_back(x);
    }
    for (int x : setB) {
        if (!setA.contains(x)) answer.push_back(x);
    }

    if (answer.empty()) {
        std::cout << "none\\n";
        return 0;
    }

    std::sort(answer.begin(), answer.end());
    for (int x : answer) {
        std::cout << x << ' ';
    }
    std::cout << '\\n';
    return 0;
}`,
    solutionExplanation:
      '"Appears in exactly one list" depends only on membership, not on how many times a value appears. That is why both lists first go into sets: duplicates are dropped, and a membership test is average O(1).\n\nBuilding `setA` and `setB` takes average O(n + m). Then every value of `setA` is tested against `setB`, and every value of `setB` against `setA`. Each qualifying value is added once, because it comes from a set. Sorting the answer costs O(d log d) for `d` answers, and printing it costs O(d). The total time is O(n + m + d log d) and the space is O(n + m).\n\n`std::unordered_set::contains` is C++20; in C++17 use `set.count(x) == 0`. The answer is collected from the original sets, so a value never appears twice. If the answer is empty, the program prints `none` instead of a blank line. A common mistake is to sort the sets\' contents directly, which would need an order a hash set does not have; sorting the small answer vector at the end is simple and fast.',
    complexity: { time: 'O(n + m + d log d)', space: 'O(n + m + d)' },
    hints: [
      'A value matters only if it is in one list and missing from the other. Sets make "is it in this list?" cheap.',
      'Build an `unordered_set<int>` from each list. Collect values from the first set that are not in the second, and the other way round.',
      '1. `unordered_set<int> setA(a.begin(), a.end());` and the same for `b`. 2. For each `x` in `setA`, push it when `!setB.contains(x)`. 3. Repeat with the sets swapped. 4. If the answer is empty print `none`; otherwise sort and print with spaces.',
      '```\nsetA = set(a); setB = set(b)\nans = []\nfor x in setA: if x not in setB: ans.push(x)\nfor x in setB: if x not in setA: ans.push(x)\nif ans empty: print none\nelse: sort ans; print ans with spaces\n```',
    ],
    tests: [
      { id: 't1', name: 'Example', input: '5\n1 2 3 4 5\n3\n3 4 6\n', expectedOutput: '1 2 5 6' },
      { id: 't2', name: 'Identical values', input: '2\n1 2\n2\n2 1\n', expectedOutput: 'none' },
      { id: 't3', name: 'Single shared value', input: '1\n-5\n1\n-5\n', expectedOutput: 'none', hidden: true },
      { id: 't4', name: 'Duplicates and a shared value', input: '4\n7 7 8 9\n2\n9 10\n', expectedOutput: '7 8 10', hidden: true },
      { id: 't5', name: 'Extreme values', input: '3\n1000000000 -1000000000 0\n3\n0 5 -1000000000\n', expectedOutput: '5 1000000000', hidden: true },
      { id: 't6', name: 'One list contained in the other', input: '5\n1 2 3 4 5\n2\n2 4\n', expectedOutput: '1 3 5', hidden: true },
    ],
  },

  /* ------------------------------------------------------------------ */
  /* 3. Next Greater Element                                             */
  /* ------------------------------------------------------------------ */
  {
    id: 'next-greater-element',
    title: 'Next Greater Element',
    difficulty: 'intermediate',
    topics: ['stl-containers', 'arrays'],
    techniques: ['monotonic stack', 'single pass'],
    estimatedMinutes: 25,
    xp: 40,
    statement:
      'For every position `i` in a list, find the **next greater element** to its right: the first value `a[j]` with `j > i` and `a[j] > a[i]`. If there is no such element, the answer for that position is `-1`. Values must be **strictly** greater, so an equal value does not count.\n\nPrint the answers for `i = 0 ... n - 1` on one line, separated by single spaces.\n\nFor example, for `2 1 3 4` the answers are `3 3 4 -1`: after `2` the next bigger value is `3`; after the first `1` it is `3`; after `3` it is `4`; and `4` has nothing bigger to its right.',
    inputFormat: 'Line 1: `n`.\nLine 2: `n` space-separated integers.',
    outputFormat: '`n` integers on one line, separated by single spaces.',
    constraints: ['1 <= n <= 100000', '-1000000000 <= a[i] <= 1000000000'],
    examples: [
      { input: '4\n2 1 3 4', output: '3 3 4 -1', explanation: 'After `2` the next bigger value is `3`; after `1` it is `3`; after `3` it is `4`; and `4` has nothing bigger to its right.' },
      { input: '5\n5 4 3 2 1', output: '-1 -1 -1 -1 -1', explanation: 'The list only decreases, so no position has a greater value to its right.' },
    ],
    edgeCases: [
      'The list is strictly decreasing: every answer is -1',
      'Equal neighbours are not "greater"',
      'The list is strictly increasing: each answer is the next element',
      'The greatest value is near the front, so many positions answer -1',
    ],
    starterCode: `#include <iostream>
#include <vector>

int main() {
    int n = 0;
    std::cin >> n;
    std::vector<long long> a(static_cast<size_t>(n));
    for (int i = 0; i < n; ++i) {
        std::cin >> a[i];
    }

    // TODO: fill ans[i] with the first value to the right that is > a[i],
    // or -1 when there is none. Print the n answers separated by spaces.

    return 0;
}`,
    solution: `#include <iostream>
#include <stack>
#include <vector>

int main() {
    int n = 0;
    std::cin >> n;
    std::vector<long long> a(static_cast<size_t>(n));
    for (int i = 0; i < n; ++i) {
        std::cin >> a[i];
    }

    std::vector<long long> answer(static_cast<size_t>(n), -1);
    std::stack<int> waiting;   // indices whose answer is not known yet

    for (int i = 0; i < n; ++i) {
        while (!waiting.empty() && a[static_cast<size_t>(waiting.top())] < a[i]) {
            answer[static_cast<size_t>(waiting.top())] = a[i];
            waiting.pop();
        }
        waiting.push(i);
    }

    for (int i = 0; i < n; ++i) {
        std::cout << answer[i] << ' ';
    }
    std::cout << '\\n';
    return 0;
}`,
    solutionExplanation:
      'A direct solution scans to the right for each position, which is O(n²) on a decreasing list. The stack solution keeps the indices that are still waiting for a greater value.\n\nThe stack holds indices whose values are **decreasing** from bottom to top: if a smaller value were pushed on top of a bigger one, the bigger one would have been answered at that moment. When a new value `a[i]` arrives, every index on top with a smaller value gets `a[i]` as its answer, because `i` is the first position to the right that is greater. Pop those indices and store the answer. Then push `i`. Any index left on the stack at the end has no greater value to its right, so it keeps `-1`.\n\nEvery index is pushed once and popped at most once, so the time is O(n) and the stack holds at most O(n) indices. Use `<` in the while condition, not `<=`: equal values are not greater and must stay on the stack until a strictly larger value arrives. A common mistake is to store values instead of indices and then lose track of which position the answer belongs to.',
    complexity: { time: 'O(n)', space: 'O(n)' },
    hints: [
      'You do not need to look right for every position separately. Remember the positions you have seen that still need an answer.',
      'Keep a stack of indices. Their values decrease from bottom to top. When a larger value arrives, it is the answer for every smaller value on top of the stack.',
      '1. Start with `answer = -1` for every position. 2. For each `i`: while the stack is not empty and `a[top] < a[i]`, set `answer[top] = a[i]` and pop. 3. Push `i`. 4. Print the answers.',
      '```\nans = [-1] * n\nst = empty stack of indices\nfor i in 0..n-1:\n  while st not empty and a[st.top()] < a[i]:\n    ans[st.top()] = a[i]\n    st.pop()\n  st.push(i)\nprint ans\n```',
    ],
    tests: [
      { id: 't1', name: 'Example', input: '4\n2 1 3 4\n', expectedOutput: '3 3 4 -1' },
      { id: 't2', name: 'Decreasing', input: '5\n5 4 3 2 1\n', expectedOutput: '-1 -1 -1 -1 -1' },
      { id: 't3', name: 'Increasing', input: '5\n1 2 3 4 5\n', expectedOutput: '2 3 4 5 -1', hidden: true },
      { id: 't4', name: 'All equal', input: '3\n3 3 3\n', expectedOutput: '-1 -1 -1', hidden: true },
      { id: 't5', name: 'Mixed signs', input: '4\n-5 0 -1 2\n', expectedOutput: '0 2 2 -1', hidden: true },
      { id: 't6', name: 'Large increasing input', input: '20000\n' + bigIncreasing + '\n', expectedOutput: list(19999, (i) => i + 2) + ' -1', hidden: true },
    ],
  },

  /* ------------------------------------------------------------------ */
  /* 4. Merit Order                                                      */
  /* ------------------------------------------------------------------ */
  {
    id: 'merit-order',
    title: 'Merit Order',
    difficulty: 'easy',
    topics: ['comparators', 'stl-algorithms'],
    techniques: ['custom comparator', 'multi-key sort'],
    estimatedMinutes: 15,
    xp: 25,
    statement:
      'A school prints its merit list from a set of results. You are given `n` students, each with a name and a score. Print the students ordered by **score from highest to lowest**. When two students have the same score, the name that comes first alphabetically is printed first.\n\nPrint one student per line as `name score`.\n\nFor example, `Ada 70`, `Ben 90` and `Cy 70` are printed in the order `Ben 90`, then `Ada 70`, then `Cy 70`: Ben has the highest score, and Ada comes before Cy on the tie.',
    inputFormat: 'Line 1: `n`.\nNext `n` lines: a lowercase name and an integer score, separated by a space.',
    outputFormat: '`n` lines, each with a name and a score separated by one space, in the required order.',
    constraints: ['1 <= n <= 100000', 'Names have 1 to 20 lowercase letters with no spaces', '0 <= score <= 1000000000'],
    edgeCases: [
      'All scores are equal: names decide, A to Z',
      'A tie at the last two places',
      'A single student',
      'The highest score is listed last in the input',
    ],
    examples: [
      { input: '3\nAda 70\nBen 90\nCy 70', output: 'Ben 90\nAda 70\nCy 70', explanation: 'Ben has the highest score; Ada and Cy tie on 70, and `Ada` comes first alphabetically.' },
      { input: '3\nZoe 80\nAmy 80\nBob 80', output: 'Amy 80\nBob 80\nZoe 80', explanation: 'All scores are equal, so the names decide the order.' },
    ],
    starterCode: `#include <iostream>
#include <string>
#include <vector>

struct Student {
    std::string name;
    int score;
};

int main() {
    int n = 0;
    std::cin >> n;
    std::vector<Student> students(static_cast<size_t>(n));
    for (int i = 0; i < n; ++i) {
        std::cin >> students[i].name >> students[i].score;
    }

    // TODO: sort by score descending, then by name ascending.
    // Then print "name score" for every student on its own line.

    return 0;
}`,
    solution: `#include <algorithm>
#include <iostream>
#include <string>
#include <vector>

struct Student {
    std::string name;
    int score;
};

int main() {
    int n = 0;
    std::cin >> n;
    std::vector<Student> students(static_cast<size_t>(n));
    for (int i = 0; i < n; ++i) {
        std::cin >> students[i].name >> students[i].score;
    }

    std::sort(students.begin(), students.end(), [](const Student& a, const Student& b) {
        if (a.score != b.score) return a.score > b.score;
        return a.name < b.name;
    });

    for (const Student& s : students) {
        std::cout << s.name << ' ' << s.score << '\\n';
    }
    return 0;
}`,
    solutionExplanation:
      'The comparator tests the keys in order of importance. Scores differ: the larger score comes first, which is `a.score > b.score`. Scores are equal: the smaller name comes first, which is `a.name < b.name`. When both fields are equal, both tests are false, so an element is never before itself and the ordering is strict and valid for `std::sort`.\n\nSorting n students takes O(n log n) comparisons, and each comparison compares two integers and, on a tie, two short strings. The vector is sorted in place, so the extra space is O(log n) for the sort\'s own recursion. Reading the input is O(n × L) for name length L.\n\nA common mistake is to keep a single condition with `&&` or to use `>=`. A lambda that returns `a.score >= b.score` says an element comes before itself, which breaks `std::sort`. Another mistake is to write the name test as `a.name > b.name`, which reverses alphabetical order on ties. The refactored two-line form (`if (a.score != b.score) ...; return a.name < b.name;`) is short and easy to check.',
    complexity: { time: 'O(n log n)', space: 'O(n)' },
    hints: [
      'Sort the whole vector once with a comparator. The comparator looks at the score first, and at the name only when the scores are equal.',
      'Higher score comes first, so the score test uses `>`. Smaller name comes first, so the name test uses `<`.',
      '1. Read the students. 2. `std::sort` with a lambda: if `a.score != b.score` return `a.score > b.score`; otherwise return `a.name < b.name`. 3. Print `name score` for every student.',
      '```\ncompare(a, b):\n  if a.score != b.score: return a.score > b.score\n  return a.name < b.name\nsort(students, compare)\nfor s in students: print s.name, s.score\n```',
    ],
    tests: [
      { id: 't1', name: 'Example', input: '3\nAda 70\nBen 90\nCy 70\n', expectedOutput: 'Ben 90\nAda 70\nCy 70' },
      { id: 't2', name: 'All tied', input: '3\nZoe 80\nAmy 80\nBob 80\n', expectedOutput: 'Amy 80\nBob 80\nZoe 80' },
      { id: 't3', name: 'Single student', input: '1\nsam 0\n', expectedOutput: 'sam 0', hidden: true },
      { id: 't4', name: 'Mixed ties', input: '5\neve 30\ndan 50\ncat 30\nbob 50\namy 10\n', expectedOutput: 'bob 50\ndan 50\ncat 30\neve 30\namy 10', hidden: true },
      { id: 't5', name: 'Tie for first', input: '6\nliam 100\nnoah 100\nolivia 100\nemma 99\nava 100\nmia 100\n', expectedOutput: 'ava 100\nliam 100\nmia 100\nnoah 100\nolivia 100\nemma 99', hidden: true },
    ],
  },

  /* ------------------------------------------------------------------ */
  /* 5. K Largest Values                                                 */
  /* ------------------------------------------------------------------ */
  {
    id: 'k-largest-values',
    title: 'K Largest Values',
    difficulty: 'easy',
    topics: ['stl-algorithms', 'stl-containers'],
    techniques: ['sorting', 'partial selection'],
    estimatedMinutes: 15,
    xp: 25,
    statement:
      'You are given `n` integers and a number `k`. Print the `k` largest values from the list, from largest to smallest, on one line separated by single spaces.\n\nDuplicates count separately: if the value `9` appears twice and `k` is 2, both copies of `9` are printed. `k` is always between 1 and `n`.\n\nFor example, for the list `3 1 9 7 5 9` and `k = 3`, the three largest values are `9 9 7`.',
    inputFormat: 'Line 1: `n` and `k`.\nLine 2: `n` space-separated integers.',
    outputFormat: 'The `k` largest values from largest to smallest, separated by single spaces.',
    constraints: ['1 <= k <= n <= 200000', '-1000000000 <= a[i] <= 1000000000'],
    edgeCases: [
      'All values are equal',
      'k = 1',
      'k = n: the whole list sorted from largest to smallest',
      'The k-th largest value appears several times: each copy takes a place',
    ],
    examples: [
      { input: '6 3\n3 1 9 7 5 9', output: '9 9 7', explanation: 'Sorted from largest: `9, 9, 7, 5, 3, 1`. The first 3 are `9 9 7`.' },
      { input: '4 4\n-1 -5 2 0', output: '2 0 -1 -5', explanation: 'With `k = n`, every value is printed in descending order.' },
    ],
    starterCode: `#include <iostream>
#include <vector>

int main() {
    int n = 0;
    int k = 0;
    std::cin >> n >> k;
    std::vector<long long> a(static_cast<size_t>(n));
    for (int i = 0; i < n; ++i) {
        std::cin >> a[i];
    }

    // TODO: print the k largest values from largest to smallest.

    return 0;
}`,
    solution: `#include <algorithm>
#include <functional>
#include <iostream>
#include <vector>

int main() {
    int n = 0;
    int k = 0;
    std::cin >> n >> k;
    std::vector<long long> a(static_cast<size_t>(n));
    for (int i = 0; i < n; ++i) {
        std::cin >> a[i];
    }

    std::sort(a.begin(), a.end(), std::greater<long long>());
    for (int i = 0; i < k; ++i) {
        std::cout << a[static_cast<size_t>(i)] << ' ';
    }
    std::cout << '\\n';
    return 0;
}`,
    solutionExplanation:
      'The simplest reliable approach sorts the whole vector from largest to smallest with `std::greater<long long>` and prints the first `k` values. `std::sort` is O(n log n), which easily handles 200,000 values, and the vector is sorted in place.\n\nDuplicates are kept by the sort, so two copies of `9` occupy two neighbouring positions and both can be printed. The program uses `long long` for the values, although `int` would also fit the given range; both work, and the printed values look the same.\n\nIf `k` is much smaller than `n`, `std::partial_sort(a.begin(), a.begin() + k, a.end(), std::greater<long long>())` produces the same first `k` values in O(n log k) and does less work. A `priority_queue` with `k` slots is another option for streaming input that does not fit in memory. Common mistakes: printing in ascending order (forgetting `greater`), or forgetting that equal values occupy separate places when `k` cuts through a group of duplicates.',
    complexity: { time: 'O(n log n)', space: 'O(1)' },
    hints: [
      'You do not need to find "the largest", then "the second largest" and so on in separate passes. Sort once.',
      '`std::sort` accepts a comparator. `std::greater<long long>` sorts from largest to smallest in one line.',
      '1. Read the values. 2. `std::sort(a.begin(), a.end(), std::greater<long long>());`. 3. Print `a[0]` through `a[k - 1]` with a space after each.',
      '```\nsort a descending\nfor i in 0..k-1: print a[i] and a space\nprint newline\n```',
    ],
    tests: [
      { id: 't1', name: 'Example', input: '6 3\n3 1 9 7 5 9\n', expectedOutput: '9 9 7' },
      { id: 't2', name: 'Whole list', input: '4 4\n-1 -5 2 0\n', expectedOutput: '2 0 -1 -5' },
      { id: 't3', name: 'Single value', input: '1 1\n7\n', expectedOutput: '7', hidden: true },
      { id: 't4', name: 'Already sorted', input: '5 2\n5 4 3 2 1\n', expectedOutput: '5 4', hidden: true },
      { id: 't5', name: 'Duplicates at the cut', input: '6 3\n-1 -1 -2 0 0 -5\n', expectedOutput: '0 0 -1', hidden: true },
      { id: 't6', name: 'Large input', input: '50000 10\n' + bigKValues.join(' ') + '\n', expectedOutput: [...bigKValues].sort((x, y) => y - x).slice(0, 10).join(' '), hidden: true },
    ],
  },

  /* ------------------------------------------------------------------ */
  /* 6. Sliding Window Maximum                                           */
  /* ------------------------------------------------------------------ */
  {
    id: 'window-maximum',
    title: 'Sliding Window Maximum',
    difficulty: 'intermediate',
    topics: ['stl-containers', 'sliding-window'],
    techniques: ['monotonic deque', 'single pass'],
    estimatedMinutes: 25,
    xp: 45,
    statement:
      'You are given `n` integers and a window size `k`. A window of `k` consecutive values starts at the first value and slides one position to the right until it reaches the end. For every window position, print the **largest** value inside the window.\n\nThere are `n - k + 1` windows. Print their maximums in order, from left to right, on one line separated by single spaces.\n\nFor example, for `1 3 -1 -3 5 3 6 7` with `k = 3`, the windows are `(1, 3, -1)`, `(3, -1, -3)`, `(-1, -3, 5)`, `(-3, 5, 3)`, `(5, 3, 6)` and `(3, 6, 7)`, with maximums `3 3 5 5 6 7`.',
    inputFormat: 'Line 1: `n` and `k`.\nLine 2: `n` space-separated integers.',
    outputFormat: '`n - k + 1` integers: the maximum of each window, separated by single spaces.',
    constraints: ['1 <= k <= n <= 200000', '-1000000000 <= a[i] <= 1000000000'],
    edgeCases: [
      'k = 1: every element is its own window maximum',
      'k = n: one window, the overall maximum',
      'All values are equal',
      'Only negative values',
      'A big value leaves the window as another enters',
    ],
    examples: [
      {
        input: '8 3\n1 3 -1 -3 5 3 6 7',
        output: '3 3 5 5 6 7',
        explanation: 'The six windows are `(1, 3, -1)`, `(3, -1, -3)`, `(-1, -3, 5)`, `(-3, 5, 3)`, `(5, 3, 6)`, `(3, 6, 7)`.',
      },
      { input: '5 1\n4 2 9 1 5', output: '4 2 9 1 5', explanation: 'With `k = 1`, each window is a single value, so the values are printed unchanged.' },
    ],
    starterCode: `#include <iostream>
#include <vector>

int main() {
    int n = 0;
    int k = 0;
    std::cin >> n >> k;
    std::vector<long long> a(static_cast<size_t>(n));
    for (int i = 0; i < n; ++i) {
        std::cin >> a[i];
    }

    // TODO: print the maximum of every window of k consecutive values.

    return 0;
}`,
    solution: `#include <deque>
#include <iostream>
#include <vector>

int main() {
    int n = 0;
    int k = 0;
    std::cin >> n >> k;
    std::vector<long long> a(static_cast<size_t>(n));
    for (int i = 0; i < n; ++i) {
        std::cin >> a[i];
    }

    std::deque<int> window;   // indices in the window, values decreasing
    for (int i = 0; i < n; ++i) {
        while (!window.empty() && window.front() <= i - k) {
            window.pop_front();          // index has left the window
        }
        while (!window.empty() && a[static_cast<size_t>(window.back())] <= a[i]) {
            window.pop_back();           // smaller and older: never the maximum
        }
        window.push_back(i);
        if (i >= k - 1) {
            std::cout << a[static_cast<size_t>(window.front())] << ' ';
        }
    }
    std::cout << '\\n';
    return 0;
}`,
    solutionExplanation:
      'Recomputing the maximum of each window is O(n × k), which is too slow when both are around 100,000. The deque stores indices of candidates for the current window, with their values **decreasing** from front to back.\n\nFor each new index `i`:\n\n1. Remove the front index if it has slid out of the window (`front <= i - k`).\n2. Remove indices from the back whose value is `<= a[i]`. They are smaller than the new value and older, so they can never be the maximum of any future window while `i` is inside it.\n3. Push `i` at the back. The front is now the index of the largest value in the current window.\n4. Print `a[front]` once `i >= k - 1`, which is when the first full window exists.\n\nEach index enters and leaves the deque once, so the loop is O(n) and the deque holds at most `k` indices: O(k) space, or O(n) including the input vector. Using `<=` in step 2 is safe because the newer, equal value survives longer. If the output values are up to one billion and negative, `long long` is used for the values so comparisons stay correct.',
    complexity: { time: 'O(n)', space: 'O(k)' },
    hints: [
      'You do not need to look at every element of every window. Keep only the indices that could still be the largest.',
      'Use a `std::deque<int>` of indices. Their values decrease from front to back, so the front is always the current maximum.',
      '1. For each `i`: pop the front while `front <= i - k`. 2. Pop the back while `a[back] <= a[i]`. 3. Push `i`. 4. If `i >= k - 1`, print `a[front]`.',
      '```\ndq = empty deque of indices\nfor i in 0..n-1:\n  while dq not empty and dq.front <= i - k: dq.pop_front\n  while dq not empty and a[dq.back] <= a[i]: dq.pop_back\n  dq.push_back(i)\n  if i >= k - 1: print a[dq.front] and a space\nprint newline\n```',
    ],
    tests: [
      { id: 't1', name: 'Example', input: '8 3\n1 3 -1 -3 5 3 6 7\n', expectedOutput: '3 3 5 5 6 7' },
      { id: 't2', name: 'Window of one', input: '5 1\n4 2 9 1 5\n', expectedOutput: '4 2 9 1 5' },
      { id: 't3', name: 'Full window', input: '4 4\n1 2 3 4\n', expectedOutput: '4', hidden: true },
      { id: 't4', name: 'All negative', input: '5 2\n-5 -2 -8 -1 -3\n', expectedOutput: '-2 -2 -1 -1', hidden: true },
      { id: 't5', name: 'All equal', input: '6 3\n9 9 9 9 9 9\n', expectedOutput: '9 9 9 9', hidden: true },
      {
        id: 't6',
        name: 'Large input',
        input: '60000 2500\n' + bigWindowValues.join(' ') + '\n',
        expectedOutput: slidingMax(bigWindowValues, 2500).join(' '),
        hidden: true,
      },
    ],
  },
];
