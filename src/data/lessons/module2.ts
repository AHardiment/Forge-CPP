import type { Lesson } from '../../types';

/**
 * Module 2: Control Flow.
 * Learners arrive knowing variables, types, operators and std::cin / std::cout.
 */
export const module2Lessons: Lesson[] = [
  /* ================================================================== */
  /* Lesson 1: Making decisions                                        */
  /* ================================================================== */
  {
    id: 'm2-branching',
    moduleId: 'm2',
    title: 'Making decisions',
    subtitle: 'Teach your program to choose: if, else, else-if and switch.',
    estimatedMinutes: 22,
    xp: 100,
    objectives: [
      'Write if, else and else-if ladders that test conditions in the right order.',
      'Explain what a condition value means in C++ and avoid accidental assignments.',
      'Use nested conditions safely and avoid the dangling-else trap.',
      'Choose switch for equality checks on integers, characters or enums, and explain fallthrough.',
    ],
    concepts: ['conditionals', 'switch'],
    steps: [
      {
        id: 'm2-branching-hook',
        kind: 'hook',
        title: 'A gate that only says yes',
        body: `Imagine a building with a single door. The door opens only if you are on the guest list.

Now imagine a **smart** door: it opens for guests during the day, opens for staff at any time, and sends everyone else to reception.

The difference between the two doors is one idea: **the program must pick different actions for different situations**.

Every game menu, every login screen and every grading script you will ever write depends on it.`,
        question: 'How does a program decide which line of code to run next?',
      },
      {
        id: 'm2-branching-concept-if',
        kind: 'concept',
        title: 'The if statement',
        body: `An \`if\` statement runs a block of code only when its condition is **true**.

The condition goes in parentheses. The body goes in braces. Always write the braces, even for a single line: it prevents a whole family of bugs later.

In C++, any condition is a value: \`0\` means false and any non-zero value means true. A comparison such as \`age >= 18\` produces a \`bool\` with the value \`true\` or \`false\`.`,
        code: `#include <iostream>

int main() {
    int age = 20;
    if (age >= 18) {
        std::cout << "Adult\\n";
    }
    std::cout << "Done\\n";
    return 0;
}`,
        caption: 'When the condition is false, the body is skipped and execution continues after the closing brace.',
      },
      {
        id: 'm2-branching-concept-elseif',
        kind: 'concept',
        title: 'else and else-if: first match wins',
        body: `Use \`else\` to run code when the condition was false. Use \`else if\` to test a second condition only when the first one failed.

The tests run **from top to bottom**, and the **first true branch wins**. After one branch runs, the whole chain is finished.

That makes the order matter. If you test \`score >= 50\` first, a score of 95 is "pass" and the later, more specific tests never run. Put the strictest or highest condition first.`,
        code: `#include <iostream>

int main() {
    int score = 85;

    if (score >= 90) {
        std::cout << "A\\n";
    } else if (score >= 80) {
        std::cout << "B\\n";
    } else if (score >= 70) {
        std::cout << "C\\n";
    } else {
        std::cout << "F\\n";
    }
    return 0;
}`,
        caption: 'score = 85 fails the first test and passes the second, so the program prints B.',
        callout: {
          tone: 'pitfall',
          title: 'Order changes meaning',
          body: 'If the first test were `score >= 70`, then 85 would match it and print C. Always check that your most specific condition is tested first.',
        },
      },
      {
        id: 'm2-branching-demo-grade',
        kind: 'demo',
        title: 'Try the grade ladder',
        body: `Drag the score. Watch how the program descends the ladder and stops at the **first** condition that is true. Then try a score below 60 and read the message for the final \`else\`.`,
        demo: { widget: 'branch', kind: 'grade', value: 85 },
      },
      {
        id: 'm2-branching-concept-nested',
        kind: 'concept',
        title: 'Nested conditions and the dangling else',
        body: `You can put an \`if\` inside another \`if\`. That is useful when a second question only makes sense after the first one is answered: first check that a user is logged in, then check their role.

The trap is called the **dangling else**. An \`else\` always belongs to the **nearest unmatched \`if\` above it**, no matter how you indent the code. The compiler ignores your indentation.

The fix is simple: always use braces.`,
        code: `if (loggedIn) {
    if (isAdmin) {
        std::cout << "Admin panel\\n";
    }
} else {
    std::cout << "Please log in\\n";
}`,
        caption: 'With braces, the else pairs with the outer if exactly as the indentation suggests.',
        callout: {
          tone: 'warning',
          title: 'Indentation is not structure',
          body: 'Without braces, `else` binds to the closest `if`. Braces make the pairing explicit, for the compiler and for the next person reading your code.',
        },
      },
      {
        id: 'm2-branching-predict-dangling',
        kind: 'predict',
        title: 'Predict the output',
        prompt: 'Read the two `if` statements carefully. Which line belongs to the `else`?',
        code: `#include <iostream>

int main() {
    int score = 72;
    if (score >= 50) {
        std::cout << "pass\\n";
    }
    if (score >= 70) {
        std::cout << "merit\\n";
    } else {
        std::cout << "retry\\n";
    }
    return 0;
}`,
        options: ['pass\nmerit\n', 'pass\nmerit\nretry\n', 'merit\n', 'pass\nretry\n'],
        correctIndex: 0,
        explanation: `The two \`if\` statements are **separate**, not a chain. The first prints \`pass\` because 72 >= 50. Then the second check is a brand-new statement, so its \`else\` belongs only to \`score >= 70\`. Since 72 >= 70, it prints \`merit\` and skips the \`else\`. Output: \`pass\` then \`merit\`.`,
        optionFeedback: {
          1: 'You expected the `else` to belong to the first `if`. It cannot: the second `if` sits between them and grabs the `else`. Use `else if` if you want one chain.',
          2: 'The first `if` is independent, so it always runs when the score is at least 50. Nothing skips it.',
          3: 'You paired the `else` with the first `if` because of the indentation. C++ pairs `else` with the nearest unmatched `if` above it, regardless of whitespace.',
        },
      },
      {
        id: 'm2-branching-concept-switch',
        kind: 'concept',
        title: 'switch: equality checks in a list',
        body: `When you compare **one** integer, character or enum value against several exact values, a \`switch\` can be clearer than a long \`else-if\` ladder.

Each \`case\` is a label. Execution starts at the matching label and **falls through** into the following cases until it reaches a \`break\`.

That fallthrough is usually a bug. End every case with \`break\` unless you deliberately want several labels to share one action.`,
        code: `#include <iostream>

int main() {
    int choice = 2;

    switch (choice) {
        case 1:
            std::cout << "New game\\n";
            break;
        case 2:
        case 3:
            std::cout << "Load or continue\\n";
            break;
        default:
            std::cout << "Unknown option\\n";
            break;
    }
    return 0;
}`,
        caption: 'case 2 and case 3 share one action. default runs when nothing matches.',
        callout: {
          tone: 'insight',
          title: 'What switch cannot do',
          body: 'A `switch` only tests equality against constant values. It cannot test ranges like `score >= 90` and it cannot switch on `std::string` or `double`. For those, use `if` or `else if`.',
        },
      },
      {
        id: 'm2-branching-demo-year',
        kind: 'demo',
        title: 'Try the leap-year rule',
        body: `A year is a leap year when it is divisible by 4, **except** century years, which must be divisible by 400. Move the slider through 1900, 2000, 2023 and 2024 and watch which test decides the result.`,
        demo: { widget: 'branch', kind: 'year', value: 2024 },
      },
      {
        id: 'm2-branching-guided-grade',
        kind: 'guided',
        title: 'Guided practice: letter grades',
        prompt: `Complete the program so it reads a score from 0 to 100 and prints its letter grade:

- 90 to 100 → \`A\`
- 80 to 89 → \`B\`
- 70 to 79 → \`C\`
- 60 to 69 → \`D\`
- below 60 → \`F\`

The starter always prints \`F\`. Replace the fallback with an \`if / else if / else\` ladder. Print only the letter, followed by a newline.`,
        starterCode: `#include <iostream>

int main() {
    int score = 0;
    std::cin >> score;

    // TODO: replace this fallback with an if / else if / else ladder.
    // 90-100 -> A, 80-89 -> B, 70-79 -> C, 60-69 -> D, below 60 -> F
    std::cout << "F\\n";

    return 0;
}`,
        solution: `#include <iostream>

int main() {
    int score = 0;
    std::cin >> score;

    if (score >= 90) {
        std::cout << "A\\n";
    } else if (score >= 80) {
        std::cout << "B\\n";
    } else if (score >= 70) {
        std::cout << "C\\n";
    } else if (score >= 60) {
        std::cout << "D\\n";
    } else {
        std::cout << "F\\n";
    }

    return 0;
}`,
        hints: [
          'You need a chain of conditions where each test is checked only if every test above it failed.',
          'Use `else if` between the tests. Each test only needs a lower bound because the upper bound was handled by the previous branch.',
          'Test `score >= 90` first, then `>= 80`, `>= 70`, `>= 60`, and use `else` for everything below 60.',
          '```cpp\nif (score >= 90) print A\nelse if (score >= 80) print B\nelse if (score >= 70) print C\nelse if (score >= 60) print D\nelse print F\n```',
        ],
        explanation: `Because the ladder is evaluated top to bottom, a score of 85 fails \`>= 90\` and then matches \`>= 80\`. It never reaches the tests below, so each branch only needs a lower bound. The final \`else\` catches 0 to 59.

If you tested the lower bounds first, 95 would match \`>= 60\` and wrongly print \`D\`. First match wins is the rule that makes both the code and its ordering correct.`,
        tests: [
          { id: 't1', name: 'Score 95', input: '95\n', expectedOutput: 'A\n' },
          { id: 't2', name: 'Score 85', input: '85\n', expectedOutput: 'B\n' },
          { id: 't3', name: 'Boundary 90', input: '90\n', expectedOutput: 'A\n', hidden: true },
          { id: 't4', name: 'Boundary 89', input: '89\n', expectedOutput: 'B\n', hidden: true },
          { id: 't5', name: 'Score 70', input: '70\n', expectedOutput: 'C\n', hidden: true },
          { id: 't6', name: 'Score 60', input: '60\n', expectedOutput: 'D\n', hidden: true },
          { id: 't7', name: 'Below 60', input: '59\n', expectedOutput: 'F\n', hidden: true },
        ],
        xp: 20,
      },
      {
        id: 'm2-branching-challenge-leap-year',
        kind: 'challenge',
        title: 'Challenge: leap year',
        prompt: `Write a program that reads a year and prints \`Leap year\` or \`Common year\`.

The full Gregorian rule:

- A year divisible by 4 is a leap year, **unless** it is also divisible by 100.
- A year divisible by 400 is a leap year even though it is divisible by 100.

Examples: 2024 is a leap year. 1900 is a common year. 2000 is a leap year.`,
        starterCode: `#include <iostream>

int main() {
    int year = 0;
    std::cin >> year;

    // TODO: decide whether year is a leap year and print the result.

    return 0;
}`,
        solution: `#include <iostream>

int main() {
    int year = 0;
    std::cin >> year;

    bool leap = (year % 400 == 0) || (year % 4 == 0 && year % 100 != 0);

    if (leap) {
        std::cout << "Leap year\\n";
    } else {
        std::cout << "Common year\\n";
    }

    return 0;
}`,
        hints: [
          'This is three divisibility tests combined with logic operators. The trick is to combine them in the right groups.',
          'A year is a leap year if it is divisible by 400, OR if it is divisible by 4 and not by 100. The modulo operator `%` gives the remainder of a division.',
          'Compute a boolean: `year % 400 == 0 || (year % 4 == 0 && year % 100 != 0)`. Then print the matching message with an `if / else`. Parentheses are essential around the second group.',
          '```cpp\nleap = (year % 400 == 0) or (year % 4 == 0 and not (year % 100 == 0))\nprint "Leap year" if leap else "Common year"\n```',
        ],
        explanation: `\`year % 400 == 0\` catches 2000 and 2400. For every other year, \`year % 4 == 0 && year % 100 != 0\` accepts ordinary leap years such as 2024 and rejects century years such as 1900 and 2100.

Why not write \`(year % 4 == 0 && year % 100 != 0) || year % 400 == 0\` in the other order? That also works, because \`||\` is symmetric. The danger is dropping the parentheses: \`year % 4 == 0 && year % 100 != 0 || year % 400 == 0\` still works because \`&&\` binds tighter than \`||\`, but nobody reading it should have to remember that. Parentheses cost nothing and make the intent obvious.`,
        tests: [
          { id: 't1', name: '2024', input: '2024\n', expectedOutput: 'Leap year\n' },
          { id: 't2', name: '1900', input: '1900\n', expectedOutput: 'Common year\n' },
          { id: 't3', name: '2000', input: '2000\n', expectedOutput: 'Leap year\n', hidden: true },
          { id: 't4', name: '2023', input: '2023\n', expectedOutput: 'Common year\n', hidden: true },
          { id: 't5', name: '2100', input: '2100\n', expectedOutput: 'Common year\n', hidden: true },
          { id: 't6', name: '2400', input: '2400\n', expectedOutput: 'Leap year\n', hidden: true },
          { id: 't7', name: 'Year 4', input: '4\n', expectedOutput: 'Leap year\n', hidden: true },
        ],
        xp: 40,
      },
      {
        id: 'm2-branching-check',
        kind: 'check',
        title: 'Knowledge check',
        questions: [
          {
            id: 'm2-branching-check-q1',
            question: 'What does this program print?',
            code: `int x = 5;
if (x = 0) {
    std::cout << "zero\\n";
} else {
    std::cout << "not zero\\n";
}`,
            options: ['not zero', 'zero', 'It prints nothing', 'It does not compile'],
            correctIndex: 0,
            explanation: `\`x = 0\` is an **assignment**, not a comparison. It stores 0 in \`x\` and the expression's value is 0, which counts as false. So the \`else\` branch runs and prints \`not zero\`. Use \`==\` to compare. Most compilers warn about this; turn warnings on and read them.`,
            optionFeedback: {
              1: 'You read `x = 0` as `x == 0`. A single `=` assigns the value 0 to `x`, and the result of the assignment is 0 (false).',
              2: 'One of the two branches always runs: the condition has the value 0, so the `else` branch executes.',
              3: 'An assignment inside an `if` condition is valid C++. It is almost always a mistake, but the compiler accepts it and the code runs.',
            },
          },
          {
            id: 'm2-branching-check-q2',
            question: 'Which condition is true exactly when `score` is a B, meaning 80 to 89 inclusive?',
            options: [
              'score >= 80 && score < 90',
              'score >= 80 || score < 90',
              '80 <= score <= 90',
              'score > 80 && score < 90',
            ],
            correctIndex: 0,
            explanation: `\`score >= 80 && score < 90\` is true for 80, 85 and 89, and false for 79 and 90. \`&&\` means both sides must be true; the upper bound uses \`<\` so that 90 belongs to the A range.`,
            optionFeedback: {
              1: '`||` means *either* side. Every number is either at least 80 or below 90, so this condition is always true. You need `&&` (both sides) for a range.',
              2: 'This compiles, but it does not test a range. `80 <= score` produces `true` or `false`, which is converted to 1 or 0, and then 1 <= 90 or 0 <= 90 is always true. C++ does not chain comparisons.',
              3: 'Both bounds are strict, so 80 is excluded. Since 80 is a B, the lower bound must be `>=`.',
            },
          },
          {
            id: 'm2-branching-check-q3',
            question: 'What does this code print?',
            code: `int n = 2;
switch (n) {
    case 1:
        std::cout << "one ";
    case 2:
        std::cout << "two ";
    case 3:
        std::cout << "three ";
        break;
    default:
        std::cout << "other";
}`,
            options: ['two three ', 'two ', 'two three other', 'three '],
            correctIndex: 0,
            explanation: `Execution jumps to \`case 2\` and prints \`two \`. There is no \`break\`, so execution **falls through** into \`case 3\` and prints \`three \`. The \`break\` then leaves the switch. Output: \`two three \`.`,
            optionFeedback: {
              1: 'You expected each case to end on its own. Without `break`, control falls through into the next case.',
              2: '`default` runs only when no case matches. Here `case 2` matched, and the `break` after `case 3` stops the fallthrough before `default`.',
              3: 'Matching starts at `case 2`, not at `case 3`. The fallthrough carries execution upward through the code written below it: `case 2` first, then `case 3`.',
            },
          },
        ],
      },
    ],
  },

  /* ================================================================== */
  /* Lesson 2: Loops that count                                        */
  /* ================================================================== */
  {
    id: 'm2-for-and-while-loops',
    moduleId: 'm2',
    title: 'Loops that count',
    subtitle: 'Repeat work with for, while and do-while, and escape with break and continue.',
    estimatedMinutes: 24,
    xp: 100,
    objectives: [
      'Trace the execution order of a for loop and predict how many times it runs.',
      'Choose between for, while and do-while for a given problem.',
      'Use break and continue deliberately without causing infinite loops.',
    ],
    concepts: ['loops'],
    steps: [
      {
        id: 'm2-loops-hook',
        kind: 'hook',
        title: 'One million additions',
        body: `You want the sum of every whole number from 1 to 1,000,000.

Writing \`sum += 1; sum += 2; ...\` would take a million lines. A loop does it in four lines and finishes in a few milliseconds.

Loops are the first real superpower of programming: you describe **how to repeat** a step, not each individual step.`,
        question: 'How can four lines of code do one million additions?',
      },
      {
        id: 'm2-loops-concept-for',
        kind: 'concept',
        title: 'The for loop',
        body: `A \`for\` loop has three parts in its parentheses: **start**, **keep going while**, and **step**.

1. \`int i = 1\` runs once, before the loop starts.
2. \`i <= 5\` is checked before every iteration. If false, the loop ends.
3. The body runs.
4. \`++i\` runs at the end of each iteration, then step 2 repeats.

The loop variable \`i\` exists only inside the loop. Use a \`for\` loop when you know how many times you need to repeat.`,
        code: `#include <iostream>

int main() {
    int total = 0;
    for (int i = 1; i <= 5; ++i) {
        total += i;
    }
    std::cout << total << "\\n";  // 15
    return 0;
}`,
        caption: 'total goes 0 → 1 → 3 → 6 → 10 → 15. The condition is checked one last time with i = 6 and the loop ends.',
      },
      {
        id: 'm2-loops-concept-while',
        kind: 'concept',
        title: 'while and do-while',
        body: `A \`while\` loop checks its condition **before** each iteration and keeps going until the condition is false. Use it when you do not know the number of iterations in advance, such as "keep reading numbers until the user types 0".

A \`do-while\` loop checks its condition **after** the body. That means the body always runs **at least once**. Do not forget the semicolon after \`while (...)\`.

Every loop needs a way to make the condition false. If nothing changes the variables in the condition, the loop never ends.`,
        code: `#include <iostream>

int main() {
    int n = 0;
    std::cin >> n;

    while (n > 1) {
        n /= 2;          // halves n until it reaches 1 or 0
    }

    int attempts = 0;
    do {
        ++attempts;      // runs at least once
    } while (false);

    std::cout << attempts << "\\n";  // 1
    return 0;
}`,
        caption: 'The while loop runs only while n > 1. The do-while body runs once even though its condition is false.',
      },
      {
        id: 'm2-loops-demo-sum',
        kind: 'demo',
        title: 'Watch a loop accumulate',
        body: `Step through adding \`1 + 2 + ... + n\`. Change the upper limit and watch how the running total changes on every iteration. Notice that the condition is checked once more after the last addition.`,
        demo: { widget: 'loop', mode: 'sum', from: 1, to: 10, step: 1 },
      },
      {
        id: 'm2-loops-predict-step',
        kind: 'predict',
        title: 'Predict the output',
        prompt: 'The step is `i += 2`. Which values of `i` does the loop actually visit?',
        code: `#include <iostream>

int main() {
    int total = 0;
    for (int i = 1; i <= 5; i += 2) {
        total += i;
    }
    std::cout << total << "\\n";
    return 0;
}`,
        options: ['9', '15', '6', '4'],
        correctIndex: 0,
        explanation: `\`i\` starts at 1 and grows by 2 each time: 1, 3, 5, then 7 fails the condition. The body adds 1 + 3 + 5 = **9**.`,
        optionFeedback: {
          1: '15 is 1 + 2 + 3 + 4 + 5. You ignored the step `i += 2`, which visits only 1, 3 and 5.',
          2: '6 is 1 + 2 + 3 or 1 + 5 ... you likely skipped the value 5 because 7 comes next. 5 <= 5 is true, so 5 **is** included. Check the condition with the last value, not with the next one.',
          3: '4 is 1 + 3. That means the loop stopped before i = 5, as if the condition were `i < 5`. With `<=`, 5 still passes.',
        },
      },
      {
        id: 'm2-loops-concept-break-continue',
        kind: 'concept',
        title: 'break and continue',
        body: `\`break\` leaves the loop immediately. \`continue\` skips the rest of the current iteration and jumps to the next one.

In a \`for\` loop, \`continue\` still runs the step (\`++i\`) before the next condition check, so the loop cannot get stuck there. In a \`while\` loop, nothing is automatic: if the update is after \`continue\`, it never runs and the loop repeats forever.

\`break\` exits only the **innermost** loop it is in.`,
        code: `#include <iostream>

int main() {
    for (int i = 1; i <= 10; ++i) {
        if (i % 2 == 0) continue;  // skip even numbers
        if (i > 7) break;          // stop after 7
        std::cout << i << " ";
    }
    std::cout << "\\n";
    return 0;
}`,
        caption: 'Prints 1 3 5 7. Even numbers are skipped with continue; 8 would come next, but the loop breaks first.',
        callout: {
          tone: 'warning',
          title: 'continue in a while loop',
          body: 'In `while (i < n) { if (skip) continue; ++i; }` the increment is skipped and `i` never changes. Put the update before any `continue`, or use a `for` loop.',
        },
      },
      {
        id: 'm2-loops-concept-choose',
        kind: 'concept',
        title: 'Choosing the right loop',
        body: `All three loops can express the same work. Pick the one that makes the intent obvious:

- **for**: a known number of repetitions, or walking 1 to n. The loop variable is right there in one line.
- **while**: repeat until something happens; the number of iterations is unknown. Read input until a sentinel value, for example.
- **do-while**: like while, but the work must happen at least once, such as showing a menu before asking for a choice.

A loop that reads input should always check that reading succeeded, so bad input cannot leave a variable with an old or uninitialised value.`,
        code: `#include <iostream>

int main() {
    int value = 0;
    int sum = 0;
    while (std::cin >> value) {  // stops at end of input or bad input
        if (value < 0) break;    // stop at the first negative number
        sum += value;
    }
    std::cout << sum << "\\n";
    return 0;
}`,
        caption: 'while (std::cin >> value) is true while a number is read successfully. It handles the end of input cleanly.',
      },
      {
        id: 'm2-loops-demo-count',
        kind: 'demo',
        title: 'Count the iterations',
        body: `Set the upper limit and the step. Watch how many times the loop body runs and which values \`i\` takes. Try a step of 3 and predict the iteration count before stepping through.`,
        demo: { widget: 'loop', mode: 'count', from: 1, to: 10, step: 2 },
      },
      {
        id: 'm2-loops-guided-even-sum',
        kind: 'guided',
        title: 'Guided practice: sum of even numbers',
        prompt: `Complete the loop so the program prints the sum of **every even number from 1 to n inclusive**.

For n = 10 the even numbers are 2, 4, 6, 8, 10 and the sum is 30. For n = 1 there are none, so the sum is 0.

You can check for even numbers inside the loop, or make the loop step by 2. Either approach is fine.`,
        starterCode: `#include <iostream>

int main() {
    int n = 0;
    std::cin >> n;

    int sum = 0;
    // TODO: add every even number from 1 to n (inclusive) to sum.
    for (int i = 1; i <= n; ++i) {
        // your code here
    }

    std::cout << sum << "\\n";
    return 0;
}`,
        solution: `#include <iostream>

int main() {
    int n = 0;
    std::cin >> n;

    int sum = 0;
    for (int i = 1; i <= n; ++i) {
        if (i % 2 == 0) {
            sum += i;
        }
    }

    std::cout << sum << "\\n";
    return 0;
}`,
        hints: [
          'You need the loop to add some values and ignore others, or to visit only the values you need.',
          'An even number leaves remainder 0 when divided by 2. Inside the loop, test `i % 2 == 0` before adding to `sum`.',
          'Option A: keep the loop as written, and inside it write `if (i % 2 == 0) sum += i;`. Option B: start at 2 and use `i += 2` as the step.',
          '```cpp\nfor i from 1 to n:\n    if i is divisible by 2:\n        sum = sum + i\n```',
        ],
        explanation: `The loop visits every integer from 1 to n. \`i % 2 == 0\` is true exactly for the even ones, so only those are added.

The step-by-two version \`for (int i = 2; i <= n; i += 2)\` does half as many iterations and no test. Both are correct; the second is slightly faster, the first is easier to adapt when the condition becomes "even and greater than 5".

Notice the boundary: with n = 1 the loop body runs once with i = 1, the test fails, and sum stays 0.`,
        tests: [
          { id: 't1', name: 'n = 10', input: '10\n', expectedOutput: '30\n' },
          { id: 't2', name: 'n = 7', input: '7\n', expectedOutput: '12\n' },
          { id: 't3', name: 'n = 1', input: '1\n', expectedOutput: '0\n', hidden: true },
          { id: 't4', name: 'n = 2', input: '2\n', expectedOutput: '2\n', hidden: true },
          { id: 't5', name: 'n = 100', input: '100\n', expectedOutput: '2550\n', hidden: true },
          { id: 't6', name: 'n = 999', input: '999\n', expectedOutput: '249500\n', hidden: true },
        ],
        xp: 20,
      },
      {
        id: 'm2-loops-challenge-collatz',
        kind: 'challenge',
        title: 'Challenge: Collatz steps',
        prompt: `The Collatz sequence for a positive integer \`n\` is built with two rules:

- If the current number is **even**, replace it with half of it.
- If it is **odd**, replace it with three times it plus one.

Repeat until the number becomes 1. Print **how many steps** it took to reach 1.

For \`n = 6\`: 6 → 3 → 10 → 5 → 16 → 8 → 4 → 2 → 1 takes **8** steps. For \`n = 1\` it takes **0** steps.

Use \`long long\` for the current number: intermediate values can grow larger than an \`int\`.`,
        starterCode: `#include <iostream>

int main() {
    long long n = 0;
    std::cin >> n;

    int steps = 0;
    // TODO: apply the Collatz rules until n becomes 1, counting each step.

    std::cout << steps << "\\n";
    return 0;
}`,
        solution: `#include <iostream>

int main() {
    long long n = 0;
    std::cin >> n;

    int steps = 0;
    while (n != 1) {
        if (n % 2 == 0) {
            n /= 2;
        } else {
            n = 3 * n + 1;
        }
        ++steps;
    }

    std::cout << steps << "\\n";
    return 0;
}`,
        hints: [
          'You do not know in advance how many steps the sequence needs, so pick the loop that keeps going until a condition becomes false.',
          'A `while` loop is perfect: continue while the current value is not 1. Inside, choose even or odd with `n % 2`, update `n`, and count the step.',
          '1. While `n != 1`: if `n % 2 == 0`, set `n = n / 2`; otherwise set `n = 3 * n + 1`. 2. Increment `steps` after every update. 3. Print `steps` when the loop ends.',
          '```cpp\nwhile n != 1:\n    if n is even: n = n / 2\n    else: n = 3 * n + 1\n    steps = steps + 1\n```',
        ],
        explanation: `The loop condition is the stopping rule from the problem: keep going until \`n\` is 1. Each iteration performs exactly one Collatz step and increments the counter once.

The counter starts at 0, so \`n = 1\` never enters the loop and prints 0, which matches the definition. Decide this boundary question first: "is the starting value itself a step?" Here it is not.

Two things to watch:

- **Overflow.** Values such as 27 climb above 9,000 before falling, and larger starts climb higher. \`long long\` holds values up to about 9 × 10^18.
- **Termination.** The Collatz conjecture (the claim that every starting value reaches 1) is still unproven. For all starting values in the range of this exercise it has been verified, so your loop always ends here.

\`if\` inside \`while\` is the standard shape for "repeat until done, choosing the update each time".`,
        tests: [
          { id: 't1', name: 'n = 6', input: '6\n', expectedOutput: '8\n' },
          { id: 't2', name: 'n = 1', input: '1\n', expectedOutput: '0\n' },
          { id: 't3', name: 'n = 27', input: '27\n', expectedOutput: '111\n', hidden: true },
          { id: 't4', name: 'n = 100', input: '100\n', expectedOutput: '25\n', hidden: true },
          { id: 't5', name: 'n = 7', input: '7\n', expectedOutput: '16\n', hidden: true },
          { id: 't6', name: 'n = 837799', input: '837799\n', expectedOutput: '524\n', hidden: true },
        ],
        xp: 40,
      },
      {
        id: 'm2-loops-check',
        kind: 'check',
        title: 'Knowledge check',
        questions: [
          {
            id: 'm2-loops-check-q1',
            question: 'How many times does the body of this loop run?',
            code: `for (int i = 0; i < 5; ++i) {
    std::cout << i << " ";
}`,
            options: ['5', '4', '6', '0'],
            correctIndex: 0,
            explanation: `\`i\` takes the values 0, 1, 2, 3 and 4. With \`i = 5\` the test \`5 < 5\` is false and the loop stops. That is **5** iterations, printing \`0 1 2 3 4\`.`,
            optionFeedback: {
              1: '4 would be the answer if the loop started at 1. Starting at 0 with `i < 5` visits five values.',
              2: '6 would need a condition like `i <= 5`. The strict `<` stops at 5, before the body runs for i = 5.',
              3: 'The condition is true at the start (0 < 5), so the loop does run.',
            },
          },
          {
            id: 'm2-loops-check-q2',
            question: 'What does this program print?',
            code: `int i = 0;
int count = 0;
while (i < 5) {
    ++i;
    if (i % 2 == 0) continue;
    ++count;
}
std::cout << count;`,
            options: ['3', '2', '5', 'It never finishes'],
            correctIndex: 0,
            explanation: `\`++i\` runs **before** the \`continue\`, so the loop still makes progress. The values of \`i\` are 1, 2, 3, 4, 5. Even values (2 and 4) skip \`++count\`; odd values (1, 3, 5) increment it. Result: **3**.`,
            optionFeedback: {
              1: '2 is the number of even values that were skipped. You need the values that were **not** skipped: 1, 3 and 5.',
              2: '5 counts every iteration, but two of them (i = 2 and i = 4) hit `continue` before `++count`.',
              3: 'The loop does finish because `++i` happens before the `continue`. An infinite loop only occurs when the update sits after the `continue`.',
            },
          },
          {
            id: 'm2-loops-check-q3',
            question: 'What does this program print?',
            code: `int x = 10;
do {
    std::cout << x << " ";
    x++;
} while (x < 5);`,
            options: ['10 ', '(nothing)', '10 11 12 ...', '5 '],
            correctIndex: 0,
            explanation: `A \`do-while\` runs its body **before** checking the condition. The body prints \`10 \` and increments \`x\` to 11. Then \`11 < 5\` is false and the loop ends. Output: \`10 \`.`,
            optionFeedback: {
              1: 'That would be the output of a plain `while` loop. A `do-while` always runs its body at least once.',
              2: 'After the first iteration x is 11, and 11 < 5 is false, so the loop ends immediately.',
              3: 'Nothing changes x to 5; x is incremented from 10 to 11 after the only iteration.',
            },
          },
        ],
      },
    ],
  },

  /* ================================================================== */
  /* Lesson 3: Nested loops and patterns                               */
  /* ================================================================== */
  {
    id: 'm2-loop-patterns',
    moduleId: 'm2',
    title: 'Nested loops and patterns',
    subtitle: 'Build rows and columns: the outer loop controls rows, the inner loop controls each row.',
    estimatedMinutes: 24,
    xp: 100,
    objectives: [
      'Explain how an inner loop runs to completion for every iteration of the outer loop.',
      'Calculate the total number of inner-loop iterations in a nested loop.',
      'Write nested loops that print aligned grids, tables and character patterns.',
    ],
    concepts: ['loop-patterns', 'loops'],
    steps: [
      {
        id: 'm2-patterns-hook',
        kind: 'hook',
        title: 'Printing a calendar',
        body: `A calendar page is a grid. Each week is a **row**, and each day is a **column** in that row.

You could write 35 separate \`cout\` statements. Or you could write a loop for rows, and inside it a loop for columns, and then change 5 weeks to 52 weeks by editing one number.

Anything with rows and columns is a nested loop waiting to happen.`,
        question: 'How do you repeat a whole loop inside another loop?',
      },
      {
        id: 'm2-patterns-concept-nested',
        kind: 'concept',
        title: 'A loop inside a loop',
        body: `A **nested loop** is a loop inside the body of another loop.

For **each** iteration of the outer loop, the inner loop starts from the beginning and runs **all the way to the end**. Only then does the outer loop advance to its next value.

The total number of inner body executions is \`(outer iterations) × (inner iterations)\`, as long as the inner count does not depend on the outer variable.`,
        code: `#include <iostream>

int main() {
    for (int row = 1; row <= 3; ++row) {      // outer: 3 rows
        for (int col = 1; col <= 4; ++col) {  // inner: 4 columns per row
            std::cout << "*";
        }
        std::cout << "\\n";                    // end of the row
    }
    return 0;
}`,
        caption: 'Prints 3 rows of 4 stars. The inner loop runs 3 × 4 = 12 times in total. The newline is printed by the outer loop, once per row.',
        callout: {
          tone: 'insight',
          title: 'Who prints the newline?',
          body: 'The inner loop builds one row. The outer loop ends each row. Put the newline **outside** the inner loop but **inside** the outer loop, or you get one long line.',
        },
      },
      {
        id: 'm2-patterns-concept-trace',
        kind: 'concept',
        title: 'Tracing nested loops',
        body: `To understand a nested loop, make a table. Write down each value of the outer variable and list what the inner loop prints for that value.

The inner loop can also use the outer variable in its bounds. Then the row length depends on the row number: \`col <= row\` gives a triangle, \`col <= 3\` gives a rectangle.

When the inner bound depends on the outer variable, count the work by summing: 1 + 2 + 3 + ... + n, which is n(n + 1) / 2.`,
        code: `#include <iostream>

int main() {
    for (int row = 1; row <= 4; ++row) {
        for (int col = 1; col <= row; ++col) {  // row cells this time
            std::cout << row;
        }
        std::cout << "\\n";
    }
    return 0;
}`,
        caption: 'Trace: row 1 prints "1", row 2 prints "22", row 3 prints "333", row 4 prints "4444". Total characters: 1 + 2 + 3 + 4 = 10.',
      },
      {
        id: 'm2-patterns-demo-product',
        kind: 'demo',
        title: 'Watch an accumulator in action',
        body: `This trace multiplies 1 × 2 × ... × n. Step through it and watch \`product\` change. The loop's total work grows quickly with the limit. That same multiplication of effort is what happens when you nest loops.`,
        demo: { widget: 'loop', mode: 'product', from: 1, to: 8 },
      },
      {
        id: 'm2-patterns-predict-triangle',
        kind: 'predict',
        title: 'Predict the output',
        prompt: 'The inner loop stops at `col <= row`, not at a fixed number. Work out each row from top to bottom.',
        code: `#include <iostream>

int main() {
    for (int row = 1; row <= 3; ++row) {
        for (int col = 1; col <= row; ++col) {
            std::cout << col;
        }
        std::cout << "\\n";
    }
    return 0;
}`,
        options: ['1\n12\n123\n', '123\n123\n123\n', '1\n22\n333\n', '1\n12\n123\n1234\n'],
        correctIndex: 0,
        explanation: `The outer variable \`row\` sets how many columns this row has, and the inner loop prints \`col\` itself.

- row = 1: col = 1 → \`1\`
- row = 2: col = 1, 2 → \`12\`
- row = 3: col = 1, 2, 3 → \`123\`

The outer loop ends when row = 4, so there is no fourth row.`,
        optionFeedback: {
          1: 'You printed the character `row` (or printed only after all loops). The inner loop prints `col`, which starts at 1 for every row.',
          2: 'This is what you get from `std::cout << row;` in the inner loop: each row repeats its row number. The code prints `col`.',
          3: 'A fourth row would need `row <= 4`. With `row <= 3` the outer loop stops after three rows.',
        },
      },
      {
        id: 'm2-patterns-concept-tables',
        kind: 'concept',
        title: 'Multiplication tables and alignment',
        body: `A multiplication table is a nested loop where the inner loop prints on the **same line** and the outer loop chooses the row.

You can mix text and numbers with \`std::cout\` in any order: \`std::cout << i << " x " << n << " = " << i * n << '\\n';\`. Each piece is printed one after another with no extra spaces unless you write them yourself.

Spaces are how you align output. To put a row's last digit at column n, print \`n - row\` spaces before the digits.`,
        code: `#include <iostream>

int main() {
    int n = 3;
    for (int i = 1; i <= n; ++i) {
        // Print n - i leading spaces for alignment.
        for (int s = 1; s <= n - i; ++s) {
            std::cout << ' ';
        }
        // Then print the digits 1..i on the same line.
        for (int d = 1; d <= i; ++d) {
            std::cout << d;
        }
        std::cout << "\\n";
    }
    return 0;
}`,
        caption: 'For n = 3 this prints "  1", " 12", "123". The spaces loop is just another inner loop.',
      },
      {
        id: 'm2-patterns-guided-table',
        kind: 'guided',
        title: 'Guided practice: multiplication table',
        prompt: `Complete the program so it prints the multiplication table for \`n\`: exactly \`n\` lines, and line \`i\` (for i from 1 to n) reads \`i x n = product\`.

For n = 3 the output must be:

\`\`\`
1 x 3 = 3
2 x 3 = 6
3 x 3 = 9
\`\`\`

Use a lowercase \`x\` surrounded by single spaces, and print nothing else.`,
        starterCode: `#include <iostream>

int main() {
    int n = 0;
    std::cin >> n;

    for (int i = 1; i <= n; ++i) {
        // TODO: print one line: i x n = i * n, then a newline.
    }

    return 0;
}`,
        solution: `#include <iostream>

int main() {
    int n = 0;
    std::cin >> n;

    for (int i = 1; i <= n; ++i) {
        std::cout << i << " x " << n << " = " << i * n << "\\n";
    }

    return 0;
}`,
        hints: [
          'One loop is enough here: each iteration of the outer loop prints one complete row.',
          'Inside the loop, print the row number, the text `" x "`, `n`, the text `" = "`, the product `i * n`, and a newline, in that order.',
          '`std::cout << i << " x " << n << " = " << i * n << "\\n";`. The loop already visits i = 1 through n inclusive.',
          '```cpp\nfor i from 1 to n:\n    print i, " x ", n, " = ", i * n, newline\n```',
        ],
        explanation: `The loop visits every row number from 1 to n. Each pass prints the whole equation for that row with the pieces and spaces exactly as required.

If the last row were missing, check the condition: \`i <= n\` includes n, \`i < n\` does not. If there were an extra row, check that the update is \`++i\` and not \`i += 0\`.

When a problem asks for a precise text format, the safest method is to copy the format character by character and test with n = 1, where a single line exposes boundary and spacing errors.`,
        tests: [
          { id: 't1', name: 'n = 3', input: '3\n', expectedOutput: '1 x 3 = 3\n2 x 3 = 6\n3 x 3 = 9\n' },
          { id: 't2', name: 'n = 1', input: '1\n', expectedOutput: '1 x 1 = 1\n' },
          { id: 't3', name: 'n = 5', input: '5\n', expectedOutput: '1 x 5 = 5\n2 x 5 = 10\n3 x 5 = 15\n4 x 5 = 20\n5 x 5 = 25\n', hidden: true },
          { id: 't4', name: 'n = 12', input: '12\n', expectedOutput: '1 x 12 = 12\n2 x 12 = 24\n3 x 12 = 36\n4 x 12 = 48\n5 x 12 = 60\n6 x 12 = 72\n7 x 12 = 84\n8 x 12 = 96\n9 x 12 = 108\n10 x 12 = 120\n11 x 12 = 132\n12 x 12 = 144\n', hidden: true },
        ],
        xp: 20,
      },
      {
        id: 'm2-patterns-challenge-triangle',
        kind: 'challenge',
        title: 'Challenge: right-aligned number triangle',
        prompt: `Read an integer \`n\` and print a right-aligned triangle of **n** lines.

Line \`i\` (counted from 1) is made of:

1. \`n - i\` spaces, then
2. the digits \`1\` through \`i\` written with no spaces between them.

For \`n = 4\` the output is:

\`\`\`
   1
  12
 123
1234
\`\`\`

The last digit of every line sits in column \`n\`. \`n\` is between 1 and 9, so each digit is a single character.`,
        starterCode: `#include <iostream>

int main() {
    int n = 0;
    std::cin >> n;

    // TODO: for each row, print the leading spaces and then the digits.

    return 0;
}`,
        solution: `#include <iostream>

int main() {
    int n = 0;
    std::cin >> n;

    for (int row = 1; row <= n; ++row) {
        for (int s = 1; s <= n - row; ++s) {
            std::cout << ' ';
        }
        for (int d = 1; d <= row; ++d) {
            std::cout << d;
        }
        std::cout << "\\n";
    }

    return 0;
}`,
        hints: [
          'Each line has three parts: some spaces, then some digits, then a newline. That suggests two inner loops inside one outer loop.',
          'For row `row`, the number of spaces is `n - row` and the digits run from 1 to `row`. Use one inner loop for each job.',
          '1. Outer loop `row` from 1 to n. 2. Inner loop prints `n - row` space characters. 3. Second inner loop prints `d` from 1 to `row`. 4. Print the newline in the outer loop.',
          '```cpp\nfor row from 1 to n:\n    repeat (n - row) times: print " "\n    for d from 1 to row: print d\n    print newline\n```',
        ],
        explanation: `The outer loop owns the rows. Two inner loops fill each row: the first prints \`n - row\` spaces so the digits start at the right place, the second prints the digits \`1\` to \`row\`.

Check the alignment on n = 4, row 2: 2 spaces, then "12" → the "2" lands in column 4. On the last row, \`n - row\` is 0 so no spaces are printed and the digits start in column 1.

The two boundary cases are the first and last rows: row 1 prints \`n - 1\` spaces and the single digit 1; row n prints no spaces and all n digits. Testing n = 1 is the quickest way to catch a wrong bound: the output must be just \`1\` followed by a newline.`,
        tests: [
          { id: 't1', name: 'n = 4', input: '4\n', expectedOutput: '   1\n  12\n 123\n1234\n' },
          { id: 't2', name: 'n = 1', input: '1\n', expectedOutput: '1\n' },
          { id: 't3', name: 'n = 3', input: '3\n', expectedOutput: '  1\n 12\n123\n', hidden: true },
          { id: 't4', name: 'n = 6', input: '6\n', expectedOutput: '     1\n    12\n   123\n  1234\n 12345\n123456\n', hidden: true },
          { id: 't5', name: 'n = 9', input: '9\n', expectedOutput: '        1\n       12\n      123\n     1234\n    12345\n   123456\n  1234567\n 12345678\n123456789\n', hidden: true },
        ],
        xp: 40,
      },
      {
        id: 'm2-patterns-check',
        kind: 'check',
        title: 'Knowledge check',
        questions: [
          {
            id: 'm2-patterns-check-q1',
            question: 'How many stars does this code print in total?',
            code: `for (int i = 1; i <= 4; ++i) {
    for (int j = 1; j <= i; ++j) {
        std::cout << '*';
    }
}`,
            options: ['10', '16', '4', '20'],
            correctIndex: 0,
            explanation: `For i = 1 the inner loop prints 1 star, then 2, 3 and 4. Total: 1 + 2 + 3 + 4 = **10**. The inner bound depends on \`i\`, so each row is longer than the last.`,
            optionFeedback: {
              1: '16 is 4 × 4, which is what a fixed inner bound `j <= 4` would print. Here the inner bound is `j <= i`.',
              2: '4 is the number of rows, not the number of stars. Each row prints `i` stars.',
              3: '20 would be 5 × 4. The outer loop runs four times, not five, and the rows are 1, 2, 3 and 4 stars long.',
            },
          },
          {
            id: 'm2-patterns-check-q2',
            question: 'How many times does `std::cout << "hi";` run?',
            code: `for (int i = 0; i < 3; ++i) {
    for (int j = 0; j < 4; ++j) {
        std::cout << "hi";
    }
}`,
            options: ['12', '7', '4', '3'],
            correctIndex: 0,
            explanation: `The inner loop prints 4 times for each of the 3 outer iterations: 3 × 4 = **12**.`,
            optionFeedback: {
              1: '7 is 3 + 4, as if the loops took turns. The inner loop runs **completely** for every single outer iteration, so you multiply.',
              2: '4 is the count for one outer iteration. There are 3 outer iterations.',
              3: '3 is the number of outer iterations. Each one triggers all 4 inner iterations.',
            },
          },
          {
            id: 'm2-patterns-check-q3',
            question: 'What does this code print?',
            code: `for (int i = 1; i <= 2; ++i) {
    for (int j = 3; j >= 1; --j) {
        std::cout << j;
    }
}`,
            options: ['321321', '321', '123123', '333111'],
            correctIndex: 0,
            explanation: `The inner loop counts **down** from 3 to 1, printing \`321\`. The outer loop runs twice, and the inner loop restarts from 3 each time: \`321321\`.`,
            optionFeedback: {
              1: 'You printed only one outer iteration. The outer loop runs for i = 1 and i = 2.',
              2: 'The inner loop starts at `j = 3` and decrements, so it prints 3, 2, 1, not 1, 2, 3.',
              3: 'The outer variable `i` is never printed. The inner loop prints `j`, which is 3, 2, 1 on every outer pass.',
            },
          },
        ],
      },
    ],
  },

  /* ================================================================== */
  /* Lesson 4: Digits and primes                                       */
  /* ================================================================== */
  {
    id: 'm2-digit-extraction-and-primes',
    moduleId: 'm2',
    title: 'Digits and primes',
    subtitle: 'Take numbers apart with % and /, and test primality without wasting work.',
    estimatedMinutes: 25,
    xp: 110,
    objectives: [
      'Extract and rebuild digits of an integer using % 10 and / 10.',
      'Handle zero and negative numbers correctly in digit algorithms.',
      'Test whether a number is prime by trial division up to its square root, and explain why that bound is sufficient.',
    ],
    concepts: ['loops', 'loop-patterns', 'edge-cases'],
    steps: [
      {
        id: 'm2-digits-hook',
        kind: 'hook',
        title: 'The number in the box',
        body: `A box shows the number \`4729\`. You cannot see the digits directly. You can only ask two questions:

- "What is the remainder when I divide by 10?"
- "What do I get when I divide by 10 and throw away the remainder?"

With just those two questions, repeated in a loop, you can read every digit, add them, reverse the number, or check whether it is a palindrome.

This is the foundation of a surprising number of interview problems.`,
        question: 'How can two arithmetic operations take apart any integer?',
      },
      {
        id: 'm2-digits-concept-extract',
        kind: 'concept',
        title: 'The last digit and the rest',
        body: `For a non-negative integer \`n\`:

- \`n % 10\` gives the **last digit**.
- \`n / 10\` gives the number **without** its last digit, because integer division throws away the remainder.

Repeat until \`n\` becomes 0 and you have visited every digit from right to left. For 4729: \`4729 % 10 = 9\`, then \`4729 / 10 = 472\`, and so on.

The loop condition must be \`n > 0\`. For \`n = 0\` the loop does not run at all, so decide separately what the answer for 0 should be.`,
        code: `#include <iostream>

int main() {
    int n = 4729;
    while (n > 0) {
        int digit = n % 10;   // 9, then 2, then 7, then 4
        std::cout << digit << " ";
        n /= 10;              // remove the last digit
    }
    std::cout << "\\n";
    return 0;
}`,
        caption: 'Prints 9 2 7 4. Digits arrive in reverse order. The loop ends when n becomes 0.',
      },
      {
        id: 'm2-digits-demo-digits',
        kind: 'demo',
        title: 'Step through digit extraction',
        body: `Set a number and step through the trace. Each iteration reads \`n % 10\`, adds it to the running sum, then replaces \`n\` with \`n / 10\`. Try 502 to see the zero digit handled correctly.`,
        demo: { widget: 'loop', mode: 'digits', n: 4729 },
      },
      {
        id: 'm2-digits-concept-build',
        kind: 'concept',
        title: 'Building a number from digits',
        body: `Taking digits apart is only half the job. Often you need to put them back together in a new order, such as reversing a number.

The recipe is:

\`\`\`
reversed = reversed * 10 + digit
\`\`\`

Each new digit shifts the existing number one place to the left and slots into the units column. Starting from \`reversed = 0\` and reading 4729 right to left: 9 → 97 → 974 → 9742.

Leading zeros disappear naturally. For 120 the digits arrive as 0, then 2, then 1: \`reversed\` goes 0 → 2 → 21. The zero contributes nothing at the front, and the 1 shifts the 2 into the tens place.`,
        code: `#include <iostream>

int main() {
    int n = 120;
    int reversed = 0;
    while (n > 0) {
        int digit = n % 10;
        reversed = reversed * 10 + digit;
        n /= 10;
    }
    std::cout << reversed << "\\n";  // 21
    return 0;
}`,
        caption: '120 → digit 0 → reversed stays 0 → digit 2 → reversed 2 → digit 1 → reversed 21.',
      },
      {
        id: 'm2-digits-predict-loop',
        kind: 'predict',
        title: 'Predict the output',
        prompt: 'Trace `n` through every iteration. Do not forget the zero in the middle of 502.',
        code: `#include <iostream>

int main() {
    int n = 502;
    int sum = 0;
    while (n > 0) {
        sum += n % 10;
        n /= 10;
    }
    std::cout << sum << "\\n";
    return 0;
}`,
        options: ['7', '5', '2', '502'],
        correctIndex: 0,
        explanation: `- Iteration 1: \`n = 502\` → digit 2, sum = 2, n = 50.
- Iteration 2: \`n = 50\` → digit 0, sum = 2, n = 5.
- Iteration 3: \`n = 5\` → digit 5, sum = 7, n = 0.
The loop stops and prints **7**.`,
        optionFeedback: {
          1: '5 is the first digit only. You probably stopped when n reached 5 instead of processing it. The condition is `n > 0`, so the iteration with n = 5 still runs.',
          2: '2 is just the result of the first `n % 10`. The loop repeats until n becomes 0, adding the other digits too.',
          3: '502 is the original number. The loop modifies `n` on every pass, and `sum` only accumulates single digits.',
        },
      },
      {
        id: 'm2-digits-concept-prime',
        kind: 'concept',
        title: 'Testing for primes',
        body: `A **prime** is an integer greater than 1 whose only positive divisors are 1 and itself. So 2, 3, 5, 7, 11 are prime; 1 is **not** prime; 4, 6, 8, 9 are not prime.

A simple test tries every integer \`d\` from 2 upward and checks \`n % d == 0\`. If any divides \`n\` exactly, \`n\` is not prime.

The loop condition does not need to reach \`n\`. Write \`d * d <= n\` (or \`d <= n / d\` to avoid overflow): checking divisors up to the square root of \`n\` is enough.`,
        code: `#include <iostream>

bool isPrime(int n) {
    if (n < 2) return false;
    for (int d = 2; d * d <= n; ++d) {
        if (n % d == 0) return false;  // found a divisor
    }
    return true;
}

int main() {
    std::cout << isPrime(29) << "\\n";  // 1 (true)
    std::cout << isPrime(9) << "\\n";   // 0 (false)
    return 0;
}`,
        caption: 'isPrime(9): d = 2 fails, d = 3 divides 9, so the function returns false before d reaches 4.',
      },
      {
        id: 'm2-digits-concept-why-sqrt',
        kind: 'concept',
        title: 'Why the square root is enough',
        body: `Suppose \`n\` has a divisor \`d\` larger than its square root. Then \`n / d\` is also a divisor, and it is **smaller** than the square root.

Divisors come in pairs. If the smaller member of the pair exists, the loop finds it. So if nothing from 2 to √n divides \`n\`, no divisor exists at all.

This changes the cost. For n = 1,000,000, testing every number up to n takes a million checks; testing up to √n takes about a thousand. That is the difference between "fine" and "times out" on a coding assessment.`,
        code: `bool isPrime(long long n) {
    if (n < 2) return false;
    if (n % 2 == 0) return n == 2;        // handle the only even prime
    for (long long d = 3; d <= n / d; d += 2) {
        if (n % d == 0) return false;
    }
    return true;
}`,
        caption: 'A faster version: skip even divisors after checking 2. d <= n / d is the same bound as d * d <= n without overflow risk for large n.',
        callout: {
          tone: 'warning',
          title: 'd * d can overflow',
          body: 'For very large `n` (near the limit of 64-bit integers), `d * d` can overflow and wrap around to a negative number. `d <= n / d` avoids that. For 32-bit `int` inputs `d * d <= n` is safe.',
        },
      },
      {
        id: 'm2-digits-guided-sum',
        kind: 'guided',
        title: 'Guided practice: digit sum',
        prompt: `The program below prints the sum of the digits of a number, but it prints \`0\` for negative input because the loop never runs.

Fix it so it prints the sum of the digits of **|n|** for any input from −10⁹ to 10⁹. For example, \`-123\` should print \`6\`.

Make the smallest change you need.`,
        starterCode: `#include <iostream>

int main() {
    long long n = 0;
    std::cin >> n;

    // BUG: for negative n the loop below never runs.
    long long sum = 0;
    while (n > 0) {
        sum += n % 10;
        n /= 10;
    }

    std::cout << sum << "\\n";
    return 0;
}`,
        solution: `#include <iostream>

int main() {
    long long n = 0;
    std::cin >> n;

    if (n < 0) {
        n = -n;
    }

    long long sum = 0;
    while (n > 0) {
        sum += n % 10;
        n /= 10;
    }

    std::cout << sum << "\\n";
    return 0;
}`,
        hints: [
          'The loop works for positive numbers. Ask what is different about a negative number at the moment the loop condition is first checked.',
          'With `n = -123`, `n > 0` is false immediately. Make `n` non-negative before the loop starts.',
          'Add `if (n < 0) { n = -n; }` before the loop. After that the existing loop handles every case, including \`n = 0\`.',
          '```cpp\nif n < 0:\n    n = -n\nsum = 0\nwhile n > 0:\n    sum = sum + n % 10\n    n = n / 10\n```',
        ],
        explanation: `The bug is a contract mismatch: the loop is written for non-negative numbers, but the input can be negative. Converting \`n\` to its absolute value before the loop fixes every case at once.

In C++, \`% \` on negative numbers keeps the sign of the dividend: \`-123 % 10\` is \`-3\`, not \`3\`. So taking the absolute value first is simpler than trying to fix signs inside the loop, where the result would depend on how division truncates.

Edge cases to check: \`0\` prints 0 (loop does not run), \`9\` prints 9, \`1000000\` prints 1, and \`-9875\` prints 29.

One limit: \`-n\` overflows for the most negative value of a type. The input range here (−10⁹ to 10⁹) stays well inside \`long long\`, so the negation is safe.`,
        tests: [
          { id: 't1', name: '4729', input: '4729\n', expectedOutput: '22\n' },
          { id: 't2', name: 'Negative -123', input: '-123\n', expectedOutput: '6\n' },
          { id: 't3', name: 'Zero', input: '0\n', expectedOutput: '0\n', hidden: true },
          { id: 't4', name: 'Single digit', input: '9\n', expectedOutput: '9\n', hidden: true },
          { id: 't5', name: 'Trailing zeros', input: '1000000\n', expectedOutput: '1\n', hidden: true },
          { id: 't6', name: 'Negative -9875', input: '-9875\n', expectedOutput: '29\n', hidden: true },
          { id: 't7', name: 'Nine digits', input: '123456789\n', expectedOutput: '45\n', hidden: true },
        ],
        xp: 20,
      },
      {
        id: 'm2-digits-challenge-reverse',
        kind: 'challenge',
        title: 'Challenge: digit sum and reverse',
        prompt: `Read an integer \`n\` with −10⁹ ≤ n ≤ 10⁹ and print two lines:

1. the sum of the digits of |n|;
2. the number obtained by reversing the digits of |n| (leading zeros disappear naturally, so 1200 reverses to 21).

If \`n\` is negative, put a minus sign in front of both printed values, **unless** the value is 0. For example:

- \`n = 4729\` → \`22\` then \`9274\`
- \`n = -120\` → \`-3\` then \`-21\`
- \`n = 0\` → \`0\` then \`0\`
- \`n = 1000\` → \`1\` then \`1\``,
        starterCode: `#include <iostream>

int main() {
    long long n = 0;
    std::cin >> n;

    // TODO: print the digit sum (line 1) and the reversed number (line 2).
    // Negative inputs keep their sign, but 0 is never printed as -0.

    return 0;
}`,
        solution: `#include <iostream>

int main() {
    long long n = 0;
    std::cin >> n;

    bool negative = n < 0;
    long long value = negative ? -n : n;

    long long sum = 0;
    long long reversed = 0;
    while (value > 0) {
        long long digit = value % 10;
        sum += digit;
        reversed = reversed * 10 + digit;
        value /= 10;
    }

    if (negative) {
        sum = -sum;
        reversed = -reversed;
    }

    std::cout << sum << "\\n" << reversed << "\\n";
    return 0;
}`,
        hints: [
          'Handle the sign separately from the digits. Computing on |n| gives you the same digits either way.',
          'Remember `bool negative = n < 0;`. Work on a copy that is non-negative. Compute the digit sum and the reversed number in **one** loop: each digit feeds both results.',
          'In the loop: `digit = value % 10; sum += digit; reversed = reversed * 10 + digit; value /= 10;`. After the loop, negate both results if the input was negative. Negating 0 gives 0, so `-0` can never be printed.',
          '```cpp\nnegative = n < 0\nvalue = |n|\nsum = 0, reversed = 0\nwhile value > 0:\n    d = value % 10\n    sum += d\n    reversed = reversed * 10 + d\n    value = value / 10\nif negative: sum = -sum, reversed = -reversed\nprint sum, newline, reversed\n```',
        ],
        explanation: `The key idea is to strip the sign first. The digits of −120 are the digits of 120, so all the arithmetic happens on a non-negative \`value\`. The sign is remembered in a \`bool\` and applied at the end.

One loop computes both answers. \`sum += digit\` accumulates the digit sum, and \`reversed = reversed * 10 + digit\` shifts the digits built so far one place left and appends the new one. Doing both in one pass is O(number of digits), which is at most 10 for this input range.

Why the "unless 0" rule is automatic: if \`sum\` is 0 then \`-sum\` is also 0, so negative input with value 0 never prints \`-0\`. If you printed the sign with a separate \`if (n < 0) std::cout << '-';\`, you would print \`-0\` for input \`0\`. For input 0, \`n < 0\` is false, so the check skips the sign. For other negative numbers it prints the sign as expected. Even so, negating the numbers themselves is cleaner and avoids a special case.

Common mistakes:

- \`while (value >= 0)\` never ends, because \`value\` stays 0 forever. Use \`> 0\`.
- Using \`int\` for the reversed value overflows for some 10-digit inputs such as reversing 1000000009. \`long long\` is safe.
- Using \`std::abs(n)\` on \`long long\` without including \`<cstdlib>\` or \`<cmath>\`; the ternary \`negative ? -n : n\` needs no header.`,
        tests: [
          { id: 't1', name: '4729', input: '4729\n', expectedOutput: '22\n9274\n' },
          { id: 't2', name: 'Negative with trailing zero', input: '-120\n', expectedOutput: '-3\n-21\n' },
          { id: 't3', name: 'Zero', input: '0\n', expectedOutput: '0\n0\n', hidden: true },
          { id: 't4', name: 'Trailing zeros', input: '1000\n', expectedOutput: '1\n1\n', hidden: true },
          { id: 't5', name: 'Negative single digit', input: '-7\n', expectedOutput: '-7\n-7\n', hidden: true },
          { id: 't6', name: 'Large palindrome', input: '123456789\n', expectedOutput: '45\n987654321\n', hidden: true },
          { id: 't7', name: 'Billion', input: '-1000000000\n', expectedOutput: '-1\n-1\n', hidden: true },
        ],
        xp: 40,
      },
      {
        id: 'm2-digits-check',
        kind: 'check',
        title: 'Knowledge check',
        questions: [
          {
            id: 'm2-digits-check-q1',
            question: 'How many times does the loop body run for `n = 9050`?',
            code: `while (n > 0) {
    n /= 10;
}`,
            options: ['4', '3', '5', '0'],
            correctIndex: 0,
            explanation: `\`n\` goes 9050 → 905 → 90 → 9 → 0. That is **4** executions of the body. The trailing zero does not add a digit; the leading gap disappears when 9 / 10 becomes 0.`,
            optionFeedback: {
              1: '3 is the number of divisions until n is a single digit. The fourth division takes 9 to 0, and that body execution still happens.',
              2: '5 would come from counting the final condition check (0 > 0) as an iteration. The body does not run when the condition is false.',
              3: 'The loop does run: 9050 > 0 at the start.',
            },
          },
          {
            id: 'm2-digits-check-q2',
            question: 'Why is it enough to test divisors only up to the square root of `n` when checking whether `n` is prime?',
            options: [
              'Every divisor above √n is paired with a smaller divisor below √n, so checking the smaller one is enough.',
              'A prime number cannot have a divisor larger than its square root.',
              'Numbers above √n are always divisible by 2.',
              'The square root is faster to compute than n / 2.',
            ],
            correctIndex: 0,
            explanation: `If \`d\` divides \`n\` and \`d > √n\`, then \`n / d\` also divides \`n\` and \`n / d < √n\`. The pair always contains a divisor at or below √n, so the loop that checks upward from 2 finds it first.`,
            optionFeedback: {
              1: 'A prime has **no** divisor other than 1 and itself, large or small. For composite numbers, large divisors exist but always come with a small partner.',
              2: 'Numbers above √n are not automatically even, and being even is irrelevant to the argument. The pairing of divisors is the reason.',
              3: 'Speed is not the reason the bound is valid. √n is a mathematical limit: above it there can be no new information.',
            },
          },
          {
            id: 'm2-digits-check-q3',
            question: 'What does this buggy function return for `n = 9`?',
            code: `bool isPrime(int n) {
    if (n < 2) return false;
    for (int i = 2; i * i <= n; ++i) {
        if (n % i == 0) return true;
    }
    return false;
}`,
            options: ['true', 'false', 'It does not compile', '9'],
            correctIndex: 0,
            explanation: `When \`i = 3\`, \`9 % 3 == 0\` is true and the function returns \`true\`. The return values are **swapped**: finding a divisor means the number is **not** prime, and finishing the loop without a divisor means it **is** prime. The loop is right; the branches are inverted.`,
            optionFeedback: {
              1: 'false is the correct answer for 9, but this buggy version returns true as soon as it finds the divisor 3.',
              2: 'The function compiles: returning `true` inside the loop is valid C++. It is a logic bug, not a syntax error.',
              3: 'A `bool` can only return `true` or `false`. The question is which one this code produces.',
            },
          },
        ],
      },
    ],
  },

  /* ================================================================== */
  /* Lesson 5: Boundaries and off-by-one bugs                          */
  /* ================================================================== */
  {
    id: 'm2-off-by-one-debugging',
    moduleId: 'm2',
    title: 'Boundaries and off-by-one bugs',
    subtitle: 'Reason about the first and last iteration, trace loops in a table, and fix boundary bugs on purpose.',
    estimatedMinutes: 25,
    xp: 110,
    objectives: [
      'Decide whether a loop bound needs < or <= by counting iterations explicitly.',
      'Find off-by-one bugs by tracing small cases such as n = 0, 1 and 2.',
      'Explain what break and continue do in nested loops and where they commonly cause bugs.',
    ],
    concepts: ['loop-debugging', 'conditionals', 'edge-cases'],
    steps: [
      {
        id: 'm2-boundaries-hook',
        kind: 'hook',
        title: 'The fencepost problem',
        body: `A straight fence is 100 metres long, with a post every 10 metres, starting with a post at 0 metres and ending with one at 100 metres.

How many posts do you need? Ten? The gaps are ten, but there are **eleven** posts.

Programmers hit this problem constantly. A loop that should run n times runs n − 1 or n + 1 times. The result is an answer that is almost right, which is the hardest kind of bug to notice.`,
        question: 'When should a loop condition use < and when should it use <=?',
      },
      {
        id: 'm2-boundaries-concept-counting',
        kind: 'concept',
        title: '< and <= decide how many times',
        body: `The number of iterations is decided by the **first** and **last** value that pass the condition.

- \`for (int i = 0; i < n; ++i)\` runs for 0, 1, ..., n − 1 → exactly **n** times.
- \`for (int i = 1; i <= n; ++i)\` runs for 1, 2, ..., n → exactly **n** times.
- \`for (int i = 1; i < n; ++i)\` runs for 1, 2, ..., n − 1 → **n − 1** times. It misses n.
- \`for (int i = 0; i <= n; ++i)\` runs for 0, 1, ..., n → **n + 1** times.

Both of the first two are correct. Mixing the start and the comparison (0 with <=, or 1 with <) is what creates off-by-one bugs.`,
        code: `// Count from 1 to n inclusive: n iterations
for (int i = 1; i <= n; ++i) { /* ... */ }

// Count from 0 to n - 1: n iterations
for (int i = 0; i < n; ++i) { /* ... */ }`,
        caption: 'Pick one convention and stay with it. The two loops above are both correct and both run n times.',
      },
      {
        id: 'm2-boundaries-concept-fix',
        kind: 'concept',
        title: 'Walk through a boundary bug',
        body: `The goal: add every number from 1 to 5 inclusive. The expected answer is 15.

The code below runs with \`i = 1, 2, 3, 4\`. When \`i = 5\`, the test \`5 < 5\` is false and the body is skipped. The result is 10, which is wrong.

How to see it: write the range each loop visits and compare it with the range the problem asks for. Here the loop visits 1..4, the problem needs 1..5. Change \`<\` to \`<=\`.`,
        code: `// Goal: sum 1..5 (expected 15)
int sum = 0;
for (int i = 1; i < 5; ++i) {   // visits 1, 2, 3, 4 → sum = 10  (BUG)
    sum += i;
}

// Fix: use <= so the last value 5 is included
int fixed = 0;
for (int i = 1; i <= 5; ++i) {  // visits 1, 2, 3, 4, 5 → 15
    fixed += i;
}`,
        callout: {
          tone: 'tip',
          title: 'The boundary test',
          body: 'Ask two questions: "What is the first value?" and "What is the last value?" Then write the condition so both pass. Testing n = 1 and n = 2 catches most off-by-one bugs.',
        },
      },
      {
        id: 'm2-boundaries-demo-count',
        kind: 'demo',
        title: 'Change the bound and count',
        body: `Set the upper limit and the step, then step through the trace. Watch the iteration count and the value of \`i\` when the loop stops. Set the limit to 5 and the step to 1, then predict how many iterations happen before you step.`,
        demo: { widget: 'loop', mode: 'count', from: 1, to: 5, step: 1 },
      },
      {
        id: 'm2-boundaries-predict-continue',
        kind: 'predict',
        title: 'Predict the output',
        prompt: 'Count how many values of `i` reach the condition, and which of them pass it.',
        code: `#include <iostream>

int main() {
    int count = 0;
    for (int i = 0; i <= 4; ++i) {
        if (i % 2 == 0) continue;
        ++count;
    }
    std::cout << count << "\\n";
    return 0;
}`,
        options: ['2', '3', '0', '5'],
        correctIndex: 0,
        explanation: `\`i\` takes the values **0, 1, 2, 3, 4** (five iterations, because the comparison is \`<=\`). The even values 0, 2 and 4 hit \`continue\`. Only 1 and 3 reach \`++count\`, so the output is **2**.`,
        optionFeedback: {
          1: '3 is the number of even values (0, 2, 4) or the count you get if you loop to 5. The code counts odd values, and `i` stops at 4.',
          2: 'You may have thought `continue` also skips `++count` for the odd values. `continue` only skips the **rest of the current iteration**, so when `i` is odd, `++count` runs.',
          3: '5 is the number of iterations. Three of them (the even values) hit `continue` and never reach `++count`.',
        },
      },
      {
        id: 'm2-boundaries-concept-break-continue',
        kind: 'concept',
        title: 'break, continue and their traps',
        body: `\`break\` jumps out of the **innermost loop or switch** that contains it. In a nested loop it does not leave the outer loop: after the break, the outer loop continues with its next iteration.

\`continue\` skips the rest of the current iteration. In a \`for\` loop the step still runs, so progress is guaranteed. In a \`while\` loop, put the update **before** any \`continue\` or the loop can spin forever.

A loop whose condition never becomes false is an infinite loop. Common causes: updating the wrong variable, a step of 0, or a comparison that can never fail.`,
        code: `#include <iostream>

int main() {
    for (int row = 1; row <= 3; ++row) {
        for (int col = 1; col <= 3; ++col) {
            if (col == 2) break;          // leaves only the inner loop
            std::cout << row << col << " ";
        }
    }
    std::cout << "\\n";                    // 11 21 31
    return 0;
}`,
        caption: 'The break stops the inner loop each time col reaches 2, but the outer loop still runs for row = 1, 2 and 3.',
        callout: {
          tone: 'pitfall',
          title: 'Infinite while loop with continue',
          body: '`while (i < n) { if (skip) continue; ++i; }` never ends when `skip` is true, because `++i` is skipped too. Update the counter before `continue`, or use a `for` loop.',
        },
      },
      {
        id: 'm2-boundaries-concept-routine',
        kind: 'concept',
        title: 'A debugging routine for loops',
        body: `When a loop gives a wrong answer, do not guess. Follow the same steps every time:

1. **State the expected range.** "The loop should visit 1 through n inclusive."
2. **State the actual range.** Read the start, condition and step. "It visits 1 through n − 1."
3. **Compare.** The difference tells you exactly which part to change.
4. **Test the tiny cases.** Run with n = 0, n = 1 and n = 2. Most boundary bugs show up at n = 1.
5. **Print inside the loop.** One line with \`i\` and the accumulator shows where the values diverge from your mental model.`,
        code: `// Quick trace: print inside the loop while debugging
int sum = 0;
for (int i = 1; i <= n; ++i) {
    sum += i;
    std::cout << "i=" << i << " sum=" << sum << "\\n";  // remove after fixing
}`,
        caption: 'A trace line is temporary scaffolding. Delete it once the loop behaves.',
      },
      {
        id: 'm2-boundaries-guided-fix',
        kind: 'guided',
        title: 'Guided practice: fix the off-by-one',
        prompt: `This program should print the sum of all integers from 1 to \`n\` **inclusive**.

It has a boundary bug: for \`n = 5\` it prints \`10\` instead of \`15\`.

Find the bug and fix it. Remember to check what the program prints for \`n = 1\` and \`n = 0\`.`,
        starterCode: `#include <iostream>

int main() {
    int n = 0;
    std::cin >> n;

    int sum = 0;
    // BUG: this loop misses the last number.
    for (int i = 1; i < n; ++i) {
        sum += i;
    }

    std::cout << sum << "\\n";
    return 0;
}`,
        solution: `#include <iostream>

int main() {
    int n = 0;
    std::cin >> n;

    int sum = 0;
    for (int i = 1; i <= n; ++i) {
        sum += i;
    }

    std::cout << sum << "\\n";
    return 0;
}`,
        hints: [
          'Compare the values `i` actually visits with the values the problem asks for. The loop variable starts at 1.',
          'The loop starts at 1 but uses `< n`, so n itself is never included. What comparison includes n?',
          'Change the condition from `i < n` to `i <= n`. Check n = 1: the loop must run once with i = 1.',
          '```cpp\nfor i from 1 to n inclusive:   // i <= n\n    sum = sum + i\n```',
        ],
        explanation: `The loop starts at 1, so the natural condition to include n is \`i <= n\`. With \`i < n\`, the final value n never enters the body, and the sum is short by exactly n.

Check the fixed version on the boundary cases:

- n = 1: the loop runs once with i = 1 → 1.
- n = 0: \`1 <= 0\` is false immediately → 0.
- n = 5: 1 + 2 + 3 + 4 + 5 = 15.

An alternative that avoids the comparison entirely is \`for (int i = 0; i < n; ++i) sum += i + 1;\`, which runs n times. Both are correct. The bug appears when the start and the comparison come from different conventions.`,
        tests: [
          { id: 't1', name: 'n = 5', input: '5\n', expectedOutput: '15\n' },
          { id: 't2', name: 'n = 1', input: '1\n', expectedOutput: '1\n' },
          { id: 't3', name: 'n = 10', input: '10\n', expectedOutput: '55\n', hidden: true },
          { id: 't4', name: 'n = 100', input: '100\n', expectedOutput: '5050\n', hidden: true },
          { id: 't5', name: 'n = 0', input: '0\n', expectedOutput: '0\n', hidden: true },
          { id: 't6', name: 'n = 7', input: '7\n', expectedOutput: '28\n', hidden: true },
        ],
        xp: 20,
      },
      {
        id: 'm2-boundaries-challenge-fizzbuzz',
        kind: 'challenge',
        title: 'Challenge: FizzBuzz',
        prompt: `Read an integer \`n\` and print one line for each number from **1 to n inclusive**:

- If the number is a multiple of both 3 and 5, print \`FizzBuzz\`.
- Otherwise, if it is a multiple of 3, print \`Fizz\`.
- Otherwise, if it is a multiple of 5, print \`Buzz\`.
- Otherwise, print the number itself.

For \`n = 5\` the output is:

\`\`\`
1
2
Fizz
4
Buzz
\`\`\`

Check the order of the tests: 15 is a multiple of both, so it must print \`FizzBuzz\`.`,
        starterCode: `#include <iostream>

int main() {
    int n = 0;
    std::cin >> n;

    // TODO: print one line for every number from 1 to n inclusive.

    return 0;
}`,
        solution: `#include <iostream>

int main() {
    int n = 0;
    std::cin >> n;

    for (int i = 1; i <= n; ++i) {
        if (i % 15 == 0) {
            std::cout << "FizzBuzz\\n";
        } else if (i % 3 == 0) {
            std::cout << "Fizz\\n";
        } else if (i % 5 == 0) {
            std::cout << "Buzz\\n";
        } else {
            std::cout << i << "\\n";
        }
    }

    return 0;
}`,
        hints: [
          'You need one loop from 1 to n inclusive, and inside it a chain of conditions. Think about which condition must be checked first.',
          'A number is a multiple of both 3 and 5 exactly when it is a multiple of 15. That test has to come before the separate tests for 3 and 5.',
          '1. For `i` from 1 to n: if `i % 15 == 0` print `FizzBuzz`. 2. Else if `i % 3 == 0` print `Fizz`. 3. Else if `i % 5 == 0` print `Buzz`. 4. Else print `i`. End each line with `"\\n"`.',
          '```cpp\nfor i from 1 to n:\n    if i % 15 == 0: print "FizzBuzz"\n    else if i % 3 == 0: print "Fizz"\n    else if i % 5 == 0: print "Buzz"\n    else: print i\n```',
        ],
        explanation: `The loop boundary is the first decision: "from 1 to n inclusive" is \`for (int i = 1; i <= n; ++i)\`. Using \`<\` would silently drop the final n, and FizzBuzz at the boundary is exactly where tests look.

The condition order is the second decision. Because the branches form an \`if / else if\` chain, the first true test wins. If \`i % 3 == 0\` came first, 15 would print \`Fizz\` and never reach the FizzBuzz test. Testing \`i % 15 == 0\` first handles "both" in one check. You could also test \`i % 3 == 0 && i % 5 == 0\`; both are correct, and both must come before the single-divisor tests.

\`else\` catches numbers divisible by neither, which are printed as numbers. With \`i\` starting at 1 there is no zero case to divide by, and the loop never runs for n < 1, which is the correct behaviour for an empty range.

This problem is small, but it uses everything in this module: a correct boundary, an ordered condition chain, and output formatted exactly as specified.`,
        tests: [
          {
            id: 't1',
            name: 'n = 5',
            input: '5\n',
            expectedOutput: '1\n2\nFizz\n4\nBuzz\n',
          },
          {
            id: 't2',
            name: 'n = 15',
            input: '15\n',
            expectedOutput:
              '1\n2\nFizz\n4\nBuzz\nFizz\n7\n8\nFizz\nBuzz\n11\nFizz\n13\n14\nFizzBuzz\n',
          },
          { id: 't3', name: 'n = 1', input: '1\n', expectedOutput: '1\n', hidden: true },
          { id: 't4', name: 'n = 3', input: '3\n', expectedOutput: '1\n2\nFizz\n', hidden: true },
          {
            id: 't5',
            name: 'n = 30',
            input: '30\n',
            expectedOutput:
              '1\n2\nFizz\n4\nBuzz\nFizz\n7\n8\nFizz\nBuzz\n11\nFizz\n13\n14\nFizzBuzz\n16\n17\nFizz\n19\nBuzz\nFizz\n22\n23\nFizz\nBuzz\n26\nFizz\n28\n29\nFizzBuzz\n',
            hidden: true,
          },
        ],
        xp: 40,
      },
      {
        id: 'm2-boundaries-check',
        kind: 'check',
        title: 'Knowledge check',
        questions: [
          {
            id: 'm2-boundaries-check-q1',
            question: 'How many times does the body of this loop run when `n = 4`?',
            code: `for (int i = 0; i <= n; ++i) {
    std::cout << i << " ";
}`,
            options: ['5', '4', '3', '6'],
            correctIndex: 0,
            explanation: `\`i\` starts at 0 and the condition is \`i <= 4\`, so \`i\` takes the values 0, 1, 2, 3 and 4. That is **5** runs of the body. The common mistake is reading "0 to n" as "n times".`,
            optionFeedback: {
              1: '4 is right for `i = 0; i < n` or `i = 1; i <= n`. Starting at 0 **and** using `<=` adds one extra iteration.',
              2: '3 would be the count for `i = 1; i < 4`. Here the loop starts at 0 and includes 4.',
              3: '6 would need a condition like `i <= 5`. The last value that passes `i <= 4` is 4.',
            },
          },
          {
            id: 'm2-boundaries-check-q2',
            question: 'Which loop prints `1 2 3 4 5`, with each number exactly once, in order?',
            options: [
              'for (int i = 1; i <= 5; ++i)',
              'for (int i = 0; i < 5; ++i)',
              'for (int i = 1; i < 5; ++i)',
              'for (int i = 0; i <= 5; ++i)',
            ],
            correctIndex: 0,
            explanation: `Starting at 1 and using \`<= 5\` visits 1, 2, 3, 4, 5: five values, all the ones we want.`,
            optionFeedback: {
              1: 'Starting at 0 with `i < 5` prints 0 1 2 3 4. It runs five times, but the values are shifted by one.',
              2: 'Starting at 1 with `i < 5` prints 1 2 3 4, because it stops before 5.',
              3: 'Starting at 0 with `i <= 5` prints 0 1 2 3 4 5: six values, one too many.',
            },
          },
          {
            id: 'm2-boundaries-check-q3',
            question: 'What does this code print?',
            code: `for (int i = 1; i <= 3; ++i) {
    for (int j = 1; j <= 3; ++j) {
        if (j == 2) break;
        std::cout << i << j << " ";
    }
}`,
            options: ['11 21 31 ', '11 ', '11 21 31 12 22 32 ', '11 12 13 21 22 23 31 32 33 '],
            correctIndex: 0,
            explanation: `\`break\` leaves only the **inner** loop. For each value of \`i\`, \`j\` starts at 1, prints \`i1\`, then \`j = 2\` triggers the break and the inner loop ends. The outer loop continues, giving \`11 21 31 \`.`,
            optionFeedback: {
              1: 'That would be true if `break` also stopped the outer loop. `break` only exits the innermost loop that encloses it.',
              2: 'The order is wrong: the outer loop does not revisit i = 1 after moving to i = 2. Each outer iteration prints exactly one pair.',
              3: 'That is the output without the `break`. With the break, `j` never reaches 2 or 3.',
            },
          },
        ],
      },
    ],
  },
];
