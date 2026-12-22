import type { Lesson } from '../../types';

/**
 * Module 9: Data Structures.
 * Prerequisites: Modules 1–8 (arrays, vectors, pointers, classes, STL containers
 * and algorithms).
 */
export const module9Lessons: Lesson[] = [
  /* ================================================================== */
  /* 9.1 Linked lists                                                   */
  /* ================================================================== */
  {
    id: 'm9-linked-lists',
    moduleId: 'm9',
    title: 'Linked lists: nodes joined by pointers',
    subtitle: 'Store values in separate nodes and link them with pointers.',
    estimatedMinutes: 22,
    xp: 100,
    objectives: [
      'Define a node with a value and a pointer to the next node',
      'Traverse a singly linked list and insert a node at the front',
      'Explain why insertion at the front is O(1) while finding a position is O(n)',
      'Own nodes with unique_ptr instead of manual delete',
    ],
    concepts: ['linked-lists'],
    steps: [
      {
        id: 'm9-linked-lists-hook',
        kind: 'hook',
        title: 'The middle of the queue',
        body: 'You have a `std::vector<int>` of 100000 ticket numbers, and one more customer arrives with ticket 50000. To insert the new ticket at index 50000, the vector must move every element after that position one place to the right. That is one O(n) operation.\n\nA linked list takes a different approach: each value lives in its own small block, with a pointer to the next block. Inserting between two blocks changes two pointers. What does the list give up to get that speed?',
        question: 'If the blocks sit in no fixed order in memory, how would you find the 50000th value?',
      },
      {
        id: 'm9-linked-lists-concept-1',
        kind: 'concept',
        title: 'A node holds a value and a pointer to the next node',
        body: 'A linked list is built from **nodes**. Each node stores a value and a pointer to the next node. A separate pointer, the **head**, points at the first node. The last node stores `nullptr` in its `next` pointer, which marks the end.\n\nTo visit every value you follow the pointers: start at `head`, read the value, then move to `cur->next`. The loop stops when the pointer is `nullptr`.',
        code: `#include <iostream>

struct Node {
    int value;
    Node* next;
};

int main() {
    Node* head = new Node{10, nullptr};
    head->next = new Node{20, nullptr};
    head->next->next = new Node{30, nullptr};

    for (Node* cur = head; cur != nullptr; cur = cur->next) {
        std::cout << cur->value << ' ';
    }
    std::cout << '\\n';   // 10 20 30
    return 0;
}`,
        caption: 'Each arrow is a pointer. The walk ends at nullptr.',
        callout: {
          tone: 'warning',
          title: 'This classic version leaks memory',
          body: 'These nodes are allocated with `new` and never deleted. The third step of this lesson shows the safe modern version with `unique_ptr`.',
        },
      },
      {
        id: 'm9-linked-lists-concept-2',
        kind: 'concept',
        title: 'Inserting at the front costs O(1)',
        body: 'A new node at the front needs only two changes: point its `next` at the old head, then move `head` to the new node. No other node moves, so the cost is **O(1)**.\n\nThe list gives up **random access**. There is no `list[50000]`: to reach a position you follow pointers from the head, which is O(n). Inserting after a node is O(1) once you are there, but finding that node is O(n).',
        code: `#include <iostream>

struct Node {
    int value;
    Node* next;
};

// Returns the new head: a node holding value in front of the old list.
Node* pushFront(Node* head, int value) {
    Node* node = new Node{value, head};
    return node;
}

int main() {
    Node* head = nullptr;
    head = pushFront(head, 20);
    head = pushFront(head, 10);
    for (Node* cur = head; cur != nullptr; cur = cur->next) {
        std::cout << cur->value << ' ';
    }
    std::cout << '\\n';   // 10 20
    return 0;
}`,
        caption: 'pushFront builds 10 -> 20. The new node points at the old head.',
        callout: {
          tone: 'insight',
          title: 'Removing a node needs the one before it',
          body: 'To delete a node you need a pointer to its predecessor, so that `prev->next` can skip over the deleted node. In a singly linked list you walk from the head with two pointers, `prev` and `cur`, side by side.',
        },
      },
      {
        id: 'm9-linked-lists-concept-3',
        kind: 'concept',
        title: 'Modern C++: let unique_ptr own the nodes',
        body: 'A raw-pointer list must `delete` every node by hand, and it is easy to leak memory or delete a node twice. `std::unique_ptr` removes both risks: a node owns its successor through `std::unique_ptr<Node> next`. When the head is destroyed, it destroys the next node, which destroys the next, and so on to the end.\n\nYou create nodes with `std::make_unique<Node>(value)`. To walk the list, read the raw pointer with `.get()` when you need it.',
        code: `#include <iostream>
#include <memory>

struct Node {
    int value;
    std::unique_ptr<Node> next;
    explicit Node(int v) : value(v) {}
};

int main() {
    auto head = std::make_unique<Node>(1);
    head->next = std::make_unique<Node>(2);
    head->next->next = std::make_unique<Node>(3);

    for (const Node* cur = head.get(); cur != nullptr; cur = cur->next.get()) {
        std::cout << cur->value << ' ';
    }
    std::cout << '\\n';   // 1 2 3
    return 0;
}`,
        caption: 'No new, no delete. Each node owns the next one.',
        callout: {
          tone: 'tip',
          title: 'Which version should you write?',
          body: 'In an interview, write the raw-pointer node because it shows the mechanics clearly, and say out loud that production code would use `unique_ptr`. In your own projects, default to the owning version.',
        },
      },
      {
        id: 'm9-linked-lists-demo-1',
        kind: 'demo',
        title: 'Single ownership, step by step',
        body: 'Open the `unique` scenario and step through it. One `unique_ptr` owns the heap object and passes ownership on with `std::move`. A linked list of `unique_ptr` nodes works the same way: the head owns the first node, each node owns the next one, and destroying the head frees the whole chain.',
        demo: { widget: 'memory', scenario: 'unique' },
      },
      {
        id: 'm9-linked-lists-predict-1',
        kind: 'predict',
        title: 'Predict what is printed',
        prompt: 'The loop checks `cur->next` before it prints. What does the program print?',
        code: `#include <iostream>
#include <memory>

struct Node {
    int value;
    std::unique_ptr<Node> next;
    explicit Node(int v) : value(v) {}
};

int main() {
    auto head = std::make_unique<Node>(1);
    head->next = std::make_unique<Node>(2);
    head->next->next = std::make_unique<Node>(3);
    Node* cur = head.get();
    while (cur->next != nullptr) {
        std::cout << cur->value << '\\n';
        cur = cur->next.get();
    }
    return 0;
}`,
        options: ['Two lines: `1`, then `2`.', 'Three lines: `1`, `2`, then `3`.', 'One line: `1`.', 'Two lines: `2`, then `3`.'],
        correctIndex: 0,
        explanation: 'The loop runs while the **current** node has a next node. On node 1, `cur->next` is node 2, so it prints 1 and moves on. On node 2, `cur->next` is node 3, so it prints 2 and moves on. On node 3, `cur->next` is `nullptr`, so the loop ends before 3 is printed.',
        optionFeedback: {
          1: 'The loop condition is not `cur != nullptr`. The last node has no next node, so the loop stops when it reaches node 3 and never prints it.',
          2: 'After printing 1 the loop moves to node 2. Node 2 has a next node (node 3), so the condition is still true and the loop prints 2 as well.',
          3: 'The loop starts at `head`, which is node 1, and prints before it moves. Node 1 is printed first.',
        },
      },
      {
        id: 'm9-linked-lists-guided-1',
        kind: 'guided',
        title: 'Guided practice: count the nodes and find the largest',
        prompt: 'Read an integer `n` (`1 <= n <= 100000`) and then `n` integers. The list is built with `pushFront` for each value, so it holds the values in reverse input order. Print the number of nodes and the largest value on one line, separated by a space.\n\nComplete the loop that walks the list. The largest value can be negative, so start `largest` from `head->value`, not from 0.',
        starterCode: `#include <iostream>

struct Node {
    int value;
    Node* next;
};

Node* pushFront(Node* head, int value) {
    return new Node{value, head};
}

int main() {
    int n = 0;
    std::cin >> n;
    Node* head = nullptr;
    for (int i = 0; i < n; ++i) {
        int x = 0;
        std::cin >> x;
        head = pushFront(head, x);
    }

    int count = 0;
    int largest = head->value;   // the list has at least one node

    // TODO: walk the list from head to nullptr.
    // Count every node and update largest when node->value is bigger.

    std::cout << count << ' ' << largest << '\\n';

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

Node* pushFront(Node* head, int value) {
    return new Node{value, head};
}

int main() {
    int n = 0;
    std::cin >> n;
    Node* head = nullptr;
    for (int i = 0; i < n; ++i) {
        int x = 0;
        std::cin >> x;
        head = pushFront(head, x);
    }

    int count = 0;
    int largest = head->value;
    for (Node* cur = head; cur != nullptr; cur = cur->next) {
        ++count;
        if (cur->value > largest) {
            largest = cur->value;
        }
    }

    std::cout << count << ' ' << largest << '\\n';

    while (head != nullptr) {
        Node* next = head->next;
        delete head;
        head = next;
    }
    return 0;
}`,
        hints: [
          'A traversal loop uses a cursor pointer: `for (Node* cur = head; cur != nullptr; cur = cur->next)`.',
          'Inside the loop, add 1 to `count` for the current node, then compare `cur->value` with `largest` and update it when it is bigger.',
          'The loop visits every node exactly once, so the order of the values in the list does not matter for the largest value.',
          '```\ncount = 0\nlargest = head->value\ncur = head\nwhile cur != nullptr:\n  count = count + 1\n  if cur->value > largest: largest = cur->value\n  cur = cur->next\n```',
        ],
        explanation: 'The loop starts at the head and follows `next` until it reaches `nullptr`. Each node is visited once, so the time is O(n) and the extra space is O(1). The list was built with `pushFront`, so the values are in reverse input order, but a maximum does not depend on the order: the answer is the same for any order of the same values.\n\nStarting `largest` from `head->value` handles all-negative input. The free loop at the end releases every node; this is the manual-delete cost that `unique_ptr` removes.',
        tests: [
          { id: 't1', name: 'Example', input: '5\n4 -2 9 0 7\n', expectedOutput: '5 9' },
          { id: 't2', name: 'All negative', input: '3\n-5 -1 -8\n', expectedOutput: '3 -1' },
          { id: 't3', name: 'Single node', input: '1\n-7\n', expectedOutput: '1 -7' },
          { id: 't4', name: 'All equal', input: '4\n2 2 2 2\n', expectedOutput: '4 2', hidden: true },
          { id: 't5', name: 'Largest in the middle', input: '6\n100 50 -3 42 17 88\n', expectedOutput: '6 100', hidden: true },
        ],
        xp: 20,
      },
      {
        id: 'm9-linked-lists-challenge-1',
        kind: 'challenge',
        title: 'Challenge: remove every occurrence of a value',
        prompt: 'Read an integer `n` (`1 <= n <= 100000`), then `n` integers that build a linked list in input order, then one more integer `target`.\n\nRemove **every** node whose value equals `target` from the list, keeping the other nodes in the same order. Print the remaining values on one line, separated by single spaces, or print `empty` when no node is left.\n\nUse the predecessor pointer `prev`: when `cur->value == target`, link `prev->next` to `cur->next` and delete `cur`. When the deleted node is the head there is no predecessor, so `head` must move to `cur->next` instead.\n\nFor example, `1 2 3 2 4` with target `2` prints `1 3 4`.',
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
    int target = 0;
    std::cin >> target;

    // TODO: remove every node whose value equals target.
    // Keep two pointers: prev (the node before cur) and cur.
    // Deleting the head changes head itself.

    if (head == nullptr) {
        std::cout << "empty\\n";
    } else {
        for (Node* cur = head; cur != nullptr; cur = cur->next) {
            if (cur != head) std::cout << ' ';
            std::cout << cur->value;
        }
        std::cout << '\\n';
    }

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
    int target = 0;
    std::cin >> target;

    Node* prev = nullptr;
    Node* cur = head;
    while (cur != nullptr) {
        if (cur->value == target) {
            Node* next = cur->next;
            if (prev == nullptr) {
                head = next;
            } else {
                prev->next = next;
            }
            delete cur;
            cur = next;
        } else {
            prev = cur;
            cur = cur->next;
        }
    }

    if (head == nullptr) {
        std::cout << "empty\\n";
    } else {
        for (Node* node = head; node != nullptr; node = node->next) {
            if (node != head) std::cout << ' ';
            std::cout << node->value;
        }
        std::cout << '\\n';
    }

    while (head != nullptr) {
        Node* next = head->next;
        delete head;
        head = next;
    }
    return 0;
}`,
        hints: [
          'You cannot remove a node with only a pointer to it. Keep a pointer `prev` to the node before `cur`, so you can change `prev->next`.',
          'When `cur->value == target`, save `next = cur->next` first, then link the previous node (or `head`) to `next`, then delete `cur` and continue from `next`.',
          'When the value does not match, move both pointers forward: `prev = cur; cur = cur->next;`. When the head is deleted, `prev` stays `nullptr`.',
          '```\nprev = nullptr\ncur = head\nwhile cur != nullptr:\n  next = cur->next\n  if cur->value == target:\n    if prev == nullptr: head = next\n    else: prev->next = next\n    delete cur\n  else:\n    prev = cur\n  cur = next\n```',
        ],
        explanation: 'Each node is checked once. Three things must happen in the right order when a node is deleted: save `cur->next` first (because deleting `cur` invalidates it), relink the previous node or the head, then delete. If you advance `cur` before relinking you lose the rest of the list.\n\nDeleting the head is the special case: there is no predecessor, so `head` itself moves to `next`. A common trick is a **dummy node** in front of the head, which removes the special case entirely; the two-pointer version above is just as good and avoids one extra allocation.\n\nThe time is O(n) because every node is visited once, and the extra space is O(1). The `tail` pointer from the build loop is not used after deletion, so it does not matter that it may point to a deleted node. If later code needed the tail, you would reset it while deleting.',
        tests: [
          { id: 't1', name: 'Example', input: '5\n1 2 3 2 4\n2\n', expectedOutput: '1 3 4' },
          { id: 't2', name: 'Remove everything', input: '3\n7 7 7\n7\n', expectedOutput: 'empty' },
          { id: 't3', name: 'Target not present', input: '4\n1 2 3 4\n5\n', expectedOutput: '1 2 3 4', hidden: true },
          { id: 't4', name: 'Delete the head', input: '6\n5 1 5 2 5 3\n5\n', expectedOutput: '1 2 3', hidden: true },
          { id: 't5', name: 'Single node removed', input: '1\n9\n9\n', expectedOutput: 'empty', hidden: true },
        ],
        xp: 40,
      },
      {
        id: 'm9-linked-lists-check-1',
        kind: 'check',
        title: 'Knowledge check',
        questions: [
          {
            id: 'm9-linked-lists-q1',
            question: 'What is the cost of inserting a new node at the front of a singly linked list when you hold a pointer to the head?',
            options: ['O(1): point the new node at the old head and move the head.', 'O(n): every node must move to make room.', 'O(log n): the list searches for the insert position.', 'O(n): the list must be copied into a new block of memory.'],
            correctIndex: 0,
            explanation: 'A front insertion allocates one node, sets its `next` to the old head, and changes the head pointer. No existing node changes position, so the work is constant time, O(1).',
            optionFeedback: {
              1: 'Moving every element is what a vector does when you insert at the front. A linked list only relinks two pointers.',
              2: 'There is no search: the head is already a known pointer, so no position has to be found.',
              3: 'Nothing is copied. The nodes keep their addresses; only two pointers change.',
            },
          },
          {
            id: 'm9-linked-lists-q2',
            question: 'You have a pointer to node A in a singly linked list, and you want to delete node A. The list has only a head pointer. What must you find first?',
            options: ['The node just before A (its predecessor).', 'The node just after A (its successor).', 'The index of A in the list.', 'The tail of the list.'],
            correctIndex: 0,
            explanation: 'Deleting A means making the node before A point at the node after A. Without a pointer to the predecessor you cannot change its `next`, so you walk from the head with `prev` and `cur` until `cur` is A.',
            optionFeedback: {
              1: 'You do need the successor (to relink to it), but `A->next` already gives it. The missing piece is the pointer that currently points at A: the predecessor.',
              2: 'An index does not help by itself: to delete A you must reach its predecessor, so you would walk from the head anyway.',
              3: 'The tail is only useful if A is the last node. The general requirement is the predecessor of A.',
            },
          },
          {
            id: 'm9-linked-lists-q3',
            question: 'Which statement compares a `std::vector` and a singly linked list correctly?',
            options: [
              'A vector reaches index `i` in O(1); a linked list needs O(i) pointer steps to reach it.',
              'A linked list reaches index `i` in O(1); a vector needs O(i) steps.',
              'Both reach index `i` in O(1) because both store elements in memory.',
              'Both take O(n) to insert at the front.',
            ],
            correctIndex: 0,
            explanation: 'A vector stores its elements next to each other, so index `i` is at a computed address: one step. A linked list has no index arithmetic; you follow `next` i times from the head.',
            optionFeedback: {
              1: 'It is the other way round: the vector has O(1) indexing because its elements are contiguous.',
              2: 'Only the vector is contiguous. The nodes of a linked list can sit anywhere in memory, so indexing must follow pointers.',
              3: 'A vector takes O(n) to insert at the front because everything shifts; a linked list takes O(1) at the front.',
            },
          },
        ],
      },
    ],
  },

  /* ================================================================== */
  /* 9.2 Stacks and queues                                              */
  /* ================================================================== */
  {
    id: 'm9-stacks-and-queues',
    moduleId: 'm9',
    title: 'Stacks and queues: last in and first in',
    subtitle: 'Two orders of service that solve bracket matching, undo and scheduling.',
    estimatedMinutes: 22,
    xp: 100,
    objectives: [
      'Use std::stack for last-in-first-out work and std::queue for first-in-first-out work',
      'Choose the right container for matching, undo, scheduling and buffering',
      'Use a stack to match nested brackets',
      'Evaluate a postfix expression with a stack',
    ],
    concepts: ['stacks', 'queues'],
    steps: [
      {
        id: 'm9-stacks-and-queues-hook',
        kind: 'hook',
        title: 'Two lines, two rules',
        body: 'A stack of plates: the last plate put down is the first one picked up. A queue at a ticket office: the first person in line is served first. Both store items and give them back one at a time. The only difference is the order.\n\nWhen you press Back in a browser, which page should come back: the oldest one you visited, or the one you looked at most recently?',
        question: 'Undo must reverse the most recent action first. Which of the two orders does that?',
      },
      {
        id: 'm9-stacks-and-queues-concept-1',
        kind: 'concept',
        title: 'std::stack: last in, first out',
        body: '`std::stack` wraps another container (by default `std::deque`) and gives you a small interface: `push` adds on top, `top` reads the most recent element, `pop` removes it, and `empty`/`size` report the state.\n\nUse it when the most recent item is the next one you need: undo history, the browser Back button, the call stack, or matching nested brackets.',
        code: `#include <iostream>
#include <stack>

int main() {
    std::stack<int> s;
    s.push(10);
    s.push(20);
    s.push(30);
    std::cout << s.top() << '\\n';   // 30, the most recent push
    s.pop();                        // removes 30
    std::cout << s.top() << '\\n';   // 20
    std::cout << s.size() << '\\n';  // 2
    return 0;
}`,
        caption: 'top() reads the most recently pushed element. pop() removes it and returns nothing.',
        callout: {
          tone: 'warning',
          title: 'pop() returns void',
          body: '`std::stack::pop()` removes the top element but does not return it. Read `top()` first, then call `pop()`. Calling `top()` on an empty stack is undefined behaviour, so check `empty()` first.',
        },
      },
      {
        id: 'm9-stacks-and-queues-concept-2',
        kind: 'concept',
        title: 'std::queue: first in, first out',
        body: '`std::queue` is also an adapter over `std::deque`. `push` adds at the back, `front` reads the oldest element, `back` reads the newest, and `pop` removes the oldest. Use it when items must be handled in arrival order: print jobs, task queues, or the frontier of a breadth-first search.\n\n`std::deque` is the underlying double-ended queue. It supports `push_back`, `push_front`, `pop_back` and `pop_front` plus `[i]` access, so it works when you need both ends.',
        code: `#include <iostream>
#include <queue>

int main() {
    std::queue<int> q;
    q.push(1);
    q.push(2);
    q.push(3);
    std::cout << q.front() << ' ' << q.back() << '\\n';   // 1 3
    q.pop();                                            // removes 1
    std::cout << q.front() << '\\n';                     // 2
    std::cout << q.size() << '\\n';                      // 2
    return 0;
}`,
        caption: 'front() is the oldest element. back() is the newest.',
      },
      {
        id: 'm9-stacks-and-queues-concept-3',
        kind: 'concept',
        title: 'Choosing between them, and the call stack',
        body: 'Ask one question: which item must come out next? If it is the **most recent**, use a stack. If it is the **oldest**, use a queue.\n\nFunction calls follow the same rule. When `main` calls `f` and `f` calls `g`, the computer runs `g` first, then returns to `f`, then to `main`. Each call is a **frame** pushed on top of the call stack. When a function returns, its frame is popped. A stack overflow happens when recursion pushes too many frames without returning.',
        callout: {
          tone: 'tip',
          title: 'Adapter, not container',
          body: '`std::stack` and `std::queue` are adapters: they wrap a container and restrict what you can do, which keeps the order rule impossible to break by accident. That is also why they have no iterators or `begin()`/`end()`.',
        },
      },
      {
        id: 'm9-stacks-and-queues-demo-1',
        kind: 'demo',
        title: 'Frames push on top and pop in reverse order',
        body: 'Step through `factorial(4)` and watch the frames. Each call pauses on the stack while the next call runs; the results then unwind in the opposite order. The most recent call is always the one that finishes first.',
        demo: { widget: 'callStack', fn: 'factorial', n: 4 },
      },
      {
        id: 'm9-stacks-and-queues-predict-1',
        kind: 'predict',
        title: 'Predict what is printed',
        prompt: 'Trace the stack after each operation. What does the program print?',
        code: `#include <iostream>
#include <stack>

int main() {
    std::stack<int> s;
    s.push(1);
    s.push(2);
    s.push(3);
    s.pop();
    s.push(4);
    while (!s.empty()) {
        std::cout << s.top() << ' ';
        s.pop();
    }
    std::cout << '\\n';
    return 0;
}`,
        options: ['4 2 1', '1 2 4', '4 3 2 1', '2 1 4'],
        correctIndex: 0,
        explanation: 'After pushing 1, 2, 3 the stack is `1, 2, 3` with 3 on top. `pop()` removes 3, leaving `1, 2`. `push(4)` puts 4 on top: `1, 2, 4`. Popping prints the top each time: 4, then 2, then 1.',
        optionFeedback: {
          1: 'That is queue order (oldest first). A stack always hands back the most recently pushed element, so 4 comes out first.',
          2: '3 was removed by `pop()` before 4 was pushed. It is not in the stack any more.',
          3: '4 was pushed last, so it is on top of the stack and must be printed first.',
        },
      },
      {
        id: 'm9-stacks-and-queues-guided-1',
        kind: 'guided',
        title: 'Guided practice: are the brackets balanced?',
        prompt: 'Read one line that contains only the characters `(`, `)`, `[`, `]`, `{`, `}`. Print `yes` if every opening bracket is closed by the matching kind in the right order, otherwise print `no`.\n\nUse a `std::stack<char>`. For an opening bracket, push it. For a closing bracket, the stack must not be empty and its top must be the matching opening bracket; then pop it. At the end the stack must be empty too.\n\nFor example `{[()]}` prints `yes`, `([)]` prints `no` and `(()` prints `no`.',
        starterCode: `#include <iostream>
#include <stack>
#include <string>

bool matches(char open, char close) {
    return (open == '(' && close == ')') ||
           (open == '[' && close == ']') ||
           (open == '{' && close == '}');
}

int main() {
    std::string line;
    std::cin >> line;

    std::stack<char> open;
    bool ok = true;

    for (char c : line) {
        if (c == '(' || c == '[' || c == '{') {
            open.push(c);
        } else {
            // TODO: a closing bracket needs a matching opening bracket on top.
            // If the stack is empty or the top does not match, set ok = false.
            // Otherwise remove the opening bracket from the stack.
        }
    }

    // TODO: after the loop, ok is also false when the stack is not empty.

    std::cout << (ok ? "yes" : "no") << '\\n';
    return 0;
}`,
        solution: `#include <iostream>
#include <stack>
#include <string>

bool matches(char open, char close) {
    return (open == '(' && close == ')') ||
           (open == '[' && close == ']') ||
           (open == '{' && close == '}');
}

int main() {
    std::string line;
    std::cin >> line;

    std::stack<char> open;
    bool ok = true;

    for (char c : line) {
        if (c == '(' || c == '[' || c == '{') {
            open.push(c);
        } else if (!ok) {
            continue;
        } else if (open.empty() || !matches(open.top(), c)) {
            ok = false;
        } else {
            open.pop();
        }
    }

    if (!open.empty()) {
        ok = false;
    }

    std::cout << (ok ? "yes" : "no") << '\\n';
    return 0;
}`,
        hints: [
          'The stack holds the opening brackets you have seen but not yet closed. When a closing bracket arrives, the most recent unclosed opening bracket must be its partner.',
          'For a closing bracket: check `open.empty()` first, then `!matches(open.top(), c)`. If either is true, the text is unbalanced; otherwise call `open.pop()`.',
          'After the loop, an opening bracket that was never closed is still on the stack, so check `!open.empty()` as well.',
          '```\nfor c in line:\n  if c is an opening bracket: push c\n  else:\n    if open is empty or top does not match c: ok = false\n    else: pop\nif open is not empty: ok = false\n```',
        ],
        explanation: 'Nested brackets follow a last-in-first-out rule: the last opening bracket you met must be the next one closed. That is why a stack is the natural structure. Each character is pushed or popped at most once, so the time is O(n) and the space is O(n) in the worst case, for example `((((...))))`.\n\nA single wrong closing bracket makes the whole text unbalanced, so the solution sets `ok = false` and skips the remaining closing brackets. The final check `!open.empty()` catches unclosed opening brackets such as `(()`. If you forget the `open.empty()` guard before `open.top()`, input that starts with a closing bracket such as `)` or `]()` calls `top()` on an empty stack, which is undefined behaviour.',
        tests: [
          { id: 't1', name: 'Example', input: '([{}])\n', expectedOutput: 'yes' },
          { id: 't2', name: 'Wrong closing bracket', input: '(]\n', expectedOutput: 'no' },
          { id: 't3', name: 'Unclosed bracket', input: '(()\n', expectedOutput: 'no' },
          { id: 't4', name: 'Mixed kinds in order', input: '(){[]}\n', expectedOutput: 'yes', hidden: true },
          { id: 't5', name: 'Starts with a closing bracket', input: ']()\n', expectedOutput: 'no', hidden: true },
          { id: 't6', name: 'Deeply nested', input: '((()))\n', expectedOutput: 'yes', hidden: true },
        ],
        xp: 20,
      },
      {
        id: 'm9-stacks-and-queues-challenge-1',
        kind: 'challenge',
        title: 'Challenge: evaluate a postfix expression',
        prompt: 'An arithmetic expression is written in **postfix** (reverse Polish) notation: each operator comes after its two operands. `3 4 +` means `3 + 4`. The expression `5 1 2 + 4 * + 3 -` means `5 + ((1 + 2) * 4) - 3 = 14`.\n\nRead one line of tokens separated by single spaces. Each token is either an integer (possibly negative) or one of `+`, `-`, `*`. Print the value of the expression.\n\nUse a `std::stack<long long>`. For a number, push it. For an operator, pop the top two numbers: the **first** pop is the right operand and the **second** pop is the left operand. Push the result. Use `long long` because intermediate products can exceed `int`.',
        starterCode: `#include <iostream>
#include <sstream>
#include <stack>
#include <string>

int main() {
    std::string line;
    std::getline(std::cin, line);

    std::istringstream tokens(line);
    std::stack<long long> values;
    std::string token;
    while (tokens >> token) {
        if (token == "+" || token == "-" || token == "*") {
            // TODO: pop the right operand, then the left operand,
            // compute the result and push it back.
        } else {
            values.push(std::stoll(token));
        }
    }

    std::cout << values.top() << '\\n';
    return 0;
}`,
        solution: `#include <iostream>
#include <sstream>
#include <stack>
#include <string>

int main() {
    std::string line;
    std::getline(std::cin, line);

    std::istringstream tokens(line);
    std::stack<long long> values;
    std::string token;
    while (tokens >> token) {
        if (token == "+" || token == "-" || token == "*") {
            long long right = values.top();
            values.pop();
            long long left = values.top();
            values.pop();
            if (token == "+") values.push(left + right);
            else if (token == "-") values.push(left - right);
            else values.push(left * right);
        } else {
            values.push(std::stoll(token));
        }
    }

    std::cout << values.top() << '\\n';
    return 0;
}`,
        hints: [
          'A postfix expression is read left to right. Numbers go on the stack; an operator takes its two operands from the top of the stack.',
          'The first `pop()` gives the **right** operand and the second gives the **left** one. This matters for `-`: `7 2 -` must be `7 - 2 = 5`, not `2 - 7 = -5`.',
          'After computing, push the result so it can be used by a later operator. At the end, the single value left on the stack is the answer.',
          '```\nfor token in tokens:\n  if token is an operator:\n    right = pop(); left = pop()\n    push(left op right)\n  else:\n    push(number)\nprint top of stack\n```',
        ],
        explanation: 'Postfix notation removes the need for brackets because each operator applies to the two most recent values that have not been used yet. A stack holds exactly those values. Reading left to right, a number is pushed; an operator pops two values, combines them and pushes the result. At the end one value remains.\n\nThe order of the two pops matters: the first value popped was pushed later, so it is the right operand. Many bugs come from computing `right - left` or `right / left` instead of `left op right`.\n\nEach token is processed once, so the time is O(n) in the number of tokens and the space is O(n). `long long` handles intermediate products such as `100000 * 100000`. `std::stoll` converts a token to `long long` and works for negative numbers such as `-2`.',
        tests: [
          { id: 't1', name: 'Example', input: '3 4 +\n', expectedOutput: '7' },
          { id: 't2', name: 'Nested expression', input: '5 1 2 + 4 * + 3 -\n', expectedOutput: '14' },
          { id: 't3', name: 'Negative operand', input: '-2 3 *\n', expectedOutput: '-6' },
          { id: 't4', name: 'Large product', input: '100000 100000 *\n', expectedOutput: '10000000000', hidden: true },
          { id: 't5', name: 'Subtraction order', input: '7 2 - 3 +\n', expectedOutput: '8', hidden: true },
          { id: 't6', name: 'Right subtree first', input: '2 3 4 * +\n', expectedOutput: '14', hidden: true },
        ],
        xp: 40,
      },
      {
        id: 'm9-stacks-and-queues-check-1',
        kind: 'check',
        title: 'Knowledge check',
        questions: [
          {
            id: 'm9-stacks-and-queues-q1',
            question: 'A text editor records actions so that Undo reverses the most recent action first. Which structure fits naturally?',
            options: ['A stack: push each action, pop it to undo.', 'A queue: push each action, pop the oldest to undo.', 'A priority queue ordered by time.', 'A hash map from action name to time.'],
            correctIndex: 0,
            explanation: 'Undo always reverses the most recent action, which is the last-in-first-out rule of a stack. Each new action is pushed; each undo pops the top.',
            optionFeedback: {
              1: 'A queue would undo the oldest action first. That is a redo-of-history in forward order, not an undo.',
              2: 'A priority queue gives the highest-priority item; undo needs the most recent item, which is exactly a stack.',
              3: 'A hash map gives fast lookup by key, but undo needs an ordered history of the most recent actions.',
            },
          },
          {
            id: 'm9-stacks-and-queues-q2',
            question: 'What does this code print?',
            code: `std::queue<int> q;
q.push(1);
q.push(2);
q.pop();
q.push(3);
std::cout << q.front() << ' ' << q.back();`,
            options: ['2 3', '1 3', '3 2', '2 1'],
            correctIndex: 0,
            explanation: 'After pushing 1 and 2 the queue is `1, 2`. `pop()` removes the oldest element, 1, leaving `2`. `push(3)` adds at the back: `2, 3`. `front()` is 2 and `back()` is 3.',
            optionFeedback: {
              1: '`pop()` removed 1, because a queue removes the oldest element. The front is now 2.',
              2: '`front()` is the oldest element and `back()` is the newest, so the order is 2 then 3.',
              3: '`back()` is the most recently pushed element, which is 3. 1 was removed by `pop()`.',
            },
          },
          {
            id: 'm9-stacks-and-queues-q3',
            question: 'Which operation on `std::stack` removes the top element?',
            options: ['`pop()`: it removes the top element and returns nothing.', '`top()`: it returns and removes the top element.', '`remove()`: it erases the top element.', '`back()`: it removes and returns the last element.'],
            correctIndex: 0,
            explanation: '`pop()` removes the top element and has return type `void`. Read the value with `top()` first when you need it. `std::stack` has no `remove()` or `back()`.',
            optionFeedback: {
              1: '`top()` only reads the top element; it does not remove it. Call `top()` to read, then `pop()` to remove.',
              2: '`std::stack` has no member called `remove()`. The members are `push`, `pop`, `top`, `empty` and `size`.',
              3: '`back()` is a member of `std::queue` and `std::vector`, not `std::stack`. A stack has `top()`.',
            },
          },
        ],
      },
    ],
  },

  /* ================================================================== */
  /* 9.3 Hash tables                                                    */
  /* ================================================================== */
  {
    id: 'm9-hash-tables',
    moduleId: 'm9',
    title: 'Hash tables: find a key in constant time',
    subtitle: 'How unordered_map turns a key into an array index.',
    estimatedMinutes: 22,
    xp: 100,
    objectives: [
      'Explain how a hash function maps a key to a bucket',
      'Use unordered_map and unordered_set, and compare them with map and set',
      'Explain average O(1) versus worst-case O(n) and the role of collisions and load factor',
      'Choose the right hash container for counting and lookup tasks',
    ],
    concepts: ['hash-tables'],
    steps: [
      {
        id: 'm9-hash-tables-hook',
        kind: 'hook',
        title: 'The card catalogue',
        body: 'A library card catalogue does not search every card from the start. A rule sends each name to one drawer, so the clerk opens one drawer. A hash table does the same in memory: a **hash function** turns a key into a bucket number, and the table jumps straight to that bucket.\n\nWhat happens when two different keys produce the same bucket number?',
        question: 'Where would the table put a second key that lands in an already occupied bucket?',
      },
      {
        id: 'm9-hash-tables-concept-1',
        kind: 'concept',
        title: 'Keys become bucket indexes',
        body: 'A hash table stores an array of **buckets**. To insert or look up a key, it computes `hash(key)`, reduces it to an index by taking the remainder with the bucket count, and goes to that bucket. With no collisions, a lookup touches one bucket: **O(1)** on average.\n\n`std::unordered_map<Key, Value>` and `std::unordered_set<Key>` are the standard C++ hash containers. `m[key]` returns a reference to the value. Reading a missing key with `m[key]` **inserts** it with a default value. Use `find`, `count` or `contains` (C++20) to look up without inserting.',
        code: `#include <iostream>
#include <string>
#include <unordered_map>

int main() {
    std::unordered_map<std::string, int> age;
    age["Ada"] = 36;
    age["Linus"] = 55;
    std::cout << age.at("Ada") << '\\n';      // 36
    age["Grace"] = 85;
    if (age.contains("Linus")) {              // does not insert
        std::cout << "found\\n";
    }
    std::cout << age.size() << '\\n';          // 3
    std::cout << age["missing"] << '\\n';      // 0, and inserts "missing"
    std::cout << age.size() << '\\n';          // 4
    return 0;
}`,
        caption: 'contains and find never change the map. operator[] inserts a default value when the key is missing.',
        callout: {
          tone: 'warning',
          title: 'm[key] inserts',
          body: 'If you only want to read and are not sure the key exists, use `find`, `contains` or `at` (which throws when the key is missing). On a `const` map, `m[key]` does not compile for a missing key.',
        },
      },
      {
        id: 'm9-hash-tables-concept-2',
        kind: 'concept',
        title: 'Collisions and load factor',
        body: 'Different keys can hash to the same bucket: that is a **collision**. Each bucket therefore holds more than one entry (common implementations use a linked list, or a small array since C++17). A lookup checks the entries in that bucket one by one.\n\nAs the table fills, buckets get crowded and lookups slow down. The container tracks the **load factor** = elements / buckets, and **rehashes** to a larger array when it passes a threshold (usually 1.0). Rehashing costs O(n) once, which is still O(1) on average per insertion. Average lookup is O(1); the worst case is O(n) when many keys collide, for example with an attacker-chosen key. `reserve(n)` sets the buckets up front so no rehash happens while you insert `n` elements.',
        code: `#include <iostream>
#include <unordered_map>

int main() {
    std::unordered_map<int, int> count;
    count.reserve(100);             // room for 100 keys, avoids rehashes
    int data[] = {4, 1, 4, 2, 4, 1};
    for (int x : data) {
        ++count[x];                 // inserts 0 first if x is new, then adds 1
    }
    for (int x : {1, 2, 4}) {
        std::cout << x << ':' << count[x] << ' ';
    }
    std::cout << '\\n';              // 1:2 2:1 4:3
    return 0;
}`,
        caption: 'operator[] with an int value starts at 0, so ++count[x] is a complete frequency counter.',
        callout: {
          tone: 'insight',
          title: 'unordered means no order',
          body: 'Iterating an `unordered_map` visits keys in an unspecified order. If you need sorted keys, use `std::map` (O(log n) operations) or copy the keys into a vector and sort. For most counting and lookup tasks the order does not matter, and `unordered_map` is faster.',
        },
      },
      {
        id: 'm9-hash-tables-concept-3',
        kind: 'concept',
        title: 'When to reach for a hash table',
        body: 'Reach for a hash container when the question is **have I seen this key?**, **how many times?**, or **what is stored under this key?**. That covers frequency counting, de-duplication, two-sum style lookups, grouping by a key and checking membership in O(1).\n\nDo not use it when you need the smallest or largest key quickly, sorted output, or range queries. Then `std::map`/`std::set`, a sorted vector or a heap fits better. For small integer keys with a limited range (for example letters `a`-`z`), a plain array is faster and simpler than a hash table.',
        code: `#include <iostream>
#include <set>
#include <unordered_set>

int main() {
    std::unordered_set<int> seen = {5, 3, 5, 1};
    std::cout << seen.size() << '\\n';   // 3: duplicates are dropped
    std::set<int> ordered = {5, 3, 5, 1};
    for (int x : ordered) {
        std::cout << x << ' ';          // 1 3 5: always sorted
    }
    std::cout << '\\n';
    return 0;
}`,
        caption: 'unordered_set keeps unique keys with no order. set keeps them sorted.',
      },
      {
        id: 'm9-hash-tables-demo-1',
        kind: 'demo',
        title: 'Five buckets, five keys',
        body: 'Treat each cell as a bucket. With `bucket = key % 5`, the keys 12, 25, 17, 8 and 30 map to buckets: click each cell to see its index. Bucket 0 receives 25 and 30, and bucket 2 receives 12 and 17: those are collisions. A lookup for 30 checks bucket 0 and compares against both entries.',
        demo: { widget: 'arrayIndex', values: [12, 25, 17, 8, 30] },
      },
      {
        id: 'm9-hash-tables-predict-1',
        kind: 'predict',
        title: 'Predict what is printed',
        prompt: 'The container is `std::map`, not `unordered_map`. What does the program print?',
        code: `#include <iostream>
#include <map>
#include <string>

int main() {
    std::map<std::string, int> stock;
    stock["pear"] = 4;
    stock["apple"] = 2;
    stock["plum"] = 7;
    ++stock["apple"];
    for (const auto& [name, count] : stock) {
        std::cout << name << '=' << count << ' ';
    }
    std::cout << '\\n';
    return 0;
}`,
        options: ['apple=3 pear=4 plum=7', 'pear=4 apple=3 plum=7', 'apple=2 pear=4 plum=7', 'plum=7 pear=4 apple=3'],
        correctIndex: 0,
        explanation: '`std::map` keeps its keys sorted, so iteration visits apple, pear, plum in alphabetical order. `++stock["apple"]` adds 1 to the existing value 2, giving 3. The output is `apple=3 pear=4 plum=7`.',
        optionFeedback: {
          1: '`std::map` is ordered by key, not by insertion order. The keys apple, pear and plum come out alphabetically.',
          2: 'The value of apple was 2, but `++stock["apple"]` incremented it to 3 before the loop. `unordered_map` would have no fixed order here, but `map` is sorted.',
          3: 'Reverse insertion order is not used either: `std::map` sorts its keys alphabetically. Also `++` happens before the print loop.',
        },
      },
      {
        id: 'm9-hash-tables-guided-1',
        kind: 'guided',
        title: 'Guided practice: character frequency in first-seen order',
        prompt: 'Read one word of lowercase letters (length at most 100000). Print each character that appears, in the order it first appears, followed by its count: `banana` prints `b1a3n2`.\n\nThe program keeps `counts` for the frequency and `order` for the order of first appearance. Complete the counting loop. When `counts[c]` is read for a new character it starts at 0, so `++counts[c]` both inserts and counts.',
        starterCode: `#include <iostream>
#include <string>
#include <unordered_map>
#include <vector>

int main() {
    std::string word;
    std::cin >> word;

    std::unordered_map<char, int> counts;
    std::vector<char> order;

    for (char c : word) {
        // TODO: count c. The first time you see c, remember it in order.
    }

    for (char c : order) {
        std::cout << c << counts[c];
    }
    std::cout << '\\n';
    return 0;
}`,
        solution: `#include <iostream>
#include <string>
#include <unordered_map>
#include <vector>

int main() {
    std::string word;
    std::cin >> word;

    std::unordered_map<char, int> counts;
    std::vector<char> order;

    for (char c : word) {
        if (counts[c] == 0) {
            order.push_back(c);
        }
        ++counts[c];
    }

    for (char c : order) {
        std::cout << c << counts[c];
    }
    std::cout << '\\n';
    return 0;
}`,
        hints: [
          '`counts[c]` returns the current count. A value of 0 means this is the first time you meet `c`, so that is the moment to add it to `order`.',
          'Write `if (counts[c] == 0) { order.push_back(c); }` and then `++counts[c];`. The order check must come before the increment.',
          'Using `counts[c]` on a new character inserts it with value 0, so you do not need a separate `find` call in this loop.',
          '```\nfor c in word:\n  if counts[c] == 0: order.push_back(c)\n  ++counts[c]\n```',
        ],
        explanation: 'The hash map stores the count for each character in average O(1) time per lookup, and the vector records the order in which characters first appear. Checking `counts[c] == 0` before the increment is the moment a character is new, because the default value of a new entry is 0 and a real count is never 0 after it has been incremented.\n\nThe whole word is visited once, so the time is O(n) on average and the space is O(k) for k distinct characters (at most 26 for lowercase letters). The order of iteration in `unordered_map` is unspecified, which is why the separate `order` vector is needed: relying on the map iteration order would print characters in an unpredictable order.',
        tests: [
          { id: 't1', name: 'Example', input: 'banana\n', expectedOutput: 'b1a3n2' },
          { id: 't2', name: 'Single character', input: 'a\n', expectedOutput: 'a1' },
          { id: 't3', name: 'Repeated pairs', input: 'abba\n', expectedOutput: 'a2b2' },
          { id: 't4', name: 'Longer word', input: 'mississippi\n', expectedOutput: 'm1i4s4p2', hidden: true },
          { id: 't5', name: 'All the same', input: 'zzzzz\n', expectedOutput: 'z5', hidden: true },
        ],
        xp: 20,
      },
      {
        id: 'm9-hash-tables-challenge-1',
        kind: 'challenge',
        title: 'Challenge: count pairs with a given sum',
        prompt: 'Read an integer `n` (`1 <= n <= 100000`) and a target, then `n` integers. Count the pairs of positions `(i, j)` with `i < j` such that `a[i] + a[j] == target`. Print the count.\n\nA nested loop takes O(n^2), which is too slow for `n = 100000`. Use a hash map: walk through the array once; for each value `x`, the number of earlier values that complete the sum is `seen[target - x]`. Add that to the answer, then `++seen[x]`.\n\nFor example, `1 3 3 5` with target `4` has pairs `(0, 1)` and `(0, 2)`: the 3 at index 1 and the 3 at index 2 each pair with the single 1 at index 0, so the answer is `2`. Count with `long long`: with all values equal and `n = 100000` there are 4999950000 pairs.',
        starterCode: `#include <iostream>
#include <unordered_map>
#include <vector>

int main() {
    int n = 0;
    long long target = 0;
    std::cin >> n >> target;
    std::vector<long long> a(n);
    for (int i = 0; i < n; ++i) {
        std::cin >> a[i];
    }

    std::unordered_map<long long, long long> seen;
    seen.reserve(static_cast<size_t>(n) * 2);
    long long pairs = 0;

    // TODO: for each x in a, add seen[target - x] to pairs, then ++seen[x].
    // Note that seen[x] inserts a 0 entry when x has not been seen yet.

    std::cout << pairs << '\\n';
    return 0;
}`,
        solution: `#include <iostream>
#include <unordered_map>
#include <vector>

int main() {
    int n = 0;
    long long target = 0;
    std::cin >> n >> target;
    std::vector<long long> a(n);
    for (int i = 0; i < n; ++i) {
        std::cin >> a[i];
    }

    std::unordered_map<long long, long long> seen;
    seen.reserve(static_cast<size_t>(n) * 2);
    long long pairs = 0;

    for (long long x : a) {
        auto it = seen.find(target - x);
        if (it != seen.end()) {
            pairs += it->second;
        }
        ++seen[x];
    }

    std::cout << pairs << '\\n';
    return 0;
}`,
        hints: [
          'You do not need to look at every pair. While walking the array, keep how many times each value has appeared so far.',
          'For the current value `x`, each earlier value equal to `target - x` forms one new pair. Add that count to `pairs`, then record `x` as seen.',
          'Use an `std::unordered_map<long long, long long>` named `seen`. Use `find` for `target - x` so a missing key is not inserted. Count in `long long` because the answer can be about 5 * 10^9.',
          '```\nseen = {}\npairs = 0\nfor x in a:\n  pairs += seen[target - x]  (0 if missing)\n  seen[x] += 1\n```',
        ],
        explanation: 'Every pair `(i, j)` with `i < j` is counted exactly once, at the moment the loop reaches `j`: the map holds the values at positions before `j`, so the lookup for `target - a[j]` returns the number of valid partners on the left. Adding `1` to `seen[x]` after the lookup ensures an element is never paired with itself.\n\nThe time is O(n) on average because each element does one lookup and one update in a hash map. The space is O(n) for the map. Use `find` instead of `seen[target - x]` for the lookup: `operator[]` would insert a zero entry for every missing complement and make the map grow with junk keys.\n\nThe answer can reach `n * (n - 1) / 2`, which is 4999950000 for `n = 100000`, so `int` would overflow; `long long` is required. If you cannot use a hash map, sorting the array and using two pointers also works in O(n log n) time and counts duplicates carefully.',
        tests: [
          { id: 't1', name: 'Example', input: '4 4\n1 3 3 5\n', expectedOutput: '2' },
          { id: 't2', name: 'All equal', input: '3 6\n3 3 3\n', expectedOutput: '3' },
          { id: 't3', name: 'Negative values', input: '5 2\n1 5 -1 3 3\n', expectedOutput: '2', hidden: true },
          { id: 't4', name: 'No pairs', input: '4 100\n1 2 3 4\n', expectedOutput: '0', hidden: true },
          { id: 't5', name: 'Single element', input: '1 0\n0\n', expectedOutput: '0', hidden: true },
          { id: 't6', name: 'Zeros and opposites', input: '6 0\n0 0 0 5 -5 0\n', expectedOutput: '7', hidden: true },
          { id: 't7', name: 'Many equal values', input: '2000 2\n' + Array(2000).fill('1').join(' ') + '\n', expectedOutput: '1999000', hidden: true },
        ],
        xp: 40,
      },
      {
        id: 'm9-hash-tables-check-1',
        kind: 'check',
        title: 'Knowledge check',
        questions: [
          {
            id: 'm9-hash-tables-q1',
            question: 'What is the average-case time to look up a key in `std::unordered_map`?',
            options: ['O(1)', 'O(log n)', 'O(n)', 'O(n log n)'],
            correctIndex: 0,
            explanation: 'The hash function maps the key straight to a bucket, so on average a lookup checks only that bucket. The worst case is O(n) when many keys collide into the same bucket.',
            optionFeedback: {
              1: 'O(log n) is the cost for `std::map`, which keeps a balanced tree. A hash table computes the bucket directly.',
              2: 'O(n) is the worst case for a hash table when all keys collide, not the average case.',
              3: 'O(n log n) is the cost of comparison sorting; a single hash lookup is constant on average.',
            },
          },
          {
            id: 'm9-hash-tables-q2',
            question: '`std::unordered_map<std::string, int> m;` is empty. What is true after the statement `m["x"];`?',
            options: ['Key `"x"` now exists with value 0, and `size()` is 1.', 'The key is only searched; the map is unchanged.', 'It throws `std::out_of_range` because the key is missing.', 'The key exists but its value is undefined.'],
            correctIndex: 0,
            explanation: '`operator[]` returns a reference to the value for the key. When the key is missing, it inserts a value-initialised entry first, which is 0 for `int`, then returns a reference to it. The size becomes 1.',
            optionFeedback: {
              1: '`find`, `contains` and `count` only search. `operator[]` inserts a default value when the key is missing.',
              2: '`at()` throws when the key is missing. `operator[]` does not throw; it inserts the key.',
              3: 'The inserted value is value-initialised, which is 0 for `int`, not undefined.',
            },
          },
          {
            id: 'm9-hash-tables-q3',
            question: 'When is `std::map` the better choice than `std::unordered_map`?',
            options: ['When you need the keys kept in sorted order or need ordered range queries.', 'When the keys are strings rather than integers.', 'When you need faster average lookups.', 'When the map must store more than 1000 keys.'],
            correctIndex: 0,
            explanation: '`std::map` keeps keys in sorted order in a balanced tree, so iteration is sorted and operations like `lower_bound` work in O(log n). `std::unordered_map` has faster average lookup but no order.',
            optionFeedback: {
              1: 'String keys work in both containers. The difference is ordering, not the key type.',
              2: 'For faster average lookups, `unordered_map` is the better choice. `map` is chosen for order.',
              3: 'Both containers handle large numbers of keys. Size is not the deciding factor; sorted order and range queries are.',
            },
          },
        ],
      },
    ],
  },

  /* ================================================================== */
  /* 9.4 Trees, BSTs and tries                                          */
  /* ================================================================== */
  {
    id: 'm9-trees-and-bsts',
    moduleId: 'm9',
    title: 'Trees and search trees: hierarchy you can search',
    subtitle: 'Traversals, binary search trees and prefix tries.',
    estimatedMinutes: 24,
    xp: 110,
    objectives: [
      'Describe a binary tree with root, children, leaves and height',
      'Write preorder, inorder, postorder and level-order traversals',
      'Explain the BST ordering rule and how search and insertion use it',
      'Store strings in a trie for fast prefix lookups',
    ],
    concepts: ['trees', 'bst', 'tries'],
    steps: [
      {
        id: 'm9-trees-and-bsts-hook',
        kind: 'hook',
        title: 'Folders inside folders',
        body: 'A linked list is a line: each node has one next. A folder tree branches: a folder holds several files, and each folder can hold more folders. When each place holds at most two children, the structure is a **binary tree**. When the values follow an order rule, you can search the tree like a guessing game: at every node, one comparison throws away one whole side.\n\nWhat order rule could do that?',
        question: 'If a node holds 10, where would you store 7 so that every comparison makes the search shorter?',
      },
      {
        id: 'm9-trees-and-bsts-concept-1',
        kind: 'concept',
        title: 'A binary tree from nodes with two pointers',
        body: 'Each node holds a value, a `left` pointer and a `right` pointer. The top node is the **root**. A node with no children is a **leaf**. The **height** of the tree is the number of edges on the longest path from the root to a leaf: a single node has height 0.\n\nMost tree code is recursion: solve the problem for the left child, solve it for the right child, then combine. `nullptr` is the empty tree and the base case of every recursive function.',
        code: `#include <iostream>

struct Node {
    int value;
    Node* left = nullptr;
    Node* right = nullptr;
};

int countNodes(const Node* node) {
    if (node == nullptr) return 0;
    return 1 + countNodes(node->left) + countNodes(node->right);
}

int main() {
    Node n3{3}, n5{5}, n1{1}, n7{7};
    n3.left = &n1;    // 3 is the root
    n3.right = &n5;
    n5.right = &n7;
    std::cout << countNodes(&n3) << '\\n';   // 4
    return 0;
}`,
        caption: 'No new and no delete here: the nodes are local objects and the pointers only point at them.',
      },
      {
        id: 'm9-trees-and-bsts-concept-2',
        kind: 'concept',
        title: 'Four traversals, four orders',
        body: 'Every traversal visits each node once; they differ only in when the node itself is handled.\n\n- **Preorder**: node, left, right.\n- **Inorder**: left, node, right.\n- **Postorder**: left, right, node.\n- **Level order**: level by level, with a queue.\n\nFor a binary search tree, inorder visits values in sorted order. For a general binary tree, inorder is just another order: the left and right sides are simply two children.',
        code: `#include <iostream>

struct Node {
    int value;
    Node* left = nullptr;
    Node* right = nullptr;
};

void inorder(const Node* node) {
    if (node == nullptr) return;
    inorder(node->left);
    std::cout << node->value << ' ';
    inorder(node->right);
}

int main() {
    Node a{4}, b{2}, c{6}, d{1}, e{3};
    a.left = &b;
    a.right = &c;
    b.left = &d;
    b.right = &e;
    inorder(&a);
    std::cout << '\\n';   // 1 2 3 4 6
    return 0;
}`,
        caption: 'Inorder of this tree prints 1 2 3 4 6: every left value is smaller and every right value is bigger.',
      },
      {
        id: 'm9-trees-and-bsts-concept-3',
        kind: 'concept',
        title: 'BSTs and tries',
        body: 'A **binary search tree** (BST) adds one rule: for every node, all values in the left subtree are smaller and all values in the right subtree are bigger. Search compares the target with the node and goes left or right, so each step discards one side. On a balanced tree the height is about log2(n), so search, insertion and deletion are **O(log n)**. On a tree built from already sorted input the height is n and search degrades to **O(n)**. Self-balancing trees such as the one inside `std::map` avoid that.\n\nA **trie** (prefix tree) stores strings one character per level. Each node has children for the next characters and a flag that marks the end of a word. A lookup or prefix check takes O(length of the string), independent of how many words are stored. Tries power autocomplete, spell checkers and dictionaries.',
        code: `#include <iostream>
#include <map>
#include <memory>
#include <string>

struct TrieNode {
    std::map<char, std::unique_ptr<TrieNode>> child;
    bool end = false;
};

int main() {
    TrieNode root;
    for (const std::string& word : {"cat", "car", "dog"}) {
        TrieNode* node = &root;
        for (char c : word) {
            if (!node->child.count(c)) {
                node->child[c] = std::make_unique<TrieNode>();
            }
            node = node->child[c].get();
        }
        node->end = true;
    }
    TrieNode* node = &root;
    for (char c : std::string("ca")) {
        node = node->child[c].get();
    }
    std::cout << node->end << ' ' << node->child.size() << '\\n';   // 0 2
    return 0;
}`,
        caption: 'After inserting cat, car and dog, the path c -> a exists. That node is not the end of a word, and it has two children: r and t.',
        callout: {
          tone: 'warning',
          title: 'BST height is not guaranteed',
          body: 'Sorted input `1, 2, 3, ..., n` inserted into a plain BST creates a chain of height n - 1. Search is then O(n), no better than a linked list. Say this trade-off out loud in interviews, and mention that balanced trees keep the height at O(log n).',
        },
      },
      {
        id: 'm9-trees-and-bsts-demo-1',
        kind: 'demo',
        title: 'A binary tree laid out in an array',
        body: 'Each cell is a tree node in level order: index 0 is the root (8). The children of index `i` sit at `2i + 1` and `2i + 2`, so the children of 8 are 3 and 10, and the children of 3 are 1 and 6. Trees can be stored in an array when the shape is known, which is exactly how a heap works.',
        demo: { widget: 'arrayIndex', values: [8, 3, 10, 1, 6, 14] },
      },
      {
        id: 'm9-trees-and-bsts-predict-1',
        kind: 'predict',
        title: 'Predict what is printed',
        prompt: 'The tree was built by inserting 5, 3, 8, 3, 7 in that order, where duplicates are ignored. The pointers below are the result of those insertions. What does `inorder` print?',
        code: `#include <iostream>

struct Node {
    int value;
    Node* left = nullptr;
    Node* right = nullptr;
};

void inorder(const Node* node) {
    if (node == nullptr) return;
    inorder(node->left);
    std::cout << node->value << ' ';
    inorder(node->right);
}

int main() {
    Node three{3}, five{5}, seven{7}, eight{8};
    five.left = &three;
    five.right = &eight;
    eight.left = &seven;
    inorder(&five);
    std::cout << '\\n';
    return 0;
}`,
        options: ['3 5 7 8', '5 3 8 7', '3 5 8 7', '3 3 5 7 8'],
        correctIndex: 0,
        explanation: 'Inorder visits the left subtree of 5 (just 3), then 5, then the right subtree of 5: node 8, whose left child is 7. So the order is 3, then 5, then 7, then 8. The duplicate 3 was ignored during insertion, so the value 3 appears once.',
        optionFeedback: {
          1: 'That is preorder (node, left, right): 5, 3, 8, 7. Inorder prints the left side before the node, so 3 comes first.',
          2: 'In the right subtree, 7 is the **left** child of 8. Inorder visits the left child before the node, so 7 is printed before 8, not after.',
          3: 'The second 3 was ignored because duplicates are not inserted. If you count it, the output would have two 3s.',
        },
      },
      {
        id: 'm9-trees-and-bsts-guided-1',
        kind: 'guided',
        title: 'Guided practice: build a BST and print it in order',
        prompt: 'Read `n` integers and insert each one into a binary search tree, ignoring duplicates. Then print the distinct values in sorted order on one line, separated by single spaces.\n\nThe `insert` function is written for you. Complete `inorder` so that it visits the left subtree, then the node value, then the right subtree. Stop when the node is `nullptr`.',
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

void inorder(const Node* node) {
    // TODO: left subtree, then the node value and a space, then right subtree.
    // Stop when node is nullptr.
    (void)node;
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
    inorder(root);
    std::cout << '\\n';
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

void inorder(const Node* node) {
    if (node == nullptr) return;
    inorder(node->left);
    std::cout << node->value << ' ';
    inorder(node->right);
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
    inorder(root);
    std::cout << '\\n';
    destroy(root);
    return 0;
}`,
        hints: [
          'Inorder means: everything in the left subtree, then the current node, then everything in the right subtree.',
          'Check `node == nullptr` first and return. Then call `inorder(node->left)`, print `node->value` with a space, and call `inorder(node->right)`.',
          'The base case is what stops the recursion at the leaves: a leaf has two `nullptr` children, and both recursive calls return immediately.',
          '```\ninorder(node):\n  if node == nullptr: return\n  inorder(node->left)\n  print node->value and a space\n  inorder(node->right)\n```',
        ],
        explanation: 'The BST rule places every smaller value in the left subtree and every bigger value in the right subtree. Inorder visits the left subtree first, then the node, then the right subtree, so the values come out in ascending order. That is why deleting duplicates during insertion gives sorted **unique** values for free.\n\nEach node is visited once, so the time is O(n) and the recursion stack is O(h) where h is the tree height: about log n when balanced, up to n for sorted input. `insert` uses the same recursion pattern: a `nullptr` child is where the new node belongs. The recursive `insert` also reuses the returned pointer, so the child link is updated without a separate `parent` pointer.\n\n`destroy` visits children before the node (postorder) so it never follows a pointer into freed memory. Forgetting to free the nodes leaks the whole tree.',
        tests: [
          { id: 't1', name: 'Example with duplicate', input: '5\n5 3 8 3 7\n', expectedOutput: '3 5 7 8' },
          { id: 't2', name: 'Duplicate root', input: '3\n2 1 2\n', expectedOutput: '1 2' },
          { id: 't3', name: 'Sorted input', input: '4\n1 3 2 4\n', expectedOutput: '1 2 3 4' },
          { id: 't4', name: 'Single value', input: '1\n42\n', expectedOutput: '42', hidden: true },
          { id: 't5', name: 'Repeated duplicates', input: '6\n10 5 15 12 5 12\n', expectedOutput: '5 10 12 15', hidden: true },
        ],
        xp: 20,
      },
      {
        id: 'm9-trees-and-bsts-challenge-1',
        kind: 'challenge',
        title: 'Challenge: BST height and leaf count',
        prompt: 'Read an integer `n` (`1 <= n <= 10000`) and then `n` integers. Insert them one by one into a binary search tree, ignoring duplicates. Print two numbers on one line separated by a space: the **height** of the tree (the number of edges on the longest path from the root to a leaf; a tree with one node has height 0) and the number of **leaves** (nodes with no children).\n\nBuild the tree with `insert` as in the guided practice. A node-based tree is expected; do not just sort the values. With sorted input the tree becomes a chain, so your functions must handle depth `n - 1`.\n\nFor example, inserting `5 3 8 3 7` gives a tree of height 2 (path 5 -> 8 -> 7) with two leaves, 3 and 7, so the output is `2 2`.',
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

    // TODO: compute the height (edges on the longest path down) and
    // the number of leaves (nodes with no children).
    int height = 0;
    int leaves = 0;

    std::cout << height << ' ' << leaves << '\\n';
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

int heightOf(const Node* node) {
    if (node == nullptr) return -1;
    int left = heightOf(node->left);
    int right = heightOf(node->right);
    return 1 + (left > right ? left : right);
}

int countLeaves(const Node* node) {
    if (node == nullptr) return 0;
    if (node->left == nullptr && node->right == nullptr) return 1;
    return countLeaves(node->left) + countLeaves(node->right);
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

    std::cout << heightOf(root) << ' ' << countLeaves(root) << '\\n';
    destroy(root);
    return 0;
}`,
        hints: [
          'Both answers follow the same recursive shape: solve for the left child, solve for the right child, combine.',
          'Height: an empty child has height -1, so a leaf gets `1 + max(-1, -1) = 0`. Leaves: an empty child contributes 0; a node with two empty children is one leaf; any other node returns the sum of its children.',
          'Do not count leaves by testing `left == nullptr || right == nullptr`: a node with one child is not a leaf. Both children must be `nullptr`.',
          '```\nheight(node):\n  if node is null: return -1\n  return 1 + max(height(left), height(right))\n\nleaves(node):\n  if node is null: return 0\n  if left is null and right is null: return 1\n  return leaves(left) + leaves(right)\n```',
        ],
        explanation: 'Height and leaf count are both computed by one recursive walk. For height, define an empty subtree as -1 edges so that a leaf comes out as 0, matching the definition in the question. For leaves, the base case counts nodes with no children; a node with exactly one child is not a leaf and returns the count from the child it does have. Both functions visit every node once: O(n) time and O(h) stack space for height h.\n\nInsertion uses the BST rule to pick left or right at each node. Equal values are ignored, so the same value never appears twice. The tree shape depends on the insertion order: a balanced tree has height about log n, while sorted input creates a chain of height n - 1. That is the worst case for a plain BST and the reason self-balancing trees exist. For `n = 10000` a chain still fits in the recursion stack and the worst-case insertion time O(n^2) is fast enough for the tests.\n\nThe solution compares the two child heights directly; `std::max` from `<algorithm>` works the same way if you prefer it and add the include.',
        tests: [
          { id: 't1', name: 'Example', input: '5\n5 3 8 3 7\n', expectedOutput: '2 2' },
          { id: 't2', name: 'Single node', input: '1\n9\n', expectedOutput: '0 1' },
          { id: 't3', name: 'Right chain of three', input: '4\n10 5 15 20\n', expectedOutput: '2 2', hidden: true },
          { id: 't4', name: 'Left-leaning chain', input: '5\n2 1 3 4 5\n', expectedOutput: '3 2', hidden: true },
          { id: 't5', name: 'Perfect tree', input: '7\n8 4 12 2 6 10 14\n', expectedOutput: '2 4', hidden: true },
          { id: 't6', name: 'Sorted chain', input: '1000\n' + Array.from({ length: 1000 }, (_, i) => i + 1).join(' ') + '\n', expectedOutput: '999 1', hidden: true },
        ],
        xp: 40,
      },
      {
        id: 'm9-trees-and-bsts-check-1',
        kind: 'check',
        title: 'Knowledge check',
        questions: [
          {
            id: 'm9-trees-and-bsts-q1',
            question: 'Which traversal of a binary search tree prints the values in sorted order?',
            options: ['Inorder: left subtree, node, right subtree.', 'Preorder: node, left subtree, right subtree.', 'Postorder: left subtree, right subtree, node.', 'Level order: level by level from the root.'],
            correctIndex: 0,
            explanation: 'Inorder visits everything smaller than the node first (the left subtree), then the node, then everything bigger (the right subtree). Applied at every node, that produces ascending order.',
            optionFeedback: {
              1: 'Preorder prints the node before its smaller left subtree, so the largest value can appear early. It is used to copy a tree, not to sort it.',
              2: 'Postorder prints children before the parent, which is useful for freeing nodes, but the values are not in sorted order.',
              3: 'Level order groups values by depth, not by size: a small value deep on the right can print after a large value at the root.',
            },
          },
          {
            id: 'm9-trees-and-bsts-q2',
            question: 'You insert 1, 2, 3, 4, 5 in that order into an empty binary search tree. What are the height (in edges) and the worst-case search time for a missing value bigger than 5?',
            options: ['Height 4; search is O(n).', 'Height 4; search is O(log n).', 'Height 2; search is O(log n).', 'Height 5; search is O(n).'],
            correctIndex: 0,
            explanation: 'Every new value is bigger than the previous one, so each becomes the right child of the last: a chain 1 -> 2 -> 3 -> 4 -> 5. There are 4 edges from root to leaf, so the height is 4, and a search follows all 5 nodes: O(n).',
            optionFeedback: {
              1: 'O(log n) needs a balanced tree. Sorted input makes a chain, and a search walks every node: O(n).',
              2: 'The height counts the 4 edges of the chain, not log2(5). Sorted insertion does not balance itself.',
              3: 'Height counts edges, not nodes: 5 nodes in a chain have 4 edges, so the height is 4.',
            },
          },
          {
            id: 'm9-trees-and-bsts-q3',
            question: 'What does a trie use to look up a word of length L?',
            options: ['It follows one child per character: O(L), independent of how many words are stored.', 'It compares the word with every stored word: O(number of words * L).', 'It hashes the whole word and jumps to one bucket: O(1).', 'It sorts all stored words first: O(number of words * L).'],
            correctIndex: 0,
            explanation: 'A trie stores one node per prefix character. Looking up a word walks from the root through one child per character, so the cost depends only on the length of the word, not on the number of words in the trie.',
            optionFeedback: {
              1: 'Comparing with every word is what a plain array or list of words does. The trie shares the common prefixes, so it never touches the other words.',
              2: 'Hashing is how a hash table works. A trie follows characters along the prefix, which is what makes prefix queries natural.',
              3: 'No sorting is needed. The characters of the word itself select the path through the trie.',
            },
          },
        ],
      },
    ],
  },

  /* ================================================================== */
  /* 9.5 Heaps and graphs                                               */
  /* ================================================================== */
  {
    id: 'm9-heaps-and-graphs',
    moduleId: 'm9',
    title: 'Heaps and graphs: priority and connections',
    subtitle: 'Priority queues on top of arrays, and graphs walked with BFS and DFS.',
    estimatedMinutes: 26,
    xp: 110,
    objectives: [
      'Use std::priority_queue as a max-heap and as a min-heap',
      'Explain heap push and pop cost O(log n) and top cost O(1)',
      'Represent a graph with an adjacency list',
      'Run BFS and DFS to find shortest unweighted distances and reachable vertices',
    ],
    concepts: ['heaps', 'graphs'],
    steps: [
      {
        id: 'm9-heaps-and-graphs-hook',
        kind: 'hook',
        title: 'The emergency room and the maze',
        body: 'In an emergency room, patients are not seen in arrival order: the most urgent case goes first. A plain queue is wrong. You need a structure that always hands out the most important item next: a **heap**, wrapped in `std::priority_queue`.\n\nA second question has a different shape: a map shows towns joined by roads. To find the shortest route in number of roads, you explore outward from the start, one ring at a time. Which container holds the next ring to visit?',
        question: 'If you always take the next town from the front of a line as you discover them, what order of exploration do you get?',
      },
      {
        id: 'm9-heaps-and-graphs-concept-1',
        kind: 'concept',
        title: 'A heap keeps the best item on top',
        body: 'A **binary heap** is a complete binary tree stored in an array. It follows one rule: every parent is greater than or equal to its children (for a max-heap). Nothing is sorted, but the largest value is always at the root, index 0.\n\n- `top()` is O(1).\n- `push(x)` places x at the end and swaps it upward until the heap rule holds: O(log n).\n- `pop()` moves the last item to the root, then swaps it down: O(log n).\n\n`std::priority_queue<int>` is a max-heap by default. For a min-heap, pass `std::greater<int>` as the comparator. The same structure solves top-k problems, scheduling by priority and merging sorted streams.',
        code: `#include <functional>
#include <iostream>
#include <queue>
#include <vector>

int main() {
    std::priority_queue<int> maxHeap;
    for (int x : {4, 9, 1, 9, 7}) {
        maxHeap.push(x);
    }
    std::cout << maxHeap.top() << '\\n';   // 9
    maxHeap.pop();
    std::cout << maxHeap.top() << '\\n';   // 9

    std::priority_queue<int, std::vector<int>, std::greater<int>> minHeap;
    for (int x : {4, 9, 1, 9, 7}) {
        minHeap.push(x);
    }
    std::cout << minHeap.top() << '\\n';   // 1
    return 0;
}`,
        caption: 'top() reads the best item without removing it. pop() removes it.',
        callout: {
          tone: 'insight',
          title: 'A heap is not sorted',
          body: 'Popping every element gives the items in sorted order, but the array itself is only heap-ordered: a parent beats its children, and siblings are in no particular order. Never read the underlying container to get the values in order.',
        },
      },
      {
        id: 'm9-heaps-and-graphs-concept-2',
        kind: 'concept',
        title: 'Graphs and adjacency lists',
        body: 'A graph has **vertices** (also called nodes) and **edges** that connect pairs of vertices. If edges can be walked both ways the graph is **undirected**; if they have a direction, **directed**. Edges can also carry a weight.\n\nThe usual representation is an **adjacency list**: for each vertex, a vector of its neighbours: `std::vector<std::vector<int>> adj(n)`. It uses O(n + m) memory for n vertices and m edges, and visits all neighbours of a vertex in O(degree) time.\n\nBreadth-first search (BFS) uses a `std::queue`. It visits vertices by increasing distance from the start, so on an unweighted graph the first time it reaches a vertex is the shortest path in edge count. Depth-first search (DFS) goes as far as it can along one road before backing up; use recursion or a `std::stack`.',
        code: `#include <iostream>
#include <queue>
#include <vector>

int main() {
    int n = 4;
    std::vector<std::vector<int>> adj(n);
    auto addEdge = [&](int u, int v) {
        adj[u].push_back(v);
        adj[v].push_back(u);   // undirected: add both directions
    };
    addEdge(0, 1);
    addEdge(1, 2);
    addEdge(0, 3);

    std::vector<int> dist(n, -1);   // -1 means not reached yet
    std::queue<int> q;
    dist[0] = 0;
    q.push(0);
    while (!q.empty()) {
        int u = q.front();
        q.pop();
        for (int v : adj[u]) {
            if (dist[v] == -1) {
                dist[v] = dist[u] + 1;
                q.push(v);
            }
        }
    }
    for (int d : dist) std::cout << d << ' ';
    std::cout << '\\n';   // 0 1 2 1
    return 0;
}`,
        caption: 'BFS from vertex 0: neighbours 1 and 3 are at distance 1, and 2 is reached through 1 at distance 2.',
        callout: {
          tone: 'tip',
          title: 'Mark a vertex before you push it',
          body: 'Set `dist[v]` (or `visited[v]`) when you enqueue v, not when you pop it. Otherwise several neighbours can enqueue the same vertex, and the queue grows with duplicates or the search loops forever on a cycle.',
        },
      },
      {
        id: 'm9-heaps-and-graphs-concept-3',
        kind: 'concept',
        title: 'Which structure for which job',
        body: 'The data structure should follow from the operation you need most:\n\n- **Most important item next**: heap (`priority_queue`).\n- **Shortest path by number of edges**: BFS with a queue, O(n + m).\n- **Reachability, connected components, cycle checks**: DFS or BFS, O(n + m).\n- **Look up by key**: hash table (average O(1)) or balanced tree (O(log n), sorted).\n- **Last action undone first**: stack.\n\nSaying this mapping out loud is often worth more than jumping straight to code in an interview.',
        callout: {
          tone: 'tip',
          title: 'BFS explores by rings',
          body: 'Because a queue serves the oldest vertex first, BFS finishes every vertex at distance d before it starts any vertex at distance d + 1. That is the whole reason it finds shortest paths in an unweighted graph.',
        },
      },
      {
        id: 'm9-heaps-and-graphs-demo-1',
        kind: 'demo',
        title: 'A heap lives in an array',
        body: 'The heap `9, 7, 8, 3, 5` is a max-heap: the root 9 is at index 0, its children 7 and 8 are at indexes 1 and 2, and 7 has children 3 and 5 at indexes 3 and 4. For index `i`, the children are `2i + 1` and `2i + 2`, and the parent is `(i - 1) / 2`. Push a value and pop one to see the size change.',
        demo: { widget: 'vectorOps', initial: [9, 7, 8, 3, 5] },
      },
      {
        id: 'm9-heaps-and-graphs-predict-1',
        kind: 'predict',
        title: 'Predict what is printed',
        prompt: 'This priority queue is a **min-heap** because of `std::greater<int>`. What does the program print?',
        code: `#include <functional>
#include <iostream>
#include <queue>
#include <vector>

int main() {
    std::priority_queue<int, std::vector<int>, std::greater<int>> pq;
    pq.push(5);
    pq.push(2);
    pq.push(8);
    pq.pop();
    pq.push(1);
    while (!pq.empty()) {
        std::cout << pq.top() << ' ';
        pq.pop();
    }
    std::cout << '\\n';
    return 0;
}`,
        options: ['1 5 8', '8 5 1', '2 5 8', '1 2 5'],
        correctIndex: 0,
        explanation: 'A min-heap always has the smallest value on top. After pushing 5, 2 and 8 the top is 2. `pop()` removes it, leaving 5 and 8. `push(1)` puts 1 on top. Popping prints 1, then 5, then 8.',
        optionFeedback: {
          1: 'That is the order of a max-heap. `std::greater<int>` makes the smallest value come out first.',
          2: '`pop()` removed the smallest value, 2, before 1 was pushed. The final three values are 1, 5 and 8.',
          3: 'The 2 was popped before 1 arrived, so 2 is no longer in the queue. The min-heap prints 1, 5, 8.',
        },
      },
      {
        id: 'm9-heaps-and-graphs-guided-1',
        kind: 'guided',
        title: 'Guided practice: shortest distances from a start vertex',
        prompt: 'Read `n` (`1 <= n <= 1000`), `m` (`0 <= m <= 5000`) and a start vertex `s` (0-based). Then read `m` lines, each with two vertices `u v` that describe an undirected edge. Print the distance in edges from `s` to each vertex `0 .. n - 1` on one line, separated by spaces, or `-1` when a vertex is unreachable. A vertex has distance 0 from itself.\n\nComplete the BFS loop. Set `dist[v]` when you push v, not when you pop it.',
        starterCode: `#include <iostream>
#include <queue>
#include <vector>

int main() {
    int n = 0, m = 0, s = 0;
    std::cin >> n >> m >> s;
    std::vector<std::vector<int>> adj(n);
    for (int i = 0; i < m; ++i) {
        int u = 0, v = 0;
        std::cin >> u >> v;
        adj[u].push_back(v);
        adj[v].push_back(u);
    }

    std::vector<int> dist(n, -1);
    std::queue<int> q;
    dist[s] = 0;
    q.push(s);

    // TODO: while the queue is not empty, pop a vertex u and for every
    // neighbour v with dist[v] == -1 set dist[v] = dist[u] + 1 and push v.

    for (int i = 0; i < n; ++i) {
        if (i > 0) std::cout << ' ';
        std::cout << dist[i];
    }
    std::cout << '\\n';
    return 0;
}`,
        solution: `#include <iostream>
#include <queue>
#include <vector>

int main() {
    int n = 0, m = 0, s = 0;
    std::cin >> n >> m >> s;
    std::vector<std::vector<int>> adj(n);
    for (int i = 0; i < m; ++i) {
        int u = 0, v = 0;
        std::cin >> u >> v;
        adj[u].push_back(v);
        adj[v].push_back(u);
    }

    std::vector<int> dist(n, -1);
    std::queue<int> q;
    dist[s] = 0;
    q.push(s);

    while (!q.empty()) {
        int u = q.front();
        q.pop();
        for (int v : adj[u]) {
            if (dist[v] == -1) {
                dist[v] = dist[u] + 1;
                q.push(v);
            }
        }
    }

    for (int i = 0; i < n; ++i) {
        if (i > 0) std::cout << ' ';
        std::cout << dist[i];
    }
    std::cout << '\\n';
    return 0;
}`,
        hints: [
          'A queue holds the vertices you have reached but not yet processed. Start with `s` in the queue and `dist[s] = 0`.',
          'Pop the front vertex `u`. For each neighbour `v`, if `dist[v]` is still `-1` then `v` has not been reached yet: set `dist[v] = dist[u] + 1` and push `v`.',
          'Vertices already marked keep the distance found first. Because the queue is FIFO that first distance is the shortest one.',
          '```\nwhile q is not empty:\n  u = front; pop\n  for v in adj[u]:\n    if dist[v] == -1:\n      dist[v] = dist[u] + 1\n      push v\n```',
        ],
        explanation: 'BFS explores the graph in rings: the start vertex first (distance 0), then all its neighbours (distance 1), then their unseen neighbours (distance 2), and so on. A queue guarantees this order because it always takes out the oldest discovered vertex. The first time a vertex is reached is therefore by a path with the fewest edges.\n\nSetting `dist[v]` when the vertex is **pushed** is essential. If you only set it when the vertex is popped, the same vertex can be pushed by several neighbours and the distances or work can be wrong.\n\nEvery vertex enters the queue once and every edge is inspected once in each direction, so the time is O(n + m) and the space is O(n + m) for the adjacency list. Disconnected vertices keep distance `-1`.',
        tests: [
          { id: 't1', name: 'Example', input: '4 3 0\n0 1\n1 2\n0 3\n', expectedOutput: '0 1 2 1' },
          { id: 't2', name: 'No edges', input: '3 0 1\n', expectedOutput: '-1 0 -1' },
          { id: 't3', name: 'Disconnected vertex', input: '5 3 2\n2 4\n4 1\n1 0\n', expectedOutput: '3 2 0 -1 1', hidden: true },
          { id: 't4', name: 'Two vertices', input: '2 1 0\n0 1\n', expectedOutput: '0 1', hidden: true },
          { id: 't5', name: 'Cycle with shortcut', input: '6 6 0\n0 1\n1 2\n2 3\n3 4\n4 5\n5 0\n', expectedOutput: '0 1 2 3 2 1', hidden: true },
        ],
        xp: 20,
      },
      {
        id: 'm9-heaps-and-graphs-challenge-1',
        kind: 'challenge',
        title: 'Challenge: count connected components',
        prompt: 'Read `n` (`1 <= n <= 100000`) and `m` (`0 <= m <= 200000`). Then read `m` lines with two vertices `u v` (0-based) describing an undirected edge. Print the number of **connected components**: the number of groups of vertices where every vertex in a group can reach every other vertex through edges.\n\nUse an adjacency list and run a BFS from each vertex you have not visited yet. Each new start discovers one whole component, so the number of starts is the answer. With `n = 100000`, use an iterative BFS with a `std::queue` instead of deep recursion.\n\nFor example, `4 2` with edges `0 1` and `2 3` has two components: `{0, 1}` and `{2, 3}`.',
        starterCode: `#include <iostream>
#include <queue>
#include <vector>

int main() {
    std::ios::sync_with_stdio(false);
    std::cin.tie(nullptr);

    int n = 0, m = 0;
    std::cin >> n >> m;
    std::vector<std::vector<int>> adj(n);
    for (int i = 0; i < m; ++i) {
        int u = 0, v = 0;
        std::cin >> u >> v;
        adj[u].push_back(v);
        adj[v].push_back(u);
    }

    // TODO: for every vertex that is not visited yet, increase the
    // component count and run a BFS from it.
    int components = 0;

    std::cout << components << '\\n';
    return 0;
}`,
        solution: `#include <iostream>
#include <queue>
#include <vector>

int main() {
    std::ios::sync_with_stdio(false);
    std::cin.tie(nullptr);

    int n = 0, m = 0;
    std::cin >> n >> m;
    std::vector<std::vector<int>> adj(n);
    for (int i = 0; i < m; ++i) {
        int u = 0, v = 0;
        std::cin >> u >> v;
        adj[u].push_back(v);
        adj[v].push_back(u);
    }

    std::vector<char> visited(n, 0);
    int components = 0;
    for (int start = 0; start < n; ++start) {
        if (visited[start]) continue;
        ++components;
        std::queue<int> q;
        visited[start] = 1;
        q.push(start);
        while (!q.empty()) {
            int u = q.front();
            q.pop();
            for (int v : adj[u]) {
                if (!visited[v]) {
                    visited[v] = 1;
                    q.push(v);
                }
            }
        }
    }

    std::cout << components << '\\n';
    return 0;
}`,
        hints: [
          'Two vertices belong to the same component when a path of edges connects them. One BFS from a vertex marks every vertex in its component.',
          'Loop over all vertices from 0 to n - 1. When you find one that is not marked, that is a new component: count it, then BFS from it and mark everything you reach.',
          'Keep a `std::vector<char> visited(n, 0)`. Mark a vertex when you push it, and check `!visited[v]` before pushing a neighbour.',
          '```\nvisited = array of n false\ncomponents = 0\nfor start in 0..n-1:\n  if visited[start]: continue\n  components++\n  q = queue with start; visited[start] = true\n  while q not empty:\n    u = pop; for v in adj[u]: if not visited[v]: visited[v] = true; push v\n```',
        ],
        explanation: 'A connected component is a maximal set of vertices that can reach each other. One BFS from any vertex in a component marks exactly that component, because the search follows every edge out of every visited vertex. The outer loop over all vertices therefore starts a new BFS once per component, so counting the starts counts the components.\n\nEach vertex is pushed and popped once, and each edge is inspected twice (once from each end), so the time is O(n + m) and the space is O(n + m) for the adjacency list plus O(n) for `visited` and the queue. At the limits (`n = 100000`, `m = 200000`) an iterative BFS with a queue is safe, while a recursive DFS on a long path could overflow the call stack. `sync_with_stdio(false)` and `cin.tie(nullptr)` keep input fast for 200000 edges.\n\nAn alternative is a disjoint-set (union-find) structure: unite the two ends of every edge, then count distinct roots. It also runs in near O(n + m) time and is a good approach to mention, especially when edges arrive one at a time and connectivity must be answered between them.',
        tests: [
          { id: 't1', name: 'Example', input: '4 2\n0 1\n2 3\n', expectedOutput: '2' },
          { id: 't2', name: 'No edges', input: '5 0\n', expectedOutput: '5' },
          { id: 't3', name: 'Mixed sizes', input: '6 3\n0 2\n2 4\n1 3\n', expectedOutput: '3', hidden: true },
          { id: 't4', name: 'Single vertex', input: '1 0\n', expectedOutput: '1', hidden: true },
          { id: 't5', name: 'One long path', input: '6 5\n0 1\n1 2\n2 3\n3 4\n4 5\n', expectedOutput: '1', hidden: true },
          { id: 't6', name: 'Cycle plus isolated vertices', input: '5 4\n0 1\n1 2\n2 0\n3 4\n', expectedOutput: '2', hidden: true },
        ],
        xp: 40,
      },
      {
        id: 'm9-heaps-and-graphs-check-1',
        kind: 'check',
        title: 'Knowledge check',
        questions: [
          {
            id: 'm9-heaps-and-graphs-q1',
            question: 'In a max-heap, what is the cost of reading the largest element and of pushing a new element?',
            options: ['top is O(1); push is O(log n).', 'Both are O(1).', 'top is O(log n); push is O(log n).', 'top is O(1); push is O(n).'],
            correctIndex: 0,
            explanation: 'The largest element is always at the root, so `top()` reads index 0 in constant time. `push` adds the item at the end and swaps it upward along the tree, at most the height of the tree: O(log n).',
            optionFeedback: {
              1: '`push` does not stay O(1) in the worst case: on a large heap it can swap up through log n levels.',
              2: '`top()` needs no search at all: the heap rule guarantees the largest value is at the root, index 0.',
              3: 'A push swaps the new element upward with its parent, which is logarithmic in the number of elements, not linear.',
            },
          },
          {
            id: 'm9-heaps-and-graphs-q2',
            question: 'What does a BFS with a queue give on an unweighted graph?',
            options: ['The shortest path in number of edges from the start to every reachable vertex.', 'The shortest path weighted by edge costs.', 'The vertices in alphabetical order.', 'Only the vertices directly connected to the start.'],
            correctIndex: 0,
            explanation: 'BFS visits vertices in increasing distance from the start, so the first time a vertex is reached is along a path with the fewest edges. Weighted shortest paths need a different algorithm such as Dijkstra.',
            optionFeedback: {
              1: 'Weighted shortest paths need Dijkstra (a priority queue). Plain BFS treats every edge as the same cost of 1.',
              2: 'BFS order depends on the graph edges and the adjacency order, not on labels. Nothing is sorted by name.',
              3: 'BFS continues past the neighbours and explores the whole reachable part of the graph, ring by ring.',
            },
          },
          {
            id: 'm9-heaps-and-graphs-q3',
            question: 'Why mark a vertex as visited when you enqueue it, rather than when you take it out of the queue?',
            options: ['Otherwise a vertex with several neighbours can be enqueued more than once, which wastes work and can loop forever on a cycle.', 'Because `pop` is slower than `push`.', 'Because the queue keeps vertices sorted by value.', 'It makes no difference as long as the graph has no cycles.'],
            correctIndex: 0,
            explanation: 'Marking on enqueue ensures each vertex enters the queue at most once. Marking only on pop lets two vertices seen before the first is popped both push the same neighbour, so it appears multiple times and cycles can be revisited indefinitely.',
            optionFeedback: {
              1: 'Speed of push versus pop is not the issue. The issue is correctness and repeated work.',
              2: 'A queue is first-in-first-out; it is not sorted, and visited flags have nothing to do with ordering.',
              3: 'It matters most precisely when there are cycles: without marking on enqueue, the search can circle a cycle forever.',
            },
          },
        ],
      },
    ],
  },
];
