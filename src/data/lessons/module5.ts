import type { Lesson } from '../../types';

/**
 * Module 5: Pointers and Memory Management.
 * Prerequisites: Modules 1–4 (types, loops, functions, references, collections).
 */
export const module5Lessons: Lesson[] = [
  /* ================================================================== */
  /* 5.1 Stack, heap and object lifetimes                               */
  /* ================================================================== */
  {
    id: 'm5-memory-model',
    moduleId: 'm5',
    title: 'Stack, heap and object lifetimes',
    subtitle: 'Where variables live, how long they exist, and why local addresses do not escape.',
    estimatedMinutes: 22,
    xp: 100,
    objectives: [
      'Explain the difference between automatic (stack) storage and dynamic (heap) storage',
      'Distinguish scope from lifetime, including the lifetime of a static local',
      'Explain why returning the address of a local variable is undefined behaviour',
      'Predict the order in which objects are created and destroyed in nested blocks',
    ],
    concepts: ['memory-model', 'scope'],
    steps: [
      {
        id: 'm5-memory-model-hook',
        kind: 'hook',
        title: 'Where does a variable live?',
        body: 'You declare `int x = 5;` inside a function and it just works. Where is that `5` actually stored? Why does an `int` declared inside a loop block disappear when the block ends, while an object created with `new` keeps existing until you say otherwise?\n\nEvery variable has two separate properties: a place where it lives, and a time when it exists. Keeping those two ideas apart is the key to understanding pointers, bugs and memory leaks.',
        question: 'What do you think the difference is between a local variable and an object created with `new`?',
      },
      {
        id: 'm5-memory-model-concept-1',
        kind: 'concept',
        title: 'The stack holds local variables; the heap holds dynamic objects',
        body: 'Automatic variables (the ones you declare inside a function or block) live on the **stack**. Each function call adds a frame that holds its parameters and locals; returning removes the frame. Stack storage is fast and needs no manual cleanup.\n\nObjects created with `new` live on the **heap** (the free store). They are not tied to a function call. They exist until you release them with `delete`, or until an owning object such as `std::vector` or `std::unique_ptr` releases them.',
        code: `#include <iostream>
#include <memory>

void onStack() {
    int local = 5;              // stack: freed when onStack returns
    std::cout << local << '\\n';
}

int main() {
    auto onHeap = std::make_unique<int>(5);   // heap: owned by a smart pointer
    std::cout << *onHeap << '\\n';
    return 0;                   // onHeap's destructor deletes the int
}`,
        caption: 'Both values are 5, but they live in different places and end at different times.',
        callout: {
          tone: 'tip',
          title: 'The stack is a real, limited region',
          body: 'Each active function call gets one stack frame. Deep recursion or very large local arrays can use up the stack and crash the program; big data belongs on the heap (often inside a `std::vector`).',
        },
      },
      {
        id: 'm5-memory-model-concept-2',
        kind: 'concept',
        title: 'Scope is where a name is visible; lifetime is when the object exists',
        body: 'An automatic object is created when its declaration runs, and destroyed when control leaves its block, in the reverse order of creation. Its **scope** is the part of the program where its name can be used. The two are related but not the same: a `static` local has block scope but lives until the program ends.\n\nIn the code below, `y` exists only inside the inner braces. The assignment `x = x + y` is fine; using `y` after the closing brace would not compile.',
        code: `#include <iostream>

int main() {
    int x = 1;
    {
        int y = 2;      // y is created here
        x = x + y;
    }                   // y's lifetime ends here
    std::cout << x << '\\n';   // 3
    return 0;
}`,
        callout: {
          tone: 'insight',
          title: 'The static exception',
          body: 'A local declared `static` is created the first time its declaration runs and destroyed when the program ends. Its name is still visible only inside its block.',
        },
      },
      {
        id: 'm5-memory-model-concept-3',
        kind: 'concept',
        title: 'Never return the address of a local variable',
        body: 'A local variable is destroyed when its function returns. A pointer to it then points at an object that no longer exists: a **dangling pointer**. Using it is undefined behaviour: the program may print old data, print garbage, crash, or appear to work.\n\nReturn a value by copy or move instead, or use an object whose lifetime outlives the call, such as a `std::vector` or a smart pointer.',
        code: `int* broken() {
    int value = 42;
    return &value;      // dangling: value is gone after the return
}

int fixed() {
    return 42;          // return the value, not its address
}`,
        callout: {
          tone: 'warning',
          title: 'Undefined behaviour is not a promise of a crash',
          body: 'A dangling pointer can seem to work today and fail after a small change or a different compiler setting. Treat any use-after-lifetime as a bug even when the output looks right.',
        },
      },
      {
        id: 'm5-memory-model-demo-1',
        kind: 'demo',
        title: 'Watch a stack frame in memory',
        body: 'Step through the basic scenario and notice where each variable lives. When the function returns, its frame is removed and every local in it disappears. Use the tabs to switch between scenarios.',
        demo: { widget: 'memory', scenario: 'basic' },
      },
      {
        id: 'm5-memory-model-predict-1',
        kind: 'predict',
        title: 'Predict the output',
        prompt: 'What does this program print?',
        code: `#include <iostream>

int next() {
    static int count = 0;
    return ++count;
}

int main() {
    std::cout << next() << next() << next() << '\\n';
    return 0;
}`,
        options: ['123', '111', '012', '333'],
        correctIndex: 0,
        explanation: '`count` is a `static` local, so it is created and initialised to `0` only once, the first time `next` runs. Each call increments the same object and returns the new value: `1`, then `2`, then `3`. The output is `123`.',
        optionFeedback: {
          1: 'You treated `count` like an ordinary local that is recreated on every call. The keyword `static` makes it keep its value between calls and be initialised only once.',
          2: 'That would be the output of `return count++;` (post-increment returns the old value). The code uses `++count`, which increments first and returns `1` on the first call.',
          3: 'A `static` local is not reset per call, and it starts at `0` only once. Three calls give `1`, `2` and `3`.',
        },
      },
      {
        id: 'm5-memory-model-guided-1',
        kind: 'guided',
        title: 'Guided practice: a counter that remembers',
        prompt: '`nextId` should hand out `1`, `2`, `3`, ... (a new number on every call). Right now it returns `1` every time because the counter is recreated on each call. Change one thing in `nextId` so the counter survives between calls. Do not change `main`.\n\nInput: one integer `n`.\nOutput: the first `n` ids on one line, separated by single spaces.',
        starterCode: `#include <iostream>

int nextId() {
    int id = 0;      // TODO: keep this value alive between calls
    return ++id;
}

int main() {
    int n = 0;
    std::cin >> n;
    for (int i = 0; i < n; ++i) {
        if (i > 0) {
            std::cout << ' ';
        }
        std::cout << nextId();
    }
    std::cout << '\\n';
    return 0;
}`,
        solution: `#include <iostream>

int nextId() {
    static int id = 0;
    return ++id;
}

int main() {
    int n = 0;
    std::cin >> n;
    for (int i = 0; i < n; ++i) {
        if (i > 0) {
            std::cout << ' ';
        }
        std::cout << nextId();
    }
    std::cout << '\\n';
    return 0;
}`,
        hints: [
          'A normal local variable is created again on every call. Which keyword makes a local keep its value between calls?',
          'Add `static` to the declaration of `id`. You do not need to change anything else.',
          '1. Mark `id` as `static int id = 0;`. 2. Leave `return ++id;` as it is. 3. Call the function as before.',
          '```\nint nextId() {\n    static int id = 0;\n    return ++id;\n}\n```',
        ],
        explanation: 'A `static` local is created once, the first time its declaration is reached, and lives until the program ends. Every call of `nextId` shares the same `id`, so the function behaves like a counter.\n\nWithout `static`, each call builds a fresh `id = 0` in a new stack frame, increments it to `1`, and returns it. The frame is removed on return, so the next call starts from zero again.',
        tests: [
          { id: 't1', name: 'Example', input: '3\n', expectedOutput: '1 2 3' },
          { id: 't2', name: 'Single id', input: '1\n', expectedOutput: '1' },
          { id: 't3', name: 'Five ids', input: '5\n', expectedOutput: '1 2 3 4 5', hidden: true },
          { id: 't4', name: 'Eight ids', input: '8\n', expectedOutput: '1 2 3 4 5 6 7 8', hidden: true },
        ],
        xp: 20,
      },
      {
        id: 'm5-memory-model-challenge-1',
        kind: 'challenge',
        title: 'Challenge: running total',
        prompt: 'Read `n`, then `n` integers. Write a function `int addToTotal(int value)` that keeps one running total between calls, adds `value` to it and returns the new total. After each number, print the total so far on its own line.\n\nFor example, input `3` followed by `5 10 -4` prints `5`, `15`, `11`.',
        starterCode: `#include <iostream>

int addToTotal(int value) {
    // TODO: keep a running total between calls and return the new total.
    return value;
}

int main() {
    int n = 0;
    std::cin >> n;
    for (int i = 0; i < n; ++i) {
        int value = 0;
        std::cin >> value;
        std::cout << addToTotal(value) << '\\n';
    }
    return 0;
}`,
        solution: `#include <iostream>

int addToTotal(int value) {
    static int total = 0;
    total += value;
    return total;
}

int main() {
    int n = 0;
    std::cin >> n;
    for (int i = 0; i < n; ++i) {
        int value = 0;
        std::cin >> value;
        std::cout << addToTotal(value) << '\\n';
    }
    return 0;
}`,
        hints: [
          'The total must outlive each call of `addToTotal`. What kind of local keeps its value between calls?',
          'Declare a `static int total = 0;` inside the function, add `value` to it, and return it.',
          '1. Inside `addToTotal`, declare `static int total = 0;`. 2. Add `value` to `total`. 3. Return `total`.',
          '```\nint addToTotal(int value) {\n    static int total = 0;\n    total += value;\n    return total;\n}\n```',
        ],
        explanation: 'The `static` local `total` is created once and keeps its value for the whole run of the program. Each call adds its argument to the same object, so the function returns the cumulative sum.\n\nUsing a global variable would also work, but it would be visible everywhere and could be changed by any code. A `static` local limits the name to the function while still giving it a lifetime longer than one call.',
        tests: [
          { id: 't1', name: 'Example', input: '3\n5 10 -4\n', expectedOutput: '5\n15\n11' },
          { id: 't2', name: 'Single value', input: '1\n-7\n', expectedOutput: '-7' },
          { id: 't3', name: 'Increasing totals', input: '4\n100 200 300 400\n', expectedOutput: '100\n300\n600\n1000', hidden: true },
          { id: 't4', name: 'All negative', input: '5\n-1 -2 -3 -4 -5\n', expectedOutput: '-1\n-3\n-6\n-10\n-15', hidden: true },
        ],
        xp: 40,
      },
      {
        id: 'm5-memory-model-check-1',
        kind: 'check',
        title: 'Knowledge check',
        questions: [
          {
            id: 'm5-memory-model-q1',
            question: 'Which objects are destroyed automatically when a function returns?',
            options: [
              'The automatic local variables of that function',
              'Every heap object the program created so far',
              'All `static` locals declared in the function',
              'Only the objects that were passed as parameters by reference',
            ],
            correctIndex: 0,
            explanation: 'Returning removes the function\u2019s stack frame, which destroys its automatic locals in reverse order of creation. Heap objects are not tied to the frame, and `static` locals live until the program ends.',
            optionFeedback: {
              1: 'Heap objects live until they are deleted or their owner is destroyed. A function return does not free them, which is exactly why leaks happen with raw `new`.',
              2: 'A `static` local is created once and destroyed when the program ends, even though its name is only visible inside the function.',
              3: 'Passing by reference does not change the lifetime of the caller\u2019s object. It is the function\u2019s own automatic locals that are destroyed.',
            },
          },
          {
            id: 'm5-memory-model-q2',
            question: 'What is the main problem with this function?',
            code: `int* makeValue() {
    int x = 10;
    return &x;
}`,
            options: [
              '`x` is destroyed when the function returns, so the returned pointer is dangling.',
              'The pointer must be set to `nullptr` before returning it.',
              '`&x` gives the value of `x` instead of its address, so it will not compile.',
              'Nothing is wrong: `x` is copied to the heap automatically.',
            ],
            correctIndex: 0,
            explanation: '`x` is an automatic local. Its lifetime ends when `makeValue` returns, so the address it returns points at an object that no longer exists. Reading or writing through that pointer is undefined behaviour.',
            optionFeedback: {
              1: 'Setting the result to `nullptr` would only change the symptom to a null pointer. The real problem is that the object the pointer refers to has ended.',
              2: '`&x` is the address of `x`, and the code does compile. The bug appears at run time when the caller uses the dangling pointer.',
              3: 'C++ does not copy locals to the heap. Returning `x` by value (return type `int`) would copy the value safely.',
            },
          },
          {
            id: 'm5-memory-model-q3',
            question: 'How many times is `static int count = 0;` inside a function initialised if the function is called ten times?',
            options: [
              'Once, when its declaration first runs',
              'Ten times, once per call',
              'Never: `static` locals start with an unpredictable value',
              'Once per loop inside the function',
            ],
            correctIndex: 0,
            explanation: 'A `static` local with an initialiser is initialised exactly once, before its declaration runs for the first time. After that, every call uses the same object with whatever value it holds.',
            optionFeedback: {
              1: 'If it were re-initialised on every call, the function could not remember anything. The keyword `static` gives the object a single, permanent instance.',
              2: 'A `static` local with no initialiser is zero-initialised. Here the initialiser `0` is applied once, before the first call completes its declaration.',
              3: 'Loops do not re-create a `static` local. The initialisation happens once for the whole program, not once per iteration.',
            },
          },
        ],
      },
    ],
  },

  /* ================================================================== */
  /* 5.2 Pointers                                                       */
  /* ================================================================== */
  {
    id: 'm5-pointers',
    moduleId: 'm5',
    title: 'Pointers: addresses you can store',
    subtitle: 'Take an address, follow it, move it through an array, and keep it safe.',
    estimatedMinutes: 24,
    xp: 100,
    objectives: [
      'Take the address of an object with & and read or write through a pointer with *',
      'Explain what nullptr means and why dereferencing it is undefined behaviour',
      'Use pointer arithmetic to walk a half-open range of array elements',
      'Tell the difference between a pointer to const, a const pointer and a const pointer to const',
    ],
    concepts: ['pointers', 'memory-model'],
    steps: [
      {
        id: 'm5-pointers-hook',
        kind: 'hook',
        title: 'A value that is an address',
        body: 'A variable has a name, a type, a value, and an address. A pointer is simply a variable whose value is the address of another object. Once you can store an address, you can pass a caller\u2019s object to a function, walk through an array, or link one object to another.\n\nThat power comes with a rule: a pointer is only as good as the object it points at.',
        question: 'If a pointer holds an address, which operator gives you the address of a variable, and which operator follows a pointer to reach the object?',
      },
      {
        id: 'm5-pointers-concept-1',
        kind: 'concept',
        title: '& gives an address; * follows it',
        body: 'Write `&x` to get the address of `x`, and store it in a pointer: `int* p = &x;`. Write `*p` to reach the object `p` points at. Reading `*p` gives the value of `x`; writing `*p = 42` changes `x` itself.\n\nA pointer that points at no object should hold `nullptr`. Always initialise pointers, and only write `*p` while `p` points at a live object.',
        code: `#include <iostream>

int main() {
    int x = 10;
    int* p = &x;        // p holds the address of x
    *p = 42;            // write through p: x becomes 42
    std::cout << x << ' ' << *p << '\\n';   // 42 42

    int* nothing = nullptr;   // points at no object
    if (nothing != nullptr) {
        std::cout << *nothing << '\\n';     // never runs
    }
    return 0;
}`,
        caption: '`p` and `*p` are two ways to reach the same `int`: `p` is the address, `*p` is the object.',
        callout: {
          tone: 'warning',
          title: 'Dereference only valid pointers',
          body: '`*p` is legal only while `p` points at a live object. Dereferencing `nullptr`, an uninitialised pointer, or a pointer to an object that has ended is undefined behaviour.',
        },
      },
      {
        id: 'm5-pointers-concept-2',
        kind: 'concept',
        title: 'Pointer arithmetic moves in elements, not bytes',
        body: 'An array name converts to a pointer to its first element. Adding an integer to a pointer moves it by that many **elements**: for an `int*`, `p + 1` steps forward by `sizeof(int)` bytes. So `*(p + i)` is the same as `p[i]`.\n\nPrograms often describe a range with two pointers: `first` at the first element to include, and `last` one past the final element. The range `[first, last)` is empty when `first == last`. You may compute the one-past-the-end pointer, but you must never dereference it.',
        code: `#include <iostream>

int main() {
    int a[4] = {10, 20, 30, 40};
    int* first = a;            // the array name converts to a pointer to a[0]
    int* last = a + 4;         // one past the final element

    for (int* p = first; p != last; ++p) {
        std::cout << *p << ' ';
    }
    std::cout << '\\n';              // 10 20 30 40
    std::cout << *(a + 2) << '\\n';   // 30, same as a[2]
    return 0;
}`,
        caption: 'A half-open range `[first, last)` works the same way for every traversal: start at `first`, stop at `last`.',
      },
      {
        id: 'm5-pointers-concept-3',
        kind: 'concept',
        title: 'Pointer to const, const pointer, or both',
        body: 'Read a pointer declaration from right to left. `const int* p` is a **pointer to const int**: you cannot write through `p`, but you can make `p` point elsewhere. `int* const q` is a **const pointer**: `q` always points at the same object, but you can change that object through it.\n\nUse `const int*` for a pointer that only reads, so the compiler enforces your intent.',
        code: `int main() {
    int x = 1;
    int y = 2;

    const int* p = &x;   // pointer to const int
    p = &y;              // ok: p can point somewhere else
    // *p = 5;           // error: *p is const

    int* const q = &x;   // const pointer
    *q = 5;              // ok: x is not const
    // q = &y;           // error: q is const

    const int* const r = &x;   // neither the pointer nor the value can change
    return 0;
}`,
        callout: {
          tone: 'tip',
          title: 'Make read-only pointers const',
          body: 'A function that only reads through a pointer should take `const T*`. Callers can then pass `const` objects too, and the compiler stops accidental writes.',
        },
      },
      {
        id: 'm5-pointers-demo-1',
        kind: 'demo',
        title: 'Arrays, addresses and offsets',
        body: 'Click the array cells. Each element sits next to the next one in memory, so adding 1 to a pointer moves to the following cell. Try moving past the end to see why the one-past-the-end pointer must not be dereferenced.',
        demo: { widget: 'memory', scenario: 'array' },
      },
      {
        id: 'm5-pointers-predict-1',
        kind: 'predict',
        title: 'Predict the output',
        prompt: 'What does this program print?',
        code: `#include <iostream>

int main() {
    int a[5] = {2, 4, 6, 8, 10};
    int* p = a + 3;
    std::cout << *p << ' ' << *(p - 2) << ' ' << p[-3] << '\\n';
    return 0;
}`,
        options: ['8 4 2', '8 6 2', '6 4 2', '8 4 10'],
        correctIndex: 0,
        explanation: '`p = a + 3` points at `a[3]`, which is `8`. Moving back 2 steps gives `a[1]`, which is `4`. The index `-3` means `*(p - 3)`, which is `a[0]`, which is `2`. The output is `8 4 2`.',
        optionFeedback: {
          1: 'You subtracted 1 instead of 2: `p - 2` lands on `a[1]` (value `4`), not on `a[2]` (value `6`). Pointer arithmetic counts whole elements.',
          2: 'You may have started `p` at `a + 2`. The code says `a + 3`, so `p` points at `a[3]`, value `8`.',
          3: 'A negative index counts backwards from `p`: `p[-3]` is `*(p - 3)`, which is `a[0]`, value `2`. It does not wrap around to the end of the array.',
        },
      },
      {
        id: 'm5-pointers-guided-1',
        kind: 'guided',
        title: 'Guided practice: sum a pointer range',
        prompt: 'Complete `sumRange`. It receives two pointers that mark a half-open range `[begin, end)`: `begin` points at the first element to include and `end` points one past the last element to include. Return the sum of the elements in that range.\n\n`main` reads `n` and `n` integers into a vector, calls `sumRange(v.data(), v.data() + n)` and prints the result. Do not change `main`.',
        starterCode: `#include <iostream>
#include <vector>

int sumRange(const int* begin, const int* end) {
    // TODO: walk from begin to end with a pointer and add up *p.
    return 0;
}

int main() {
    int n = 0;
    std::cin >> n;
    std::vector<int> values(n);
    for (int i = 0; i < n; ++i) {
        std::cin >> values[i];
    }
    std::cout << sumRange(values.data(), values.data() + n) << '\\n';
    return 0;
}`,
        solution: `#include <iostream>
#include <vector>

int sumRange(const int* begin, const int* end) {
    int total = 0;
    for (const int* p = begin; p != end; ++p) {
        total += *p;
    }
    return total;
}

int main() {
    int n = 0;
    std::cin >> n;
    std::vector<int> values(n);
    for (int i = 0; i < n; ++i) {
        std::cin >> values[i];
    }
    std::cout << sumRange(values.data(), values.data() + n) << '\\n';
    return 0;
}`,
        hints: [
          'Start a pointer at `begin`. Keep going while it has not reached `end`. What should happen to the pointer after each element?',
          'Use a `for` loop with a `const int* p = begin`, compare `p != end`, and advance with `++p`. Add `*p` to a running total.',
          '1. Create `int total = 0;`. 2. Loop `p` from `begin` while `p != end`, adding `*p` to `total`. 3. Return `total`.',
          '```\nint total = 0;\nfor (const int* p = begin; p != end; ++p) {\n    total += *p;\n}\nreturn total;\n```',
        ],
        explanation: 'Because the range is half-open, the loop condition is simply `p != end`: `end` points one past the last element, so the loop stops just after visiting every element. Starting with `total = 0` also handles an empty range correctly.\n\nThe parameter type `const int*` means the function promises not to modify the caller\u2019s data, and it can accept pointers to `const` arrays as well.',
        tests: [
          { id: 't1', name: 'Example', input: '4\n1 2 3 4\n', expectedOutput: '10' },
          { id: 't2', name: 'Negative and positive', input: '3\n-5 5 2\n', expectedOutput: '2' },
          { id: 't3', name: 'Single element', input: '1\n42\n', expectedOutput: '42', hidden: true },
          { id: 't4', name: 'Five elements', input: '5\n100 200 300 400 500\n', expectedOutput: '1500', hidden: true },
        ],
        xp: 20,
      },
      {
        id: 'm5-pointers-challenge-1',
        kind: 'challenge',
        title: 'Challenge: reverse a range with two pointers',
        prompt: 'Read `n` and then `n` integers. Write `void reverseRange(int* first, int* last)` for the half-open range `[first, last)`. It must reverse the elements in place by swapping from both ends: one pointer at the start, one moving back from `last`.\n\nThen call it on the whole vector. Print the reversed numbers on one line, separated by single spaces, and print the largest number on the next line.',
        starterCode: `#include <iostream>
#include <vector>

void reverseRange(int* first, int* last) {
    // TODO: swap the ends and move both pointers inward until they meet.
}

int main() {
    int n = 0;
    std::cin >> n;
    std::vector<int> values(n);
    for (int i = 0; i < n; ++i) {
        std::cin >> values[i];
    }

    // TODO: call reverseRange on the whole vector, then print the values
    // separated by single spaces, then the maximum value on the next line.

    return 0;
}`,
        solution: `#include <iostream>
#include <vector>

void reverseRange(int* first, int* last) {
    while (first < last) {
        --last;
        if (first >= last) {
            break;
        }
        int tmp = *first;
        *first = *last;
        *last = tmp;
        ++first;
    }
}

int main() {
    int n = 0;
    std::cin >> n;
    std::vector<int> values(n);
    for (int i = 0; i < n; ++i) {
        std::cin >> values[i];
    }

    reverseRange(values.data(), values.data() + n);

    for (int i = 0; i < n; ++i) {
        if (i > 0) {
            std::cout << ' ';
        }
        std::cout << values[i];
    }
    std::cout << '\\n';

    int best = values[0];
    for (int v : values) {
        if (v > best) {
            best = v;
        }
    }
    std::cout << best << '\\n';
    return 0;
}`,
        hints: [
          'Swap the element at `first` with the element at `last - 1`. Then move `first` forward and `last` backward. When can you stop?',
          '`last` points one past the range, so the last element is at `last - 1`. Use `while (first < last)`, move `--last` first, and only swap when `first < last`.',
          '1. While `first < last`: decrement `last`; if `first >= last`, stop. 2. Swap `*first` and `*last`. 3. Increment `first`. 4. In `main`, call `reverseRange(values.data(), values.data() + n)`, print the values, then track the maximum with a loop.',
          '```\nwhile (first < last) {\n    --last;\n    if (first >= last) break;\n    swap(*first, *last);\n    ++first;\n}\n```',
        ],
        explanation: 'The two pointers mark the part of the range that is not yet reversed. Each swap fixes two positions, so after about `n / 2` swaps every element is in its mirrored place, and the work is O(n) time with O(1) extra space.\n\nThe check after `--last` is important for odd-length ranges: when both pointers arrive at the middle element, there is nothing to swap. The one-past-the-end pointer `last` is never dereferenced; it is only decremented before use.',
        tests: [
          { id: 't1', name: 'Example', input: '5\n1 2 3 4 5\n', expectedOutput: '5 4 3 2 1\n5' },
          { id: 't2', name: 'Even length with negatives', input: '4\n9 -2 7 0\n', expectedOutput: '0 7 -2 9\n9' },
          { id: 't3', name: 'Single element', input: '1\n42\n', expectedOutput: '42\n42', hidden: true },
          { id: 't4', name: 'All negative', input: '6\n-1 -2 -3 -4 -5 -6\n', expectedOutput: '-6 -5 -4 -3 -2 -1\n-1', hidden: true },
          { id: 't5', name: 'Two elements', input: '2\n8 3\n', expectedOutput: '3 8\n8', hidden: true },
        ],
        xp: 40,
      },
      {
        id: 'm5-pointers-check-1',
        kind: 'check',
        title: 'Knowledge check',
        questions: [
          {
            id: 'm5-pointers-q1',
            question: 'What does this program print?',
            code: `int x = 5;
int* p = &x;
*p = 8;
std::cout << x << '\\n';`,
            options: ['8', '5', '0', 'The address of `x`'],
            correctIndex: 0,
            explanation: '`p` holds the address of `x`, so `*p = 8` writes `8` into `x` itself. Printing `x` shows `8`.',
            optionFeedback: {
              1: '`p = &x` makes `p` point at `x` itself, not at a copy. Writing `*p` therefore changes `x`.',
              2: '`x` was initialised to `5` and then overwritten through `p`. Nothing sets it to zero.',
              3: 'Printing `x` prints its value. Printing `p` (without `*`) would print the address.',
            },
          },
          {
            id: 'm5-pointers-q2',
            question: 'Which declaration makes `q` always point at the same object, while still allowing that object to be changed through `q`?',
            options: ['int* const q', 'const int* q', 'const int* const q', 'int const q'],
            correctIndex: 1,
            explanation: 'Read right to left: `int* const q` is a constant pointer to a non-const `int`. The pointer cannot be reassigned, but `*q = value` is allowed.',
            optionFeedback: {
              0: '`const int* q` is a pointer to a const `int`: `q` can be reassigned to another address, but `*q` cannot be written.',
              2: '`const int* const q` freezes both: the pointer cannot move and the value cannot change through it.',
              3: '`int const q` declares a single constant `int`, not a pointer at all.',
            },
          },
          {
            id: 'm5-pointers-q3',
            question: 'Given `int a[3] = {1, 2, 3}; int* p = a + 3;`, which statement is true?',
            options: [
              'Holding `p` is valid, but `*p` must not be read or written.',
              '`p` is a compile error because index 3 does not exist.',
              '`*p` is valid and equals `3`.',
              '`p` points back at `a[0]` because pointer arithmetic wraps around.',
            ],
            correctIndex: 0,
            explanation: 'A pointer one past the final element is legal to compute and compare, which is why loops use `p != end`. Dereferencing it is undefined behaviour because no element lives there.',
            optionFeedback: {
              1: 'Computing the one-past-the-end address is allowed; that is exactly what the half-open range `[a, a + 3)` relies on.',
              2: '`a[2]` is `3`. `p = a + 3` points one element after `a[2]`, so dereferencing it reads memory outside the array.',
              3: 'Pointer arithmetic does not wrap. `a + 3` is the address just after the array, not a pointer back to `a[0]`.',
            },
          },
        ],
      },
    ],
  },

  /* ================================================================== */
  /* 5.3 Dynamic allocation: new and delete                             */
  /* ================================================================== */
  {
    id: 'm5-dynamic-memory',
    moduleId: 'm5',
    title: 'Dynamic allocation: new and delete',
    subtitle: 'Allocate at run time, release exactly once, and recognise leaks and dangling pointers.',
    estimatedMinutes: 25,
    xp: 110,
    objectives: [
      'Allocate single objects and arrays with new, and release them with the matching delete',
      'Explain memory leaks, dangling pointers and double deletion',
      'Explain why modern C++ prefers containers and smart pointers to raw new and delete',
      'Free every allocation on every path through a function',
    ],
    concepts: ['dynamic-memory', 'pointers', 'memory-model'],
    steps: [
      {
        id: 'm5-dynamic-memory-hook',
        kind: 'hook',
        title: 'An array whose size you learn at run time',
        body: 'You ask the user for `n`, then want `n` integers. The value of `n` is not known when the program is compiled. C++ needs another way to reserve memory after the program is already running.\n\nThat is the job of the heap. You ask for memory with `new`, and you are responsible for giving it back with `delete`.',
        question: 'If you allocate memory inside a function called many times, what happens if the function never releases it?',
      },
      {
        id: 'm5-dynamic-memory-concept-1',
        kind: 'concept',
        title: 'new reserves memory; delete gives it back',
        body: '`new T` creates one object on the heap and returns a pointer to it. `new T[n]` creates an array of `n` objects and returns a pointer to the first one. Both kinds of storage live until you release them: one object with `delete`, an array with `delete[]`.\n\nKeep the forms matched. `new T` pairs with `delete p`, and `new T[n]` pairs with `delete[] p`. Mixing them is undefined behaviour.',
        code: `#include <iostream>

int main() {
    int n = 3;
    int* data = new int[n];        // allocate n ints on the heap
    for (int i = 0; i < n; ++i) {
        data[i] = (i + 1) * 10;
    }
    std::cout << data[0] << ' ' << data[2] << '\\n';   // 10 30

    delete[] data;                 // release the whole array
    data = nullptr;                // no longer points at freed memory
    return 0;
}`,
        caption: '`new int[n]` is the old way to get a run-time sized array. In new code, `std::vector<int> data(n)` does the same job and frees itself.',
        callout: {
          tone: 'warning',
          title: 'Match the forms',
          body: '`new T` pairs with `delete p`. `new T[n]` pairs with `delete[] p`. Also note that `new int` leaves the `int` uninitialised, while `new int(5)` sets it to `5`.',
        },
      },
      {
        id: 'm5-dynamic-memory-concept-2',
        kind: 'concept',
        title: 'Three classic bugs: leak, dangling pointer, double delete',
        body: '**Memory leak**: you allocate memory and lose the only pointer to it without deleting it. The memory stays reserved until the program exits.\n\n**Dangling pointer**: you delete the object but keep using the pointer. The pointer still holds the old address, but no object lives there any more. Using it is undefined behaviour.\n\n**Double deletion**: you delete the same allocation twice. The first delete ends the object; the second deletes memory that is no longer yours.',
        code: `void leak() {
    int* data = new int[100];
    data[0] = 1;
}   // the local pointer disappears; the heap memory is still allocated

void dangling() {
    int* p = new int(7);
    delete p;
    // *p = 9;          // ERROR: use after delete
    // delete p;        // ERROR: second delete of the same object
    p = nullptr;        // make the pointer safe again
}`,
        callout: {
          tone: 'pitfall',
          title: 'Deleting nullptr is safe; deleting twice is not',
          body: '`delete nullptr` does nothing. Deleting the same non-null pointer twice is undefined behaviour. Setting a pointer to `nullptr` after `delete` prevents accidental reuse, but it does not fix other copies of the same address.',
        },
      },
      {
        id: 'm5-dynamic-memory-concept-3',
        kind: 'concept',
        title: 'Modern C++ rarely calls new or delete directly',
        body: '`std::vector<int> data(n)` allocates heap memory of size `n`, grows when needed, and frees it when the vector is destroyed. `std::make_unique<int>(7)` owns a single heap object and deletes it automatically. With these tools, leaks and double deletion become hard to write.\n\nLearn `new` and `delete` so you can read older code and answer interview questions. In new code, reach for `std::vector`, `std::string` and smart pointers first.',
        code: `#include <iostream>
#include <memory>
#include <vector>

int main() {
    int n = 3;
    std::vector<int> data(n);          // heap memory, freed automatically
    data[0] = 10;
    std::cout << data[0] << ' ' << data.size() << '\\n';   // 10 3

    auto single = std::make_unique<int>(7);   // one owned int on the heap
    std::cout << *single << '\\n';            // 7
    return 0;                          // destructors free everything
}`,
        caption: 'The same two ideas (an array of size `n` and one `int`) with no manual `delete`.',
      },
      {
        id: 'm5-dynamic-memory-demo-1',
        kind: 'demo',
        title: 'What happens after delete?',
        body: 'Open the `dangling` scenario and step forward. When `delete p` runs, the object on the heap ends, but the pointer variable keeps the old address. That is why it is called dangling.',
        demo: { widget: 'memory', scenario: 'dangling' },
      },
      {
        id: 'm5-dynamic-memory-predict-1',
        kind: 'predict',
        title: 'Predict the output',
        prompt: 'What does this program print?',
        code: `#include <iostream>

int main() {
    int* a = new int[3]{1, 2, 3};
    int* p = a + 1;
    *p = 9;
    std::cout << a[0] << ' ' << a[1] << ' ' << a[2] << '\\n';
    delete[] a;
    return 0;
}`,
        options: ['1 9 3', '9 2 3', '1 2 3', '1 9 9'],
        correctIndex: 0,
        explanation: '`a` points at the first element. `p = a + 1` points at `a[1]`, which holds `2`. Writing `*p = 9` changes `a[1]` to `9` and leaves `a[0]` and `a[2]` alone. The output is `1 9 3`.',
        optionFeedback: {
          1: 'You changed `a[0]` instead of `a[1]`. `p` is `a + 1`, so it points at the second element.',
          2: 'You missed the write through `p`. `*p = 9` changes the element `p` points at, which is `a[1]`.',
          3: 'Only one element is written. `a[2]` is untouched and stays `3`.',
        },
      },
      {
        id: 'm5-dynamic-memory-guided-1',
        kind: 'guided',
        title: 'Guided practice: build, print and free a dynamic array',
        prompt: 'Complete `main`. It already allocates an array of `n` integers on the heap. Read the `n` numbers into it, print them in **reverse** order separated by single spaces, and release the array before `main` returns.',
        starterCode: `#include <iostream>

int main() {
    int n = 0;
    std::cin >> n;
    int* data = new int[n];

    // TODO: read n numbers into data.

    // TODO: print the numbers in reverse order, separated by single spaces.

    // TODO: free the array.
    return 0;
}`,
        solution: `#include <iostream>

int main() {
    int n = 0;
    std::cin >> n;
    int* data = new int[n];

    for (int i = 0; i < n; ++i) {
        std::cin >> data[i];
    }

    for (int i = n - 1; i >= 0; --i) {
        if (i < n - 1) {
            std::cout << ' ';
        }
        std::cout << data[i];
    }
    std::cout << '\\n';

    delete[] data;
    return 0;
}`,
        hints: [
          'You can index the pointer like an array: `data[i]`. For reverse order, start your loop at the last valid index and count down to `0`.',
          'Read with `std::cin >> data[i]` in a loop from `0` to `n - 1`. For printing, loop from `n - 1` down to `0`. The allocation was an array, so release it with `delete[]`.',
          '1. Loop `i` from `0` to `n - 1`: `std::cin >> data[i]`. 2. Loop `i` from `n - 1` down to `0`, printing a space before every value except the first one printed. 3. Print `\\n`. 4. Call `delete[] data;`.',
          '```\nfor (int i = 0; i < n; ++i) std::cin >> data[i];\nfor (int i = n - 1; i >= 0; --i) { ... print data[i] ... }\nstd::cout << \'\\n\';\ndelete[] data;\n```',
        ],
        explanation: 'The array is indexed through the pointer exactly as if it were a local array. The reverse loop starts at `n - 1` because valid indices are `0` to `n - 1`, and it must use `i >= 0` so that index `0` is included.\n\nThe allocation was made with `new int[n]`, so it must be released with `delete[]`. Using plain `delete` here would be undefined behaviour, and forgetting it entirely would leak the memory.',
        tests: [
          { id: 't1', name: 'Example', input: '3\n4 5 6\n', expectedOutput: '6 5 4' },
          { id: 't2', name: 'Single value', input: '1\n7\n', expectedOutput: '7' },
          { id: 't3', name: 'Four values', input: '4\n10 20 30 40\n', expectedOutput: '40 30 20 10', hidden: true },
          { id: 't4', name: 'Zero and negative', input: '2\n-1 0\n', expectedOutput: '0 -1', hidden: true },
        ],
        xp: 20,
      },
      {
        id: 'm5-dynamic-memory-challenge-1',
        kind: 'challenge',
        title: 'Challenge: filter into a new heap array',
        prompt: 'Read `n`, then `n` integers, then an integer `x`. Allocate a **new** heap array that can hold `n` integers. Copy into it every input value that is not equal to `x`, keeping the original order. Free both heap arrays before the program ends.\n\nOutput: the count of kept values on the first line, then each kept value on its own line.',
        starterCode: `#include <iostream>

int main() {
    int n = 0;
    std::cin >> n;
    int* input = new int[n];
    for (int i = 0; i < n; ++i) {
        std::cin >> input[i];
    }
    int x = 0;
    std::cin >> x;

    // TODO: allocate a heap array for the kept values, copy every value
    // that is not equal to x, print the count and the kept values, then
    // free both arrays.

    return 0;
}`,
        solution: `#include <iostream>

int main() {
    int n = 0;
    std::cin >> n;
    int* input = new int[n];
    for (int i = 0; i < n; ++i) {
        std::cin >> input[i];
    }
    int x = 0;
    std::cin >> x;

    int* kept = new int[n];
    int count = 0;
    for (int i = 0; i < n; ++i) {
        if (input[i] != x) {
            kept[count] = input[i];
            ++count;
        }
    }

    std::cout << count << '\\n';
    for (int i = 0; i < count; ++i) {
        std::cout << kept[i] << '\\n';
    }

    delete[] kept;
    delete[] input;
    return 0;
}`,
        hints: [
          'You know the kept array can never be larger than the input array, so you can allocate it with `new int[n]`. Keep an integer `count` for how many values you have stored so far.',
          'Walk through `input` with an index. When `input[i] != x`, write it to `kept[count]` and increment `count`. Then print `count`, print the first `count` entries of `kept`, and release both arrays with `delete[]`.',
          '1. Allocate `int* kept = new int[n];` and set `int count = 0;`. 2. For each input value that is not `x`, store it at `kept[count]` and increment `count`. 3. Print `count` on its own line, then each `kept[i]` for `i` from `0` to `count - 1`. 4. Call `delete[] kept;` and `delete[] input;`.',
          '```\nint count = 0;\nfor (int i = 0; i < n; ++i)\n    if (input[i] != x) kept[count++] = input[i];\nstd::cout << count << \'\\n\';\nfor (int i = 0; i < count; ++i) std::cout << kept[i] << \'\\n\';\ndelete[] kept;\ndelete[] input;\n```',
        ],
        explanation: 'A separate index `count` tracks how many values have been kept. It is always at most `i`, so `kept[count]` is always inside the allocated array. After the copy, only the first `count` entries of `kept` hold real values; the rest are unused.\n\nBoth arrays were allocated with `new[]`, so both must be released with `delete[]`. If the result is empty (`count == 0`), the second print loop runs zero times, which is correct.',
        tests: [
          { id: 't1', name: 'Example', input: '5\n3 1 3 5 3\n3\n', expectedOutput: '2\n1\n5' },
          { id: 't2', name: 'Nothing matches x', input: '3\n1 2 3\n9\n', expectedOutput: '3\n1\n2\n3' },
          { id: 't3', name: 'Everything removed', input: '4\n7 7 7 7\n7\n', expectedOutput: '0', hidden: true },
          { id: 't4', name: 'Single element removed', input: '1\n-5\n-5\n', expectedOutput: '0', hidden: true },
          { id: 't5', name: 'Duplicates and negatives', input: '6\n10 -2 0 -2 5 -2\n-2\n', expectedOutput: '3\n10\n0\n5', hidden: true },
        ],
        xp: 40,
      },
      {
        id: 'm5-dynamic-memory-check-1',
        kind: 'check',
        title: 'Knowledge check',
        questions: [
          {
            id: 'm5-dynamic-memory-q1',
            question: 'Which pair of operations is correct?',
            options: [
              '`int* a = new int[5];` with `delete[] a;`',
              '`int* a = new int[5];` with `delete a;`',
              '`int* a = new int;` with `delete[] a;`',
              '`int* a = new int[5];` with no delete, because the array frees itself',
            ],
            correctIndex: 0,
            explanation: 'An array allocated with `new T[n]` must be released with `delete[]`. The square brackets tell the runtime to destroy every element, not only the first.',
            optionFeedback: {
              1: '`new int[5]` created an array, so plain `delete` is the wrong form. Mixing `new[]` with `delete` is undefined behaviour.',
              2: '`new int` created a single object, so `delete[]` is the wrong form. Use plain `delete a;`.',
              3: 'Raw heap arrays do not free themselves. Without `delete[]`, the memory leaks until the program exits.',
            },
          },
          {
            id: 'm5-dynamic-memory-q2',
            question: 'A function runs `int* p = new int[100];` and then returns without publishing or deleting `p`. What happens?',
            options: [
              'The memory stays allocated until the program exits, and the address is lost: a memory leak.',
              'The compiler inserts `delete[] p` automatically when the function returns.',
              'The program fails to compile because the pointer is unused.',
              'The pointer becomes dangling and the memory is freed by the stack.',
            ],
            correctIndex: 0,
            explanation: 'The local pointer `p` is destroyed on return, but heap memory is not tied to any variable. Nothing can reach that block any more, so it cannot be freed and counts as a leak.',
            optionFeedback: {
              1: 'C++ does not free heap memory automatically for raw pointers. Automatic cleanup happens for containers and smart pointers, not for `new`.',
              2: 'It compiles (a warning is likely at most). The problem is at run time, not at compile time.',
              3: 'The stack stores the pointer variable, not the 100 integers. Freeing the stack frame does not free the heap block it pointed at.',
            },
          },
          {
            id: 'm5-dynamic-memory-q3',
            question: 'For a non-null pointer `p`, what does `delete p; delete p;` do?',
            options: [
              'The second delete causes undefined behaviour: double deletion.',
              'The second delete is ignored because the memory is already gone.',
              'It frees two different objects that happen to be adjacent.',
              'It is safe as long as `p` is not used in between.',
            ],
            correctIndex: 0,
            explanation: 'The first `delete p` ends the object and returns the memory to the heap. The pointer still holds the old address, so the second `delete p` deletes memory that is no longer owned by the program. That is undefined behaviour.',
            optionFeedback: {
              1: '`delete` does not check whether the memory was already freed. Only `delete nullptr` is guaranteed to do nothing.',
              2: 'A delete never frees other objects. The second call targets the same, already freed address, which is the bug.',
              3: 'It is not safe. Setting `p = nullptr` after the first delete is what makes a second `delete p` harmless.',
            },
          },
        ],
      },
    ],
  },

  /* ================================================================== */
  /* 5.4 RAII                                                           */
  /* ================================================================== */
  {
    id: 'm5-raii',
    moduleId: 'm5',
    title: 'RAII: let objects own resources',
    subtitle: 'Acquire in the constructor, release in the destructor, and never forget an exit path again.',
    estimatedMinutes: 24,
    xp: 110,
    objectives: [
      'Explain the RAII pattern: resource acquired in a constructor and released in a destructor',
      'Predict the order in which destructors run when blocks end and functions return early',
      'Explain why destructors run on every exit path, including exceptions',
      'Recognise when an owning raw pointer makes copying dangerous',
    ],
    concepts: ['raii', 'memory-model', 'dynamic-memory'],
    steps: [
      {
        id: 'm5-raii-hook',
        kind: 'hook',
        title: 'Who frees it on the early return?',
        body: 'A function acquires memory with `new`, then discovers it must return early from inside an `if`. With raw `new` and `delete`, you must remember to release the resource on every exit path. Miss one, and you have a leak.\n\nWhat if the language itself guaranteed the cleanup, no matter how the scope is left? That is **RAII**: tie the resource to an object, and let its destructor do the work.',
        question: 'What language feature guarantees that a function runs every time an object goes out of scope?',
      },
      {
        id: 'm5-raii-concept-1',
        kind: 'concept',
        title: 'RAII: acquire in the constructor, release in the destructor',
        body: 'RAII stands for Resource Acquisition Is Initialisation. A class takes ownership of a resource in its **constructor**, and gives it back in its **destructor**. The compiler destroys automatic objects deterministically when their block ends, so the release happens at a known point, not eventually like a garbage collector.\n\nIn the code below, `IntBuffer` owns a heap array. Nothing in `main` calls `delete[]`; the destructor does it when the object goes out of scope.',
        code: `#include <iostream>

class IntBuffer {
public:
    explicit IntBuffer(int n) : data_(new int[n]), size_(n) {}
    ~IntBuffer() {
        delete[] data_;
        std::cout << "released\\n";
    }

    int* data() { return data_; }
    int size() const { return size_; }

private:
    int* data_;
    int size_;
};

int main() {
    IntBuffer buffer(3);
    buffer.data()[0] = 7;
    std::cout << buffer.data()[0] << ' ' << buffer.size() << '\\n';
    return 0;   // ~IntBuffer runs here and prints "released"
}`,
        caption: 'The resource is acquired once in the constructor and released once in the destructor.',
        callout: {
          tone: 'insight',
          title: 'Destructors run in reverse order of construction',
          body: 'When a block ends, its automatic objects are destroyed from the last one declared back to the first. This lets later objects depend on earlier ones while they exist.',
        },
      },
      {
        id: 'm5-raii-concept-2',
        kind: 'concept',
        title: 'RAII works on every exit path',
        body: 'A destructor for a local object runs however its block is left: by reaching the closing brace, by `return`, by `break` or `continue` that leaves the block, or by an exception. That is what makes RAII stronger than manual cleanup at the end of a function.\n\nOnly objects that were fully constructed are destroyed, so a resource is released exactly when its object\u2019s lifetime ends.',
        code: `#include <iostream>

class IntBuffer {
public:
    explicit IntBuffer(int n) : data_(new int[n]) {}
    ~IntBuffer() {
        delete[] data_;
        std::cout << "released\\n";
    }
private:
    int* data_;
};

void process(int n) {
    IntBuffer buffer(n);
    if (n == 0) {
        return;            // buffer is still destroyed here
    }
    std::cout << "working\\n";
}                      // and here on the normal path

int main() {
    process(0);   // prints: released
    process(2);   // prints: working, then released
    return 0;
}`,
        caption: 'One destructor covers every path out of `process`.',
      },
      {
        id: 'm5-raii-concept-3',
        kind: 'concept',
        title: 'Owning members give you the Rule of Zero',
        body: 'You rarely need to write your own destructor. If a class stores its data in members that already manage resources (`std::vector`, `std::string`, `std::unique_ptr`), the compiler-generated destructor releases everything correctly. This is the **Rule of Zero**: own resources through members that follow RAII, and write no special member functions.\n\nBe careful with a raw owning pointer. The compiler also generates a copy constructor that copies the pointer, not the array, so two objects end up owning the same memory (see the demo). Copy and move rules for such classes are covered in module 6.',
        code: `#include <iostream>
#include <vector>

class Report {
public:
    explicit Report(int n) : rows_(n, 0) {}   // vector owns its memory
    void set(int i, int value) { rows_[i] = value; }
    int sum() const {
        int total = 0;
        for (int value : rows_) {
            total += value;
        }
        return total;
    }
private:
    std::vector<int> rows_;   // no destructor needed
};

int main() {
    Report report(3);
    report.set(0, 4);
    report.set(2, 6);
    std::cout << report.sum() << '\\n';   // 10
    return 0;
}`,
        caption: '`Report` owns a `std::vector<int>`. The compiler writes the destructor for you, and it is correct.',
        callout: {
          tone: 'warning',
          title: 'A raw owning pointer makes copying dangerous',
          body: 'If a class owns `new[]` memory through a raw pointer and has no copy constructor, copying the object copies only the address. Both objects then delete the same array. Prefer RAII members, or follow the Rule of Five.',
        },
      },
      {
        id: 'm5-raii-demo-1',
        kind: 'demo',
        title: 'Watch an owning object get copied',
        body: 'Open the `copy` scenario and step through it. The copy gets the same heap address as the original, so the two objects share one block of memory. When both are destroyed, the memory is freed twice. Compare it with the `unique` tab, where the ownership rule prevents the copy.',
        demo: { widget: 'memory', scenario: 'copy' },
      },
      {
        id: 'm5-raii-predict-1',
        kind: 'predict',
        title: 'Predict the output',
        prompt: 'What does this program print?',
        code: `#include <iostream>
#include <string>
#include <utility>

struct Logger {
    std::string name;
    explicit Logger(std::string n) : name(std::move(n)) {
        std::cout << '<' << name;
    }
    ~Logger() {
        std::cout << '>' << name;
    }
};

int main() {
    Logger a("a");
    {
        Logger b("b");
        Logger c("c");
    }
    Logger d("d");
    return 0;
}`,
        options: ['<a<b<c>c>b<d>d>a', '<a<b<c>c>b<d>d', '<a<b<c>b>c<d>d>a', '<a<b<c>c>b<d>a>d'],
        correctIndex: 0,
        explanation: 'Objects are destroyed when their block ends, in reverse order of construction. `a` prints `<a`. Inside the block, `b` prints `<b` and `c` prints `<c`; at the closing brace `c` is destroyed (`>c`) and then `b` (`>b`). Then `d` is created (`<d`) and destroyed at the end of `main` (`>d`); finally `a` is destroyed (`>a`). Total: `<a<b<c>c>b<d>d>a`.',
        optionFeedback: {
          1: 'You stopped at `d`. `a` is also an automatic local of `main`, so it is destroyed when `main` ends, after `d`. The output ends with `>d>a`.',
          2: 'You destroyed `b` before `c`. Destruction is the reverse of construction, so the last object created inside the block (`c`) is destroyed first.',
          3: 'At the end of `main`, the last object created (`d`) is destroyed before the first one (`a`). The ending is `>d>a`, not `>a>d`.',
        },
      },
      {
        id: 'm5-raii-guided-1',
        kind: 'guided',
        title: 'Guided practice: complete a scope guard',
        prompt: '`Scope` announces when it starts and when it ends. The constructor already prints `enter <name>`. Complete the destructor so that it prints `exit <name>`, each on its own line. Then look at what happens when `main` returns early for an even `n`: `outer` is still destroyed.\n\nInput: one integer `n`. Output: one line per enter or exit event.',
        starterCode: `#include <iostream>
#include <string>
#include <utility>

class Scope {
public:
    explicit Scope(std::string name) : name_(std::move(name)) {
        std::cout << "enter " << name_ << '\\n';
    }
    ~Scope() {
        // TODO: print "exit " followed by name_ and a newline.
    }
private:
    std::string name_;
};

int main() {
    int n = 0;
    std::cin >> n;
    Scope outer("outer");
    if (n % 2 == 0) {
        return 0;        // early return: outer is still destroyed
    }
    Scope inner("inner");
    std::cout << "n is odd\\n";
    return 0;
}`,
        solution: `#include <iostream>
#include <string>
#include <utility>

class Scope {
public:
    explicit Scope(std::string name) : name_(std::move(name)) {
        std::cout << "enter " << name_ << '\\n';
    }
    ~Scope() {
        std::cout << "exit " << name_ << '\\n';
    }
private:
    std::string name_;
};

int main() {
    int n = 0;
    std::cin >> n;
    Scope outer("outer");
    if (n % 2 == 0) {
        return 0;
    }
    Scope inner("inner");
    std::cout << "n is odd\\n";
    return 0;
}`,
        hints: [
          'The destructor is the mirror image of the constructor. The constructor prints `enter ` and the name; what should the destructor print?',
          'Inside `~Scope`, write a `std::cout` statement that prints `"exit "`, then `name_`, then a newline.',
          '1. Add `std::cout << "exit " << name_ << \'\\n\';` inside `~Scope`. 2. Nothing else needs to change.',
          '```\n~Scope() {\n    std::cout << "exit " << name_ << \'\\n\';\n}\n```',
        ],
        explanation: 'When `main` returns early for an even `n`, leaving the function is still leaving `outer`\u2019s scope, so `~Scope` runs and prints `exit outer`. For an odd `n`, `inner` is constructed after `outer`; it is destroyed first when `main` returns, then `outer` is destroyed.\n\nThis is the core of RAII: you do not call a cleanup function at each exit. The destructor runs wherever the object\u2019s lifetime ends.',
        tests: [
          { id: 't1', name: 'Early return', input: '4\n', expectedOutput: 'enter outer\nexit outer' },
          { id: 't2', name: 'Normal path', input: '3\n', expectedOutput: 'enter outer\nenter inner\nn is odd\nexit inner\nexit outer' },
          { id: 't3', name: 'Zero is even', input: '0\n', expectedOutput: 'enter outer\nexit outer', hidden: true },
          { id: 't4', name: 'Another odd value', input: '7\n', expectedOutput: 'enter outer\nenter inner\nn is odd\nexit inner\nexit outer', hidden: true },
        ],
        xp: 20,
      },
      {
        id: 'm5-raii-challenge-1',
        kind: 'challenge',
        title: 'Challenge: an RAII resource tracker',
        prompt: 'Implement a class `Handle` that represents an acquired resource. Its constructor prints `acquire <id>` and its destructor prints `release <id>`, each on its own line.\n\nWrite `main` so that the output is exactly:\n\n- `acquire 0` once at the start,\n- for each `i` from `1` to `n`: `acquire i` followed by `release i` (the handle for `i` must end its lifetime at the end of its loop iteration, not at the end of `main`),\n- `release 0` once at the end.\n\nRead `n` from input. For `n = 2`, the output is six lines: `acquire 0`, `acquire 1`, `release 1`, `acquire 2`, `release 2`, `release 0`.',
        starterCode: `#include <iostream>

class Handle {
public:
    explicit Handle(int id) : id_(id) {
        // TODO: print "acquire " followed by id_ and a newline.
    }
    ~Handle() {
        // TODO: print "release " followed by id_ and a newline.
    }
private:
    int id_;
};

int main() {
    int n = 0;
    std::cin >> n;

    // TODO: create a Handle for 0, then for each i in 1..n create a Handle
    // inside the loop body so it is destroyed at the end of each iteration.

    return 0;
}`,
        solution: `#include <iostream>

class Handle {
public:
    explicit Handle(int id) : id_(id) {
        std::cout << "acquire " << id_ << '\\n';
    }
    ~Handle() {
        std::cout << "release " << id_ << '\\n';
    }
private:
    int id_;
};

int main() {
    int n = 0;
    std::cin >> n;

    Handle base(0);
    for (int i = 1; i <= n; ++i) {
        Handle current(i);
    }
    return 0;
}`,
        hints: [
          'Each output line comes from a constructor or a destructor. Where an object is declared decides when its destructor runs.',
          'The handle for `0` is declared in `main`, so it is destroyed at the end of `main`. The handle for `i` must be declared inside the loop body, so its destructor runs at the closing brace of each iteration. Reverse order of destruction gives `release 0` last.',
          '1. In the constructor, print `"acquire "` then `id_` then a newline. 2. In the destructor, print `"release "` then `id_` then a newline. 3. In `main`, create `Handle base(0);` before the loop. 4. Loop `i` from `1` to `n` and create `Handle current(i);` inside the body.',
          '```\n// constructor\nstd::cout << "acquire " << id_ << \'\\n\';\n// destructor\nstd::cout << "release " << id_ << \'\\n\';\n// main\nHandle base(0);\nfor (int i = 1; i <= n; ++i) {\n    Handle current(i);\n}\n```',
        ],
        explanation: 'The position of a declaration controls how long its object lives. `base` lives until `main` ends, so its release comes last. `current` is created inside the loop body and destroyed at the closing brace of that iteration, so each `acquire i` is immediately followed by `release i`.\n\nFor `n = 0`, the loop body never runs and the output is just `acquire 0` then `release 0`. The object order and the destructor order are mirror images.',
        tests: [
          { id: 't1', name: 'Example', input: '2\n', expectedOutput: 'acquire 0\nacquire 1\nrelease 1\nacquire 2\nrelease 2\nrelease 0' },
          { id: 't2', name: 'One handle', input: '1\n', expectedOutput: 'acquire 0\nacquire 1\nrelease 1\nrelease 0' },
          { id: 't3', name: 'No loop iterations', input: '0\n', expectedOutput: 'acquire 0\nrelease 0', hidden: true },
          { id: 't4', name: 'Three handles', input: '3\n', expectedOutput: 'acquire 0\nacquire 1\nrelease 1\nacquire 2\nrelease 2\nacquire 3\nrelease 3\nrelease 0', hidden: true },
        ],
        xp: 40,
      },
      {
        id: 'm5-raii-check-1',
        kind: 'check',
        title: 'Knowledge check',
        questions: [
          {
            id: 'm5-raii-q1',
            question: 'When is the destructor of an automatic local object called?',
            options: [
              'When control leaves the object\u2019s scope, including early returns and exceptions',
              'When the program exits, for all objects together',
              'Only when `delete` is called on the object',
              'When the object\u2019s value is read for the last time',
            ],
            correctIndex: 0,
            explanation: 'C++ destroys automatic objects deterministically when their block ends, in reverse order of construction. This is what makes RAII reliable on every exit path.',
            optionFeedback: {
              1: 'Only `static` objects and globals wait until the program exits. Automatic locals are destroyed at the end of their scope.',
              2: '`delete` is for heap objects. Automatic locals are not deleted; their destructor runs when their block ends.',
              3: 'The destructor is tied to lifetime, not to when the value was read. It runs when the object leaves scope.',
            },
          },
          {
            id: 'm5-raii-q2',
            question: 'Which description matches the RAII pattern?',
            options: [
              'A constructor acquires a resource and the destructor releases it.',
              'A destructor acquires a resource and a separate cleanup function releases it.',
              'The programmer calls `delete` at the end of every function.',
              'The garbage collector frees objects when memory runs low.',
            ],
            correctIndex: 0,
            explanation: 'RAII binds the resource to an object\u2019s lifetime: acquire in the constructor, release in the destructor, and let scope exit do the cleanup.',
            optionFeedback: {
              1: 'Construction acquires; destruction releases. That ordering is why an object can rely on the resource for its whole lifetime.',
              2: 'Calling `delete` on every path is exactly what RAII removes. The destructor does it automatically.',
              3: 'C++ has no garbage collector. RAII gives deterministic cleanup at a known point.',
            },
          },
          {
            id: 'm5-raii-q3',
            question: 'A class owns `new[]` memory in a raw pointer and has a destructor that calls `delete[]`, but no copy constructor. What happens when you write `MyClass b = a;`?',
            options: [
              '`b` stores the same pointer as `a`, so both destructors delete the same array.',
              'The array is copied element by element into new memory.',
              'The compiler refuses to compile the copy.',
              '`b` gets its own copy because the class has a destructor.',
            ],
            correctIndex: 0,
            explanation: 'The compiler-generated copy constructor copies each member, so the raw pointer is copied by value. Both objects now own the same block, and both destructors call `delete[]` on it.',
            optionFeedback: {
              1: 'A raw pointer has no knowledge that it owns an array. Copying it copies only the address.',
              2: 'The copy is allowed. To make it safe, you must write a copy constructor (and move operations) or, better, store an RAII member such as a `std::vector` or `std::unique_ptr`.',
              3: 'A destructor does not change how the compiler copies members. The copy is generated and performs a shallow copy of the pointer.',
            },
          },
        ],
      },
    ],
  },

  /* ================================================================== */
  /* 5.5 Smart pointers                                                 */
  /* ================================================================== */
  {
    id: 'm5-smart-pointers',
    moduleId: 'm5',
    title: 'Smart pointers: ownership in the type',
    subtitle: 'unique_ptr owns alone, shared_ptr shares, weak_ptr watches without owning.',
    estimatedMinutes: 28,
    xp: 120,
    objectives: [
      'Use std::unique_ptr and std::make_unique to own a single heap object',
      'Explain why unique_ptr can be moved but not copied',
      'Explain how std::shared_ptr reference counting and std::weak_ptr work',
      'Choose between a plain value, unique_ptr and shared_ptr with reasons',
    ],
    concepts: ['smart-pointers', 'raii', 'dynamic-memory'],
    steps: [
      {
        id: 'm5-smart-pointers-hook',
        kind: 'hook',
        title: 'A pointer with responsibility',
        body: 'Raw pointers do not say who owns the object they point at. When two parts of a program share one raw pointer, who deletes it? If both do, the object is deleted twice. If neither does, it leaks.\n\nSmart pointers solve this by making ownership part of the type. The compiler then stops the dangerous cases for you.',
        question: 'If two objects both need access to a heap object, how would you decide which one owns it?',
      },
      {
        id: 'm5-smart-pointers-concept-1',
        kind: 'concept',
        title: 'unique_ptr: one owner, moves only',
        body: '`std::unique_ptr<T>` owns one heap object. It deletes that object automatically when the unique_ptr is destroyed. It cannot be copied (two owners would both delete the object), but it can be **moved** with `std::move`, which transfers ownership and leaves the source empty (`nullptr`).\n\nCreate one with `std::make_unique<T>(args...)`. For an array, use `std::make_unique<int[]>(n)` or, usually better, a `std::vector`.',
        code: `#include <iostream>
#include <memory>
#include <utility>

int main() {
    auto p = std::make_unique<int>(42);   // p owns the int
    std::cout << *p << '\\n';              // 42

    auto q = std::move(p);                // ownership moves to q
    std::cout << (p == nullptr ? "p empty" : "p owns") << '\\n';
    std::cout << *q << '\\n';              // 42

    return 0;                             // q deletes the int
}`,
        caption: '`p` is guaranteed to be null after the move, so check before using it again.',
        callout: {
          tone: 'warning',
          title: 'After a move, do not use the source',
          body: 'A moved-from `unique_ptr` is null. Using it is not undefined behaviour (you can check it), but dereferencing it is undefined behaviour: there is no object any more.',
        },
      },
      {
        id: 'm5-smart-pointers-concept-2',
        kind: 'concept',
        title: 'shared_ptr: shared ownership with a reference count',
        body: '`std::shared_ptr<T>` lets several owners keep the same object alive. Each copy increments a **strong count** in a control block; each destruction decrements it. When the last owner is gone and the count reaches zero, the object is deleted.\n\nCopying a shared_ptr is cheap: it copies the pointer, not the object. `use_count()` reports the count. `std::weak_ptr<T>` observes an object without owning it: it does not change the count, and `lock()` gives you a shared_ptr or `nullptr` if the object has ended. Use weak_ptr for back-links to avoid ownership cycles.',
        code: `#include <iostream>
#include <memory>

int main() {
    auto a = std::make_shared<int>(10);
    auto b = a;                          // copy: now two owners
    std::cout << a.use_count() << '\\n';   // 2
    *b += 5;
    std::cout << *a << '\\n';             // 15: the same object
    {
        auto c = a;
        std::cout << a.use_count() << '\\n';   // 3
    }                                    // c is destroyed: count back to 2
    std::cout << a.use_count() << '\\n';     // 2
    return 0;                            // last owner deletes the int
}`,
        caption: 'Three shared_ptrs point at one `int`; the object dies when the last one is destroyed.',
        callout: {
          tone: 'insight',
          title: 'Cycles keep objects alive forever',
          body: 'If object A owns object B through a shared_ptr and B owns A through a shared_ptr, both counts stay above zero. Make one of the links a `weak_ptr` to break the cycle.',
        },
      },
      {
        id: 'm5-smart-pointers-concept-3',
        kind: 'concept',
        title: 'Choosing ownership: most heap objects have one owner, or none',
        body: 'Start with values and containers: a stack object or a `std::vector` needs no ownership decision. When you do need a heap object, the default owner is `std::unique_ptr`, for polymorphic base pointers, linked nodes, or a class that hides its implementation. Use `std::shared_ptr` only when ownership really is shared, and `weak_ptr` for observers.\n\nSmart pointers can live in containers. The vector owns each element, and destroying the vector destroys every owned object.',
        code: `#include <iostream>
#include <memory>
#include <vector>

int main() {
    std::vector<std::unique_ptr<int>> numbers;
    for (int i = 1; i <= 3; ++i) {
        numbers.push_back(std::make_unique<int>(i * i));
    }
    int total = 0;
    for (const auto& n : numbers) {
        total += *n;
    }
    std::cout << total << '\\n';   // 1 + 4 + 9 = 14
    return 0;                      // every unique_ptr in the vector is destroyed
}`,
        caption: 'A container of `unique_ptr` owns every element, and frees them all when it goes out of scope.',
      },
      {
        id: 'm5-smart-pointers-demo-1',
        kind: 'demo',
        title: 'Watch ownership move and be shared',
        body: 'Open the `unique` scenario: `make_unique` allocates, `std::move` transfers ownership, and the source becomes null. Then open the `shared` tab to see the strong and weak counts change as owners are copied and destroyed.',
        demo: { widget: 'memory', scenario: 'unique' },
      },
      {
        id: 'm5-smart-pointers-predict-1',
        kind: 'predict',
        title: 'Predict the output',
        prompt: 'What does this program print?',
        code: `#include <iostream>
#include <memory>
#include <utility>

int main() {
    auto p = std::make_unique<int>(10);
    auto q = std::move(p);
    *q += 5;
    std::cout << (p ? "p" : "null") << ' ' << *q << '\\n';
    return 0;
}`,
        options: ['null 15', 'p 15', 'null 10', 'p 10'],
        correctIndex: 0,
        explanation: '`std::move(p)` transfers ownership from `p` to `q` and leaves `p` null. Both pointers refer to the same `int`, so `*q += 5` changes it to `15`. The condition `p ? ...` is false, so the output is `null 15`.',
        optionFeedback: {
          1: 'You expected `p` to keep ownership. `std::move` moves a `unique_ptr`: after `auto q = std::move(p)`, `p` is null.',
          2: 'You missed the change to the value. `q` points at the same `int` that `p` used to own, so `*q += 5` turns `10` into `15`.',
          3: 'Both parts are off: `p` is null after the move, and the value becomes `15`.',
        },
      },
      {
        id: 'm5-smart-pointers-guided-1',
        kind: 'guided',
        title: 'Guided practice: own results in a vector',
        prompt: 'Complete `makeDoubled` and the loop in `main`.\n\n- `makeDoubled(x)` should return a `std::unique_ptr<int>` that owns `x * 2`.\n- In `main`, push `makeDoubled(x)` into the vector for each input value.\n- Then print each owned value on its own line and print the total on the last line.\n\nDo not call `delete`: the vector owns the pointers and frees them.',
        starterCode: `#include <iostream>
#include <memory>
#include <vector>

std::unique_ptr<int> makeDoubled(int x) {
    // TODO: return a unique_ptr that owns 2 * x.
    return nullptr;
}

int main() {
    int n = 0;
    std::cin >> n;
    std::vector<std::unique_ptr<int>> values;
    for (int i = 0; i < n; ++i) {
        int x = 0;
        std::cin >> x;
        // TODO: push makeDoubled(x) into values.
    }

    int total = 0;
    for (const auto& value : values) {
        // TODO: print *value on its own line and add it to total.
    }
    std::cout << total << '\\n';
    return 0;
}`,
        solution: `#include <iostream>
#include <memory>
#include <vector>

std::unique_ptr<int> makeDoubled(int x) {
    return std::make_unique<int>(x * 2);
}

int main() {
    int n = 0;
    std::cin >> n;
    std::vector<std::unique_ptr<int>> values;
    for (int i = 0; i < n; ++i) {
        int x = 0;
        std::cin >> x;
        values.push_back(makeDoubled(x));
    }

    int total = 0;
    for (const auto& value : values) {
        std::cout << *value << '\\n';
        total += *value;
    }
    std::cout << total << '\\n';
    return 0;
}`,
        hints: [
          '`std::make_unique<int>(expression)` creates an owned `int`. For the vector, you can pass the result of `makeDoubled` straight to `push_back`: it is a temporary, so it moves in.',
          'In `makeDoubled`, return `std::make_unique<int>(x * 2)`. In the loop, call `values.push_back(makeDoubled(x))`. In the print loop, `value` is a `const std::unique_ptr<int>&`, so `*value` reaches the `int`.',
          '1. Return `std::make_unique<int>(x * 2)` from `makeDoubled`. 2. Add `values.push_back(makeDoubled(x));` inside the reading loop. 3. In the second loop, print `*value` followed by a newline and add `*value` to `total`.',
          '```\nstd::unique_ptr<int> makeDoubled(int x) {\n    return std::make_unique<int>(x * 2);\n}\n// in the reading loop\nvalues.push_back(makeDoubled(x));\n// in the printing loop\nstd::cout << *value << \'\\n\';\ntotal += *value;\n```',
        ],
        explanation: '`makeDoubled` returns a unique_ptr by value. Returning a local unique_ptr moves it automatically, so ownership passes to the caller with no copy. `push_back` takes an rvalue and moves the pointer into the vector.\n\nThe vector now owns every `int`. When the vector is destroyed at the end of `main`, each `unique_ptr` deletes its `int`. No `new`, no `delete`, and no leak is possible on any path.',
        tests: [
          { id: 't1', name: 'Example', input: '3\n1 2 3\n', expectedOutput: '2\n4\n6\n12' },
          { id: 't2', name: 'Negative value', input: '1\n-5\n', expectedOutput: '-10\n-10' },
          { id: 't3', name: 'Zero and mixed values', input: '4\n0 10 -3 7\n', expectedOutput: '0\n20\n-6\n14\n28', hidden: true },
          { id: 't4', name: 'Large values', input: '2\n100 200\n', expectedOutput: '200\n400\n600', hidden: true },
        ],
        xp: 20,
      },
      {
        id: 'm5-smart-pointers-challenge-1',
        kind: 'challenge',
        title: 'Challenge: a linked list that frees itself',
        prompt: 'Read `n` and then `n` integers. Build a singly linked list in **reverse** input order by pushing each number to the front of the list. Each node owns the next node through a `std::unique_ptr<Node>`.\n\nThen print the list values on one line, separated by single spaces, and print their sum on the next line. Do not call `delete`: the `unique_ptr` members release the nodes when the list head is destroyed.',
        starterCode: `#include <iostream>
#include <memory>

struct Node {
    int value;
    std::unique_ptr<Node> next;

    explicit Node(int v) : value(v), next(nullptr) {}
};

// Push value to the front of the list and return the new head.
std::unique_ptr<Node> pushFront(std::unique_ptr<Node> head, int value) {
    // TODO
    return head;
}

int main() {
    int n = 0;
    std::cin >> n;
    std::unique_ptr<Node> head;

    // TODO: read n values and push each one to the front.

    // TODO: print the values separated by single spaces, then the sum on its own line.

    return 0;
}`,
        solution: `#include <iostream>
#include <memory>

struct Node {
    int value;
    std::unique_ptr<Node> next;

    explicit Node(int v) : value(v), next(nullptr) {}
};

std::unique_ptr<Node> pushFront(std::unique_ptr<Node> head, int value) {
    auto node = std::make_unique<Node>(value);
    node->next = std::move(head);
    return node;
}

int main() {
    int n = 0;
    std::cin >> n;
    std::unique_ptr<Node> head;

    for (int i = 0; i < n; ++i) {
        int value = 0;
        std::cin >> value;
        head = pushFront(std::move(head), value);
    }

    bool first = true;
    int total = 0;
    for (const Node* p = head.get(); p != nullptr; p = p->next.get()) {
        if (!first) {
            std::cout << ' ';
        }
        first = false;
        std::cout << p->value;
        total += p->value;
    }
    std::cout << '\\n' << total << '\\n';
    return 0;
}`,
        hints: [
          'To push to the front, create a new node, make its `next` own the old head, and return the new node as the new head. Ownership of the old head has to move into `next`.',
          '`auto node = std::make_unique<Node>(value); node->next = std::move(head); return node;`. In `main`, assign the result back to `head` on every iteration.',
          '1. In `pushFront`, create the node, move `head` into `node->next`, return `node`. 2. In `main`, loop `n` times: read `value`, then `head = pushFront(std::move(head), value)`. 3. Walk the list with `const Node* p = head.get()`, advancing with `p->next.get()`, printing values with single spaces and adding to `total`. 4. Print a newline and `total`.',
          '```\nauto node = std::make_unique<Node>(value);\nnode->next = std::move(head);\nreturn node;\n\n// main loop\nhead = pushFront(std::move(head), value);\n\n// print loop\nfor (const Node* p = head.get(); p != nullptr; p = p->next.get()) { ... }\n```',
        ],
        explanation: 'Pushing to the front takes O(1) time and reverses the input order: each new value becomes the new head. Moving `head` into `node->next` transfers ownership of the whole remaining list; nothing is deleted.\n\nThe print loop walks with a non-owning raw pointer (`p->next.get()`), which is the right use for a raw pointer: observing without owning. When `main` ends, `~unique_ptr` destroys the head node, whose `next` is destroyed in turn, and so on down the list. The whole chain frees itself without a single `delete`.',
        tests: [
          { id: 't1', name: 'Example', input: '3\n1 2 3\n', expectedOutput: '3 2 1\n6' },
          { id: 't2', name: 'Single element', input: '1\n5\n', expectedOutput: '5\n5' },
          { id: 't3', name: 'Mixed values', input: '4\n-1 0 7 2\n', expectedOutput: '2 7 0 -1\n8', hidden: true },
          { id: 't4', name: 'Five values', input: '5\n10 20 30 40 50\n', expectedOutput: '50 40 30 20 10\n150', hidden: true },
        ],
        xp: 40,
      },
      {
        id: 'm5-smart-pointers-check-1',
        kind: 'check',
        title: 'Knowledge check',
        questions: [
          {
            id: 'm5-smart-pointers-q1',
            question: 'Which statement about `std::unique_ptr` is true?',
            options: [
              'It can be moved but not copied.',
              'It can be copied, and the last copy deletes the object.',
              'It must be released manually with `delete`.',
              'Copying one increments a reference count.',
            ],
            correctIndex: 0,
            explanation: 'A unique_ptr has exactly one owner. Copying is disabled; moving transfers ownership and leaves the source null.',
            optionFeedback: {
              1: 'That describes `std::shared_ptr`, which uses a reference count. A unique_ptr forbids copying at compile time.',
              2: 'The unique_ptr deletes its object automatically in its destructor. Manual `delete` is never needed.',
              3: 'Only `std::shared_ptr` has a reference count and `use_count()`. A unique_ptr has no count because there is only one owner.',
            },
          },
          {
            id: 'm5-smart-pointers-q2',
            question: 'You have four `std::shared_ptr` copies that all refer to one object. You destroy three of them. When is the object deleted?',
            options: [
              'When the last remaining shared_ptr is destroyed',
              'When the first copy is destroyed',
              'When the program exits, no matter how many copies remain',
              'When a weak_ptr to the object is created',
            ],
            correctIndex: 0,
            explanation: 'Each destroyed copy decrements the strong count. The object lives while at least one owner exists and is deleted when the count reaches zero.',
            optionFeedback: {
              1: 'Destroying a copy only decrements the count. The remaining copies still own the object.',
              2: 'The object is freed as soon as its last owner goes away, which may be before the program exits.',
              3: 'A weak_ptr does not own the object and does not change the strong count.',
            },
          },
          {
            id: 'm5-smart-pointers-q3',
            question: 'A parent object owns its children with `shared_ptr`, and each child holds a `shared_ptr` back to its parent. What happens?',
            options: [
              'The strong counts never reach zero, so the objects leak; the back link should be a `weak_ptr`.',
              'The compiler rejects the code because of the cycle.',
              'The objects are freed when the parent goes out of scope, because destructors run in reverse order.',
              '`shared_ptr` detects the cycle and frees both objects.',
            ],
            correctIndex: 0,
            explanation: 'A cycle of shared_ptrs keeps every strong count at least one, even after all outside owners are gone. Use a weak_ptr for the back link so it observes without owning.',
            optionFeedback: {
              1: 'The cycle is a legal run-time pattern; the problem appears as a leak, not a compile error.',
              2: 'The parent is still kept alive by the child\u2019s shared_ptr, so its destructor never runs and the children are never released.',
              3: '`shared_ptr` counts owners; it has no cycle detection. Breaking the cycle with `weak_ptr` is your job.',
            },
          },
        ],
      },
    ],
  },
];
