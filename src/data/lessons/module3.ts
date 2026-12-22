import type { Lesson } from '../../types';

/**
 * Module 3: Functions and Code Organisation.
 * Prerequisites: Modules 1–2 (variables, operators, iostream, conditionals, loops).
 */
export const module3Lessons: Lesson[] = [
  /* ================================================================== */
  /* 3.1 Writing your own functions                                     */
  /* ================================================================== */
  {
    id: 'm3-defining-functions',
    moduleId: 'm3',
    title: 'Writing your own functions',
    subtitle: 'Give names to pieces of work, call them, and return results.',
    estimatedMinutes: 20,
    xp: 100,
    objectives: [
      'Declare and define functions with parameters and return types',
      'Explain the difference between a declaration and a definition',
      'Use void functions and early returns correctly',
      'Overload a function by changing its parameter list',
    ],
    concepts: ['functions', 'overloading'],
    steps: [
      {
        id: 'm3-defining-functions-hook',
        kind: 'hook',
        title: 'The copy-paste problem',
        body: 'You need the largest of three numbers in five different places in your program. Each time, you paste the same ten lines and rename the variables.\n\nNow the rules change: "largest" must ignore negative numbers. How many places do you have to find and edit? And how do you know you found them all?',
        question: 'If you turned that logic into a reusable named block, what would it need as input, and what would it give back?',
      },
      {
        id: 'm3-defining-functions-concept-1',
        kind: 'concept',
        title: 'A function is a named piece of work',
        body: 'A function packs a task behind a name. The **declaration** tells the compiler the function\u2019s name, its parameter types and its return type. The **definition** is the body that does the work.\n\nOnce a declaration is visible, the function can be called before its definition appears in the file. A definition is also a declaration, so small single-file programs often skip the separate prototype.',
        code: `#include <iostream>

// Declaration (prototype): name, inputs, result type.
int maxOfTwo(int a, int b);

int main() {
    std::cout << maxOfTwo(3, 7) << '\\n';   // 7
    return 0;
}

// Definition: the actual body.
int maxOfTwo(int a, int b) {
    if (a > b) {
        return a;          // ends the call immediately
    }
    return b;
}`,
        caption: 'Calling a function: write its name, then the arguments in parentheses.',
        callout: {
          tone: 'tip',
          title: 'Early return',
          body: 'A function can contain several `return` statements. The first one that runs ends the call and sends its value back to the caller.',
        },
      },
      {
        id: 'm3-defining-functions-concept-2',
        kind: 'concept',
        title: 'Parameters are local copies; return sends a value back',
        body: 'Each parameter is a separate local variable, created for the call and filled with a **copy** of the argument. Changing it inside the function does not touch the caller\u2019s variable.\n\n`return expression;` evaluates the expression, converts it to the function\u2019s return type, and hands that value back. A function with return type `void` does work without sending a value back; `return;` simply leaves early.',
        code: `#include <iostream>

void printSum(int a, int b) {
    std::cout << a + b << '\\n';
}

int main() {
    int x = 4;
    printSum(x, 6);   // prints 10
    printSum(2, 3);   // prints 5
    return 0;
}`,
        callout: {
          tone: 'warning',
          title: 'Every path must return a value',
          body: 'In a non-`void` function, if control reaches the closing `}` without a `return`, the behaviour is undefined. `main` is the one special case: reaching its end is the same as returning `0`.',
        },
      },
      {
        id: 'm3-defining-functions-concept-3',
        kind: 'concept',
        title: 'Overloading: one name, several parameter lists',
        body: 'Several functions may share a name if their **parameter lists** differ. The compiler compares the argument types and counts, then picks the best match. This is **overloading**.\n\nThe return type is not part of that choice, so two functions that differ only in return type cannot coexist.',
        code: `#include <iostream>

int add(int a, int b) { return a + b; }
double add(double a, double b) { return a + b; }
int add(int a, int b, int c) { return a + b + c; }

int main() {
    std::cout << add(2, 3) << '\\n';       // int version: 5
    std::cout << add(2.5, 3.5) << '\\n';   // double version: 6
    std::cout << add(1, 2, 3) << '\\n';    // three-argument version: 6
    return 0;
}`,
        caption: 'The arguments decide which overload runs: `(2, 3)` matches the `int, int` version exactly.',
      },
      {
        id: 'm3-defining-functions-demo-1',
        kind: 'demo',
        title: 'Watch a function call change a variable, or not',
        body: 'Switch between passing by value and passing by reference, then step through the call. In this lesson, focus on the value case: the function works on its own copy and the caller\u2019s variable stays the same. Lesson 3.2 explains the reference case.',
        demo: { widget: 'passBy', fn: 'increment' },
      },
      {
        id: 'm3-defining-functions-predict-1',
        kind: 'predict',
        title: 'Predict the output',
        prompt: 'What does this program print?',
        code: `#include <iostream>

int step(int x) {
    x = x + 1;
    return x * 2;
}

int main() {
    int n = 5;
    int result = step(n);
    std::cout << n << ' ' << result << '\\n';
    return 0;
}`,
        options: ['5 12', '6 12', '5 10', '6 10'],
        correctIndex: 0,
        explanation: '`step` receives a copy of `n` named `x`, so `n` stays `5`. Inside the function, `x` becomes `6`, and `x * 2` is `12`, which is stored in `result`. The output is `5 12`.',
        optionFeedback: {
          1: 'You expected `n` to become `6`. Parameters are copies: changing `x` inside the function never touches the caller\u2019s `n`.',
          2: 'You kept the increment (`x = x + 1`) but forgot the doubling. `step` returns `x * 2` after the increment, so the result is `12`.',
          3: 'Both mistakes at once: `n` is unchanged by the call, and `return x * 2` doubles the incremented copy. The output is `5 12`.',
        },
      },
      {
        id: 'm3-defining-functions-guided-1',
        kind: 'guided',
        title: 'Guided practice: square and maximum',
        prompt: 'Complete two small functions:\n\n- `square(x)` should return `x * x`.\n- `maxOfThree(a, b, c)` should return the largest of its three arguments.\n\n`main` reads three integers `a b c`, prints `a` squared on the first line, then the largest of the three on the second line. Do not change `main`.',
        starterCode: `#include <iostream>

int square(int x) {
    return x;   // TODO: return x * x instead
}

int maxOfThree(int a, int b, int c) {
    return a;   // TODO: return the largest of a, b and c
}

int main() {
    int a = 0, b = 0, c = 0;
    std::cin >> a >> b >> c;
    std::cout << square(a) << '\\n';
    std::cout << maxOfThree(a, b, c) << '\\n';
    return 0;
}`,
        solution: `#include <iostream>

int square(int x) {
    return x * x;
}

int maxOfThree(int a, int b, int c) {
    int best = a;
    if (b > best) {
        best = b;
    }
    if (c > best) {
        best = c;
    }
    return best;
}

int main() {
    int a = 0, b = 0, c = 0;
    std::cin >> a >> b >> c;
    std::cout << square(a) << '\\n';
    std::cout << maxOfThree(a, b, c) << '\\n';
    return 0;
}`,
        hints: [
          'A function returns its result with `return`. For `square`, the expression is just `x * x`.',
          'For `maxOfThree`, do not try to write one giant expression. Keep a variable `best`, compare each candidate against it, and update `best` when you find something larger.',
          'Start with `best = a`. If `b > best`, set `best = b`. Then if `c > best`, set `best = c`. Finally return `best`.',
          '```\nbest = a\nif b > best: best = b\nif c > best: best = c\nreturn best\n```',
        ],
        explanation: '`square` is a single expression. `maxOfThree` works by keeping an invariant: after checking `a` and `b`, `best` holds the largest of those two. After checking `c`, it holds the largest of all three. This pattern scales to any number of values without deeply nested `if` statements.\n\nA common mistake is comparing without updating, for example `if (b > a) return b;`, which misses the case where `c` is larger than both.',
        tests: [
          { id: 't1', name: 'Example', input: '3 5 2\n', expectedOutput: '9\n5' },
          { id: 't2', name: 'Two equal values', input: '7 7 1\n', expectedOutput: '49\n7' },
          { id: 't3', name: 'Negative input', input: '-4 10 6\n', expectedOutput: '16\n10', hidden: true },
          { id: 't4', name: 'Zero and negatives', input: '0 -1 -9\n', expectedOutput: '0\n0', hidden: true },
        ],
        xp: 20,
      },
      {
        id: 'm3-defining-functions-challenge-1',
        kind: 'challenge',
        title: 'Challenge: maximum, minimum and total',
        prompt: 'Read three integers `a b c`. Print three lines:\n\n1. the largest of the three,\n2. the smallest of the three,\n3. their sum.\n\nWrite three separate functions (`int maximum(int a, int b, int c)`, `int minimum(int a, int b, int c)` and `int total(int a, int b, int c)`) and call each one from `main`. Do not do the work inside `main`.',
        starterCode: `#include <iostream>

// TODO: write maximum, minimum and total below.

int main() {
    int a = 0, b = 0, c = 0;
    std::cin >> a >> b >> c;

    // TODO: print maximum(a, b, c), minimum(a, b, c) and total(a, b, c),
    // each on its own line.

    return 0;
}`,
        solution: `#include <iostream>

int maximum(int a, int b, int c) {
    int best = a;
    if (b > best) {
        best = b;
    }
    if (c > best) {
        best = c;
    }
    return best;
}

int minimum(int a, int b, int c) {
    int best = a;
    if (b < best) {
        best = b;
    }
    if (c < best) {
        best = c;
    }
    return best;
}

int total(int a, int b, int c) {
    return a + b + c;
}

int main() {
    int a = 0, b = 0, c = 0;
    std::cin >> a >> b >> c;
    std::cout << maximum(a, b, c) << '\\n';
    std::cout << minimum(a, b, c) << '\\n';
    std::cout << total(a, b, c) << '\\n';
    return 0;
}`,
        hints: [
          'Each function has one job. Compare the three candidates in a loop-free way: keep a running `best` and update it with an `if`.',
          'For `maximum`, start with `best = a`, then compare `b` and `c` against `best` using `>`. For `minimum`, do exactly the same with `<`.',
          '`total` is a single expression. In `main`, three separate `std::cout` statements are enough.',
          '```\nmaximum(a, b, c):\n  best = a\n  if b > best: best = b\n  if c > best: best = c\n  return best\n\nminimum: same with <\ntotal: return a + b + c\n```',
        ],
        explanation: 'The three helpers share one shape: start from the first candidate and replace the current answer whenever a better candidate appears. `total` needs no comparisons at all.\n\nSplitting the work into named functions means each rule lives in one place. If the requirement changes to four numbers, you edit the helpers and `main` separately, and you can test the helpers without reading input.',
        tests: [
          { id: 't1', name: 'Example', input: '3 9 4\n', expectedOutput: '9\n3\n16' },
          { id: 't2', name: 'All negative', input: '-5 -2 -8\n', expectedOutput: '-2\n-8\n-15' },
          { id: 't3', name: 'All equal', input: '10 10 10\n', expectedOutput: '10\n10\n30', hidden: true },
          { id: 't4', name: 'Large and small', input: '1000000 -1000000 0\n', expectedOutput: '1000000\n-1000000\n0', hidden: true },
        ],
        xp: 40,
      },
      {
        id: 'm3-defining-functions-check-1',
        kind: 'check',
        title: 'Knowledge check',
        questions: [
          {
            id: 'm3-defining-functions-q1',
            question: 'Which statement about a function declaration is true?',
            options: [
              'It tells the compiler the function\u2019s name, parameter types and return type, so the function can be called before its body appears.',
              'It allocates memory for the function\u2019s parameters when the program starts.',
              'It runs the function body once before `main`.',
              'It must appear after the definition in the same file.',
            ],
            correctIndex: 0,
            explanation: 'A declaration is a promise to the compiler: "a function with this name and this signature exists somewhere". That is enough to type-check a call. The linker later connects the call to the one definition.',
            optionFeedback: {
              1: 'Declarations do not allocate anything. Parameters are created per call, at the moment the function is invoked.',
              2: 'Nothing runs at declaration time. A function body runs only when the function is called.',
              3: 'The order can be either way. What matters is that a declaration is visible before the call.',
            },
          },
          {
            id: 'm3-defining-functions-q2',
            question: 'Given these two overloads, what does `f(7, 2)` return?',
            code: `int f(int a, int b) { return a / b; }
double f(double a, double b) { return a / b; }`,
            options: ['3', '3.5', '4', 'The call is ambiguous and does not compile'],
            correctIndex: 0,
            explanation: 'Both arguments are `int`, so the `int, int` overload is an exact match and wins. Inside it, `7 / 2` is integer division, which gives `3`.',
            optionFeedback: {
              1: 'You expected the `double` version. Overload resolution prefers the exact match, and `(int, int)` matches `f(int, int)` exactly, so the `double` overload is not used.',
              2: 'Integer division truncates toward zero. `7 / 2` is `3`, not `4`; rounding up would need an explicit floating-point division.',
              3: 'The call is not ambiguous: an exact match beats a conversion. Ambiguity would happen with mixed arguments such as `f(7, 2.0)`.',
            },
          },
          {
            id: 'm3-defining-functions-q3',
            question: 'What happens if control reaches the closing brace of a non-`void` function without executing a `return` statement?',
            options: [
              'The behaviour is undefined.',
              'The function returns `0`.',
              'The compiler always refuses to compile the program.',
              'The function returns the last value that was assigned inside it.',
            ],
            correctIndex: 0,
            explanation: 'The C++ standard leaves a value-returning function that "flows off the end" as undefined behaviour. Compilers usually warn, but they are not required to reject it, and there is no default return value.',
            optionFeedback: {
              1: 'Only `main` has the special rule that reaching the end means `return 0;`. Other functions have no implicit return value.',
              2: 'Compilers typically issue a warning (for example `-Wreturn-type`), not an error. Never rely on a warning to keep you safe.',
              3: 'The returned value is not defined by the language. It is not whatever happened to be in the return register or the last local variable.',
            },
          },
        ],
      },
    ],
  },

  /* ================================================================== */
  /* 3.2 Pass by value, reference and const reference                   */
  /* ================================================================== */
  {
    id: 'm3-pass-by-value-or-reference',
    moduleId: 'm3',
    title: 'Pass by value, reference and const reference',
    subtitle: 'Choose whether a function works on a copy or on the caller\u2019s own object.',
    estimatedMinutes: 20,
    xp: 100,
    objectives: [
      'Explain what happens to arguments when passed by value',
      'Use `T&` parameters to modify the caller\u2019s object',
      'Use `const T&` for read-only parameters that should not be copied',
      'Recognise dangling references and choose the right parameter style',
    ],
    concepts: ['references', 'functions'],
    steps: [
      {
        id: 'm3-pass-by-value-or-reference-hook',
        kind: 'hook',
        title: 'The swap that did nothing',
        body: 'You write a `swapValues(a, b)` function, call it from `main`, and print the two variables afterwards. They are unchanged. You check the function body three times: it really does assign `a = b` and `b = temp`.\n\nSo the function worked. But what exactly did it work on?',
        question: 'Where did the values live that `swapValues` modified, and why did `main` never see the change?',
      },
      {
        id: 'm3-pass-by-value-or-reference-concept-1',
        kind: 'concept',
        title: 'Pass by value copies',
        body: 'By default, every argument is **copied** into the parameter. The function works on its own local copy, and the caller\u2019s variable is untouched when the call ends.\n\nFor small types such as `int`, `double` and `bool`, copying is cheap, and a copy also gives the function freedom to modify the parameter without side effects.',
        code: `#include <iostream>

void addOne(int x) {
    x = x + 1;      // changes the copy only
}

int main() {
    int score = 10;
    addOne(score);
    std::cout << score << '\\n';   // still 10
    return 0;
}`,
        caption: 'The parameter `x` is a different object from `score`.',
      },
      {
        id: 'm3-pass-by-value-or-reference-concept-2',
        kind: 'concept',
        title: 'References are aliases',
        body: 'An `int&` is a **reference**: another name for an existing `int`. It does not hold a copy and it does not have its own address. When a parameter is a reference, the function receives a name for the caller\u2019s object, so assignments through it change the caller\u2019s variable.\n\nA reference must be initialised when it is declared, and it cannot later be made to refer to a different object. `x = y;` on a reference assigns to the object it names; it does not "reseat" it.',
        code: `#include <iostream>

void addOne(int& x) {
    x = x + 1;      // changes the caller's variable
}

int main() {
    int score = 10;
    addOne(score);
    std::cout << score << '\\n';   // 11
    return 0;
}`,
        callout: {
          tone: 'insight',
          title: 'A reference is not a pointer',
          body: 'You never need to dereference a reference with `*`, and a reference cannot be null. The compiler simply treats the reference as another name for the same object.',
        },
      },
      {
        id: 'm3-pass-by-value-or-reference-concept-3',
        kind: 'concept',
        title: 'const references: read without copying',
        body: 'Copying a large object such as a long `std::string` costs time and memory. A **`const` reference** parameter gives the function read-only access to the caller\u2019s object without copying it, and the compiler rejects any attempt to modify it.\n\nUse the rule of thumb: pass small types (`int`, `double`, `bool`, pointers) by value; pass larger read-only objects by `const&`; pass by non-const `T&` only when the function is meant to modify the caller\u2019s object and return the result that way.',
        code: `#include <iostream>
#include <string>

int lengthOf(const std::string& text) {
    return static_cast<int>(text.size());
}

int main() {
    std::string name = "FORGE";
    std::cout << lengthOf(name) << '\\n';        // 5
    std::cout << lengthOf("compiler") << '\\n';  // 8
    return 0;
}`,
        caption: 'Inside `lengthOf`, `text` is read-only. The string is never copied.',
        callout: {
          tone: 'warning',
          title: 'Never return a reference to a local',
          body: 'A local variable is destroyed when its function returns. A reference to it then points at an object that no longer exists, and using it is undefined behaviour. Return by value instead, or return a reference to something that outlives the call.',
        },
      },
      {
        id: 'm3-pass-by-value-or-reference-demo-1',
        kind: 'demo',
        title: 'Swap: value versus reference',
        body: 'Choose how `swap` receives its parameters, then run the call. With value parameters the caller\u2019s variables keep their old values. With reference parameters, the aliases let the function exchange the caller\u2019s data.',
        demo: { widget: 'passBy', fn: 'swap' },
      },
      {
        id: 'm3-pass-by-value-or-reference-demo-2',
        kind: 'demo',
        title: 'Append: value versus const reference',
        body: 'Now compare the three parameter styles for a container-like value. Try to spot which versions compile and which ones are rejected, and why a `const` reference refuses modification.',
        demo: { widget: 'passBy', fn: 'append' },
      },
      {
        id: 'm3-pass-by-value-or-reference-predict-1',
        kind: 'predict',
        title: 'Predict the output',
        prompt: 'Three parameters, three different parameter styles. What does the program print?',
        code: `#include <iostream>

void touch(int a, int& b, const int& c) {
    a = a + c;      // a is a copy: 1 + 3 = 4
    b = a * 50;     // b refers to y: 4 * 50 = 200
}

int main() {
    int x = 1, y = 2, z = 3;
    touch(x, y, z);
    std::cout << x << ' ' << y << ' ' << z << '\\n';
    return 0;
}`,
        options: ['1 200 3', '100 200 3', '1 2 3', '100 2 3'],
        correctIndex: 0,
        explanation: '`a` is a copy, so `a = a + c` changes only the copy and `x` stays `1`. `b` is a non-const reference bound to `y`, so `b = a * 50` changes `y` to `4 * 50 = 200`. `c` is a `const` reference: the function reads `z` through it but cannot modify `z`. The output is `1 200 3`.',
        optionFeedback: {
          1: 'You correctly applied the reference to `y`, but `a` is passed by value. Assigning to `a` changes the local copy, not `x`.',
          2: 'You treated all three like copies. `b` is `int&`, a non-const reference, so assigning to `b` modifies `y` in the caller.',
          3: 'This is the reverse mistake: `x` is passed by value, so it stays `1`; `y` is the one that changes.',
        },
      },
      {
        id: 'm3-pass-by-value-or-reference-guided-1',
        kind: 'guided',
        title: 'Guided practice: fix the swap',
        prompt: 'This program reads two integers, calls `swapValues`, and prints them. Right now it prints the inputs in the same order.\n\nFix `swapValues` so that it swaps the caller\u2019s variables. You may change its **parameter list**, but do not change its name or anything inside `main`.',
        starterCode: `#include <iostream>

// TODO: make this function swap the caller's variables.
void swapValues(int a, int b) {
    int temp = a;
    a = b;
    b = temp;
}

int main() {
    int x = 0, y = 0;
    std::cin >> x >> y;
    swapValues(x, y);
    std::cout << x << ' ' << y << '\\n';
    return 0;
}`,
        solution: `#include <iostream>

void swapValues(int& a, int& b) {
    int temp = a;
    a = b;
    b = temp;
}

int main() {
    int x = 0, y = 0;
    std::cin >> x >> y;
    swapValues(x, y);
    std::cout << x << ' ' << y << '\\n';
    return 0;
}`,
        hints: [
          'The body of `swapValues` is already correct. The problem is that it swaps two copies.',
          'Think about what parameter type makes `a` another name for the caller\u2019s variable instead of a new object.',
          'Change the parameter list from `(int a, int b)` to `(int& a, int& b)`. Nothing else needs to change.',
          '```\nvoid swapValues(int& a, int& b):\n  temp = a\n  a = b\n  b = temp\n```',
        ],
        explanation: 'With value parameters, `x` and `y` are copied into `a` and `b`; the swap happens on the copies and they are discarded when the call returns. Changing the parameters to `int&` makes `a` and `b` aliases for `x` and `y`, so the same three assignments now operate on the caller\u2019s variables.\n\nIf tests still fail, check that you changed the parameter list and not the call: `swapValues(x, y)` stays the same, because a reference parameter is used exactly like a normal variable.',
        tests: [
          { id: 't1', name: 'Example', input: '3 8\n', expectedOutput: '8 3' },
          { id: 't2', name: 'Negative first', input: '-1 5\n', expectedOutput: '5 -1' },
          { id: 't3', name: 'Equal values', input: '7 7\n', expectedOutput: '7 7', hidden: true },
          { id: 't4', name: 'Zero and a large value', input: '0 100\n', expectedOutput: '100 0', hidden: true },
        ],
        xp: 20,
      },
      {
        id: 'm3-pass-by-value-or-reference-challenge-1',
        kind: 'challenge',
        title: 'Challenge: sort three values with references',
        prompt: 'Read three integers `x y z` and print them in ascending order on one line, separated by single spaces.\n\nYou must do the ordering in a function `void sortThree(int& a, int& b, int& c)`. Write a second helper `void swapValues(int& a, int& b)` and use it inside `sortThree`. Do not use arrays or `std::sort`, only comparisons and swaps.',
        starterCode: `#include <iostream>

// TODO: swap the values that a and b refer to.
void swapValues(int& a, int& b) {
    // TODO
}

// TODO: order the values so that a <= b <= c.
void sortThree(int& a, int& b, int& c) {
    // TODO
}

int main() {
    int x = 0, y = 0, z = 0;
    std::cin >> x >> y >> z;
    sortThree(x, y, z);
    std::cout << x << ' ' << y << ' ' << z << '\\n';
    return 0;
}`,
        solution: `#include <iostream>

void swapValues(int& a, int& b) {
    int temp = a;
    a = b;
    b = temp;
}

void sortThree(int& a, int& b, int& c) {
    if (a > b) {
        swapValues(a, b);
    }
    if (b > c) {
        swapValues(b, c);
    }
    if (a > b) {
        swapValues(a, b);
    }
}

int main() {
    int x = 0, y = 0, z = 0;
    std::cin >> x >> y >> z;
    sortThree(x, y, z);
    std::cout << x << ' ' << y << ' ' << z << '\\n';
    return 0;
}`,
        hints: [
          '`swapValues` needs three assignments and one temporary variable. The parameters must be references so the caller\u2019s values change.',
          'For three values, three comparisons are enough. Think of moving the largest value to the right step by step.',
          '1. If `a > b`, swap them. 2. If `b > c`, swap them. Now `c` holds the largest. 3. If `a > b`, swap them again; now `a <= b <= c`.',
          '```\nswap(a, b): temp = a; a = b; b = temp\n\nif a > b: swap(a, b)\nif b > c: swap(b, c)\nif a > b: swap(a, b)\n```',
        ],
        explanation: 'After the first swap, the first two values are in order. The second comparison moves the largest of the three into `c`. The last comparison fixes the order of the first two without disturbing `c`, because `a` and `b` are both at most the previous `b`, which is now at most `c`.\n\nThe key idea is that `swapValues` and `sortThree` take references, so every assignment inside them changes the variables in `main`. If you forget one `&`, the corresponding swaps silently do nothing.',
        tests: [
          { id: 't1', name: 'Example', input: '3 1 2\n', expectedOutput: '1 2 3' },
          { id: 't2', name: 'First two equal', input: '9 9 1\n', expectedOutput: '1 9 9' },
          { id: 't3', name: 'Reverse order', input: '5 4 3\n', expectedOutput: '3 4 5', hidden: true },
          { id: 't4', name: 'Negatives', input: '-1 0 -5\n', expectedOutput: '-5 -1 0', hidden: true },
          { id: 't5', name: 'All equal', input: '2 2 2\n', expectedOutput: '2 2 2', hidden: true },
        ],
        xp: 40,
      },
      {
        id: 'm3-pass-by-value-or-reference-check-1',
        kind: 'check',
        title: 'Knowledge check',
        questions: [
          {
            id: 'm3-pass-by-value-or-reference-q1',
            question: 'A function only needs to read a large `std::string` parameter. Which parameter type is usually the best choice?',
            options: [
              '`const std::string&`: no copy is made and the function cannot modify the string',
              '`std::string` by value: it is always faster than a reference',
              '`std::string&`: a non-const reference is required for read-only access',
              '`std::string*`: pointers are the only way to pass strings without copying',
            ],
            correctIndex: 0,
            explanation: '`const std::string&` binds directly to the caller\u2019s string, so there is no copy, and the `const` makes modification a compile error. It is the standard choice for read-only parameters of non-trivial types.',
            optionFeedback: {
              1: 'Passing by value copies the whole string on every call. For a long string that is wasted work, and the function only reads it.',
              2: 'A non-const reference works, but it tells the reader the function may modify the string. Use `const&` to express "read only" and let the compiler enforce it.',
              3: 'Pointers also avoid a copy, but references are simpler: no `*` or `->`, and a reference cannot be null.',
            },
          },
          {
            id: 'm3-pass-by-value-or-reference-q2',
            question: 'What happens if you write `int& r;` without an initialiser?',
            options: [
              'It does not compile: a reference must be initialised when it is declared.',
              'It compiles; `r` is a reference that refers to nothing until you assign to it.',
              'It compiles; `r` refers to the value `0`.',
              'It compiles with a warning; `r` becomes a null reference.',
            ],
            correctIndex: 0,
            explanation: 'A reference is bound to an object at the moment it is created and can never be rebound. The compiler therefore requires an initialiser. There is no such thing as a null reference.',
            optionFeedback: {
              1: 'You cannot bind a reference later. Writing `r = x;` after the declaration assigns the value of `x` to the object `r` already refers to.',
              2: 'A reference does not refer to an address or a default value. It must name an existing object from the start.',
              3: 'References cannot be null, and there is no warning mode where this compiles. The declaration is rejected.',
            },
          },
          {
            id: 'm3-pass-by-value-or-reference-q3',
            question: 'Why is returning a reference to a local variable a bug?',
            options: [
              'The local object is destroyed when the function returns, so the reference dangles.',
              'References can never be returned from functions.',
              'The caller silently receives a copy instead of a reference.',
              'It only fails when the local variable is declared `const`.',
            ],
            correctIndex: 0,
            explanation: 'Automatic local variables live until the end of their block. Once the function returns, the object is gone, but the caller still holds a reference to its old location. Using it is undefined behaviour.',
            optionFeedback: {
              1: 'Returning a reference is fine when it refers to something that outlives the call, such as a static object or an object passed in by reference.',
              2: 'The compiler does not turn the reference into a copy. The returned reference still points at the destroyed local variable.',
              3: '`const` makes no difference to lifetime. The local is destroyed at the end of the function either way.',
            },
          },
        ],
      },
    ],
  },

  /* ================================================================== */
  /* 3.3 Scope and lifetime                                             */
  /* ================================================================== */
  {
    id: 'm3-scope-and-lifetime',
    moduleId: 'm3',
    title: 'Scope and lifetime',
    subtitle: 'Where a name is visible, and how long its object exists.',
    estimatedMinutes: 18,
    xp: 100,
    objectives: [
      'Predict where a variable name is visible and where it is hidden',
      'Explain why global variables make programs harder to reason about',
      'Use `static` local variables to keep state between calls',
      'Distinguish scope (visibility of a name) from lifetime (existence of an object)',
    ],
    concepts: ['scope'],
    steps: [
      {
        id: 'm3-scope-and-lifetime-hook',
        kind: 'hook',
        title: 'A variable that refuses to disappear',
        body: 'A variable declared inside an `if` block is gone when the block ends. You cannot use its name afterwards.\n\nBut a local variable marked `static` inside a function keeps its value from one call to the next, even though the name is only visible inside that function. How can something be "out of scope" and still alive?',
        question: 'What is the difference between where a name can be written and how long the object behind it exists?',
      },
      {
        id: 'm3-scope-and-lifetime-concept-1',
        kind: 'concept',
        title: 'Block scope and shadowing',
        body: 'A name is visible from the point where it is declared until the end of the block that contains it. Inside a nested block you may declare a **new** variable with the same name; it **shadows** the outer one for the rest of that block.\n\nShadowing is legal but confusing. It is a common cause of bugs where the inner variable is modified and the outer one is printed.',
        code: `#include <iostream>

int main() {
    int total = 10;
    {
        int total = 3;                 // a new variable that hides the outer one
        std::cout << total << '\\n';   // 3
    }
    std::cout << total << '\\n';       // 10
    return 0;
}`,
        callout: {
          tone: 'tip',
          title: 'Turn on shadow warnings',
          body: 'Compilers can warn about shadowed names (for example with `-Wshadow`). Enabling that warning in new code catches this class of bug early.',
        },
      },
      {
        id: 'm3-scope-and-lifetime-concept-2',
        kind: 'concept',
        title: 'Global variables: long life, wide visibility',
        body: 'A variable declared outside every function is a **global variable**. It is created before `main` starts, lives until the program ends, and is visible to every function below its declaration in the same file.\n\nGlobals are tempting because they avoid passing values around. The cost is hidden state: a function\u2019s result now depends on variables you cannot see at the call site, and any function can change them at any time. Prefer parameters and return values; use globals only for true constants such as `constexpr` configuration.',
        code: `#include <iostream>

int callCount = 0;   // global: visible to every function below

void greet() {
    ++callCount;
    std::cout << "Hello" << '\\n';
}

int main() {
    greet();
    greet();
    std::cout << callCount << '\\n';   // 2
    return 0;
}`,
        caption: '`greet` depends on and modifies a variable that is not listed in its signature.',
      },
      {
        id: 'm3-scope-and-lifetime-concept-3',
        kind: 'concept',
        title: 'Lifetime, stack frames and static locals',
        body: 'Scope is about **names**. Lifetime is about **objects**. For ordinary local variables the two end together: the object is created when its declaration runs, lives in the function\u2019s stack frame, and is destroyed when the block ends.\n\nA `static` local variable is different. Its name is still local to the function, but the object is created once, before the first time control reaches the declaration, and lives until the program ends. Each call shares the same object.',
        code: `#include <iostream>

int nextId() {
    static int id = 0;   // created once; keeps its value between calls
    return ++id;
}

int main() {
    std::cout << nextId() << ' ' << nextId() << ' ' << nextId() << '\\n';
    return 0;            // prints: 1 2 3
}`,
        callout: {
          tone: 'insight',
          title: 'Scope is not lifetime',
          body: 'A `static` local has block scope but program lifetime. A global has file scope and program lifetime. An ordinary local has block scope and automatic lifetime. Keep the two ideas separate and most "why did this variable vanish?" bugs become easy to explain.',
        },
      },
      {
        id: 'm3-scope-and-lifetime-demo-1',
        kind: 'demo',
        title: 'Stack frames in memory',
        body: 'Step through the program and watch the stack frame for `main` and the frame for `addOne` appear and disappear. Notice that parameters and locals belong to the frame of the call that created them.',
        demo: { widget: 'memory', scenario: 'basic' },
      },
      {
        id: 'm3-scope-and-lifetime-predict-1',
        kind: 'predict',
        title: 'Predict the output',
        prompt: '`bump` is called three times. What does the program print?',
        code: `#include <iostream>

int bump() {
    static int count = 0;
    int local = 0;
    ++count;
    ++local;
    return count + local;
}

int main() {
    std::cout << bump() << ' ' << bump() << ' ' << bump() << '\\n';
    return 0;
}`,
        options: ['2 3 4', '2 2 2', '1 2 3', '3 5 7'],
        correctIndex: 0,
        explanation: '`count` is `static`, so one object is shared by all calls: it becomes `1`, `2`, `3`. `local` is an ordinary local, recreated as `0` on every call, so it always ends at `1`. Each call returns `count + 1`, giving `2 3 4`.',
        optionFeedback: {
          1: 'You treated `count` like an ordinary local that resets each time. `static` makes it keep its value between calls, so `count` grows: 1, 2, 3.',
          2: 'You treated `local` as if it persisted too. Only `count` is `static`; `local` is created fresh on every call, so each return value is one more than `count`.',
          3: 'You let both variables persist and added them differently. `local` always ends at `1`, and `count` is 1, 2, 3, so the results are 2, 3, 4.',
        },
      },
      {
        id: 'm3-scope-and-lifetime-guided-1',
        kind: 'guided',
        title: 'Guided practice: the discount that never applied',
        prompt: '`finalPrice` should give a 10% discount to any price over 100, using integer arithmetic: `price * 90 / 100`. Right now the program prints the full price even for large orders.\n\nThe bug is a shadowed variable. Fix `finalPrice` without changing `main`.',
        starterCode: `#include <iostream>

int finalPrice(int price) {
    int result = price;
    if (price > 100) {
        int result = price * 90 / 100;   // BUG: this result hides the outer one
    }
    return result;
}

int main() {
    int p = 0;
    std::cin >> p;
    std::cout << finalPrice(p) << '\\n';
    return 0;
}`,
        solution: `#include <iostream>

int finalPrice(int price) {
    int result = price;
    if (price > 100) {
        result = price * 90 / 100;
    }
    return result;
}

int main() {
    int p = 0;
    std::cin >> p;
    std::cout << finalPrice(p) << '\\n';
    return 0;
}`,
        hints: [
          'Trace which `result` the `return` statement reads. There are two variables named `result` in this function.',
          'The inner declaration `int result = ...` creates a brand-new variable that only exists inside the `if` block. The outer `result` is never changed.',
          'Remove the `int` from the line inside the `if` block, so the assignment writes to the outer `result`.',
          '```\nresult = price\nif price > 100:\n    result = price * 90 / 100\nreturn result\n```',
        ],
        explanation: 'The inner `int result` declares a second variable. It is initialised with the discounted value and immediately destroyed at the end of the `if` block. The outer `result` is still `price`, so the function returns the undiscounted amount.\n\nRemoving `int` turns the line into an assignment to the existing outer variable. A useful habit: after writing a nested block, ask "which declaration does this name refer to here?". Compiling with `-Wshadow` reports the problem for you.',
        tests: [
          { id: 't1', name: 'Example: order over 100', input: '200\n', expectedOutput: '180' },
          { id: 't2', name: 'No discount under 100', input: '80\n', expectedOutput: '80' },
          { id: 't3', name: 'Exactly 100 is not over 100', input: '100\n', expectedOutput: '100', hidden: true },
          { id: 't4', name: 'Just over the threshold', input: '101\n', expectedOutput: '90', hidden: true },
          { id: 't5', name: 'Large order', input: '1000\n', expectedOutput: '900', hidden: true },
        ],
        xp: 20,
      },
      {
        id: 'm3-scope-and-lifetime-challenge-1',
        kind: 'challenge',
        title: 'Challenge: sequential ids with a static counter',
        prompt: 'Read an integer `n` and print the integers `1` through `n`, one per line.\n\nEach number must be produced by calling `int nextId()` once. `nextId` must keep its counter in a **`static` local variable** inside the function, not in a global variable, and not in `main`. `nextId` returns `1` on its first call, `2` on its second, and so on.',
        starterCode: `#include <iostream>

// TODO: return 1 on the first call, 2 on the second, and so on.
// Keep the counter in a static local variable.
int nextId() {
    return 0;   // TODO
}

int main() {
    int n = 0;
    std::cin >> n;
    for (int i = 0; i < n; ++i) {
        // TODO: print nextId() on its own line
    }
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
        std::cout << nextId() << '\\n';
    }
    return 0;
}`,
        hints: [
          'A `static` local keeps its value between calls. Declare the counter inside `nextId` and mark it `static`.',
          'The counter should start at `0`, and each call should increment it before returning, so the first call returns `1`.',
          '1. Declare `static int id = 0;` inside `nextId`. 2. Return `++id`. 3. In `main`, print `nextId()` inside the loop.',
          '```\nnextId():\n  static int id = 0\n  return ++id   // pre-increment: increment first, then return\n```',
        ],
        explanation: 'The `static` keyword gives the local variable **static storage duration**: it is created once, before the first call, and destroyed only when the program ends. The function\u2019s scope still hides the name from the rest of the program, so the only way to change it is through `nextId`.\n\n`return ++id` increments first and returns the new value, which gives `1` on the first call. `return id++` would return the old value first and give `0, 1, 2`. Watch for that off-by-one when you use increment operators.',
        tests: [
          { id: 't1', name: 'Example', input: '3\n', expectedOutput: '1\n2\n3' },
          { id: 't2', name: 'Single id', input: '1\n', expectedOutput: '1' },
          { id: 't3', name: 'Zero calls', input: '0\n', expectedOutput: '', hidden: true },
          { id: 't4', name: 'Five ids', input: '5\n', expectedOutput: '1\n2\n3\n4\n5', hidden: true },
        ],
        xp: 40,
      },
      {
        id: 'm3-scope-and-lifetime-check-1',
        kind: 'check',
        title: 'Knowledge check',
        questions: [
          {
            id: 'm3-scope-and-lifetime-q1',
            question: 'What is the difference between scope and lifetime?',
            options: [
              'Scope is where a name can be used; lifetime is how long the object exists.',
              'They describe the same thing: both end at the closing brace of the block.',
              'Scope is how long the object exists; lifetime is where the name is visible.',
              'Lifetime applies only to globals; scope applies only to local variables.',
            ],
            correctIndex: 0,
            explanation: 'Scope is a compile-time property of a name: the region of code where it can be written. Lifetime is a run-time property of an object: from its creation to its destruction. They usually match for locals, but a `static` local has block scope and program lifetime.',
            optionFeedback: {
              1: 'For ordinary locals they end together, but not always. A `static` local inside a function has block scope and still lives until the program ends.',
              2: 'This swaps the two ideas. A name is visible in a region (scope); an object exists for a period (lifetime).',
              3: 'Both concepts apply to every kind of variable. Locals, globals and static locals each have a scope and a lifetime.',
            },
          },
          {
            id: 'm3-scope-and-lifetime-q2',
            question: 'What does this program print?',
            code: `#include <iostream>

int main() {
    int x = 5;
    if (x > 0) {
        int x = 10;
        std::cout << x << ' ';
    }
    std::cout << x << '\\n';
    return 0;
}`,
            options: ['10 5', '10 10', '5 5', '5 10'],
            correctIndex: 0,
            explanation: 'The declaration inside the `if` block creates a new variable that shadows the outer `x` only within that block. The first print shows the inner value, `10`. After the block ends, the name refers to the outer `x` again, which is still `5`.',
            optionFeedback: {
              1: 'You let the inner assignment change the outer variable. `int x = 10;` creates a new object inside the block; the outer `x` is untouched.',
              2: 'You ignored the inner declaration. The print inside the block uses the inner `x`, which is `10`.',
              3: 'You swapped the two values: the inner scope prints first (10), then the outer scope (5).',
            },
          },
          {
            id: 'm3-scope-and-lifetime-q3',
            question: 'Which is the strongest reason to avoid global variables in most programs?',
            options: [
              'Functions that use them depend on hidden state, which makes behaviour hard to follow and test.',
              'Globals are always slower to read and write than local variables.',
              'Globals cannot be modified after `main` starts.',
              'Globals are destroyed when the function that declared them returns.',
            ],
            correctIndex: 0,
            explanation: 'A global can be read and changed by any function, so a function\u2019s behaviour depends on more than its parameters. Passing data in and returning results makes each function understandable on its own and easy to test. Speed is not the main issue, and `constexpr` globals for constants are fine.',
            optionFeedback: {
              1: 'Performance is not the reason. The problem is visibility and hidden dependencies between functions.',
              2: 'Globals are mutable by default; any function can change them. That is exactly the problem.',
              3: 'Globals are created before `main` and destroyed after `main` ends. They never belong to a function.',
            },
          },
        ],
      },
    ],
  },

  /* ================================================================== */
  /* 3.4 Recursion                                                      */
  /* ================================================================== */
  {
    id: 'm3-recursion',
    moduleId: 'm3',
    title: 'Recursion',
    subtitle: 'Solve a problem by solving a smaller copy of the same problem.',
    estimatedMinutes: 22,
    xp: 110,
    objectives: [
      'Identify the base case and the recursive case in a recursive function',
      'Trace a recursive call on the call stack',
      'Convert a simple recursive definition into C++',
      'Explain why naive recursion can be exponentially slow and when iteration is better',
    ],
    concepts: ['recursion'],
    steps: [
      {
        id: 'm3-recursion-hook',
        kind: 'hook',
        title: 'Opening a set of Russian dolls',
        body: 'To open a set of Russian dolls, you open the outer doll, and then apply the same instruction to the doll inside. You stop when there is no doll inside, or when the smallest doll cannot be opened.\n\nA recursive function works the same way: it calls itself on a smaller version of the problem. The self-call is the easy part. The hard part is knowing exactly when to stop.',
        question: 'What would happen if the instruction never said when to stop?',
      },
      {
        id: 'm3-recursion-concept-1',
        kind: 'concept',
        title: 'Base case and recursive case',
        body: 'Every recursive function needs two parts:\n\n- a **base case** that returns an answer directly without calling itself,\n- a **recursive case** that calls the function with a smaller or simpler input.\n\nThe recursive calls must move toward a base case; otherwise the recursion never ends.',
        code: `#include <iostream>

int sumTo(int n) {
    if (n <= 0) {              // base case: stop here
        return 0;
    }
    return n + sumTo(n - 1);   // recursive case: smaller problem
}

int main() {
    std::cout << sumTo(4) << '\\n';   // 4 + 3 + 2 + 1 + 0 = 10
    return 0;
}`,
        callout: {
          tone: 'warning',
          title: 'Stack overflow is a crash, not a wrong answer',
          body: 'Each pending call keeps its own stack frame. If the base case is missing or never reached, frames pile up until the stack runs out. The program terminates abnormally; it does not simply return a default value.',
        },
      },
      {
        id: 'm3-recursion-concept-2',
        kind: 'concept',
        title: 'What the call stack does',
        body: 'A call to a recursive function pauses while its inner call runs. Each paused call keeps its own frame with its own copy of the parameters and local variables.\n\nWhen a call reaches its base case, it returns a value to the call that is waiting, which can then finish its own calculation and return in turn. The work after the recursive call happens **on the way back up**.',
        code: `int factorial(int n) {
    if (n <= 1) {            // base case: 0! = 1 and 1! = 1
        return 1;
    }
    return n * factorial(n - 1);
}`,
        caption: '`factorial(4)` waits for `factorial(3)`, which waits for `factorial(2)`, and so on. The multiplications run in reverse order as the calls return.',
      },
      {
        id: 'm3-recursion-concept-3',
        kind: 'concept',
        title: 'Elegant is not always efficient',
        body: 'Recursion is a natural fit when a problem is made of smaller copies of itself, such as walking a tree of possibilities. But a direct translation of a recursive definition can repeat work.\n\nNaive Fibonacci calls `fibonacci(n - 1)` and `fibonacci(n - 2)`, and those two calls overlap. The same values are recomputed again and again. The number of calls grows exponentially: `fibonacci(40)` makes well over a billion calls and takes seconds, while a loop does 40 additions.',
        code: `int fibonacci(int n) {
    if (n <= 1) {
        return n;
    }
    return fibonacci(n - 1) + fibonacci(n - 2);   // exponential work
}`,
        caption: 'Storing already-computed results (memoisation) removes the repetition; a loop removes the call overhead too. You will meet both ideas in Module 10.',
        callout: {
          tone: 'tip',
          title: 'Choosing between recursion and iteration',
          body: 'Use recursion when the data itself is nested or branching (trees, graphs, divide and conquer). Use a loop when you are simply counting or accumulating a sequence. Any recursion can be rewritten as a loop with an explicit stack.',
        },
      },
      {
        id: 'm3-recursion-demo-1',
        kind: 'demo',
        title: 'Watch the call stack compute a factorial',
        body: 'Step through `factorial(4)`. Watch the frames grow while the function keeps calling itself, then shrink as each waiting call multiplies and returns its result.',
        demo: { widget: 'callStack', fn: 'factorial', n: 4 },
      },
      {
        id: 'm3-recursion-demo-2',
        kind: 'demo',
        title: 'Watch the overlapping calls of Fibonacci',
        body: 'Step through `fibonacci(5)`. Count how many times the same input is computed. Then imagine `n = 40`: the tree of calls keeps doubling in size.',
        demo: { widget: 'callStack', fn: 'fibonacci', n: 5 },
      },
      {
        id: 'm3-recursion-predict-1',
        kind: 'predict',
        title: 'Predict the output',
        prompt: 'What does this program print?',
        code: `#include <iostream>

int mystery(int n) {
    if (n == 0) {
        return 1;
    }
    return n * mystery(n - 1);
}

int main() {
    std::cout << mystery(4) + mystery(2) << '\\n';
    return 0;
}`,
        options: ['26', '24', '12', '30'],
        correctIndex: 0,
        explanation: '`mystery` is factorial: `mystery(4) = 4 * 3 * 2 * 1 * 1 = 24`, and `mystery(2) = 2 * 1 * 1 = 2`. The program prints their sum, `24 + 2 = 26`.',
        optionFeedback: {
          1: 'You computed `mystery(4) = 24` correctly but ignored the `+ mystery(2)` part of the expression.',
          2: 'You treated `mystery` as a sum. Look at the operator: it is `n * mystery(n - 1)`, a product, so `mystery(4)` is 24, not 10.',
          3: 'You computed the second call as `mystery(2) = 6` (as if it were 3!). With base case `mystery(0) = 1`, `mystery(2) = 2 * mystery(1) = 2`.',
        },
      },
      {
        id: 'm3-recursion-guided-1',
        kind: 'guided',
        title: 'Guided practice: recursive factorial',
        prompt: 'Complete `factorial` so that it returns `n!` for `0 <= n <= 12`, using recursion.\n\nRecall that `0! = 1` and `n! = n * (n - 1)!` for `n >= 1`. Do not use loops. Do not change `main`.',
        starterCode: `#include <iostream>

// TODO: return n! using recursion. Remember that 0! = 1.
int factorial(int n) {
    return 1;   // wrong for n > 1
}

int main() {
    int n = 0;
    std::cin >> n;
    std::cout << factorial(n) << '\\n';
    return 0;
}`,
        solution: `#include <iostream>

int factorial(int n) {
    if (n <= 1) {
        return 1;
    }
    return n * factorial(n - 1);
}

int main() {
    int n = 0;
    std::cin >> n;
    std::cout << factorial(n) << '\\n';
    return 0;
}`,
        hints: [
          'A recursive function needs a stopping condition and a smaller self-call. What is the smallest input, and what is `n!` then?',
          'For every `n` greater than 1, `n!` equals `n` times `(n - 1)!`. Let the function compute `(n - 1)!` by calling itself.',
          '1. If `n <= 1`, return `1`. 2. Otherwise return `n * factorial(n - 1)`.',
          '```\nfactorial(n):\n  if n <= 1: return 1\n  return n * factorial(n - 1)\n```',
        ],
        explanation: 'The base case `n <= 1` covers both `0!` and `1!`, which are both `1`. For larger `n`, the function trusts `factorial(n - 1)` to return the right value and multiplies it by `n`. That trust is valid by induction: if the function is correct for `n - 1`, it is correct for `n`, and the base case starts the chain.\n\nA common mistake is using `if (n == 0) return 0;`, which makes every result zero. Another is forgetting the base case entirely, which ends in a stack overflow.',
        tests: [
          { id: 't1', name: 'Example', input: '5\n', expectedOutput: '120' },
          { id: 't2', name: 'Zero factorial', input: '0\n', expectedOutput: '1' },
          { id: 't3', name: 'One factorial', input: '1\n', expectedOutput: '1', hidden: true },
          { id: 't4', name: 'Ten factorial', input: '10\n', expectedOutput: '3628800', hidden: true },
          { id: 't5', name: 'Largest allowed', input: '12\n', expectedOutput: '479001600', hidden: true },
        ],
        xp: 20,
      },
      {
        id: 'm3-recursion-challenge-1',
        kind: 'challenge',
        title: 'Challenge: recursive integer power',
        prompt: 'Read two integers `base` and `exponent` (`-10 <= base <= 10`, `0 <= exponent <= 18`) and print `base` raised to `exponent`.\n\nRules:\n\n- Compute the result **recursively**; do not use a loop or `std::pow`.\n- Any base raised to the power `0` is `1` (including `0^0` for this exercise).\n- Use `long long` for the result. Every valid answer fits in a signed 64-bit integer.',
        starterCode: `#include <iostream>

// TODO: compute base^exponent recursively.
// Any base to the power 0 is 1.
long long power(long long base, int exponent) {
    return 1;   // wrong for exponent > 0
}

int main() {
    long long base = 0;
    int exponent = 0;
    std::cin >> base >> exponent;
    std::cout << power(base, exponent) << '\\n';
    return 0;
}`,
        solution: `#include <iostream>

long long power(long long base, int exponent) {
    if (exponent == 0) {
        return 1;
    }
    return base * power(base, exponent - 1);
}

int main() {
    long long base = 0;
    int exponent = 0;
    std::cin >> base >> exponent;
    std::cout << power(base, exponent) << '\\n';
    return 0;
}`,
        hints: [
          'The exponent tells you how many times to multiply by the base. What is the answer when the exponent reaches `0`?',
          'For `exponent > 0`, `base^exponent` is `base` times `base^(exponent - 1)`. Each recursive call shrinks the exponent by one.',
          '1. If `exponent == 0`, return `1`. 2. Otherwise return `base * power(base, exponent - 1)`.',
          '```\npower(base, exponent):\n  if exponent == 0: return 1\n  return base * power(base, exponent - 1)\n```',
        ],
        explanation: 'The base case handles every "anything to the power zero" case, including `0^0` as required by this exercise. The recursive case multiplies the base by the result for one smaller exponent, so the recursion walks down from `exponent` to `0` and multiplies on the way back up.\n\nNegative bases work without extra code because the base is carried unchanged through every call: the sign appears naturally from the multiplications. This version makes `exponent` recursive calls, which is fine for exponent at most 18. A faster version, **exponentiation by squaring**, halves the exponent at each step and runs in O(log exponent) time; you will see it again with the techniques in Module 10.',
        tests: [
          { id: 't1', name: 'Example', input: '2 10\n', expectedOutput: '1024' },
          { id: 't2', name: 'Exponent zero', input: '5 0\n', expectedOutput: '1' },
          { id: 't3', name: 'Negative base, odd exponent', input: '-3 5\n', expectedOutput: '-243', hidden: true },
          { id: 't4', name: 'Large result', input: '10 18\n', expectedOutput: '1000000000000000000', hidden: true },
          { id: 't5', name: 'Negative base, odd exponent', input: '-1 17\n', expectedOutput: '-1', hidden: true },
          { id: 't6', name: 'Zero to the zero', input: '0 0\n', expectedOutput: '1', hidden: true },
        ],
        xp: 40,
      },
      {
        id: 'm3-recursion-check-1',
        kind: 'check',
        title: 'Knowledge check',
        questions: [
          {
            id: 'm3-recursion-q1',
            question: 'What must every recursive function have?',
            options: [
              'At least one base case that stops the recursion, and recursive calls that move toward it.',
              'A loop inside the function that repeats the recursive call.',
              'A global variable that counts how many times it has been called.',
              'A return type of `void`.',
            ],
            correctIndex: 0,
            explanation: 'A recursive function needs a case that returns without calling itself, and every recursive call must make the input smaller or simpler so that the base case is eventually reached. Without both, the recursion never stops.',
            optionFeedback: {
              1: 'A recursive function does not need a loop. The repetition comes from the function calling itself; the base case ends it.',
              2: 'A counter is not required. Termination comes from the structure of the recursive case, which must approach the base case.',
              3: 'A recursive function can return any type. `int factorial(int n)` is the classic value-returning example.',
            },
          },
          {
            id: 'm3-recursion-q2',
            question: 'Why is the naive recursive `fibonacci(n)` extremely slow for `n = 40`?',
            options: [
              'It recomputes the same smaller Fibonacci numbers an exponential number of times.',
              'Integer overflow starts at `n = 40` and makes the arithmetic slower.',
              'The call stack uses the heap, and heap accesses are much slower than stack accesses.',
              'Each call allocates memory with `new`, which is expensive.',
            ],
            correctIndex: 0,
            explanation: '`fibonacci(n)` calls `fibonacci(n - 1)` and `fibonacci(n - 2)`. Both branches call `fibonacci(n - 3)` and so on, so the tree of calls roughly doubles at each level: about 2^n calls. Memoising the results, or writing a loop, avoids the repeated work.',
            optionFeedback: {
              1: 'Overflow is not the cause. The values for `n = 40` fit easily in a 64-bit integer; the problem is the number of calls.',
              2: 'The call stack is ordinary stack memory. The slowdown comes from the huge number of repeated calls, not from where the stack lives.',
              3: 'There is no dynamic allocation in this function. Each frame is small and lives on the stack; there are just exponentially many of them.',
            },
          },
          {
            id: 'm3-recursion-q3',
            question: 'What does `countDown(3)` print, and what does it return?',
            code: `int countDown(int n) {
    if (n == 0) {
        return 0;
    }
    std::cout << n << '\\n';
    return countDown(n - 1);
}`,
            options: [
              'It prints 3, 2 and 1 on separate lines and returns 0.',
              'It prints 3, 2, 1 and 0 on separate lines and returns 0.',
              'It prints 1, 2 and 3 on separate lines and returns 0.',
              'It prints 3, 2 and 1 on separate lines and returns 3.',
            ],
            correctIndex: 0,
            explanation: 'The print happens before the recursive call, so the values appear while the calls are going down the stack: 3, then 2, then 1. The call `countDown(0)` reaches the base case, prints nothing, and returns `0`. Each frame returns that same value, so the original call returns `0`.',
            optionFeedback: {
              1: 'You expected the base case to print. When `n == 0`, the function returns immediately, before the `std::cout` line.',
              2: 'Printing before the recursive call means the output happens on the way down the recursion, so the largest value comes first.',
              3: 'The function returns whatever the recursive call returns. `countDown(0)` returns `0`, and that value is passed all the way back up.',
            },
          },
        ],
      },
    ],
  },

  /* ================================================================== */
  /* 3.5 Organising code into headers and source files                  */
  /* ================================================================== */
  {
    id: 'm3-organising-code',
    moduleId: 'm3',
    title: 'Organising code into headers and source files',
    subtitle: 'Separate what a module offers from how it does the work.',
    estimatedMinutes: 20,
    xp: 100,
    objectives: [
      'Split a program into a header and a source file',
      'Explain what the preprocessor, compiler and linker each do with your files',
      'Follow the one-definition rule and avoid `using namespace std` in headers',
      'Keep `main` thin by separating input, logic and output',
    ],
    concepts: ['headers', 'functions', 'scope'],
    steps: [
      {
        id: 'm3-organising-code-hook',
        kind: 'hook',
        title: 'The 3,000-line file',
        body: 'Every function is in one file. Every function can reach every helper and every global variable. Changing one helper breaks three unrelated features, and you cannot test the pricing logic without first reading input.\n\nProfessional C++ splits code into small files with explicit interfaces. Which parts belong in a **header**, and which belong in a **source file**?',
        question: 'If a header is the "table of contents" of a module, what would you expect to find there, and what would you keep out?',
      },
      {
        id: 'm3-organising-code-concept-1',
        kind: 'concept',
        title: 'Declarations in headers, definitions in source files',
        body: 'A **header** (`.hpp` or `.h`) describes what a module offers: declarations of its functions and types. A **source file** (`.cpp`) contains the definitions: the bodies that do the work.\n\nFiles that need the functions `#include` the header. The header normally starts with `#pragma once`, which stops the same file from being included twice in one translation unit. Each function must have exactly one definition in the whole program; this is the **one-definition rule** (ODR).',
        code: `// math.hpp
#pragma once

int square(int x);
int cube(int x);`,
        caption: 'The header is the interface: names and signatures, no bodies.',
      },
      {
        id: 'm3-organising-code-concept-2',
        kind: 'concept',
        title: 'Each .cpp is compiled alone, then the linker joins them',
        body: '`#include` is handled by the **preprocessor**, which literally pastes the header\u2019s text into the file before compilation. Each `.cpp` file is then compiled on its own into an object file; the compiler only needs declarations to check your calls.\n\nThe **linker** later connects every call to the one matching definition. This explains two different errors:\n\n- A missing declaration is a **compile error** (`\u2018square\u2019 was not declared in this scope`).\n- A declaration with no definition anywhere is a **linker error** (`undefined reference to square(int)`).',
        code: `// math.cpp
#include "math.hpp"

int square(int x) { return x * x; }
int cube(int x) { return x * x * x; }`,
        caption: 'The source file includes its own header, so the compiler checks that the definitions match the declarations.',
      },
      {
        id: 'm3-organising-code-demo-1',
        kind: 'demo',
        title: 'From source text to running program',
        body: 'Step through the build pipeline. At each stage, decide what problem would be reported there: a missing semicolon, an undeclared name, a declared function with no definition, or a typo in a header name.',
        demo: { widget: 'compilePipeline' },
      },
      {
        id: 'm3-organising-code-concept-3',
        kind: 'concept',
        title: 'Namespaces, and the `using` trap',
        body: 'The standard library lives in the namespace `std`, which is why its names are written `std::cout` and `std::vector`. You can create your own namespaces to group related code and prevent name clashes.\n\n`using namespace std;` makes every `std` name visible without the prefix. That is acceptable in a small practice file, but **never put it in a header**: every file that includes the header inherits it, and names such as `count`, `distance` or `data` can suddenly clash with your own.',
        code: `#include <iostream>

namespace geometry {
    double areaOfCircle(double radius) {
        constexpr double pi = 3.14159265358979323846;
        return pi * radius * radius;
    }
}

int main() {
    std::cout << geometry::areaOfCircle(2.0) << '\\n';   // about 12.5664
    return 0;
}`,
        caption: 'The caller writes `geometry::areaOfCircle` to say exactly which function it means.',
      },
      {
        id: 'm3-organising-code-concept-4',
        kind: 'concept',
        title: 'Separation of concerns: one job per function, one role per file',
        body: 'Good organisation is not only about files. Inside a file, give each function **one job** and name it after what it returns or does: `isEven`, `sumOfDigits`, `maxOfThree`.\n\nKeep `main` thin. `main` should read the input, call the logic, and print the result. Business rules then live in pure functions that are easy to test, reuse and reason about.',
        code: `#include <iostream>

bool isEven(int n) {
    return n % 2 == 0;
}

int main() {
    int value = 0;
    std::cin >> value;
    if (isEven(value)) {
        std::cout << "even" << '\\n';
    } else {
        std::cout << "odd" << '\\n';
    }
    return 0;
}`,
        callout: {
          tone: 'tip',
          title: 'Naming acts as documentation',
          body: 'A function named `sumOfProperDivisors` needs no comment to explain what it computes. If the name contains "and", it probably has two jobs: split it into two functions.',
        },
      },
      {
        id: 'm3-organising-code-predict-1',
        kind: 'predict',
        title: 'Predict what happens',
        prompt: 'The definition of `triple` appears after `main`. What happens when this program is built and run?',
        code: `#include <iostream>

int triple(int x);        // declaration

int main() {
    std::cout << triple(4) << '\\n';
    return 0;
}

int triple(int x) {       // definition after use
    return x * 3;
}`,
        options: ['12', 'Compile error: `triple` is used before it is defined', 'Linker error: `triple` has no definition', '0'],
        correctIndex: 0,
        explanation: 'The declaration before `main` tells the compiler that `triple` exists and takes an `int`. That is enough to compile the call. The linker later finds the single definition below `main` and connects the two. The program prints `12`.',
        optionFeedback: {
          1: 'A declaration is a promise, and it is enough to compile a call. The compiler does not need to see the body first; it only needs the signature.',
          2: 'A linker error means no definition exists anywhere. Here the definition is present, just later in the file.',
          3: 'The function does return a value: the definition computes `x * 3` and prints `12`. Nothing prints `0`.',
        },
      },
      {
        id: 'm3-organising-code-guided-1',
        kind: 'guided',
        title: 'Guided practice: declaration and definition of `clamp`',
        prompt: '`clamp(value, low, high)` should limit `value` to the range `[low, high]`: return `low` if `value < low`, `high` if `value > high`, and `value` otherwise.\n\nComplete the function. Then practise the header/source split: put a **declaration** of `clamp` above `main` and move the **definition** below `main`, keeping the same signature. `main` must not change.',
        starterCode: `#include <iostream>

// TODO: replace this definition with a declaration, and move the
// full definition below main.
int clamp(int value, int low, int high) {
    return value;   // wrong: does not limit anything
}

int main() {
    int value = 0, low = 0, high = 0;
    std::cin >> value >> low >> high;
    std::cout << clamp(value, low, high) << '\\n';
    return 0;
}`,
        solution: `#include <iostream>

int clamp(int value, int low, int high);   // declaration

int main() {
    int value = 0, low = 0, high = 0;
    std::cin >> value >> low >> high;
    std::cout << clamp(value, low, high) << '\\n';
    return 0;
}

int clamp(int value, int low, int high) {  // definition
    if (value < low) {
        return low;
    }
    if (value > high) {
        return high;
    }
    return value;
}`,
        hints: [
          'Three cases: below the range, above the range, or inside it. Check them in that order and return as soon as you know the answer.',
          'If `value < low`, the answer is `low`. Otherwise if `value > high`, the answer is `high`. Otherwise return `value` itself.',
          'A declaration ends with a semicolon and has no body: `int clamp(int value, int low, int high);`. The definition keeps the same signature and adds the body.',
          '```\nint clamp(int value, int low, int high);   // above main\n\nint clamp(int value, int low, int high) {  // below main\n    if value < low: return low\n    if value > high: return high\n    return value\n}\n```',
        ],
        explanation: 'The two boundary checks are independent: if `value` is below `low`, it is also below `high`, so checking `low` first is correct. If neither condition holds, `low <= value <= high`, so returning `value` is right even when `low == high`.\n\nSplitting the declaration and the definition is the same pattern a real header and `.cpp` file use. The signature must match exactly; if the types differ, the compiler treats them as two different functions, and the linker then reports an undefined reference for the one that was called.',
        tests: [
          { id: 't1', name: 'Above the range', input: '15 0 10\n', expectedOutput: '10' },
          { id: 't2', name: 'Below the range', input: '-3 0 10\n', expectedOutput: '0' },
          { id: 't3', name: 'Inside the range', input: '5 0 10\n', expectedOutput: '5' },
          { id: 't4', name: 'Minimum equals maximum', input: '7 7 7\n', expectedOutput: '7', hidden: true },
          { id: 't5', name: 'Negative range', input: '-10 -5 -1\n', expectedOutput: '-5', hidden: true },
          { id: 't6', name: 'Zero inside', input: '0 -1 1\n', expectedOutput: '0', hidden: true },
        ],
        xp: 20,
      },
      {
        id: 'm3-organising-code-challenge-1',
        kind: 'challenge',
        title: 'Challenge: proper divisors and perfect numbers',
        prompt: 'Read an integer `n` (`1 <= n <= 1,000,000`). Print two lines:\n\n1. the sum of the **proper divisors** of `n` (all positive divisors that are less than `n`, including `1`),\n2. `true` if `n` is a **perfect number** (the sum equals `n`), otherwise `false`.\n\nOrganise the program into small functions: at least `int sumOfProperDivisors(int n)` and `bool isPerfect(int n)`. Use those helpers to compute the answer; do not inline the logic into `main`.\n\nFor example, `12` has proper divisors `1, 2, 3, 4, 6`, which sum to `16`, so it is not perfect. `28` has proper divisors that sum to `28`, so it is perfect.',
        starterCode: `#include <iostream>

// TODO: return the sum of all divisors of n that are less than n.
int sumOfProperDivisors(int n) {
    return 0;   // TODO
}

// TODO: return true when n equals the sum of its proper divisors.
bool isPerfect(int n) {
    return false;   // TODO
}

int main() {
    int n = 0;
    std::cin >> n;

    // TODO: print the sum, then true or false on the next line.

    return 0;
}`,
        solution: `#include <iostream>

int sumOfProperDivisors(int n) {
    if (n <= 1) {
        return 0;
    }
    int sum = 1;                     // 1 is a proper divisor of every n > 1
    for (int d = 2; d * d <= n; ++d) {
        if (n % d == 0) {
            sum += d;                // the smaller factor
            int other = n / d;       // the matching larger factor
            if (other != d) {
                sum += other;        // avoid counting a square root twice
            }
        }
    }
    return sum;
}

bool isPerfect(int n) {
    return n > 1 && sumOfProperDivisors(n) == n;
}

int main() {
    int n = 0;
    std::cin >> n;
    int sum = sumOfProperDivisors(n);
    std::cout << sum << '\\n';
    if (isPerfect(n)) {
        std::cout << "true" << '\\n';
    } else {
        std::cout << "false" << '\\n';
    }
    return 0;
}`,
        hints: [
          'A divisor comes in a pair: if `d` divides `n`, then `n / d` also divides `n`. You only need to test `d` up to the square root of `n`, and add both members of each pair.',
          'Start with `sum = 1` for `n > 1`, because `1` is always a proper divisor and `n` is never one. For `d` from `2` while `d * d <= n`, add `d` and `n / d` whenever `d` divides `n`. Be careful not to add `n / d` twice when `d * d == n`.',
          '`isPerfect(n)` is a one-line use of the first helper: `n > 1 && sumOfProperDivisors(n) == n`. In `main`, call the helpers and print the results.',
          '```\nsumOfProperDivisors(n):\n  if n <= 1: return 0\n  sum = 1\n  for d = 2; d * d <= n; d++:\n    if n % d == 0:\n      sum += d\n      other = n / d\n      if other != d: sum += other\n  return sum\n\nisPerfect(n): return n > 1 && sumOfProperDivisors(n) == n\n```',
        ],
        explanation: 'Testing every number from `1` to `n - 1` would take O(n) time per query. Instead, use the factor-pair idea: every divisor `d` below the square root pairs with `n / d` above it. Starting from `sum = 1` (the pair `(1, n)` contributes only `1`, because `n` is not a proper divisor) and looping to `d * d <= n` gives O(sqrt(n)) time and O(1) space. The `other != d` check handles perfect squares such as `36`, where the square root must be counted once.\n\nEdge cases: `n = 1` has no proper divisors, so the sum is `0`; the `n > 1` check in `isPerfect` stops `1` from being treated as perfect. `n = 2` gives `sum = 1`, which is correct.\n\nThis is a good example of the organisation lesson: the rule "what is a perfect number?" lives in `isPerfect`, the number theory lives in `sumOfProperDivisors`, and `main` only handles input and output. Each helper can be tested on its own.',
        tests: [
          { id: 't1', name: 'Example: perfect number 28', input: '28\n', expectedOutput: '28\ntrue' },
          { id: 't2', name: 'Example: 12 is not perfect', input: '12\n', expectedOutput: '16\nfalse' },
          { id: 't3', name: 'Smallest perfect number', input: '6\n', expectedOutput: '6\ntrue', hidden: true },
          { id: 't4', name: 'Edge case: 1', input: '1\n', expectedOutput: '0\nfalse', hidden: true },
          { id: 't5', name: 'Perfect square 36', input: '36\n', expectedOutput: '55\nfalse', hidden: true },
          { id: 't6', name: 'Third perfect number', input: '496\n', expectedOutput: '496\ntrue', hidden: true },
          { id: 't7', name: 'Largest allowed input', input: '1000000\n', expectedOutput: '1480437\nfalse', hidden: true },
        ],
        xp: 40,
      },
      {
        id: 'm3-organising-code-check-1',
        kind: 'check',
        title: 'Knowledge check',
        questions: [
          {
            id: 'm3-organising-code-q1',
            question: 'Where does the declaration `int square(int x);` normally belong?',
            options: [
              'In a header file that both the caller and the definer include.',
              'In every `.cpp` file that calls it, copied by hand.',
              'In the linker settings.',
              'Inside `main`, before the first call.',
            ],
            correctIndex: 0,
            explanation: 'A header is the shared interface. The source file that defines `square` includes it so the compiler checks the definitions match, and every file that calls `square` includes it so the calls type-check. One declaration, used everywhere.',
            optionFeedback: {
              1: 'Copying the declaration by hand into several files leads to drift: one copy gets updated and the others do not. A header keeps a single source of truth.',
              2: 'The linker does not declare functions. It only resolves definitions that the compiler has already seen declarations for.',
              3: 'A declaration inside `main` would only be visible inside `main`. Other functions could not call `square`, and the definition could not be checked against it.',
            },
          },
          {
            id: 'm3-organising-code-q2',
            question: 'What does `#include <iostream>` actually do?',
            options: [
              'The preprocessor inserts the contents of the `iostream` header into the file before compilation.',
              'It loads the iostream library when the program starts running.',
              'It compiles `iostream` as a separate program.',
              'It tells the linker to look for a function called `main`.',
            ],
            correctIndex: 0,
            explanation: '`#include` is a preprocessor directive: it copies the named file\u2019s text into the current file before the compiler sees it. That is why declarations in headers become visible to the compiler, and why include guards or `#pragma once` are needed.',
            optionFeedback: {
              1: 'Library code that needs to run is linked into the executable at build time. `#include` happens earlier, during preprocessing, and only brings in declarations (and inline code).',
              2: 'Nothing is compiled separately at run time. All compilation happens before the program can run.',
              3: '`main` is written by you. The header provides declarations such as `std::cout`, not an entry point.',
            },
          },
          {
            id: 'm3-organising-code-q3',
            question: 'Two `.cpp` files in the same program both contain `int square(int x) { return x * x; }`. What happens?',
            options: [
              'The linker reports a multiple-definition error, because the one-definition rule is broken.',
              'The second definition silently replaces the first.',
              'The program builds, and the linker picks one of the definitions at random.',
              'Nothing. Duplicate definitions are allowed as long as the code is identical.',
            ],
            correctIndex: 0,
            explanation: 'Each function may be defined only once across the whole program (the one-definition rule). Defining it in two translation units gives two strong symbols with the same name, and the linker rejects the duplicate. Put the definition in one `.cpp` and the declaration in a shared header.',
            optionFeedback: {
              1: 'Linkers do not silently replace definitions. Duplicate strong definitions are an error, even when the bodies are identical.',
              2: 'The order of object files does not make duplicate definitions legal. The build fails with a multiple-definition error.',
              3: 'Identical bodies do not help. A function defined in a header must be marked `inline` (or be a template) to be safely included in several files; an ordinary definition in a `.cpp` is not.',
            },
          },
        ],
      },
    ],
  },
];
