import type { Lesson } from '../../types';

/**
 * Module 8: STL and the Standard Library.
 * Prerequisites: Modules 4–7 (collections, memory, classes and lambdas).
 */
export const module8Lessons: Lesson[] = [
  /* ================================================================== */
  /* 8.1 Sequence containers                                            */
  /* ================================================================== */
  {
    id: 'm8-sequence-containers',
    moduleId: 'm8',
    title: 'Sequence containers: choose the right shape',
    subtitle: 'vector, deque, list, stack, queue and priority_queue, and when each one wins.',
    estimatedMinutes: 22,
    xp: 100,
    objectives: [
      'Choose between vector, deque and list from the operations a task needs',
      'Use stack, queue and priority_queue for LIFO, FIFO and best-first access',
      'State the complexity of the common operations on each container',
      'Explain why vector is the default choice',
    ],
    concepts: ['stl-containers', 'vectors'],
    steps: [
      {
        id: 'm8-sequence-containers-hook',
        kind: 'hook',
        title: 'One shape does not fit every job',
        body: 'A laptop repair shop needs to keep three kinds of work in order. Scores for a test need random access by position. A printer job list must take the oldest job first. An urgent repair queue must always pull out the job with the highest priority.\n\nA `std::vector` can do all three with extra code. The standard library gives you one container for each shape instead. Which one would you reach for first?',
        question: 'If the next element you need is always the one added most recently, which order is that?',
      },
      {
        id: 'm8-sequence-containers-concept-1',
        kind: 'concept',
        title: 'std::vector is the default',
        body: '`std::vector` stores its elements in one contiguous block on the heap. Reading or writing `v[i]` is O(1). `push_back` is amortised O(1) because the capacity doubles when it runs out. Inserting or erasing near the front or the middle shifts the elements after it, which is O(n).\n\nBecause the elements sit side by side, the CPU cache reads them quickly. Most tasks should start with `std::vector`, and only move to another container when a specific operation is too slow.',
        code: `#include <iostream>
#include <vector>

int main() {
    std::vector<int> v = {10, 20, 30};
    v.push_back(40);            // O(1) amortised: added at the end
    v.insert(v.begin() + 1, 15); // O(n): every later element moves right
    v.erase(v.begin());          // O(n): 10 is removed, the rest move left
    for (int x : v) {
        std::cout << x << ' ';   // 15 20 30 40
    }
    std::cout << '\\n';
    return 0;
}`,
        caption: 'Changes at the end are cheap. Changes at the front or middle move every later element.',
        callout: {
          tone: 'tip',
          title: 'Reserve when you know the size',
          body: 'Call `v.reserve(n)` before a loop that will add `n` elements. It allocates once, so `push_back` never has to grow and copy the block.',
        },
      },
      {
        id: 'm8-sequence-containers-concept-2',
        kind: 'concept',
        title: 'deque and list trade something for their strengths',
        body: '`std::deque` (double-ended queue) is a set of blocks. It gives O(1) `push_front` and `pop_front` plus O(1) `v[i]`, so it is the right choice when you add and remove at both ends. It is slightly slower than `vector` for plain indexing.\n\n`std::list` is a doubly linked list. Inserting or erasing at a position you already hold an iterator for is O(1) and never moves other elements. Finding that position is O(n), and every node is a separate allocation, so the CPU cache helps far less. In practice `list` is rarely faster than `vector`; reach for it only when stable iterators and O(1) splicing matter.',
        code: `#include <deque>
#include <iostream>
#include <list>

int main() {
    std::deque<int> d = {2, 3};
    d.push_front(1);            // O(1): {1, 2, 3}
    d.push_back(4);             // O(1): {1, 2, 3, 4}
    std::cout << d.front() << ' ' << d.back() << '\\n';   // 1 4

    std::list<int> l = {1, 2, 3};
    auto it = l.begin();
    ++it;                       // points at 2
    l.insert(it, 99);           // O(1): {1, 99, 2, 3}
    for (int x : l) std::cout << x << ' ';
    std::cout << '\\n';
    return 0;
}`,
        caption: 'Use an iterator you already hold for list insertions; walking to it costs O(n).',
      },
      {
        id: 'm8-sequence-containers-concept-3',
        kind: 'concept',
        title: 'stack, queue and priority_queue are adaptors',
        body: '`std::stack`, `std::queue` and `std::priority_queue` wrap another container and expose only a small set of operations. They are called **container adaptors**.\n\n- `std::stack` is last in, first out (LIFO): `push`, `pop`, `top`, `size`, `empty`. `top` is the most recently added element.\n- `std::queue` is first in, first out (FIFO): `push` adds at the back, `pop` removes from the front, `front` reads the oldest element.\n- `std::priority_queue` keeps the largest element on top by default. `push` and `pop` are O(log n), `top` is O(1). Pass `std::greater<int>` to turn it into a min-heap.\n\n`pop()` returns nothing on all three. Read the element first with `top()` or `front()`, then call `pop()`.',
        code: `#include <functional>
#include <iostream>
#include <queue>

int main() {
    std::stack<int> st;
    st.push(1);
    st.push(2);
    std::cout << st.top() << ' ' << st.size() << '\\n';   // 2 2
    st.pop();
    std::cout << st.top() << '\\n';                       // 1

    std::queue<int> q;
    q.push(1);
    q.push(2);
    std::cout << q.front() << ' ' << q.back() << '\\n';    // 1 2
    q.pop();                                              // removes 1

    std::priority_queue<int> best;                        // largest on top
    best.push(3);
    best.push(9);
    best.push(5);
    std::cout << best.top() << '\\n';                      // 9

    std::priority_queue<int, std::vector<int>, std::greater<int>> lowest;
    lowest.push(3);
    lowest.push(9);
    lowest.push(5);
    std::cout << lowest.top() << '\\n';                    // 3
    return 0;
}`,
        caption: 'priority_queue takes the underlying container and the comparator as template arguments.',
        callout: {
          tone: 'warning',
          title: 'top() does not remove',
          body: '`top()` and `front()` only read. Call `pop()` to remove the element. Calling `top()` on an empty stack is undefined behaviour, so check `!st.empty()` first.',
        },
      },
      {
        id: 'm8-sequence-containers-demo-1',
        kind: 'demo',
        title: 'Look inside a vector',
        body: 'Add, insert and erase elements to see how the size, capacity and positions change. Inserting at the front shifts every element, while `push_back` mostly just writes the next free slot.',
        demo: { widget: 'vectorOps', initial: [5, 8, 2, 9] },
      },
      {
        id: 'm8-sequence-containers-predict-1',
        kind: 'predict',
        title: 'Predict what is printed',
        prompt: 'Two values are printed on the same line with no space between them. What do you see?',
        code: `#include <iostream>
#include <stack>

int main() {
    std::stack<int> st;
    st.push(1);
    st.push(2);
    st.push(3);
    std::cout << st.top();
    st.pop();
    std::cout << st.size() << '\\n';
    return 0;
}`,
        options: ['32', '12', '31', '3 2'],
        correctIndex: 0,
        explanation: 'A stack is last in, first out. `st.top()` is the most recently pushed value, `3`. `pop()` removes it, leaving two elements, so `size()` is `2`. The two prints have no space between them, which gives `32`.',
        optionFeedback: {
          1: '`12` would be the result of a queue that is read from the front. A stack returns the newest element first, so `top()` is `3`.',
          2: '`3` is right for `top()`. The size is taken after `pop()` removed that element, so it is `2`, not `1`.',
          3: 'No space is printed between the two values, so the output is `32`, not `3 2`.',
        },
      },
      {
        id: 'm8-sequence-containers-guided-1',
        kind: 'guided',
        title: 'Guided practice: reverse with a stack',
        prompt: 'Read an integer `n`, then `n` integers. Push them onto a `std::stack<int>`. Then pop every element and print it, separated by single spaces, on one line.\n\nReading with `top()` and then `pop()` reverses the order, because a stack gives back the most recently pushed value first. Complete the loop that prints the values.',
        starterCode: `#include <iostream>
#include <stack>

int main() {
    int n = 0;
    std::cin >> n;
    std::stack<int> st;
    for (int i = 0; i < n; ++i) {
        int x = 0;
        std::cin >> x;
        st.push(x);
    }

    // TODO: while the stack is not empty, print its top element followed by a space,
    // then pop it.

    std::cout << '\\n';
    return 0;
}`,
        solution: `#include <iostream>
#include <stack>

int main() {
    int n = 0;
    std::cin >> n;
    std::stack<int> st;
    for (int i = 0; i < n; ++i) {
        int x = 0;
        std::cin >> x;
        st.push(x);
    }

    while (!st.empty()) {
        std::cout << st.top() << ' ';
        st.pop();
    }

    std::cout << '\\n';
    return 0;
}`,
        hints: [
          'A stack returns what was added last. You need a loop that runs until the stack is empty.',
          '`st.top()` reads the newest value and `st.pop()` removes it. Check `!st.empty()` before each call.',
          'Write `while (!st.empty()) { std::cout << st.top() << \' \'; st.pop(); }` and then print the newline.',
          '```\nwhile not st.empty():\n  print st.top() then a space\n  st.pop()\nprint newline\n```',
        ],
        explanation: 'Pushing `1, 2, 3, 4` places `4` on top. The loop reads `top()` (`4`), prints it, removes it with `pop()`, and repeats. The output is `4 3 2 1`, the input reversed.\n\nEach element is pushed once and popped once: O(n) time. The stack holds all `n` values at the peak, so the space is O(n). Using `while (!st.empty())` is safer than a counted loop, because it stays correct even if the number of pushes changes later.',
        tests: [
          { id: 't1', name: 'Example', input: '4\n1 2 3 4\n', expectedOutput: '4 3 2 1' },
          { id: 't2', name: 'Single value', input: '1\n7\n', expectedOutput: '7' },
          { id: 't3', name: 'Already reversed', input: '5\n10 20 30 40 50\n', expectedOutput: '50 40 30 20 10', hidden: true },
          { id: 't4', name: 'Negative values', input: '3\n-1 0 1\n', expectedOutput: '1 0 -1', hidden: true },
        ],
        xp: 20,
      },
      {
        id: 'm8-sequence-containers-challenge-1',
        kind: 'challenge',
        title: 'Challenge: rotate a queue',
        prompt: 'Read `n`, `k` and then `n` integers. Store them in a `std::queue<int>`. Rotate the queue **left** by `k` positions: each rotation removes the element at the front and adds it at the back. Print the final contents on one line, separated by single spaces.\n\n`k` can be much larger than `n`. Rotating by `n` returns the queue to where it started, so use `k % n` rotations.',
        starterCode: `#include <iostream>
#include <queue>

int main() {
    int n = 0;
    long long k = 0;
    std::cin >> n >> k;
    std::queue<int> q;
    for (int i = 0; i < n; ++i) {
        int x = 0;
        std::cin >> x;
        q.push(x);
    }

    // TODO: rotate left by k % n positions, then print every element
    // followed by a single space, and finish with a newline.
    (void)k;
    return 0;
}`,
        solution: `#include <iostream>
#include <queue>

int main() {
    int n = 0;
    long long k = 0;
    std::cin >> n >> k;
    std::queue<int> q;
    for (int i = 0; i < n; ++i) {
        int x = 0;
        std::cin >> x;
        q.push(x);
    }

    long long rotations = k % n;
    for (long long i = 0; i < rotations; ++i) {
        q.push(q.front());
        q.pop();
    }

    while (!q.empty()) {
        std::cout << q.front() << ' ';
        q.pop();
    }
    std::cout << '\\n';
    return 0;
}`,
        hints: [
          'A left rotation takes the element at the front and puts it at the back. A queue supports exactly those two operations.',
          'One rotation is: read the front, push it at the back, then remove the front. Repeat `k % n` times so `k` cannot make the loop run too long.',
          '1. Compute `long long rotations = k % n;`. 2. Loop `rotations` times doing `q.push(q.front()); q.pop();`. 3. Pop everything into the output with spaces, then print a newline.',
          '```\nrotations = k mod n\nrepeat rotations times:\n  q.push(q.front())\n  q.pop()\nwhile q not empty:\n  print q.front() and a space\n  q.pop()\n```',
        ],
        explanation: 'Each rotation moves the front element to the back. Doing that `r = k % n` times changes the starting point by `r` positions. The queue order is preserved, so the result is the same as cutting the line after `r` elements and moving the first `r` to the end.\n\nThe number of rotations is at most `n - 1`, and every element is pushed and popped once more when printed, so the time is O(n) and the queue holds O(n) values. Working with `long long` for `k` matters: `k` can be up to one billion, and `k % n` keeps the loop small even then.\n\nA common mistake is to forget the modulus, or to use `k` directly as an `int` loop counter. Another is to print with `pop` while computing the front twice: store `int x = q.front();` first if you use `x` more than once.',
        tests: [
          { id: 't1', name: 'Example', input: '5 2\n1 2 3 4 5\n', expectedOutput: '3 4 5 1 2' },
          { id: 't2', name: 'No rotation', input: '4 0\n1 2 3 4\n', expectedOutput: '1 2 3 4' },
          { id: 't3', name: 'Rotate by n', input: '4 4\n1 2 3 4\n', expectedOutput: '1 2 3 4', hidden: true },
          { id: 't4', name: 'Large k', input: '6 13\n1 2 3 4 5 6\n', expectedOutput: '2 3 4 5 6 1', hidden: true },
          { id: 't5', name: 'Single element', input: '1 5\n42\n', expectedOutput: '42', hidden: true },
        ],
        xp: 40,
      },
      {
        id: 'm8-sequence-containers-check-1',
        kind: 'check',
        title: 'Knowledge check',
        questions: [
          {
            id: 'm8-sequence-containers-q1',
            question: 'You need a container where adding and removing at **both** ends is O(1), and you still want index access. Which one fits best?',
            options: ['std::deque', 'std::list', 'std::stack', 'std::priority_queue'],
            correctIndex: 0,
            explanation: '`std::deque` gives O(1) `push_front`, `pop_front`, `push_back`, `pop_back` and O(1) index access with `d[i]`.',
            optionFeedback: {
              1: 'A `std::list` has no index access, so `l[i]` does not compile. It also allocates every node separately.',
              2: 'A `std::stack` only gives access to one end: the top. It has no index access and no `front` or `back`.',
              3: 'A `std::priority_queue` only removes the largest (or smallest) element and has no index access.',
            },
          },
          {
            id: 'm8-sequence-containers-q2',
            question: 'What is the cost of `push` and `pop` on `std::priority_queue`?',
            options: [
              'O(log n) for both, because the heap restores its order after each change.',
              'O(1) for both, because elements are stored in a queue.',
              'O(n) for both, because the container stays sorted at all times.',
              'O(1) for push and O(n) for pop.',
            ],
            correctIndex: 0,
            explanation: 'A priority queue is a heap: a complete binary tree stored in a vector. Adding or removing the top moves along at most one root-to-leaf path, which is O(log n). `top()` itself is O(1).',
            optionFeedback: {
              1: 'O(1) is the cost of `push_back` on a vector or `push` on a stack, not of keeping the heap property.',
              2: 'The elements are not fully sorted. Only the parent-child order is kept, which is why updates cost O(log n) instead of O(n).',
              3: 'Popping the top is the same kind of repair as pushing: at most O(log n) moves along one path.',
            },
          },
          {
            id: 'm8-sequence-containers-q3',
            question: 'You have a sorted `std::vector<int> v` and call `v.erase(v.begin())`. What happens to the time?',
            options: [
              'O(n): every remaining element shifts one position to the left.',
              'O(1): the first slot is simply marked as empty.',
              'O(log n): the vector keeps a tree of indexes.',
              'O(1) amortised: erasing from a vector is as cheap as push_back.',
            ],
            correctIndex: 0,
            explanation: 'A vector is one contiguous block. Removing the first element leaves a hole at the start, so every later element must move left one slot. Erasing near the end is cheap because few or no elements move.',
            optionFeedback: {
              1: 'Vectors have no gaps. Every element after the erased one moves one position left.',
              2: 'Vectors do not keep a tree index; that is `std::map`.',
              3: 'Amortised O(1) is the cost of `push_back` at the end, not of erasing at the front.',
            },
          },
        ],
      },
    ],
  },

  /* ================================================================== */
  /* 8.2 Associative containers                                         */
  /* ================================================================== */
  {
    id: 'm8-associative-containers',
    moduleId: 'm8',
    title: 'Map or unordered_map?',
    subtitle: 'Ordered and hashed containers: lookup by key with the complexity you chose.',
    estimatedMinutes: 24,
    xp: 100,
    objectives: [
      'Compare std::map and std::unordered_map, and std::set and std::unordered_set',
      'State the complexity of lookup, insertion and iteration for each',
      'Look up keys with find(), contains() and count() without inserting',
      'Use structured bindings to read key-value pairs',
    ],
    concepts: ['associative-containers'],
    steps: [
      {
        id: 'm8-associative-containers-hook',
        kind: 'hook',
        title: 'A phone book and an index',
        body: 'A phone book is sorted by name. To find "Navarro" you open it in the middle and decide which half to keep, so every step halves the search. That is fast, and it also tells you every name that starts with "N".\n\nAn index of names on cards is not sorted. You jump straight to the card by name, which is faster to find one entry, but you cannot list the names in order.\n\nBoth give you lookup by key. Which one would you use to print every name in alphabetical order?',
        question: 'If a lookup halves the search space each step, how many steps does a book of 1000 names need at most?',
      },
      {
        id: 'm8-associative-containers-concept-1',
        kind: 'concept',
        title: 'std::map and std::set stay ordered',
        body: '`std::map<Key, Value>` stores key-value pairs sorted by key. `std::set<Key>` stores only keys, each one once, also sorted. Both are usually implemented as a balanced tree, which gives **O(log n)** for insert, erase and find.\n\nIterating a `map` or `set` visits the keys in sorted order. `map` keeps pairs of `std::pair<const Key, Value>`, and the structured binding `const auto& [key, value]` reads them cleanly. Keys must be comparable with `<`, which `int`, `std::string` and most library types are.',
        code: `#include <iostream>
#include <map>
#include <set>
#include <string>

int main() {
    std::map<std::string, int> stock;
    stock["pear"] = 4;
    stock["apple"] = 12;
    stock["apple"] += 3;                 // read, add, write back

    std::cout << stock["apple"] << '\\n';          // 15
    for (const auto& [name, count] : stock) {    // alphabetical order
        std::cout << name << ' ' << count << '\\n';
    }

    std::set<int> seen = {5, 1, 5, 3};
    for (int x : seen) {
        std::cout << x << ' ';                   // 1 3 5
    }
    std::cout << '\\n';
    return 0;
}`,
        caption: 'Sorted output is free: the in-order walk of the tree already visits keys from smallest to largest.',
        callout: {
          tone: 'tip',
          title: 'set removes duplicates',
          body: 'Inserting a value that is already in a `std::set` does nothing. Building a `set` from a range is the shortest way to remove duplicates and sort at the same time.',
        },
      },
      {
        id: 'm8-associative-containers-concept-2',
        kind: 'concept',
        title: 'std::unordered_map and std::unordered_set hash their keys',
        body: '`std::unordered_map` and `std::unordered_set` store keys in a hash table. A hash function turns a key into a bucket index, so lookup, insert and erase are **average O(1)**. The worst case is O(n) when many keys land in the same bucket.\n\nThe price for that speed is order: iterating gives keys in an unspecified order, and that order can change after an insert triggers a rehash. Call `reserve(n)` when you know roughly how many keys will be stored, so the table does not rehash several times while it grows.',
        code: `#include <iostream>
#include <string>
#include <unordered_map>

int main() {
    std::unordered_map<std::string, int> votes;
    votes.reserve(100);                       // room for about 100 keys
    for (const char* name : {"ada", "bob", "ada"}) {
        ++votes[name];
    }

    std::cout << votes["ada"] << '\\n';        // 2
    std::cout << votes["charles"] << '\\n';    // 0, and "charles" is now in the map
    std::cout << votes.size() << '\\n';        // 3
    return 0;
}`,
        caption: 'operator[] with a missing key creates it with a value-initialised value (0 for int).',
        callout: {
          tone: 'warning',
          title: 'operator[] inserts',
          body: 'Reading with `m[key]` adds the key when it is missing. To check whether a key exists without changing the map, use `m.find(key) != m.end()`, `m.count(key)`, or `m.contains(key)` in C++20.',
        },
      },
      {
        id: 'm8-associative-containers-concept-3',
        kind: 'concept',
        title: 'Looking up without changing the map',
        body: '`find(key)` returns an iterator to the pair, or `end()` when the key is missing. `count(key)` returns 0 or 1 (for a map or set). `contains(key)` returns a `bool` directly and reads better than comparing with `end()`.\n\nOnce you have an iterator, `it->first` is the key and `it->second` is the value. Erasing by iterator is O(1) amortised after the lookup that found it.',
        code: `#include <iostream>
#include <unordered_map>

int main() {
    std::unordered_map<int, int> square = {{2, 4}, {3, 9}};

    auto it = square.find(3);
    if (it != square.end()) {
        std::cout << it->first << " -> " << it->second << '\\n';   // 3 -> 9
    }

    std::cout << square.contains(7) << '\\n';   // 0, and 7 was not inserted
    std::cout << square.count(7) << '\\n';      // 0 (works in C++17 too)
    std::cout << square.size() << '\\n';        // 2
    return 0;
}`,
        caption: 'contains() is C++20. In C++17, write count(key) != 0 or compare find() with end().',
      },
      {
        id: 'm8-associative-containers-demo-1',
        kind: 'demo',
        title: 'Ordered keys in a row',
        body: 'An ordered container keeps its keys sorted like this row of cells. Click a cell to see its index and where it sits in memory. A hashed container stores no such row: it computes a bucket from each key instead, which is why it can find a key in about one step but cannot list keys in sorted order.',
        demo: { widget: 'arrayIndex', values: [2, 4, 7, 9, 12] },
      },
      {
        id: 'm8-associative-containers-predict-1',
        kind: 'predict',
        title: 'Predict what is printed',
        prompt: 'The map is written in the order `b`, then `a`. What does the program print?',
        code: `#include <iostream>
#include <map>
#include <string>

int main() {
    std::map<std::string, int> m;
    m["b"] = 2;
    m["a"] = 1;
    m["b"] += 4;
    std::cout << m.size() << ' ' << m["b"] << ' ' << m.begin()->first << '\\n';
    return 0;
}`,
        options: ['2 6 a', '3 6 a', '2 6 b', '2 1 a'],
        correctIndex: 0,
        explanation: 'The map has two keys, `a` and `b`, so `size()` is `2`. `m["b"] += 4` adds 4 to the existing value 2, giving `6`; it does not create a new entry. `m.begin()` points at the smallest key, `a`, because a `std::map` keeps its keys sorted, not in the order they were written. The output is `2 6 a`.',
        optionFeedback: {
          1: '`m["b"] += 4` changes the existing entry for `b`. It does not add a third entry, so the size stays 2.',
          2: '`m.begin()` is the smallest key, not the first one written. The keys are ordered `a`, then `b`.',
          3: '`+=` adds to the current value. The original `2` is kept, so `m["b"]` is `2 + 4 = 6`.',
        },
      },
      {
        id: 'm8-associative-containers-guided-1',
        kind: 'guided',
        title: 'Guided practice: count words with unordered_map',
        prompt: 'Read an integer `n`, then `n` words. Count how many times each word appears with a `std::unordered_map<std::string, int>`. Then read one more word, `query`, and print how many times `query` appeared (print `0` when it never did).\n\nComplete the two `TODO` parts. For the lookup, use `find()` so that asking about a missing word does not add it to the map.',
        starterCode: `#include <iostream>
#include <string>
#include <unordered_map>

int main() {
    int n = 0;
    std::cin >> n;
    std::unordered_map<std::string, int> counts;
    counts.reserve(static_cast<size_t>(n));
    for (int i = 0; i < n; ++i) {
        std::string word;
        std::cin >> word;
        // TODO: increase the count for word.
    }

    std::string query;
    std::cin >> query;
    // TODO: print the number of times query appeared (0 if it never did).
    return 0;
}`,
        solution: `#include <iostream>
#include <string>
#include <unordered_map>

int main() {
    int n = 0;
    std::cin >> n;
    std::unordered_map<std::string, int> counts;
    counts.reserve(static_cast<size_t>(n));
    for (int i = 0; i < n; ++i) {
        std::string word;
        std::cin >> word;
        ++counts[word];
    }

    std::string query;
    std::cin >> query;
    auto it = counts.find(query);
    std::cout << (it == counts.end() ? 0 : it->second) << '\\n';
    return 0;
}`,
        hints: [
          '`++counts[word];` adds one to the count for `word`. If `word` is new, `operator[]` creates it with value 0 first.',
          'After the loop, find `query` in the map. If the iterator equals `counts.end()`, the word was never seen.',
          'Print `0` when `it == counts.end()`; otherwise print `it->second`. A ternary expression does this in one line.',
          '```\nfor each word:\n  counts[word] += 1\nit = counts.find(query)\nif it == counts.end(): print 0\nelse: print it->second\n```',
        ],
        explanation: 'Each word is inserted once or found once. With an `unordered_map`, both are average O(1), so the whole program is average O(n) time for reading and counting. The map stores at most one entry per distinct word: O(d) space, where `d` is the number of distinct words.\n\nUsing `find` for the query avoids the trap of `counts[query]`: that would insert `query` with value 0 and change the map just to ask a question. For a read-only check, `contains(query)` is even shorter in C++20. The count of a missing word is `0`, which the `end()` branch prints.',
        tests: [
          { id: 't1', name: 'Example', input: '6\nred blue red green blue red\nred\n', expectedOutput: '3' },
          { id: 't2', name: 'Missing word', input: '4\na b c d\nyellow\n', expectedOutput: '0' },
          { id: 't3', name: 'Every word the same', input: '5\nat at at at at\nat\n', expectedOutput: '5', hidden: true },
          { id: 't4', name: 'One word', input: '1\nhello\nhello\n', expectedOutput: '1', hidden: true },
        ],
        xp: 20,
      },
      {
        id: 'm8-associative-containers-challenge-1',
        kind: 'challenge',
        title: 'Challenge: first repeated word',
        prompt: 'Read an integer `n`, then `n` lowercase words. Print the **first** word that appears for the second time, in reading order. If every word is different, print `none`.\n\nFor example, in `the cat sat on a mat cat`, the word `cat` is the first word seen twice. The other words appear once each.\n\nUse a `std::unordered_set<std::string>` to remember the words you have already seen.',
        starterCode: `#include <iostream>
#include <string>
#include <unordered_set>

int main() {
    int n = 0;
    std::cin >> n;

    // TODO: keep the words you have seen in an unordered_set.
    // For each word, if it is already in the set, print it and stop.
    // If the loop finishes without a repeat, print "none".
    (void)n;
    return 0;
}`,
        solution: `#include <iostream>
#include <string>
#include <unordered_set>

int main() {
    int n = 0;
    std::cin >> n;
    std::unordered_set<std::string> seen;
    seen.reserve(static_cast<size_t>(n));

    for (int i = 0; i < n; ++i) {
        std::string word;
        std::cin >> word;
        if (seen.contains(word)) {
            std::cout << word << '\\n';
            return 0;
        }
        seen.insert(word);
    }

    std::cout << "none\\n";
    return 0;
}`,
        hints: [
          'You only need to know whether a word has been seen before, not how many times. That is a set, not a map.',
          'Read the words in order. For each word check the set before inserting it. The first word already in the set is the answer.',
          '1. Create `std::unordered_set<std::string> seen;`. 2. For each word, if `seen.contains(word)` print the word and `return 0;`. 3. Otherwise `seen.insert(word)`. 4. After the loop print `none`.',
          '```\nseen = empty set\nfor each word:\n  if word in seen:\n    print word; stop\n  add word to seen\nprint none\n```',
        ],
        explanation: 'A word repeats exactly when it is already in the set of words read so far. Because the words are processed in reading order, the first word that triggers this condition is the first repeated word, which is why the program prints it and stops at once.\n\nWith an `unordered_set`, insert and lookup are average O(1). The program reads each word once, so the time is average O(n) and the space is O(n) for the set. `seen.reserve(n)` avoids repeated rehashing while the set grows.\n\nThe program returns early on the first repeat, so it never reads the remaining words. That is fine because the program then ends. `seen.contains(word)` is C++20; in C++17 write `seen.count(word) > 0`. A common mistake is to print the last repeated word instead of the first: do not overwrite a found answer, stop at it.',
        tests: [
          { id: 't1', name: 'Example', input: '7\nthe cat sat on a mat cat\n', expectedOutput: 'cat' },
          { id: 't2', name: 'All different', input: '4\na b c d\n', expectedOutput: 'none' },
          { id: 't3', name: 'Immediate repeat', input: '3\nhi hi there\n', expectedOutput: 'hi', hidden: true },
          { id: 't4', name: 'Three of a kind', input: '5\nx y y x x\n', expectedOutput: 'y', hidden: true },
          { id: 't5', name: 'Repeat at the end', input: '5\none two three four two\n', expectedOutput: 'two', hidden: true },
        ],
        xp: 40,
      },
      {
        id: 'm8-associative-containers-check-1',
        kind: 'check',
        title: 'Knowledge check',
        questions: [
          {
            id: 'm8-associative-containers-q1',
            question: 'Which statement about `std::map` and `std::unordered_map` is correct?',
            options: [
              '`std::map` keeps keys sorted and costs O(log n) per operation; `std::unordered_map` has no key order and is average O(1).',
              '`std::unordered_map` keeps keys sorted and costs O(log n); `std::map` has no key order and is average O(1).',
              'Both keep keys sorted, but `std::unordered_map` finds them faster.',
              'Both are average O(1), so the only difference is the header file.',
            ],
            correctIndex: 0,
            explanation: '`std::map` is a balanced tree: keys are ordered and each operation follows the tree in O(log n). `std::unordered_map` is a hash table: keys are not ordered and each operation is average O(1), with a worst case of O(n).',
            optionFeedback: {
              1: 'The names say it the other way round: "map" is ordered and O(log n); "unordered_map" hashes and is average O(1).',
              2: '`std::unordered_map` does not keep keys sorted. Iteration order is unspecified and may change after an insert.',
              3: 'Their complexities differ: O(log n) for `std::map`, average O(1) for `std::unordered_map`.',
            },
          },
          {
            id: 'm8-associative-containers-q2',
            question: 'What does `std::unordered_map<std::string, int> m; std::cout << m["cat"];` change about `m`?',
            options: [
              'It inserts "cat" with value 0, so the map now has one entry.',
              'Nothing: `operator[]` only reads, and returns 0 for a missing key.',
              'It throws `std::out_of_range` because "cat" is not a key.',
              'It inserts "cat" with an unpredictable value.',
            ],
            correctIndex: 0,
            explanation: '`operator[]` creates a missing entry with a value-initialised value. For `int`, value-initialisation gives 0, so `m` now contains `"cat" -> 0`. Use `find`, `count` or `contains` to check without inserting.',
            optionFeedback: {
              1: 'Reading with `operator[]` can change the map. Only `find`, `count` and `contains` leave it unchanged.',
              2: '`operator[]` on a map does not throw for a missing key. `at()` throws `std::out_of_range`.',
              3: 'A value-initialised `int` is 0, which is well defined.',
            },
          },
          {
            id: 'm8-associative-containers-q3',
            question: 'You must print every distinct word in a document in alphabetical order. Which container is the simplest fit?',
            options: [
              '`std::set<std::string>`, because it removes duplicates and iterates in sorted order.',
              '`std::unordered_set<std::string>`, because it is fastest and prints in sorted order.',
              '`std::vector<std::string>`, because vectors keep the input order.',
              '`std::map<std::string, int>`, because a map stores strings in a vector.',
            ],
            correctIndex: 0,
            explanation: 'Inserting each word into a `std::set<std::string>` ignores duplicates. Iterating the set walks the keys in alphabetical order, so no separate sort is needed.',
            optionFeedback: {
              1: '`std::unordered_set` has no order, so its output would not be alphabetical.',
              2: 'A vector keeps every word, including duplicates, and stays in the order you added them.',
              3: 'A `std::map` is also ordered and can work, but storing a count you never use adds noise. A `std::set` says what you mean.',
            },
          },
        ],
      },
    ],
  },

  /* ================================================================== */
  /* 8.3 STL algorithms                                                 */
  /* ================================================================== */
  {
    id: 'm8-stl-algorithms',
    moduleId: 'm8',
    title: 'Algorithms: write the intent, not the loop',
    subtitle: 'sort, count, find, accumulate, transform, remove and the erase-remove idiom.',
    estimatedMinutes: 22,
    xp: 100,
    objectives: [
      'Call the common algorithms on a half-open iterator range [first, last)',
      'Use count_if, any_of, all_of, min_element, max_element and accumulate',
      'Remove elements safely with the erase-remove idiom or std::erase_if',
      'Pass lambdas to algorithms to state the exact rule',
    ],
    concepts: ['stl-algorithms', 'iterators'],
    steps: [
      {
        id: 'm8-stl-algorithms-hook',
        kind: 'hook',
        title: 'Four loops the library already wrote',
        body: 'You have written a loop to count values that pass a test, a loop to find the largest value, a loop to add everything up, and a loop to delete all the elements equal to a number. Each one is a small place to make a mistake: the wrong comparison, the wrong start value, or a loop index that runs past the end.\n\nThe standard library has one tested function for each of those jobs. You pass the range, and a lambda if the rule is yours. What is left for your code to say? Only the intent.',
      },
      {
        id: 'm8-stl-algorithms-concept-1',
        kind: 'concept',
        title: 'Algorithms work on half-open ranges',
        body: 'Every algorithm takes two iterators: `first` and `last`. The range includes `first` and **stops before** `last`, written `[first, last)`. That is why `v.begin()` and `v.end()` make a complete range, and why an empty range has `first == last`.\n\n`<algorithm>` gives you `find`, `count`, `count_if`, `min_element`, `max_element`, `any_of`, `all_of`, `none_of`, `reverse`, `transform` and more. `<numeric>` adds `accumulate` and `iota`. `count` and `count_if` return a count; the element functions return an iterator, so read the value with `*it`.',
        code: `#include <algorithm>
#include <iostream>
#include <numeric>
#include <vector>

int main() {
    std::vector<int> scores = {72, 48, 90, 65, 55};

    std::cout << std::count(scores.begin(), scores.end(), 65) << '\\n';    // 1
    std::cout << std::count_if(scores.begin(), scores.end(),
                               [](int s) { return s >= 60; }) << '\\n';     // 3

    auto best = std::max_element(scores.begin(), scores.end());
    std::cout << *best << '\\n';                                          // 90

    long long total = std::accumulate(scores.begin(), scores.end(), 0LL);
    std::cout << total << '\\n';                                          // 330

    std::cout << std::boolalpha
              << std::all_of(scores.begin(), scores.end(),
                             [](int s) { return s >= 0; }) << '\\n';        // true
    return 0;
}`,
        caption: 'Lambdas state the rule; the algorithm owns the loop.',
        callout: {
          tone: 'warning',
          title: 'accumulate starts from the type you pass',
          body: '`std::accumulate(first, last, 0)` adds into an `int`, so a large sum can overflow. Pass `0LL` to accumulate into `long long`, or `0.0` for `double`.',
        },
      },
      {
        id: 'm8-stl-algorithms-concept-2',
        kind: 'concept',
        title: 'Removing elements: remove does not remove',
        body: '`std::remove(first, last, value)` does not shrink the container. It moves the elements you want to keep to the front and returns an iterator to the new logical end. The old elements stay after it, and `size()` is unchanged.\n\nTo really remove them, erase that tail with `v.erase(newEnd, v.end())`. The two calls together are the **erase-remove idiom**. C++20 adds `std::erase(v, value)` and `std::erase_if(v, predicate)`, which do both steps for you.',
        code: `#include <algorithm>
#include <iostream>
#include <vector>

int main() {
    std::vector<int> v = {4, 1, 4, 2, 4};
    auto newEnd = std::remove(v.begin(), v.end(), 4);
    std::cout << v.size() << '\\n';         // still 5: remove only moved values

    v.erase(newEnd, v.end());               // now the tail is gone
    std::cout << v.size() << '\\n';         // 2
    for (int x : v) std::cout << x << ' ';  // 1 2
    std::cout << '\\n';

    std::vector<int> w = {1, 2, 3, 4, 5};
    std::erase_if(w, [](int x) { return x % 2 == 0; });   // C++20
    std::cout << w.size() << '\\n';         // 3
    return 0;
}`,
        caption: 'The erase-remove idiom: move the keepers to the front, then cut off the rest.',
      },
      {
        id: 'm8-stl-algorithms-concept-3',
        kind: 'concept',
        title: 'transform and reverse change the range',
        body: '`std::transform(first, last, out, fn)` writes `fn(x)` for each element to `out`. If `out` is the same as `first`, the range is changed in place. `std::reverse` reverses in place. Both are O(n) and need no extra memory when they write back into the same range.\n\nYou can combine algorithms freely: filter with `erase_if`, square with `transform`, then read the sum with `accumulate`. Each step says what it does, so the code reads like a list of steps.',
        code: `#include <algorithm>
#include <iostream>
#include <vector>

int main() {
    std::vector<int> v = {1, 2, 3, 4};
    std::transform(v.begin(), v.end(), v.begin(),
                   [](int x) { return x * x; });
    for (int x : v) std::cout << x << ' ';     // 1 4 9 16
    std::cout << '\\n';

    std::reverse(v.begin(), v.end());
    std::cout << v.front() << ' ' << v.back() << '\\n';   // 16 1
    return 0;
}`,
        caption: 'Writing to the same range is allowed for transform when each output position is read before it is written.',
      },
      {
        id: 'm8-stl-algorithms-demo-1',
        kind: 'demo',
        title: 'Watch an algorithm change a vector',
        body: 'Add and erase elements to see how the size and positions change. `std::remove` plus `erase` leaves the kept elements in their original order at the front.',
        demo: { widget: 'vectorOps', initial: [4, 1, 4, 2, 4] },
      },
      {
        id: 'm8-stl-algorithms-predict-1',
        kind: 'predict',
        title: 'Predict what is printed',
        prompt: 'The program sorts, then calls `std::remove`, then prints. What two numbers are printed?',
        code: `#include <algorithm>
#include <iostream>
#include <vector>

int main() {
    std::vector<int> v = {5, 2, 8, 2};
    std::sort(v.begin(), v.end());
    auto it = std::remove(v.begin(), v.end(), 2);
    std::cout << v.size() << ' ' << (it - v.begin()) << '\\n';
    return 0;
}`,
        options: ['4 2', '2 2', '4 0', '2 0'],
        correctIndex: 0,
        explanation: 'After sorting, `v` is `2, 2, 5, 8`. `std::remove` moves `5` and `8` to the front and returns an iterator to the new logical end, which is index `2`. The vector still has 4 elements, because `remove` does not erase: `v.size()` is `4`. The output is `4 2`.',
        optionFeedback: {
          1: '`size()` stays 4 until you call `v.erase(it, v.end())`. Counting the kept elements gives 2, which is where `it` points, not the size.',
          2: '`remove` moves the kept elements to the front, so the new logical end is at index 2, not 0.',
          3: '`remove` does not erase. The size is still 4, and the iterator points at index 2.',
        },
      },
      {
        id: 'm8-stl-algorithms-guided-1',
        kind: 'guided',
        title: 'Guided practice: grade summary with algorithms',
        prompt: 'Read an integer `n`, then `n` scores. Print one line in this exact format:\n\n`pass=<count> max=<largest> sum=<total>`\n\n`pass` counts scores of 60 or more. Use `std::count_if` for it, `std::max_element` for the largest score, and `std::accumulate` with `0LL` for the total, so that large sums do not overflow `int`.',
        starterCode: `#include <algorithm>
#include <iostream>
#include <numeric>
#include <vector>

int main() {
    int n = 0;
    std::cin >> n;
    std::vector<int> scores(static_cast<size_t>(n));
    for (int i = 0; i < n; ++i) {
        std::cin >> scores[i];
    }

    int pass = 0;          // TODO: count scores >= 60 with std::count_if
    int best = 0;          // TODO: read the largest score with std::max_element
    long long total = 0;   // TODO: add every score with std::accumulate(scores.begin(), scores.end(), 0LL)

    std::cout << "pass=" << pass << " max=" << best << " sum=" << total << '\\n';
    return 0;
}`,
        solution: `#include <algorithm>
#include <iostream>
#include <numeric>
#include <vector>

int main() {
    int n = 0;
    std::cin >> n;
    std::vector<int> scores(static_cast<size_t>(n));
    for (int i = 0; i < n; ++i) {
        std::cin >> scores[i];
    }

    int pass = static_cast<int>(std::count_if(scores.begin(), scores.end(),
                                              [](int s) { return s >= 60; }));
    int best = *std::max_element(scores.begin(), scores.end());
    long long total = std::accumulate(scores.begin(), scores.end(), 0LL);

    std::cout << "pass=" << pass << " max=" << best << " sum=" << total << '\\n';
    return 0;
}`,
        hints: [
          'Each value is one algorithm call with the whole range `scores.begin(), scores.end()`. Only the pass rule needs a lambda.',
          '`std::count_if` returns a count; `std::max_element` returns an iterator, so put `*` in front of it; `std::accumulate` returns the sum in the type of its third argument.',
          'Write `std::count_if(..., [](int s) { return s >= 60; })`, `*std::max_element(...)`, and `std::accumulate(scores.begin(), scores.end(), 0LL)`.',
          '```\npass = count_if(begin, end, s >= 60)\nbest = *max_element(begin, end)\ntotal = accumulate(begin, end, 0LL)\nprint pass, max, sum\n```',
        ],
        explanation: '`std::count_if` walks the range once and adds 1 for every score that passes the lambda. `std::max_element` walks once and keeps the iterator to the largest value, which is read with `*`. `std::accumulate` starts from `0LL`, a `long long`, and adds every score into it. All three are O(n) in time, and the extra space is O(1) on top of the vector.\n\nStarting `accumulate` from `0` instead of `0LL` would add into an `int` and could overflow when the scores are large: three scores of one billion would not fit in an `int`, but they fit easily in a `long long`. `std::max_element` returns an iterator rather than a value because the iterator tells you where the largest element is; dereference it to get the value. The vector is guaranteed to be non-empty because `n >= 1` in these tests.',
        tests: [
          { id: 't1', name: 'Example', input: '5\n72 48 90 65 55\n', expectedOutput: 'pass=3 max=90 sum=330' },
          { id: 't2', name: 'Single score', input: '1\n100\n', expectedOutput: 'pass=1 max=100 sum=100' },
          { id: 't3', name: 'Boundary scores', input: '4\n59 60 0 100\n', expectedOutput: 'pass=2 max=100 sum=219', hidden: true },
          { id: 't4', name: 'Large total', input: '3\n1000000000 1000000000 1000000000\n', expectedOutput: 'pass=3 max=1000000000 sum=3000000000', hidden: true },
        ],
        xp: 20,
      },
      {
        id: 'm8-stl-algorithms-challenge-1',
        kind: 'challenge',
        title: 'Challenge: scan with lambdas',
        prompt: 'Read an integer `n`, then `n` integers. Print one line with three things, separated by single spaces:\n\n1. `even`: how many values are even,\n2. `oddSum`: the sum of all odd values,\n3. `allPositive`: `yes` when every value is greater than 0, otherwise `no`.\n\nUse `std::count_if`, `std::accumulate` and `std::all_of` so the loop belongs to the library.',
        starterCode: `#include <algorithm>
#include <iostream>
#include <numeric>
#include <vector>

int main() {
    int n = 0;
    std::cin >> n;
    std::vector<long long> a(static_cast<size_t>(n));
    for (int i = 0; i < n; ++i) {
        std::cin >> a[i];
    }

    // TODO: even, oddSum, allPositive using count_if, accumulate and all_of.
    // Print: even oddSum yes|no

    return 0;
}`,
        solution: `#include <algorithm>
#include <iostream>
#include <numeric>
#include <vector>

int main() {
    int n = 0;
    std::cin >> n;
    std::vector<long long> a(static_cast<size_t>(n));
    for (int i = 0; i < n; ++i) {
        std::cin >> a[i];
    }

    long long even = std::count_if(a.begin(), a.end(),
                                   [](long long x) { return x % 2 == 0; });
    long long oddSum = std::accumulate(a.begin(), a.end(), 0LL,
                                       [](long long acc, long long x) {
                                           return x % 2 != 0 ? acc + x : acc;
                                       });
    bool allPositive = std::all_of(a.begin(), a.end(),
                                   [](long long x) { return x > 0; });

    std::cout << even << ' ' << oddSum << ' ' << (allPositive ? "yes" : "no") << '\\n';
    return 0;
}`,
        hints: [
          'Each of the three answers is one algorithm over the whole vector. A lambda holds the rule for that answer.',
          'Even count: `count_if` with `x % 2 == 0`. Odd sum: `accumulate` with a lambda that adds `x` only when it is odd. All positive: `all_of` with `x > 0`.',
          'For the odd sum write `std::accumulate(a.begin(), a.end(), 0LL, [](long long acc, long long x) { return x % 2 != 0 ? acc + x : acc; });`. Print `allPositive ? "yes" : "no"`.',
          '```\neven = count_if(x % 2 == 0)\noddSum = accumulate(0LL, add x if x % 2 != 0)\nallPositive = all_of(x > 0)\nprint even, oddSum, allPositive ? yes : no\n```',
        ],
        explanation: '`std::count_if` checks the even rule on every element and counts the matches. `std::accumulate` takes a binary function: its first parameter is the running total and its second is the current element, so returning `acc + x` only for odd `x` sums the odd values and leaves the total alone for even ones. `std::all_of` returns `true` when the predicate holds for every element.\n\nEach pass is O(n), so the time is O(n) and the extra space is O(1). The values are stored as `long long` and the sum starts from `0LL`, so large inputs cannot overflow. Note that `oddSum` is computed from the running total, not by counting: if you checked whether the total is odd at the end you would get the wrong answer whenever the odd values add up to an even number. A common mistake with `accumulate` is to return `acc` instead of `acc + x` when the element is odd, which leaves the sum at zero.',
        tests: [
          { id: 't1', name: 'Example', input: '5\n-2 3 4 5 7\n', expectedOutput: '2 15 no' },
          { id: 't2', name: 'One even value', input: '1\n8\n', expectedOutput: '1 0 yes' },
          { id: 't3', name: 'Small positive', input: '4\n1 2 3 4\n', expectedOutput: '2 4 yes', hidden: true },
          { id: 't4', name: 'All negative odd', input: '3\n-1 -3 -5\n', expectedOutput: '0 -9 no', hidden: true },
          { id: 't5', name: 'Mixed range', input: '6\n10 11 12 13 14 15\n', expectedOutput: '3 39 yes', hidden: true },
        ],
        xp: 40,
      },
      {
        id: 'm8-stl-algorithms-check-1',
        kind: 'check',
        title: 'Knowledge check',
        questions: [
          {
            id: 'm8-stl-algorithms-q1',
            question: 'Why does `v.erase(std::remove(v.begin(), v.end(), x), v.end())` need two calls?',
            options: [
              '`std::remove` only moves the kept elements to the front and returns the new end; `erase` is what shrinks the vector.',
              '`std::remove` erases the first match and `erase` erases the rest.',
              '`erase` needs the iterator that `remove` returns to find `x`.',
              'Two calls are needed because removing from a vector is always O(n) per element.',
            ],
            correctIndex: 0,
            explanation: '`std::remove` works through iterators and cannot change a container\'s size. It compacts the kept elements and returns an iterator to the new logical end. `v.erase(newEnd, v.end())` then removes the leftover tail.',
            optionFeedback: {
              1: '`std::remove` does not remove a single match. It moves every element not equal to `x` to the front.',
              2: 'The iterator from `remove` marks where the kept elements stop. `erase` needs it as the start of the range to cut off.',
              3: '`remove` plus `erase` is O(n) in total. The two calls exist because `remove` cannot change the size.',
            },
          },
          {
            id: 'm8-stl-algorithms-q2',
            question: 'What is wrong with `int total = std::accumulate(v.begin(), v.end(), 0);` when `v` holds large `int` values?',
            options: [
              'The sum is computed in `int`, so it can overflow even though it would fit in `long long`.',
              'Nothing is wrong; `accumulate` always returns `long long`.',
              'The third argument must be an iterator to the output.',
              '`accumulate` only works on `std::vector<double>`.',
            ],
            correctIndex: 0,
            explanation: '`accumulate` uses the type of its third argument as the accumulator type. `0` is an `int`, so every addition happens in `int`. Pass `0LL` to accumulate into `long long`.',
            optionFeedback: {
              1: 'The return type of `accumulate` is the type of the third argument, so with `0` it is `int`.',
              2: 'The third argument is the starting value of the sum, not an iterator.',
              3: '`accumulate` works with any range of values that can be added.',
            },
          },
          {
            id: 'm8-stl-algorithms-q3',
            question: 'What does the range `[v.begin(), v.end())` contain?',
            options: [
              'Every element, from the first up to but **not including** `v.end()`.',
              'Every element, including the one `v.end()` points to.',
              'Every element except the first one.',
              'Only the last element.',
            ],
            correctIndex: 0,
            explanation: 'Ranges are half-open: `first` is included and `last` is excluded. `v.end()` points one past the last element, so it is a valid stop marker that never needs dereferencing.',
            optionFeedback: {
              1: 'Dereferencing `v.end()` is undefined behaviour: it points past the last element. The range stops before it.',
              2: '`v.begin()` is the first element and is included.',
              3: 'The range covers the whole vector when it is `[begin, end)`.',
            },
          },
        ],
      },
    ],
  },

  /* ================================================================== */
  /* 8.4 Comparators and sorting                                        */
  /* ================================================================== */
  {
    id: 'm8-comparators-and-sorting',
    moduleId: 'm8',
    title: 'Sorting by your own rule',
    subtitle: 'Strict weak ordering, multi-key lambdas and stable_sort.',
    estimatedMinutes: 22,
    xp: 100,
    objectives: [
      'Write a comparator that satisfies strict weak ordering',
      'Sort records by a key and break ties with a second key',
      'Choose between sort and stable_sort',
      'Use standard comparators such as std::greater with sort and containers',
    ],
    concepts: ['comparators', 'stl-algorithms'],
    steps: [
      {
        id: 'm8-comparators-and-sorting-hook',
        kind: 'hook',
        title: 'Same score, who comes first?',
        body: 'A leaderboard shows players from highest score to lowest. Two players have 70 points. The first version of the sort puts them in whatever order the algorithm happens to produce, and the order changes between runs.\n\nUsers read the list top to bottom and expect a rule for ties. A comparator answers one question: should `a` come before `b`? If your answer is "it depends", you have to make that rule explicit.',
      },
      {
        id: 'm8-comparators-and-sorting-concept-1',
        kind: 'concept',
        title: 'A comparator answers "must a come strictly before b?"',
        body: '`std::sort(first, last, comp)` calls `comp(a, b)` and expects `true` only when `a` must be placed **before** `b`. For descending order, write `return a > b;`.\n\nThe comparator must be a **strict weak ordering**:\n\n- `comp(x, x)` is always `false` (an element is never before itself),\n- if `comp(a, b)` is true, then `comp(b, a)` is false,\n- the order is transitive: if `a` is before `b` and `b` is before `c`, then `a` is before `c`.\n\nThe common bug is writing `return a >= b;`. Then `comp(x, x)` is true and `std::sort` may read past the end of the array or crash. Use `>` or `>=`? Use `>` for descending, `<` for ascending, and never `>=` or `<=`.',
        code: `#include <algorithm>
#include <iostream>
#include <vector>

int main() {
    std::vector<int> v = {3, 1, 4, 1, 5};
    std::sort(v.begin(), v.end(), [](int a, int b) {
        return a > b;               // descending: larger comes first
    });
    for (int x : v) std::cout << x << ' ';   // 5 4 3 1 1
    std::cout << '\\n';
    return 0;
}`,
        caption: 'Return true only when a must come before b. For equal values the answer is false in both directions.',
        callout: {
          tone: 'warning',
          title: 'Never write >= in a comparator',
          body: '`return a >= b;` says an element comes before itself. That breaks `std::sort` and can cause out-of-bounds reads. Write `return a > b;` instead.',
        },
      },
      {
        id: 'm8-comparators-and-sorting-concept-2',
        kind: 'concept',
        title: 'Sorting records by a key, then a tie-breaker',
        body: 'Sorting a vector of structs needs a comparator that compares the fields you care about. For multiple keys, test the first key. Only when it is equal, test the second key.\n\nRead the lambda as a sentence: "if the scores differ, the higher score comes first; otherwise the name that is smaller alphabetically comes first". Each branch is a strict comparison, so the result is a valid ordering.',
        code: `#include <algorithm>
#include <iostream>
#include <string>
#include <vector>

struct Player {
    std::string name;
    int score;
};

int main() {
    std::vector<Player> players = {{"Ada", 70}, {"Ben", 90}, {"Cy", 70}};
    std::sort(players.begin(), players.end(), [](const Player& a, const Player& b) {
        if (a.score != b.score) return a.score > b.score;   // higher score first
        return a.name < b.name;                             // tie: name A to Z
    });

    for (const Player& p : players) {
        std::cout << p.name << ' ' << p.score << '\\n';
    }
    return 0;
}`,
        caption: 'Prints Ben 90, then Ada 70, then Cy 70.',
      },
      {
        id: 'm8-comparators-and-sorting-concept-3',
        kind: 'concept',
        title: 'Standard comparators and stable_sort',
        body: 'You do not always need a lambda. `std::greater<int>()` is the standard "larger first" comparator, and it works with `std::sort`, `std::priority_queue` and ordered containers such as `std::map<int, int, std::greater<int>>`.\n\n`std::sort` does not keep the original order of elements that compare equal: the standard does not promise it. When ties must keep their input order, use `std::stable_sort`, which does promise that equal elements stay in the order they arrived. It may allocate and is usually a little slower, so use it only when stability matters.',
        code: `#include <algorithm>
#include <functional>
#include <iostream>
#include <string>
#include <vector>

int main() {
    std::vector<int> v = {3, 1, 4, 1, 5};
    std::sort(v.begin(), v.end(), std::greater<int>());
    for (int x : v) std::cout << x << ' ';   // 5 4 3 1 1
    std::cout << '\\n';

    std::vector<std::string> words = {"bb", "a", "ccc", "dd"};
    std::stable_sort(words.begin(), words.end(),
                     [](const std::string& x, const std::string& y) {
                         return x.size() < y.size();
                     });
    for (const auto& w : words) std::cout << w << ' ';   // a bb dd ccc
    std::cout << '\\n';
    return 0;
}`,
        caption: 'stable_sort keeps "bb" before "dd": they have equal length and "bb" arrived first.',
      },
      {
        id: 'm8-comparators-and-sorting-demo-1',
        kind: 'demo',
        title: 'Positions before and after sorting',
        body: 'This row is unsorted: `4, 2, 8, 1`. A sort rearranges these cells in place, so index 0 ends up holding the value your comparator says comes first. Click the cells to see how index maps to position.',
        demo: { widget: 'arrayIndex', values: [4, 2, 8, 1] },
      },
      {
        id: 'm8-comparators-and-sorting-predict-1',
        kind: 'predict',
        title: 'Predict what is printed',
        prompt: 'The comparator compares lengths, not alphabetical order. What is printed?',
        code: `#include <algorithm>
#include <iostream>
#include <string>
#include <vector>

int main() {
    std::vector<std::string> v = {"pear", "fig", "apple"};
    std::sort(v.begin(), v.end(),
              [](const std::string& a, const std::string& b) {
                  return a.size() < b.size();
              });
    for (const auto& w : v) {
        std::cout << w << '\\n';
    }
    return 0;
}`,
        options: ['fig\npear\napple', 'apple\nfig\npear', 'pear\napple\nfig', 'fig\napple\npear'],
        correctIndex: 0,
        explanation: 'The comparator puts the shorter string first. The lengths are `pear` = 4, `fig` = 3 and `apple` = 5, so the order is `fig`, `pear`, `apple`. The comparator ignores alphabetical order completely.',
        optionFeedback: {
          1: 'That is alphabetical order. The comparator uses `a.size() < b.size()`, so length decides.',
          2: 'That is the input order. `std::sort` is not required to keep it, and here the lengths differ so the order changes.',
          3: '`pear` has 4 letters and `apple` has 5, so `pear` comes before `apple`.',
        },
      },
      {
        id: 'm8-comparators-and-sorting-guided-1',
        kind: 'guided',
        title: 'Guided practice: students by score, then by name',
        prompt: 'Read an integer `n`, then `n` lines, each with a name and a score. Sort the students by **score from highest to lowest**. When two students have the same score, put the name that comes first alphabetically above the other. Print each student as `name score` on its own line.\n\nComplete the comparator. Test the score first, and only compare names when the scores are equal.',
        starterCode: `#include <algorithm>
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
        // TODO: higher score first; if scores are equal, smaller name first.
        return a.score < b.score;
    });

    for (const Student& s : students) {
        std::cout << s.name << ' ' << s.score << '\\n';
    }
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
        hints: [
          'The comparator must return `true` when `a` should be printed before `b`. Higher scores come first, so the score test uses `>`.',
          'Compare the scores first. Only when they are equal does the name decide, with `<` for alphabetical order.',
          'Write `if (a.score != b.score) return a.score > b.score; return a.name < b.name;`.',
          '```\nif a.score != b.score:\n  return a.score > b.score\nreturn a.name < b.name\n```',
        ],
        explanation: 'The comparator is a strict weak ordering: if the scores differ it orders by score descending; if they are equal it orders by name ascending; for two identical records both tests are false, so `comp(x, x)` is false. `std::sort` therefore behaves correctly.\n\nSorting n students takes O(n log n) comparisons, and each comparison is O(1) apart from copying-free string comparisons that stop at the first different character. The vector is sorted in place, so the extra space is O(log n) for the sort\'s own recursion.\n\nA common bug is returning `a.score >= b.score` for the first test. That claims a student comes before themselves, which breaks `std::sort`. Another is forgetting the tie-breaker, which leaves equal scores in an unpredictable order.',
        tests: [
          { id: 't1', name: 'Example', input: '3\nAda 70\nBen 90\nCy 70\n', expectedOutput: 'Ben 90\nAda 70\nCy 70' },
          { id: 't2', name: 'Single student', input: '1\nZoe 50\n', expectedOutput: 'Zoe 50' },
          { id: 't3', name: 'All tied', input: '3\nZoe 80\nAmy 80\nBob 80\n', expectedOutput: 'Amy 80\nBob 80\nZoe 80', hidden: true },
          { id: 't4', name: 'Mixed ties', input: '5\neve 30\ndan 50\ncat 30\nbob 50\namy 10\n', expectedOutput: 'bob 50\ndan 50\ncat 30\neve 30\namy 10', hidden: true },
        ],
        xp: 20,
      },
      {
        id: 'm8-comparators-and-sorting-challenge-1',
        kind: 'challenge',
        title: 'Challenge: absolute order',
        prompt: 'Read an integer `n`, then `n` integers. Print them all on one line, separated by single spaces, sorted by **absolute value from smallest to largest**. When two values have the same absolute value, print the smaller value first, so `-2` comes before `2`.\n\nFor example, `3 -1 2 -2` becomes `-1 -2 2 3`.',
        starterCode: `#include <algorithm>
#include <iostream>
#include <vector>

int main() {
    int n = 0;
    std::cin >> n;
    std::vector<int> a(static_cast<size_t>(n));
    for (int i = 0; i < n; ++i) {
        std::cin >> a[i];
    }

    // TODO: sort a ascending by |x|, then by x.
    // Print every value followed by a single space, then a newline.

    return 0;
}`,
        solution: `#include <algorithm>
#include <cstdlib>
#include <iostream>
#include <vector>

int main() {
    int n = 0;
    std::cin >> n;
    std::vector<int> a(static_cast<size_t>(n));
    for (int i = 0; i < n; ++i) {
        std::cin >> a[i];
    }

    std::sort(a.begin(), a.end(), [](int x, int y) {
        int ax = std::abs(x);
        int ay = std::abs(y);
        if (ax != ay) return ax < ay;
        return x < y;
    });

    for (int x : a) {
        std::cout << x << ' ';
    }
    std::cout << '\\n';
    return 0;
}`,
        hints: [
          'Write a comparator that first compares absolute values. Only when they are equal does it use the raw values.',
          'In the comparator, compute `ax = abs(x)` and `ay = abs(y)`. If `ax != ay`, return `ax < ay`; otherwise return `x < y`.',
          '1. Read the vector. 2. Call `std::sort` with a lambda. 3. Print every element followed by a space, then a newline.',
          '```\ncompare(x, y):\n  ax = abs(x); ay = abs(y)\n  if ax != ay: return ax < ay\n  return x < y\nsort with compare\nprint all with spaces\n```',
        ],
        explanation: 'The comparator is a strict weak ordering: the absolute value is compared first, and the raw value breaks ties. For equal values both tests are false. Because `abs(-2) == abs(2) == 2` and `-2 < 2`, the negative value is printed first.\n\nSorting costs O(n log n) comparisons, each O(1), and the vector is sorted in place. The constraints keep values well inside the range of `int`, so `std::abs` is safe here: `abs(INT_MIN)` is undefined, which is worth remembering for real inputs at the edge of `int`.\n\nA common mistake is to sort by `abs` alone, which leaves ties in an unspecified order, or to write `return ax <= ay;`, which breaks `std::sort` by claiming an element comes before itself.',
        tests: [
          { id: 't1', name: 'Example', input: '4\n3 -1 2 -2\n', expectedOutput: '-1 -2 2 3' },
          { id: 't2', name: 'Second example', input: '4\n-10 10 5 -5\n', expectedOutput: '-5 5 -10 10' },
          { id: 't3', name: 'All equal', input: '3\n3 3 3\n', expectedOutput: '3 3 3', hidden: true },
          { id: 't4', name: 'Zeros and ones', input: '4\n0 -1 1 0\n', expectedOutput: '0 0 -1 1', hidden: true },
          { id: 't5', name: 'Repeated ties', input: '6\n-7 7 -7 7 1 -1\n', expectedOutput: '-1 1 -7 -7 7 7', hidden: true },
          { id: 't6', name: 'Mixed absolute values', input: '4\n-2 -1 1 2\n', expectedOutput: '-1 1 -2 2', hidden: true },
        ],
        xp: 40,
      },
      {
        id: 'm8-comparators-and-sorting-check-1',
        kind: 'check',
        title: 'Knowledge check',
        questions: [
          {
            id: 'm8-comparators-and-sorting-q1',
            question: 'Which comparator sorts a vector of `int` from largest to smallest correctly?',
            options: ['`return a > b;`', '`return a >= b;`', '`return a < b;`', '`return a == b;`'],
            correctIndex: 0,
            explanation: '`a > b` is true exactly when `a` is strictly larger than `b`, which means `a` comes first in descending order. It is false for equal values, as strict weak ordering requires.',
            optionFeedback: {
              1: '`a >= b` is true when `a == b`, which claims an element comes before itself. That breaks `std::sort`.',
              2: '`a < b` sorts from smallest to largest, the opposite order.',
              3: '`a == b` returns true only for equal values, so it puts equal elements first and gives no order for different ones.',
            },
          },
          {
            id: 'm8-comparators-and-sorting-q2',
            question: 'When should you prefer `std::stable_sort` over `std::sort`?',
            options: [
              'When elements that compare equal must keep their original relative order.',
              'When the range is already sorted.',
              'When you need the fastest possible sort.',
              'When the elements are integers.',
            ],
            correctIndex: 0,
            explanation: '`std::stable_sort` promises that equal elements stay in the order they arrived. `std::sort` does not promise that. Stability often costs a little extra time or memory, so use it only when ties must keep their order.',
            optionFeedback: {
              1: 'Both sorts handle sorted input; stability is about the order of equal elements.',
              2: '`std::sort` is usually faster. `stable_sort` may allocate memory to keep equal elements in order.',
              3: 'Stability does not depend on the element type.',
            },
          },
          {
            id: 'm8-comparators-and-sorting-q3',
            question: 'Why is `return a >= b;` dangerous in a sort comparator?',
            options: [
              'It says an element comes before itself, so the ordering is not strict and `std::sort` can misbehave or read out of bounds.',
              'It is fine; `>=` and `>` behave the same inside a sort.',
              'It only fails when two elements are equal, and the sort simply skips them.',
              'It causes a compile error because comparators must return int.',
            ],
            correctIndex: 0,
            explanation: 'Strict weak ordering requires `comp(x, x)` to be false. With `>=`, `comp(x, x)` is true, which breaks the algorithm\'s assumptions and can make it run past the end of the range.',
            optionFeedback: {
              1: 'They differ exactly for equal values, and that case is the one that breaks the ordering.',
              2: 'Equal elements are common, and `std::sort` relies on the strict rule for its loop conditions; there is no safe skip.',
              3: 'A lambda returning `bool` compiles fine; the problem appears when the program runs.',
            },
          },
        ],
      },
    ],
  },

  /* ================================================================== */
  /* 8.5 STL in practice                                                */
  /* ================================================================== */
  {
    id: 'm8-stl-in-practice',
    moduleId: 'm8',
    title: 'STL in practice: containers and algorithms together',
    subtitle: 'Combine a counting map, a sorted vector and a comparator to solve real problems.',
    estimatedMinutes: 24,
    xp: 110,
    objectives: [
      'Choose a container and an algorithm from the operations a problem needs',
      'Combine unordered_map with vector and sort to rank items by frequency',
      'Avoid common STL performance traps: copies, missing reserve, operator[] inserts',
      'Read and write the counting-plus-sorting pattern fluently',
    ],
    concepts: ['stl-containers', 'associative-containers', 'stl-algorithms', 'comparators'],
    steps: [
      {
        id: 'm8-stl-in-practice-hook',
        kind: 'hook',
        title: 'The most common words in a document',
        body: 'A writing tool wants to show the five most used words. You need to count words, order them by count from highest to lowest, and break ties alphabetically. No single container gives all three answers at once.\n\nEach container is good at one part: a hash map counts, a vector of pairs sorts, and a comparator sets the order. Putting small tools in a row is how most real solutions are built. What would you use for each step?',
      },
      {
        id: 'm8-stl-in-practice-concept-1',
        kind: 'concept',
        title: 'Start from the operations, not the container',
        body: 'Ask three questions about the task:\n\n1. **Which operations repeat most?** Lookup by key points to `unordered_map`. Adding and removing at one end points to `stack` or `queue`. Always taking the best points to `priority_queue`.\n2. **Do you need order?** If you must print sorted results or take ranges of keys, use `map` or `set`, or sort a `vector` at the end.\n3. **How big can the input be?** If `n` is 100,000, an O(n²) loop is too slow. O(n) counting plus O(n log n) sorting is fine.\n\nA good default: `std::vector` for the data, `std::unordered_map` for counting, and a final `std::sort` for the order you print.',
      },
      {
        id: 'm8-stl-in-practice-concept-2',
        kind: 'concept',
        title: 'Counting, then sorting: the pattern',
        body: 'Copy the entries of the map into a `std::vector<std::pair<Key, int>>` and sort that vector with your comparator. This is the standard way to rank items by frequency when the number of distinct items is small enough to sort.\n\nWith structured bindings, `for (const auto& [word, n] : items)` reads the pair by name. Print the first `k` entries to answer "top k" questions.',
        code: `#include <algorithm>
#include <iostream>
#include <string>
#include <unordered_map>
#include <utility>
#include <vector>

int main() {
    std::vector<std::string> words = {"go", "c", "go", "rust", "c", "go"};
    std::unordered_map<std::string, int> count;
    for (const auto& w : words) {
        ++count[w];
    }

    std::vector<std::pair<std::string, int>> items(count.begin(), count.end());
    std::sort(items.begin(), items.end(), [](const auto& a, const auto& b) {
        if (a.second != b.second) return a.second > b.second;   // more frequent first
        return a.first < b.first;                               // tie: alphabetical
    });

    for (const auto& [word, n] : items) {
        std::cout << word << ' ' << n << '\\n';     // go 3, c 2, rust 1
    }
    return 0;
}`,
        caption: 'count (O(n) average) + build pairs (O(d)) + sort (O(d log d)) = the whole answer.',
      },
      {
        id: 'm8-stl-in-practice-concept-3',
        kind: 'concept',
        title: 'Small choices with a big effect',
        body: 'These are the STL mistakes that slow programs down or change their results:\n\n- **Pass containers by const reference.** `void f(std::vector<int> v)` copies every element. `const std::vector<int>&` does not.\n- **Reserve before a loop of `push_back`.** `v.reserve(n)` avoids repeated reallocation and copying.\n- **`operator[]` inserts.** To read without changing the map, use `find` or `contains`.\n- **Never erase from a vector in a loop by index.** Each erase is O(n), so the loop is O(n²). Use `erase_if` or `erase(remove(...), end())`.\n- **Prefer `\'\\n\'` to `std::endl`.** `std::endl` also flushes the stream, which can slow output in a loop.',
        code: `#include <iostream>
#include <vector>

void printAll(const std::vector<int>& v) {   // const reference: no copy
    for (int x : v) {
        std::cout << x << ' ';
    }
    std::cout << '\\n';
}

int main() {
    int n = 5;
    std::vector<int> v;
    v.reserve(static_cast<size_t>(n));       // one allocation for n elements
    for (int i = 0; i < n; ++i) {
        v.push_back(i * i);
    }
    printAll(v);                             // 0 1 4 9 16
    return 0;
}`,
        caption: 'A reference parameter and one reserve call are often the difference between fast and slow.',
      },
      {
        id: 'm8-stl-in-practice-demo-1',
        kind: 'demo',
        title: 'Capacity, size and reallocation',
        body: 'Push elements one at a time and watch the capacity jump when the vector needs more room. Each jump may copy every element to a new block. Calling reserve first avoids all of it.',
        demo: { widget: 'vectorOps', initial: [3, 1, 2] },
      },
      {
        id: 'm8-stl-in-practice-predict-1',
        kind: 'predict',
        title: 'Predict what is printed',
        prompt: 'Three numbers are printed on one line. What do you see?',
        code: `#include <iostream>
#include <map>
#include <set>
#include <vector>

int main() {
    std::vector<int> v = {1, 2, 2, 3, 3, 3};
    std::set<int> s(v.begin(), v.end());
    std::map<int, int> m;
    for (int x : v) {
        ++m[x];
    }
    std::cout << s.size() << ' ' << m.size() << ' ' << m[9] << '\\n';
    return 0;
}`,
        options: ['3 3 0', '3 3 1', '6 3 0', '3 4 0'],
        correctIndex: 0,
        explanation: 'The `set` removes duplicates: it has `{1, 2, 3}`, so its size is `3`. The `map` has one entry per distinct value, so its size is also `3`. Reading `m[9]` inserts `9` with value `0` and prints `0`. The size was already printed before the insert, so the output is `3 3 0`.',
        optionFeedback: {
          1: '`m[9]` inserts a value-initialised value, which is `0` for `int`, not `1`.',
          2: 'The `set` removes duplicates, so its size is 3, not 6.',
          3: '`m.size()` is printed before `m[9]` runs, so the new entry does not show in the size. Chained `<<` prints left to right.',
        },
      },
      {
        id: 'm8-stl-in-practice-guided-1',
        kind: 'guided',
        title: 'Guided practice: sorted distinct values',
        prompt: 'Read an integer `n`, then `n` integers. Print the distinct values in ascending order on one line, separated by single spaces.\n\nUse a `std::set<int>`: inserting every value removes duplicates, and iterating the set visits the keys from smallest to largest. Complete the insert loop and the print loop.',
        starterCode: `#include <iostream>
#include <set>

int main() {
    int n = 0;
    std::cin >> n;
    std::set<int> distinct;
    for (int i = 0; i < n; ++i) {
        int x = 0;
        std::cin >> x;
        // TODO: add x to distinct.
    }

    // TODO: print every value in distinct, each followed by a space.

    std::cout << '\\n';
    return 0;
}`,
        solution: `#include <iostream>
#include <set>

int main() {
    int n = 0;
    std::cin >> n;
    std::set<int> distinct;
    for (int i = 0; i < n; ++i) {
        int x = 0;
        std::cin >> x;
        distinct.insert(x);
    }

    for (int x : distinct) {
        std::cout << x << ' ';
    }
    std::cout << '\\n';
    return 0;
}`,
        hints: [
          'A `std::set` keeps each key once and always in ascending order. That does both jobs for you.',
          'Insert each value inside the first loop. Then use a range-based `for` over the set to print.',
          'Write `distinct.insert(x);` in the first loop, then `for (int x : distinct) std::cout << x << \' \';`.',
          '```\nfor each input value x:\n  distinct.insert(x)\nfor each x in distinct:\n  print x then a space\n```',
        ],
        explanation: 'Inserting into a `std::set` keeps keys unique and sorted. Each insert costs O(log n) with a balanced tree, so reading and inserting everything is O(n log n) in total. Iterating the set walks the tree in order and costs O(d), where `d` is the number of distinct values.\n\nSorting a vector and calling `std::unique` would also work (and is often faster in practice because a vector is cache-friendly): `std::sort(a.begin(), a.end()); a.erase(std::unique(a.begin(), a.end()), a.end());`. The `std::set` version is shorter and reads as what it is: a set of values. Remember that a `std::set` walks the tree one node at a time, so for very large inputs sorting a vector can beat it.',
        tests: [
          { id: 't1', name: 'Example', input: '6\n1 2 2 3 3 3\n', expectedOutput: '1 2 3' },
          { id: 't2', name: 'Single value', input: '1\n5\n', expectedOutput: '5' },
          { id: 't3', name: 'All the same', input: '5\n9 9 9 9 9\n', expectedOutput: '9', hidden: true },
          { id: 't4', name: 'Negative values', input: '4\n-3 0 -3 2\n', expectedOutput: '-3 0 2', hidden: true },
        ],
        xp: 20,
      },
      {
        id: 'm8-stl-in-practice-challenge-1',
        kind: 'challenge',
        title: 'Challenge: top k frequent numbers',
        prompt: 'Read `n` and `k`, then `n` integers. Print the `k` numbers that appear most often in the input, on one line, separated by single spaces.\n\nOrder them by **frequency from highest to lowest**. When two numbers appear equally often, print the **smaller number first**. Every number in the output must be distinct, and `k` is never larger than the number of distinct values.\n\nFor example, for `6 2` and `1 1 1 2 2 3`, the counts are `1: 3`, `2: 2`, `3: 1`, so the top 2 are `1 2`.',
        starterCode: `#include <iostream>
#include <unordered_map>
#include <vector>

int main() {
    int n = 0;
    int k = 0;
    std::cin >> n >> k;

    // TODO: count each value with an unordered_map<int, int>,
    // copy the counts into a vector of pairs (value, count),
    // sort by count descending then value ascending,
    // and print the first k values separated by single spaces.

    return 0;
}`,
        solution: `#include <algorithm>
#include <iostream>
#include <unordered_map>
#include <utility>
#include <vector>

int main() {
    int n = 0;
    int k = 0;
    std::cin >> n >> k;

    std::unordered_map<int, int> count;
    count.reserve(static_cast<size_t>(n) * 2);
    for (int i = 0; i < n; ++i) {
        int x = 0;
        std::cin >> x;
        ++count[x];
    }

    std::vector<std::pair<int, int>> items(count.begin(), count.end());
    std::sort(items.begin(), items.end(), [](const auto& a, const auto& b) {
        if (a.second != b.second) return a.second > b.second;
        return a.first < b.first;
    });

    for (int i = 0; i < k; ++i) {
        std::cout << items[static_cast<size_t>(i)].first << ' ';
    }
    std::cout << '\\n';
    return 0;
}`,
        hints: [
          'Count first, order second. The count needs a map; the order needs a sort, and only the distinct values are sorted.',
          'Use `++count[x]` for every input value, with an `unordered_map<int, int>`. Copy the entries into `std::vector<std::pair<int, int>>` as `(value, count)` pairs.',
          'Sort the pairs with a comparator: if the counts differ, the larger count first; otherwise the smaller value first. Then print the first `k` values with a space after each.',
          '```\ncount = unordered_map\nfor each x: count[x] += 1\nitems = vector of (value, count) from count\nsort items: count desc, then value asc\nfor i in 0..k-1: print items[i].value and a space\nprint newline\n```',
        ],
        explanation: 'The unordered map counts every input value in average O(1) per value, so counting is average O(n). There are `d` distinct values, each with one pair in the vector. Sorting those pairs costs O(d log d), and printing the first `k` costs O(k). The total is average O(n + d log d), with O(d) extra space (plus the map). `count.reserve(n * 2)` keeps the map from rehashing while it grows.\n\nThe comparator handles both rules in order: frequency from high to low, then value from low to high. Each branch uses a strict comparison (`>`, `<`), so the ordering is valid. Building the pairs as `(value, count)` rather than `(count, value)` makes the tie-breaker natural and keeps the printed value easy to read.\n\nA common mistake is to forget the tie-breaker, which leaves equal-frequency numbers in an unpredictable order. Another is to sort all `n` inputs instead of the `d` distinct values: on a large input with many duplicates, sorting `d` pairs is much cheaper.',
        tests: [
          { id: 't1', name: 'Example', input: '6 2\n1 1 1 2 2 3\n', expectedOutput: '1 2' },
          { id: 't2', name: 'Tie at the top', input: '5 3\n4 4 5 5 6\n', expectedOutput: '4 5 6' },
          { id: 't3', name: 'Negative values', input: '7 2\n-1 2 -1 2 3 2 3\n', expectedOutput: '2 -1', hidden: true },
          { id: 't4', name: 'Single number', input: '1 1\n7\n', expectedOutput: '7', hidden: true },
          { id: 't5', name: 'Ties decide the order', input: '8 2\n5 5 5 4 4 4 3 3\n', expectedOutput: '4 5', hidden: true },
          { id: 't6', name: 'Large input', input: '12 3\n9 9 9 8 8 8 7 7 6 6 6 6\n', expectedOutput: '6 8 9', hidden: true },
        ],
        xp: 40,
      },
      {
        id: 'm8-stl-in-practice-check-1',
        kind: 'check',
        title: 'Knowledge check',
        questions: [
          {
            id: 'm8-stl-in-practice-q1',
            question: 'A task repeats one operation two million times: "take the smallest remaining number". Which container and setup fits best?',
            options: [
              '`std::priority_queue<int, std::vector<int>, std::greater<int>>`: `top()` is the smallest, `pop()` is O(log n).',
              '`std::vector<int>` kept descending: `push_back` is O(1).',
              '`std::queue<int>`: `front()` is the smallest.',
              '`std::stack<int>`: `top()` is the smallest.',
            ],
            correctIndex: 0,
            explanation: 'A min-heap `priority_queue` always keeps the smallest element at `top()` in O(1) and removes it in O(log n). Two million operations are then about two million small heap updates, not two million scans.',
            optionFeedback: {
              1: 'A descending vector keeps the largest at the front, not the smallest, and finding the smallest would scan the whole vector.',
              2: 'A `queue` returns elements in arrival order (FIFO), not in value order.',
              3: 'A `stack` returns the most recently added element (LIFO), not the smallest.',
            },
          },
          {
            id: 'm8-stl-in-practice-q2',
            question: 'Why call `v.reserve(n)` before pushing `n` elements in a loop?',
            options: [
              'It allocates room once, so `push_back` does not reallocate and copy the elements while the vector grows.',
              'It sets the size of the vector to `n`, filled with zeros.',
              'It sorts the vector so the pushes are faster.',
              'It limits the vector to `n` elements and throws when you add more.',
            ],
            correctIndex: 0,
            explanation: '`reserve` changes the capacity, not the size. With enough capacity, `push_back` writes into the existing block and never moves the elements.',
            optionFeedback: {
              1: '`reserve` leaves the size at 0. `std::vector<int> v(n)` would create `n` zero elements instead.',
              2: '`reserve` does not sort or compare elements.',
              3: 'The vector can still grow past `n`; reserve is only a hint for how much room to allocate now.',
            },
          },
          {
            id: 'm8-stl-in-practice-q3',
            question: 'What does `void print(std::vector<int> v)` do to performance compared to `void print(const std::vector<int>& v)`?',
            options: [
              'It copies the whole vector on every call, which is O(n) time and memory each time.',
              'Nothing: C++ passes vectors by reference automatically.',
              'It is faster, because the copy stays in the cache.',
              'It copies only the first element.',
            ],
            correctIndex: 0,
            explanation: 'Passing by value copies the vector and all its elements. A `const&` parameter lets the function read the caller\'s vector with no copy.',
            optionFeedback: {
              1: 'Passing by value copies in C++. Use `const&` to read without copying, or `&` to modify.',
              2: 'A copy of a large vector costs time and memory; it is not faster.',
              3: 'The copy includes every element, not just the first.',
            },
          },
        ],
      },
    ],
  },
];
