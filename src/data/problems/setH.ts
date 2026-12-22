import type { Problem } from '../../types';

/** Space-separated arithmetic sequence: start, start + step, ... for count values. */
function series(start: number, count: number, step = 1): string {
  const out: string[] = [];
  for (let i = 0; i < count; i++) out.push(String(start + i * step));
  return out.join(' ');
}

export const setHProblems: Problem[] = [
  /* ------------------------------------------------------------------ */
  /* 1. Reverse a Linked List                                            */
  /* ------------------------------------------------------------------ */
  {
    id: 'ds-reverse-list',
    title: 'Reverse a Linked List',
    difficulty: 'easy',
    topics: ['linked-lists'],
    techniques: ['linked list', 'pointer reversal'],
    estimatedMinutes: 15,
    xp: 25,
    visualisation: 'structures',
    statement:
      'You are given `n` integers that describe a singly linked list in order. Reverse the list in place by relinking the nodes, then print the values from the new head to the end.\n\nFor example, the list `1 2 3 4 5` becomes `5 4 3 2 1`. Build the list, reverse it with a loop that changes `next` pointers, and print the result. Do not copy the values into a new array: the point of the exercise is the pointer work.',
    inputFormat: 'Line 1: `n` (`1 <= n <= 100000`).\nLine 2: `n` space-separated integers.',
    outputFormat: 'One line: the `n` values in reverse order, separated by single spaces.',
    constraints: ['1 <= n <= 100000', '-1000000000 <= value <= 1000000000'],
    examples: [
      {
        input: '5\n1 2 3 4 5',
        output: '5 4 3 2 1',
        explanation: 'Each node now points to the node before it, and `head` moves to the old last node, 5.',
      },
      {
        input: '1\n7',
        output: '7',
        explanation: 'A single node has no `next` pointer to change: the list is already reversed.',
      },
    ],
    edgeCases: [
      'A single node',
      'Two nodes (the first and last swap roles)',
      'All values equal',
      'Negative values',
      'A long list of 100000 nodes, so the algorithm must be O(n)',
    ],
    starterCode: `#include <iostream>

struct Node {
    int value;
    Node* next;
};

int main() {
    int n = 0;
    std::cin >> n;
    Node* head = nullptr;
    Node* tail = nullptr;
    for (int i = 0; i < n; ++i) {
        int x = 0;
        std::cin >> x;
        Node* node = new Node{x, nullptr};
        if (head == nullptr) {
            head = node;
            tail = node;
        } else {
            tail->next = node;
            tail = node;
        }
    }

    // TODO: reverse the list in place.
    // Keep three pointers: prev, cur and next.

    for (Node* cur = head; cur != nullptr; cur = cur->next) {
        if (cur != head) std::cout << ' ';
        std::cout << cur->value;
    }
    std::cout << '\\n';

    while (head != nullptr) {
        Node* next = head->next;
        delete head;
        head = next;
    }
    return 0;
}`,
    solution: `#include <iostream>

struct Node {
    int value;
    Node* next;
};

int main() {
    int n = 0;
    std::cin >> n;
    Node* head = nullptr;
    Node* tail = nullptr;
    for (int i = 0; i < n; ++i) {
        int x = 0;
        std::cin >> x;
        Node* node = new Node{x, nullptr};
        if (head == nullptr) {
            head = node;
            tail = node;
        } else {
            tail->next = node;
            tail = node;
        }
    }

    Node* prev = nullptr;
    Node* cur = head;
    while (cur != nullptr) {
        Node* next = cur->next;
        cur->next = prev;
        prev = cur;
        cur = next;
    }
    head = prev;

    for (Node* node = head; node != nullptr; node = node->next) {
        if (node != head) std::cout << ' ';
        std::cout << node->value;
    }
    std::cout << '\\n';

    while (head != nullptr) {
        Node* next = head->next;
        delete head;
        head = next;
    }
    return 0;
}`,
    solutionExplanation:
      'Walk the list once, moving three pointers along it. `prev` is the part already reversed (it starts as `nullptr`), `cur` is the node being handled and `next` is the rest of the list. In each step you save `next = cur->next` first, because changing `cur->next` would otherwise lose the rest of the list. Then `cur->next = prev` flips the arrow, `prev = cur` moves the reversed part forward, and `cur = next` advances.\n\nWhen `cur` becomes `nullptr`, `prev` points at the old last node, which is the new head. Every node is visited once, so the time is O(n) and the extra space is O(1).\n\nThe common mistakes are all about order: overwriting `cur->next` before saving `next` loses the tail of the list; returning `cur` instead of `prev` returns `nullptr`; and forgetting `head = prev` prints the old order (or crashes if `head` now points at a node whose `next` is `nullptr`). An alternative is to build a new list by pushing each node onto the front, which also reverses in O(n), but in-place relinking needs no extra nodes and is what interviewers usually expect.',
    complexity: { time: 'O(n)', space: 'O(1)' },
    hints: [
      'Reversing a list means changing each `next` pointer to point at the previous node instead of the next one.',
      'You need three pointers: `prev` (starts as `nullptr`), `cur` (starts as `head`) and `next` (saved before you overwrite `cur->next`).',
      'In each step save `next = cur->next`, set `cur->next = prev`, move `prev = cur`, then move `cur = next`. When `cur` becomes `nullptr`, `prev` is the new head.',
      '```\nprev = nullptr\ncur = head\nwhile cur != nullptr:\n  next = cur->next\n  cur->next = prev\n  prev = cur\n  cur = next\nhead = prev\n```',
    ],
    tests: [
      { id: 't1', name: 'Example', input: '5\n1 2 3 4 5\n', expectedOutput: '5 4 3 2 1' },
      { id: 't2', name: 'Single node', input: '1\n7\n', expectedOutput: '7' },
      { id: 't3', name: 'Two nodes with negative value', input: '2\n-3 8\n', expectedOutput: '8 -3', hidden: true },
      { id: 't4', name: 'All equal', input: '4\n4 4 4 4\n', expectedOutput: '4 4 4 4', hidden: true },
      { id: 't5', name: 'Long list', input: '1000\n' + series(1, 1000) + '\n', expectedOutput: series(1000, 1000, -1), hidden: true },
    ],
  },

  /* ------------------------------------------------------------------ */
  /* 2. Editor Backspaces                                                */
  /* ------------------------------------------------------------------ */
  {
    id: 'ds-backspace-string',
    title: 'Editor Backspaces',
    difficulty: 'easy',
    topics: ['stacks'],
    techniques: ['stack', 'single pass'],
    estimatedMinutes: 15,
    xp: 25,
    visualisation: 'structures',
    statement:
      'You are typing on a simple editor. The character `#` means "delete the character just before it". Given a string of lowercase letters and `#` characters, print the final text. If there is nothing to delete when `#` appears, it does nothing.\n\nFor example, `ab#c` becomes `ac`, and `a#b#` becomes empty. A `std::stack<char>` models this directly: letters go on top, and `#` removes the most recent letter.',
    inputFormat: 'Line 1: one string of lowercase letters `a`-`z` and `#` characters, with no spaces. Length between 1 and 100000.',
    outputFormat: 'One line: the final text, or `empty` when no characters remain.',
    constraints: ['1 <= length <= 100000', 'the string contains only lowercase letters and `#`', 'print `empty` when the final text has no characters'],
    examples: [
      { input: 'ab#c', output: 'ac', explanation: '`b` is deleted by `#`; `a` and `c` remain, in that order.' },
      { input: 'a#b#', output: 'empty', explanation: '`a` is deleted, then `b` is deleted. Nothing remains.' },
    ],
    edgeCases: [
      'A `#` with nothing before it',
      'Several `#` characters in a row',
      'Every character deleted',
      'No `#` at all',
      'A string made only of `#` characters',
    ],
    starterCode: `#include <algorithm>
#include <iostream>
#include <stack>
#include <string>

int main() {
    std::string text;
    std::cin >> text;

    std::stack<char> kept;
    for (char c : text) {
        // TODO: if c is '#', remove the most recent character from kept
        // (only when kept is not empty). Otherwise push c onto kept.
    }

    std::string result;
    while (!kept.empty()) {
        result.push_back(kept.top());
        kept.pop();
    }
    std::reverse(result.begin(), result.end());

    if (result.empty()) {
        std::cout << "empty\\n";
    } else {
        std::cout << result << '\\n';
    }
    return 0;
}`,
    solution: `#include <algorithm>
#include <iostream>
#include <stack>
#include <string>

int main() {
    std::string text;
    std::cin >> text;

    std::stack<char> kept;
    for (char c : text) {
        if (c == '#') {
            if (!kept.empty()) {
                kept.pop();
            }
        } else {
            kept.push(c);
        }
    }

    std::string result;
    while (!kept.empty()) {
        result.push_back(kept.top());
        kept.pop();
    }
    std::reverse(result.begin(), result.end());

    if (result.empty()) {
        std::cout << "empty\\n";
    } else {
        std::cout << result << '\\n';
    }
    return 0;
}`,
    solutionExplanation:
      'Read the string from left to right. A letter is kept until something deletes it, and `#` always deletes the **most recent** letter that is still there. That is last-in-first-out, so a stack holds the kept letters: push each letter, and on `#` call `pop()` when the stack is not empty.\n\nA `#` with an empty stack has nothing to delete and is simply skipped; this is the case that crashes or corrupts the result if you call `pop()` without checking `empty()`. At the end the stack holds the letters from last to first, so popping into a string and reversing it gives the final text in order.\n\nEach character is pushed or popped at most once, so the time is O(n) and the space is O(n). A `std::string` used as a stack (`push_back` / `pop_back`) is an equally good implementation with fewer includes; both are O(n).',
    complexity: { time: 'O(n)', space: 'O(n)' },
    hints: [
      'Letters accumulate until something deletes them. `#` removes the most recent kept letter, which is exactly what a stack does.',
      'Loop through the string. If the character is `#`, pop the stack only when it is not empty; otherwise push the character.',
      'After the loop the stack holds the answer in reverse order. Pop every character into a string, then reverse the string.',
      '```\nfor c in text:\n  if c == \'#\':\n    if not stack.empty(): stack.pop()\n  else:\n    stack.push(c)\nreverse(stack contents) -> answer\n```',
    ],
    tests: [
      { id: 't1', name: 'Example', input: 'ab#c\n', expectedOutput: 'ac' },
      { id: 't2', name: 'Deletes everything', input: 'a#b#\n', expectedOutput: 'empty' },
      { id: 't3', name: 'Only backspaces', input: '####\n', expectedOutput: 'empty', hidden: true },
      { id: 't4', name: 'No backspaces', input: 'abc\n', expectedOutput: 'abc', hidden: true },
      { id: 't5', name: 'Extra backspace in the middle', input: 'a##b\n', expectedOutput: 'b', hidden: true },
      { id: 't6', name: 'Mixed run', input: 'abcd####ef\n', expectedOutput: 'ef', hidden: true },
    ],
  },

  /* ------------------------------------------------------------------ */
  /* 3. Service Queue                                                    */
  /* ------------------------------------------------------------------ */
  {
    id: 'ds-queue-simulation',
    title: 'Service Queue',
    difficulty: 'easy',
    topics: ['queues'],
    techniques: ['queue', 'simulation'],
    estimatedMinutes: 15,
    xp: 25,
    visualisation: 'structures',
    statement:
      'A counter serves people in arrival order. Read `n` commands, one per line:\n\n- `arrive x` adds ticket number `x` at the back of the line,\n- `serve` removes the person at the front and prints their ticket,\n- `peek` prints the ticket at the front without removing it.\n\nWhen `serve` or `peek` runs on an empty queue, print `empty` instead. Use `std::queue<long long>`.',
    inputFormat: 'Line 1: `n` (`1 <= n <= 100000`).\nNext `n` lines: one command: `arrive x` (with an integer `x`), `serve`, or `peek`.',
    outputFormat: 'One line per `serve` or `peek` command in order: the ticket number, or `empty` when the queue is empty.',
    constraints: ['1 <= n <= 100000', '-1000000000 <= x <= 1000000000', 'the queue handles 100000 commands in O(n) time in total'],
    examples: [
      {
        input: '6\narrive 10\narrive 20\npeek\nserve\nserve\nserve',
        output: '10\n10\n20\nempty',
        explanation: '10 and 20 join the line. `peek` prints 10 without removing it. Two `serve` commands print 10 then 20. The third `serve` finds the queue empty.',
      },
      {
        input: '3\nserve\narrive 5\nserve',
        output: 'empty\n5',
        explanation: 'The first `serve` finds nothing to remove. Then 5 arrives and is served.',
      },
    ],
    edgeCases: [
      '`serve` or `peek` on an empty queue',
      '`peek` must not remove the person',
      'The same ticket number arrives twice',
      'Only `serve` commands (the queue stays empty)',
      'A long mix of 100000 commands',
    ],
    starterCode: `#include <iostream>
#include <queue>
#include <string>

int main() {
    std::ios::sync_with_stdio(false);
    std::cin.tie(nullptr);

    int n = 0;
    std::cin >> n;
    std::queue<long long> line;

    for (int i = 0; i < n; ++i) {
        std::string command;
        std::cin >> command;
        if (command == "arrive") {
            long long x = 0;
            std::cin >> x;
            line.push(x);
        } else if (command == "serve") {
            // TODO: print the front ticket and remove it, or "empty".
        } else {   // peek
            // TODO: print the front ticket without removing it, or "empty".
        }
    }
    return 0;
}`,
    solution: `#include <iostream>
#include <queue>
#include <string>

int main() {
    std::ios::sync_with_stdio(false);
    std::cin.tie(nullptr);

    int n = 0;
    std::cin >> n;
    std::queue<long long> line;

    for (int i = 0; i < n; ++i) {
        std::string command;
        std::cin >> command;
        if (command == "arrive") {
            long long x = 0;
            std::cin >> x;
            line.push(x);
        } else if (command == "serve") {
            if (line.empty()) {
                std::cout << "empty\\n";
            } else {
                std::cout << line.front() << '\\n';
                line.pop();
            }
        } else {   // peek
            if (line.empty()) {
                std::cout << "empty\\n";
            } else {
                std::cout << line.front() << '\\n';
            }
        }
    }
    return 0;
}`,
    solutionExplanation:
      'A queue is first-in-first-out: `push` adds at the back, `front()` reads the oldest ticket, and `pop()` removes it. `arrive` maps to `push`. `serve` prints `front()` and then calls `pop()`. `peek` prints `front()` and does not call `pop()`, so the same person stays at the front.\n\nBoth `serve` and `peek` must check `empty()` first. Calling `front()` on an empty queue is undefined behaviour, so the check is what produces the required `empty` output safely. Every operation on `std::queue` is O(1), so the total time is O(n) and the space is O(n) in the worst case when all commands are `arrive`.\n\nUsing `long long` for the ticket matches the input range. `std::cin` with `sync_with_stdio(false)` and `tie(nullptr)` reads 100000 lines quickly. A common bug is printing and popping in the wrong order, or popping in `peek`; track which commands change the queue and which only look.',
    complexity: { time: 'O(n)', space: 'O(n)' },
    hints: [
      'A queue adds at the back and removes from the front. `arrive` is `push`, and the front of the line is `front()`.',
      '`serve` prints `front()` and then calls `pop()`. `peek` prints `front()` and leaves the queue unchanged.',
      'Before reading `front()`, check `line.empty()`. If it is empty, print `empty` and do not call `front()` or `pop()`.',
      '```\nif command == "arrive": push x\nelse if command == "serve":\n  if empty: print "empty"\n  else: print front; pop\nelse (peek):\n  if empty: print "empty"\n  else: print front\n```',
    ],
    tests: [
      {
        id: 't1',
        name: 'Example',
        input: '6\narrive 10\narrive 20\npeek\nserve\nserve\nserve\n',
        expectedOutput: '10\n10\n20\nempty',
      },
      { id: 't2', name: 'Serve before arrive', input: '3\nserve\narrive 5\nserve\n', expectedOutput: 'empty\n5' },
      { id: 't3', name: 'Peek does not remove', input: '4\npeek\narrive 7\npeek\npeek\n', expectedOutput: 'empty\n7\n7', hidden: true },
      { id: 't4', name: 'Duplicate tickets', input: '3\narrive 1\narrive 1\nserve\n', expectedOutput: '1', hidden: true },
      { id: 't5', name: 'Drain and refill', input: '5\narrive 3\nserve\nserve\narrive 4\npeek\n', expectedOutput: '3\nempty\n4', hidden: true },
    ],
  },

  /* ------------------------------------------------------------------ */
  /* 4. Nearby Duplicate                                                 */
  /* ------------------------------------------------------------------ */
  {
    id: 'ds-duplicate-within-k',
    title: 'Nearby Duplicate',
    difficulty: 'easy',
    topics: ['hash-tables'],
    techniques: ['hash map', 'last index', 'single pass'],
    estimatedMinutes: 15,
    xp: 30,
    visualisation: 'structures',
    statement:
      'Given `n` integers and a number `k`, decide whether the same value appears at two positions `i` and `j` with `i < j` and `j - i <= k`. Print `yes` or `no`.\n\nChecking every pair of positions within distance `k` takes O(n * k), which is too slow when both are large. Remember the **last position** of each value in a hash map. When you meet a value again at position `i`, its previous position `last[x]` is the closest earlier occurrence. If `i - last[x] <= k` the answer is `yes`; otherwise update `last[x] = i` and continue.\n\nFor example, `1 2 3 1 5` with `k = 3` has two 1s at positions 0 and 3, and `3 - 0 = 3 <= 3`, so the answer is `yes`. With `k = 1` the same array has no nearby duplicate because no two equal values are within one position.',
    inputFormat: 'Line 1: `n` and `k`.\nLine 2: `n` space-separated integers.',
    outputFormat: 'One line: `yes` or `no`.',
    constraints: ['1 <= n <= 100000', '0 <= k < n', '-1000000000 <= a[i] <= 1000000000'],
    examples: [
      { input: '5 3\n1 2 3 1 5', output: 'yes', explanation: 'Two 1s at positions 0 and 3 are 3 positions apart, which is at most `k = 3`.' },
      { input: '4 1\n1 2 3 1', output: 'no', explanation: 'The two 1s are 3 positions apart, which is more than `k = 1`.' },
    ],
    edgeCases: [
      '`k = 0`: no two different positions are within distance 0, so the answer is always `no`',
      'A single element',
      'Equal neighbours (distance 1) with `k >= 1`',
      'Negative values and duplicates of the same negative value',
      'A value that appears many times, where only the latest occurrence matters',
    ],
    starterCode: `#include <iostream>
#include <unordered_map>
#include <vector>

int main() {
    int n = 0, k = 0;
    std::cin >> n >> k;
    std::vector<long long> a(n);
    for (int i = 0; i < n; ++i) {
        std::cin >> a[i];
    }

    std::unordered_map<long long, int> last;
    last.reserve(static_cast<size_t>(n) * 2);
    bool found = false;

    for (int i = 0; i < n; ++i) {
        // TODO: if a[i] was seen at position last[a[i]] and the distance
        // i - last[a[i]] is at most k, set found = true and stop.
        // Always update last[a[i]] = i.
    }

    std::cout << (found ? "yes" : "no") << '\\n';
    return 0;
}`,
    solution: `#include <iostream>
#include <unordered_map>
#include <vector>

int main() {
    int n = 0, k = 0;
    std::cin >> n >> k;
    std::vector<long long> a(n);
    for (int i = 0; i < n; ++i) {
        std::cin >> a[i];
    }

    std::unordered_map<long long, int> last;
    last.reserve(static_cast<size_t>(n) * 2);
    bool found = false;

    for (int i = 0; i < n; ++i) {
        auto it = last.find(a[i]);
        if (it != last.end() && i - it->second <= k) {
            found = true;
            break;
        }
        last[a[i]] = i;
    }

    std::cout << (found ? "yes" : "no") << '\\n';
    return 0;
}`,
    solutionExplanation:
      'For each value, only its most recent position can give the smallest distance to the current position. The map `last` stores exactly that. At position `i` with value `x`, look up the previous position `j`. If `i - j <= k`, a valid pair exists: `j` is the closest earlier copy of `x`, so no other copy of `x` can be closer. If the distance is too large, or `x` has never been seen, store `i` as the new latest position and continue.\n\nUsing `find` instead of `last[x]` in the check keeps the map from growing with entries for missing keys; the update `last[x] = i` then inserts or replaces the value once. The loop stops at the first valid pair. The time is O(n) on average and the space is O(n) in the worst case when every value is distinct. With `k = 0`, `i - j <= 0` can never hold because `i > j`, so the answer is correctly `no`.\n\nA sliding-window variant keeps a set of the last `k` values and removes the value that leaves the window; it is also O(n) and useful when you need to report the pair itself. The last-position map is shorter and needs no removal step.',
    complexity: { time: 'O(n) average', space: 'O(n)' },
    hints: [
      'For each value, you only need to know where it appeared most recently. An earlier occurrence further back can never beat the most recent one.',
      'Store `value -> last index` in an `unordered_map`. At index `i`, check the stored index for `a[i]`: if `i - stored <= k`, the answer is `yes`.',
      'After checking, set `last[a[i]] = i` so later positions compare against this one. Use `find` for the check so missing values do not create entries.',
      '```\nlast = {}\nfor i in 0..n-1:\n  j = last.find(a[i])\n  if j exists and i - j <= k: answer yes\n  last[a[i]] = i\nanswer no\n```',
    ],
    tests: [
      { id: 't1', name: 'Example yes', input: '5 3\n1 2 3 1 5\n', expectedOutput: 'yes' },
      { id: 't2', name: 'Example no', input: '4 1\n1 2 3 1\n', expectedOutput: 'no' },
      { id: 't3', name: 'k is zero', input: '3 0\n4 4 4\n', expectedOutput: 'no', hidden: true },
      { id: 't4', name: 'Negative duplicates next to each other', input: '2 1\n-5 -5\n', expectedOutput: 'yes', hidden: true },
      { id: 't5', name: 'All distinct', input: '6 2\n1 2 3 4 5 6\n', expectedOutput: 'no', hidden: true },
      { id: 't6', name: 'Large k', input: '5 4\n7 1 7 1 7\n', expectedOutput: 'yes', hidden: true },
    ],
  },

  /* ------------------------------------------------------------------ */
  /* 5. Second Smallest in a Search Tree                                 */
  /* ------------------------------------------------------------------ */
  {
    id: 'ds-bst-second-smallest',
    title: 'Second Smallest in a Search Tree',
    difficulty: 'intermediate',
    topics: ['bst', 'trees'],
    techniques: ['binary search tree', 'inorder traversal'],
    estimatedMinutes: 20,
    xp: 35,
    visualisation: 'structures',
    statement:
      'Read `n` integers and insert them into a binary search tree, ignoring duplicates. Print the **second smallest distinct value** stored in the tree. The input guarantees at least two distinct values.\n\nUse the BST rule: all values in the left subtree are smaller than the node, and all values in the right subtree are bigger. An inorder traversal (left, node, right) visits the values in sorted order, so the second smallest is the second value visited. You can stop as soon as you have seen two values, but a full walk is also O(n).',
    inputFormat: 'Line 1: `n` (`2 <= n <= 20000`).\nLine 2: `n` space-separated integers.',
    outputFormat: 'One line: the second smallest distinct value in the tree.',
    constraints: [
      '2 <= n <= 20000',
      'at least two distinct values exist',
      '-1000000000 <= value <= 1000000000',
      'with sorted input a plain BST becomes a chain of height n - 1, so recursion depth can reach 20000',
    ],
    examples: [
      { input: '5\n5 3 8 3 7', output: '5', explanation: 'The distinct values are 3, 5, 7, 8. Inorder visits them in that order, so the second smallest is 5.' },
      { input: '4\n10 2 10 4', output: '4', explanation: 'The distinct values are 2, 4, 10. Duplicates are ignored, so the second smallest is 4.' },
    ],
    edgeCases: [
      'Duplicates of the smallest value must not be counted twice',
      'Exactly two distinct values',
      'Sorted input makes the tree a chain',
      'Negative values',
      'The second smallest is the root',
    ],
    starterCode: `#include <iostream>

struct Node {
    int value;
    Node* left = nullptr;
    Node* right = nullptr;
};

Node* insert(Node* root, int value) {
    if (root == nullptr) return new Node{value};
    if (value < root->value) {
        root->left = insert(root->left, value);
    } else if (value > root->value) {
        root->right = insert(root->right, value);
    }
    return root;
}

void destroy(Node* node) {
    if (node == nullptr) return;
    destroy(node->left);
    destroy(node->right);
    delete node;
}

int main() {
    int n = 0;
    std::cin >> n;
    Node* root = nullptr;
    for (int i = 0; i < n; ++i) {
        int x = 0;
        std::cin >> x;
        root = insert(root, x);
    }

    // TODO: walk the tree in order and stop after the second value seen.
    int seen = 0;
    long long answer = 0;

    std::cout << answer << '\\n';
    destroy(root);
    return 0;
}`,
    solution: `#include <iostream>

struct Node {
    int value;
    Node* left = nullptr;
    Node* right = nullptr;
};

Node* insert(Node* root, int value) {
    if (root == nullptr) return new Node{value};
    if (value < root->value) {
        root->left = insert(root->left, value);
    } else if (value > root->value) {
        root->right = insert(root->right, value);
    }
    return root;
}

void findSecond(const Node* node, int& seen, long long& answer) {
    if (node == nullptr || seen >= 2) return;
    findSecond(node->left, seen, answer);
    if (seen >= 2) return;
    ++seen;
    if (seen == 2) {
        answer = node->value;
        return;
    }
    findSecond(node->right, seen, answer);
}

void destroy(Node* node) {
    if (node == nullptr) return;
    destroy(node->left);
    destroy(node->right);
    delete node;
}

int main() {
    int n = 0;
    std::cin >> n;
    Node* root = nullptr;
    for (int i = 0; i < n; ++i) {
        int x = 0;
        std::cin >> x;
        root = insert(root, x);
    }

    int seen = 0;
    long long answer = 0;
    findSecond(root, seen, answer);

    std::cout << answer << '\\n';
    destroy(root);
    return 0;
}`,
    solutionExplanation:
      '`insert` follows the BST rule: a smaller value goes left, a bigger value goes right, and an equal value is ignored. That is why duplicates never reach the tree: the error case is a no-op. If all values were equal, the tree would hold a single node.\n\nAn inorder walk visits every node in the left subtree, then the node, then the right subtree. By the BST rule the left subtree holds only smaller values and the right subtree only bigger ones, so the walk visits the distinct values in increasing order. The recursive `findSecond` counts visited nodes in `seen` and records the value when `seen` becomes 2, then returns immediately through every level. The early exits (`seen >= 2`) stop the rest of the tree from being explored.\n\nThe tree has one node per distinct value, so the time is O(n) including building the tree, plus O(n) worst case for a skewed tree, or O(n log n) for a balanced one. The recursion stack is O(h) where h is the height: about log n for random input and n - 1 for sorted input. At `n = 20000` that fits easily in the stack. An iterative inorder with an explicit `std::stack<const Node*>` avoids recursion altogether and uses the same idea: go left as far as possible, pop and count, then go right.',
    complexity: { time: 'O(n) worst case', space: 'O(h) recursion stack' },
    hints: [
      'The sorted order of a BST comes from its inorder traversal: left subtree, node, right subtree.',
      'Walk in order and count how many nodes you have printed so far. When the count reaches 2, that node is the answer; you can stop early.',
      'Because duplicates are not inserted, every node is a distinct value. So the second node visited by inorder is the second smallest distinct value.',
      '```\nfindSecond(node):\n  if node is null or seen >= 2: return\n  findSecond(node->left)\n  if seen >= 2: return\n  seen = seen + 1\n  if seen == 2: answer = node->value; return\n  findSecond(node->right)\n```',
    ],
    tests: [
      { id: 't1', name: 'Example with duplicate', input: '5\n5 3 8 3 7\n', expectedOutput: '5' },
      { id: 't2', name: 'Duplicate root', input: '4\n10 2 10 4\n', expectedOutput: '4' },
      { id: 't3', name: 'Negative values', input: '2\n-5 -2\n', expectedOutput: '-2', hidden: true },
      { id: 't4', name: 'Sorted ascending chain', input: '6\n1 2 3 4 5 6\n', expectedOutput: '2', hidden: true },
      { id: 't5', name: 'Perfect tree', input: '7\n8 4 12 2 6 10 14\n', expectedOutput: '4', hidden: true },
      { id: 't6', name: 'Sorted descending chain', input: '2000\n' + series(2000, 2000, -1) + '\n', expectedOutput: '2', hidden: true },
    ],
  },

  /* ------------------------------------------------------------------ */
  /* 6. Prefix Counter                                                   */
  /* ------------------------------------------------------------------ */
  {
    id: 'ds-trie-prefix-count',
    title: 'Prefix Counter',
    difficulty: 'intermediate',
    topics: ['tries'],
    techniques: ['trie', 'prefix counting'],
    estimatedMinutes: 25,
    xp: 45,
    visualisation: 'structures',
    statement:
      'You have a dictionary of `n` lowercase words. Then `q` queries arrive; each query is a non-empty lowercase prefix. For each query, print how many words in the dictionary **start with** that prefix. Count each entry of the dictionary separately: if a word appears twice, both copies count.\n\nWith `n` up to 50000 and queries up to 50000, comparing every query against every word is too slow. Build a trie: each node keeps 26 child indexes and `passing`, the number of words whose path goes through that node. Insert each word by walking its characters and incrementing `passing` at every node you enter. For a query, walk the same path: if a child is missing the answer is 0, otherwise the answer is `passing` at the node you reach.\n\nFor example, with the words `apple app apply`, the prefix `app` reaches a node passed by 3 words, so the answer is 3.',
    inputFormat: 'Line 1: `n` (`1 <= n <= 50000`).\nNext `n` lines: one non-empty lowercase word (length at most 20).\nNext line: `q` (`1 <= q <= 50000`).\nNext `q` lines: one non-empty lowercase prefix.',
    outputFormat: 'One line per query: the number of dictionary words that start with the prefix.',
    constraints: [
      '1 <= n <= 50000',
      '1 <= q <= 50000',
      '1 <= word length <= 20 and 1 <= prefix length <= 20',
      'words and prefixes contain only lowercase letters `a`-`z`',
      'total length of all words is at most 200000',
    ],
    examples: [
      {
        input: '3\napple\napp\napply\n2\napp\nz',
        output: '3\n0',
        explanation: 'All three words pass through the node for `app`. No word starts with `z`, so the query returns 0.',
      },
      {
        input: '4\ncat\ncar\ncart\ncat\n2\nca\ncat',
        output: '4\n2',
        explanation: 'All four entries start with `ca`. For `cat`, only the two `cat` entries count: `cart` starts with `car`, not `cat`, so the answer is 2.',
      },
    ],
    edgeCases: [
      'A prefix longer than any word in the dictionary',
      'A prefix that is itself a whole word (shorter words are not counted)',
      'Duplicate words in the dictionary (each copy counts)',
      'The same prefix queried twice',
      'A single-letter prefix and a missing first letter',
    ],
    starterCode: `#include <iostream>
#include <string>
#include <vector>

struct TrieNode {
    int child[26] = {};
    int passing = 0;
};

int main() {
    std::ios::sync_with_stdio(false);
    std::cin.tie(nullptr);

    std::vector<TrieNode> trie(1);   // root is node 0; 0 also means "no child"
    trie.reserve(200001);

    int n = 0;
    std::cin >> n;
    for (int i = 0; i < n; ++i) {
        std::string word;
        std::cin >> word;
        // TODO: for each character c of word:
        // follow the child index c - 'a'; if it is 0, create a new node;
        // move to that node and increment passing there.
    }

    int q = 0;
    std::cin >> q;
    for (int i = 0; i < q; ++i) {
        std::string prefix;
        std::cin >> prefix;
        // TODO: walk the trie for the characters of prefix.
        // If a child index is 0, the answer is 0.
        // Otherwise the answer is passing at the node you reach.
        std::cout << 0 << '\\n';
    }
    return 0;
}`,
    solution: `#include <iostream>
#include <string>
#include <vector>

struct TrieNode {
    int child[26] = {};
    int passing = 0;
};

int main() {
    std::ios::sync_with_stdio(false);
    std::cin.tie(nullptr);

    std::vector<TrieNode> trie(1);   // root is node 0; 0 also means "no child"
    trie.reserve(200001);

    int n = 0;
    std::cin >> n;
    for (int i = 0; i < n; ++i) {
        std::string word;
        std::cin >> word;
        int node = 0;
        for (char c : word) {
            int next = trie[node].child[c - 'a'];
            if (next == 0) {
                next = static_cast<int>(trie.size());
                trie[node].child[c - 'a'] = next;
                trie.emplace_back();
            }
            node = next;
            ++trie[node].passing;
        }
    }

    int q = 0;
    std::cin >> q;
    for (int i = 0; i < q; ++i) {
        std::string prefix;
        std::cin >> prefix;
        int node = 0;
        bool found = true;
        for (char c : prefix) {
            node = trie[node].child[c - 'a'];
            if (node == 0) {
                found = false;
                break;
            }
        }
        std::cout << (found ? trie[node].passing : 0) << '\\n';
    }
    return 0;
}`,
    solutionExplanation:
      'A trie shares prefixes between words. The path from the root spells the prefix, so every word with that prefix passes through the same node. `passing` counts how many words pass through a node: when a word is inserted, every node on its path gets `+1`. Then the answer for a prefix query is simply `passing` at the node reached by following the prefix; if the path breaks, no word has that prefix and the answer is 0.\n\nThe index 0 is the root and is never a child, so 0 in a `child` slot means "no such child". When a child is missing during insertion, assign the next free index to the parent **before** `emplace_back`, because `emplace_back` can reallocate the vector and invalidate any reference into it. Reading the index into a local `int next` first avoids that problem.\n\nBuilding takes O(total characters) time and the same space: each character of each word can create one node. Each query takes O(length of the prefix) time, independent of the number of words. `reserve(200001)` (one more than the maximum total word length) avoids repeated reallocations.\n\nDuplicates work without any extra code: the same path is walked again and `passing` is incremented again, so a word stored twice counts twice. If the dictionary were a set of distinct words, you would check an `end` flag before incrementing. An alternative is to sort the words and binary-search the range for each prefix with `lower_bound`, which is O(q log n * length) and needs no trie, but the trie gives O(length) per query and is the standard answer.',
    complexity: { time: 'O(total characters + total query length)', space: 'O(total characters)' },
    hints: [
      'A trie stores one node per character of each prefix. Two words that start with the same letters share the path for those letters.',
      'Keep `passing` on every node. During insertion, increase it at each node you step into; at the end of a word it equals the number of words with that path as a prefix.',
      'During a query, follow the children for each character. If the current node has no child for the character, print 0; otherwise print `passing` at the final node.',
      '```\ninsert(word):\n  node = 0\n  for c in word:\n    if child[node][c] missing: child[node][c] = new node\n    node = child[node][c]\n    passing[node] += 1\nquery(prefix):\n  node = 0\n  for c in prefix:\n    node = child[node][c]\n    if node missing: return 0\n  return passing[node]\n```',
    ],
    tests: [
      { id: 't1', name: 'Example', input: '3\napple\napp\napply\n2\napp\nz\n', expectedOutput: '3\n0' },
      { id: 't2', name: 'Duplicate words', input: '4\ncat\ncar\ncart\ncat\n2\nca\ncat\n', expectedOutput: '4\n2' },
      { id: 't3', name: 'Prefix longer than the word', input: '1\na\n3\na\nab\nb\n', expectedOutput: '1\n0\n0', hidden: true },
      { id: 't4', name: 'One word is a prefix of another', input: '3\nx\nxy\nxyz\n2\nxy\nxyz\n', expectedOutput: '2\n1', hidden: true },
      { id: 't5', name: 'Shared prefixes', input: '2\nhello\nhelp\n3\nhel\nhell\nhelp\n', expectedOutput: '2\n1\n1', hidden: true },
      { id: 't6', name: 'Repeated query', input: '2\na\nb\n2\na\na\n', expectedOutput: '1\n1', hidden: true },
    ],
  },
];
