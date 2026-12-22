import type { Lesson } from '../../types';

/**
 * Module 1: C++ Foundations
 * Five complete lessons: what C++ is and how it runs, variables and types,
 * operators and expressions, input/output and formatting, and a number lab
 * that combines them.
 */
export const module1Lessons: Lesson[] = [
  /* ================================================================== */
  /* Lesson 1: What is C++ and how a program runs                       */
  /* ================================================================== */
  {
    id: 'm1-what-is-cpp',
    moduleId: 'm1',
    title: 'What is C++ and how a program runs',
    subtitle: 'From source text to a running process, and why that matters for everything you write.',
    estimatedMinutes: 12,
    xp: 100,
    objectives: [
      'Explain what kind of language C++ is and where it is used.',
      'Describe the four stages that turn source code into a running program.',
      'Identify the parts of a minimal C++ program: headers, main, statements.',
      'Write and reason about your first complete programs.',
    ],
    concepts: ['cpp-basics', 'compilation'],
    steps: [
      {
        id: 'm1-what-is-cpp-hook',
        kind: 'hook',
        title: 'Text that becomes a program',
        body: "Every program you use (a game, a browser, a trading system) started as lines of text in a file. A C++ program is no different. You write the text once, and something turns it into instructions that the processor can run directly, at full speed, with no interpreter in between.\n\nHere is a complete C++ program. It is only five lines, but every line has a job.",
        question: 'Before you press Run: which line decides where the program starts, and which line actually prints something?',
        code: String.raw`#include <iostream>

int main() {
    std::cout << "Hello, FORGE!\n";
    return 0;
}`,
      },
      {
        id: 'm1-what-is-cpp-concept-what',
        kind: 'concept',
        title: 'A compiled, statically typed language',
        body: "C++ is **compiled**: a program called a compiler translates your source text into machine code before the program runs. It is also **statically typed**: every value has a type (a whole number, a real number, some text), and the compiler checks that you use each value correctly.\n\nThat check happens at build time, not at run time. Many mistakes (a misspelled name, adding text to a number, a missing semicolon) never reach the user because the compiler refuses to build the program.\n\nC++ also lets you control memory directly and build your own abstractions on top of it. A common phrase for this is **zero-cost abstractions**: you do not pay for features you do not use, and the features you do use compile to code about as fast as hand-written low-level code.\n\nYou will find C++ in games and game engines, browsers, operating systems, robots, embedded devices, databases and high-frequency trading.",
        code: String.raw`int framesPerSecond = 144;   // a whole number
double gravity = 9.81;       // a real number
bool running = true;         // a truth value`,
        caption: 'Three values, three types. The compiler remembers each type and checks every use.',
        callout: {
          tone: 'insight',
          title: 'No garbage collector for ordinary objects',
          body: "Unlike Java or C#, C++ does not sweep up memory for you automatically. You will learn exactly how memory is managed, and how modern C++ makes it safe, in Module 5.",
        },
      },
      {
        id: 'm1-what-is-cpp-concept-pipeline',
        kind: 'concept',
        title: 'From text to running program',
        body: "Building a C++ program has four stages:\n\n1. **Preprocessing.** Lines that start with `#` are handled first. `#include <iostream>` pastes the contents of the `iostream` header into your file, so the compiler can see the declarations of `std::cout` and friends.\n2. **Compilation.** The compiler translates your source file into machine code for one source file at a time. Syntax errors and type errors are reported here.\n3. **Linking.** The linker joins your compiled code with libraries and with your other source files, and resolves every name you used to exactly one definition. A function that is declared but never defined is a **linker** error.\n4. **Execution.** The operating system loads the finished executable into memory and starts it at `main`.",
        code: String.raw`// hello.cpp
#include <iostream>

int main() {
    std::cout << "Hello, FORGE!\n";
    return 0;
}`,
        caption: 'Build and run from the command line (the FORGE editor does this for you):',
        callout: {
          tone: 'tip',
          title: 'Command line',
          body: "`g++ -std=c++20 hello.cpp -o hello` compiles and links, producing the executable `hello`. Run it with `./hello`.",
        },
      },
      {
        id: 'm1-what-is-cpp-demo-pipeline',
        kind: 'demo',
        title: 'Watch the build pipeline',
        body: 'Step through the four stages. At each stage, try to predict what the program looks like on the other side. Notice where an error like a missing semicolon is caught, and where a missing function definition is caught.',
        demo: { widget: 'compilePipeline' },
      },
      {
        id: 'm1-what-is-cpp-concept-anatomy',
        kind: 'concept',
        title: 'The shape of a C++ program',
        body: "Every C++ program has exactly one function called `main`, and execution starts there.\n\n- `#include <iostream>` makes the `iostream` declarations available. `std::cout` is the standard output stream, and it lives in the `std` namespace, which is why we write `std::cout`.\n- `int main()` says: `main` is a function that returns an integer to the operating system.\n- Braces `{ }` group statements into a block.\n- `std::cout << \"Hi\\n\";` is a statement. `<<` sends the text to the stream, and `\\n` is an escape sequence that means \"new line\".\n- `return 0;` reports success. Any non-zero value usually means something went wrong.",
        code: String.raw`#include <iostream>          // 1. make std::cout available

int main() {                 // 2. the entry point
    std::cout << "Hi\n";     // 3. a statement: write to the console
    return 0;                // 4. report success to the operating system
}`,
        callout: {
          tone: 'warning',
          title: 'using namespace std;',
          body: "Many tutorials write `using namespace std;` at the top so they can type `cout` instead of `std::cout`. It works, but it dumps hundreds of names into scope and causes surprising clashes in larger programs. FORGE writes the `std::` prefix so you can always see where a name comes from.",
        },
      },
      {
        id: 'm1-what-is-cpp-concept-statements',
        kind: 'concept',
        title: 'Text vs values',
        body: "In C++, anything inside double quotes is **text**. It is printed exactly as written. Anything outside quotes is an **expression**: the computer calculates it first, and then prints the result.\n\n- `\"2 + 3\"` is four characters of text.\n- `2 + 3` is an expression whose value is `5`.\n- `'\\n'` is a single character: the newline character. Single quotes are for one character, double quotes are for text.\n\nA statement ends with a semicolon `;`. A missing semicolon is the most common error when you start, and the compiler message usually points to the line *after* the real mistake.",
        code: String.raw`#include <iostream>

int main() {
    std::cout << "2 + 3 = " << 2 + 3 << '\n';
    return 0;
}`,
        caption: 'This prints: 2 + 3 = 5',
      },
      {
        id: 'm1-what-is-cpp-predict-quotes',
        kind: 'predict',
        title: 'Quotes or no quotes?',
        prompt: 'What does this program print?',
        code: String.raw`#include <iostream>

int main() {
    std::cout << "2 + 3" << '\n';
    std::cout << 2 + 3 << '\n';
    return 0;
}`,
        options: ['5\n5', '2 + 3\n5', '2 + 3\n2 + 3', '5\n2 + 3'],
        correctIndex: 1,
        explanation: "The first `<<` receives the text `\"2 + 3\"`, so it prints exactly those five characters. The second `<<` receives the expression `2 + 3`, which the compiler evaluates to `5` before printing.\n\nQuotes mean text; no quotes mean \"calculate this first\".",
        optionFeedback: {
          0: "You probably thought both lines are expressions. But `\"2 + 3\"` is a **string literal**: text in quotes. The compiler never tries to add anything inside quotes.",
          2: "You correctly see that the first line is literal text, but the second line is an expression. `2 + 3` is not printed as characters; it is calculated to `5` first.",
          3: "The lines are the other way round: the quoted version prints literally (`2 + 3`), and the unquoted version is calculated (`5`). Underline every quoted piece of text when you trace output.",
        },
      },
      {
        id: 'm1-what-is-cpp-guided-greeting',
        kind: 'guided',
        title: 'Guided practice: complete the greeting',
        prompt: "This program should print exactly three lines:\n\n```\nHello, FORGE!\nSum: 7\nProduct: 12\n```\n\nTwo variables, `a` and `b`, are already declared. Complete the `TODO` lines so the program prints the greeting, the sum of `a` and `b`, and their product, in that order. The starter currently prints only `Hello`, so it compiles but fails the test.",
        starterCode: String.raw`#include <iostream>

int main() {
    int a = 3;
    int b = 4;

    // TODO: print "Hello, FORGE!" on its own line
    std::cout << "Hello" << '\n';

    // TODO: print "Sum: " followed by a + b, then a newline

    // TODO: print "Product: " followed by a * b, then a newline

    return 0;
}`,
        solution: String.raw`#include <iostream>

int main() {
    int a = 3;
    int b = 4;

    std::cout << "Hello, FORGE!" << '\n';
    std::cout << "Sum: " << a + b << '\n';
    std::cout << "Product: " << a * b << '\n';

    return 0;
}`,
        hints: [
          "A `<<` chain can send several pieces to `std::cout` in one statement: text, then a value, then `'\\n'`.",
          'Text that should appear exactly as written goes in double quotes. `a + b` and `a * b` are expressions, so leave them outside quotes.',
          "Print the label and the value in the same statement: label first, then the expression, then `'\\n'` to end the line.",
          String.raw`Pseudocode:
print "Hello, FORGE!" and newline
print "Sum: ", a + b, and newline
print "Product: ", a * b, and newline`,
        ],
        explanation: "Each statement sends three things to `std::cout`: a label in quotes, the value of an expression, and the newline character. The compiler evaluates `a + b` to `7` and `a * b` to `12` before anything is printed.\n\nIf your output was close but not exact, check the spacing: `\"Sum: \"` has a space after the colon, and each line must end with `'\\n'`.",
        tests: [
          {
            id: 'm1-what-is-cpp-guided-t1',
            name: 'Greeting, sum and product',
            input: '',
            expectedOutput: 'Hello, FORGE!\nSum: 7\nProduct: 12',
            explanation: 'Three lines, in this order, with the labels spelled exactly as shown.',
          },
        ],
        xp: 20,
      },
      {
        id: 'm1-what-is-cpp-challenge-sum-product',
        kind: 'challenge',
        title: 'Challenge: sum and product from input',
        prompt: "Write a complete program that reads two integers and prints their sum and their product.\n\n**Input:** two integers `a` and `b`, each on its own line (the program should also work if they are on the same line).\n\n**Output:** exactly two lines:\n\n```\nSum: <a + b>\nProduct: <a * b>\n```\n\n### Example\n\nInput:\n```\n3\n4\n```\n\nOutput:\n```\nSum: 7\nProduct: 12\n```\n\nThe inputs can be as large as one million in absolute value, so the product may not fit in an `int`.",
        starterCode: String.raw`#include <iostream>

int main() {
    long long a = 0;
    long long b = 0;
    std::cin >> a >> b;

    // TODO: print the two result lines in the exact format shown

    return 0;
}`,
        solution: String.raw`#include <iostream>

int main() {
    long long a = 0;
    long long b = 0;
    std::cin >> a >> b;

    std::cout << "Sum: " << a + b << '\n';
    std::cout << "Product: " << a * b << '\n';

    return 0;
}`,
        hints: [
          '`std::cin >> a >> b;` is already written. It extracts two integers from standard input, skipping whitespace, so two lines and one line both work.',
          'The starter uses `long long` for a reason: `int` holds about 2.1 billion, and one million times one million is one trillion. Keep the values as `long long` in the calculation.',
          "Print two lines with `std::cout`. Each line is a label in quotes, then the expression, then `'\\n'`. The labels are `Sum: ` and `Product: `. Note the space after each colon.",
          String.raw`Pseudocode:
read a, b as long long
print "Sum: ", a + b, newline
print "Product: ", a * b, newline`,
        ],
        explanation: "`std::cin >> a >> b` reads two whitespace-separated integers. Because both variables are `long long`, the expression `a * b` is evaluated as `long long`, and values up to about 9.2 × 10^18 are safe. With `int`, the same test with one million squared would overflow, and signed overflow is undefined behaviour in C++.\n\nThe labels must match character for character: capital `S`, capital `P`, and one space after each colon. Automated tests compare output exactly, so extras such as `std::endl`-free wording like `The sum is` would fail.",
        tests: [
          {
            id: 't1',
            name: 'Small positive numbers',
            input: '3\n4\n',
            expectedOutput: 'Sum: 7\nProduct: 12',
            explanation: 'The example from the task.',
          },
          {
            id: 't2',
            name: 'Negative input',
            input: '10\n-2\n',
            expectedOutput: 'Sum: 8\nProduct: -20',
            explanation: 'Both values fit, and a negative product is printed with its minus sign.',
          },
          {
            id: 't3',
            name: 'Both inputs zero',
            input: '0 0\n',
            expectedOutput: 'Sum: 0\nProduct: 0',
            hidden: true,
            explanation: 'Input can be on one line; `>>` does not care about line breaks.',
          },
          {
            id: 't4',
            name: 'Large product',
            input: '1000000\n1000000\n',
            expectedOutput: 'Sum: 2000000\nProduct: 1000000000000',
            hidden: true,
            explanation: 'One trillion does not fit in a 32-bit `int` (maximum 2147483647). `long long` handles it.',
          },
          {
            id: 't5',
            name: 'Negative and zero mixed',
            input: '-7\n0\n',
            expectedOutput: 'Sum: -7\nProduct: 0',
            hidden: true,
            explanation: 'Zero times anything is zero.',
          },
        ],
        xp: 40,
      },
      {
        id: 'm1-what-is-cpp-check',
        kind: 'check',
        title: 'Knowledge check',
        questions: [
          {
            id: 'm1-what-is-cpp-check-q1',
            question: 'You forget a semicolon at the end of a statement. Which build stage reports it?',
            options: ['Preprocessor', 'Compiler', 'Linker', 'Loader'],
            correctIndex: 1,
            explanation: 'The compiler parses statements, so a missing semicolon is a compile error. The preprocessor only handles `#` directives and knows nothing about statements.',
            optionFeedback: {
              0: 'The preprocessor only expands directives such as `#include` and `#define`. It does not parse statements.',
              2: 'The linker joins object files and checks that every used name has a definition. A syntax error stops the build before linking starts.',
              3: 'The loader is part of the operating system and starts an already-built executable.',
            },
          },
          {
            id: 'm1-what-is-cpp-check-q2',
            question: 'What does `#include <iostream>` do at the preprocessing stage?',
            options: [
              'It runs the iostream library before `main`.',
              'It inserts the contents of the iostream header into your source file so the compiler can see declarations such as `std::cout`.',
              'It automatically links every standard library file into the program.',
              'It defines the `main` function.',
            ],
            correctIndex: 1,
            explanation: '`#include` is a textual insertion performed by the preprocessor. The header contains declarations (for example, that `std::cout` exists and what type it has) so the compiler can check your use of it. Linking with the standard library is a separate, later step.',
            optionFeedback: {
              0: 'Headers contain declarations, not running code. Nothing executes before `main`; program execution always starts at `main`.',
              2: 'Linking is the linker\'s job. `#include` only affects what the compiler sees in this source file.',
              3: 'You write `main` yourself. The header does not define it; if you never define `main`, the linker reports a missing entry point.',
            },
          },
          {
            id: 'm1-what-is-cpp-check-q3',
            question: 'Your code calls a function `int add(int, int)` that you declared at the top of the file but never wrote. The error says `undefined reference to add(int, int)`. Which stage produced this error?',
            options: ['Preprocessor', 'Compiler', 'Linker', 'Runtime'],
            correctIndex: 2,
            explanation: 'The declaration was enough for the compiler to accept the call. The linker then looked for a definition of `add(int, int)` and could not find one, so it reported an undefined reference.',
            optionFeedback: {
              0: 'The preprocessor does not resolve function names. It only handles directives.',
              1: 'The compiler was satisfied: the declaration promised that `add` exists. Compilation succeeded and produced an object file with an unresolved reference.',
              3: 'The program never ran. A missing definition is caught when the executable is linked, before anything executes.',
            },
          },
        ],
      },
    ],
  },

  /* ================================================================== */
  /* Lesson 2: Variables and types                                      */
  /* ================================================================== */
  {
    id: 'm1-variables-and-types',
    moduleId: 'm1',
    title: 'Variables and types',
    subtitle: 'Give values a name and a type, and learn exactly what each type can hold.',
    estimatedMinutes: 15,
    xp: 110,
    objectives: [
      'Declare and initialise variables safely.',
      'Choose the right fundamental type for a value.',
      'Explain integer overflow and floating-point precision.',
      'Use `const`, `constexpr` and `auto` with good judgement.',
    ],
    concepts: ['variables-types'],
    steps: [
      {
        id: 'm1-variables-and-types-hook',
        kind: 'hook',
        title: 'The case of the vanishing cents',
        body: "A shop till adds up three prices and stores the total in a variable. The program compiles, runs, and prints a number that is close, but wrong, or even negative. The cause is almost never the arithmetic. It is the **type** chosen to hold the value.\n\nIn C++, every variable has a type fixed at compile time. That type decides how many values it can hold, whether it can hold fractions, and what happens when a value is too big.\n\nThree questions guide every choice: **What kind of value is it? How big can it get? Do I need fractions?**",
        question: 'What type would you pick for: a person\'s age, a bank balance with cents, and the number of people on Earth?',
      },
      {
        id: 'm1-variables-and-types-concept-declaring',
        kind: 'concept',
        title: 'Declaring and initialising',
        body: "A variable declaration gives a type, a name and usually a starting value: `int age = 21;`. The brace form `int age{};` value-initialises the variable to zero, and `double price{19.99};` is the same as `double price = 19.99;` with one extra safety check: the compiler rejects a narrowing conversion such as `int x{3.5};`.\n\nThe dangerous case is a declaration with no initial value: `int count;`. For a local variable that means **no initialisation at all**: it holds whatever bits happened to be in that memory. Reading it is **undefined behaviour**: the program may print anything, work on your machine and fail in a test.",
        code: String.raw`int age = 21;           // copy-initialisation
double price{19.99};    // brace-initialisation (preferred)
int total{};            // value-initialised: total is 0
int count;              // NOT initialised: reading count is undefined behaviour`,
        caption: 'Prefer brace-initialisation. It catches narrowing conversions at compile time.',
        callout: {
          tone: 'pitfall',
          title: 'Uninitialised is not zero',
          body: 'Some languages guarantee a default value. C++ does not for local variables. Always initialise, even when you plan to read the value from input right after.',
        },
      },
      {
        id: 'm1-variables-and-types-concept-fundamental',
        kind: 'concept',
        title: 'The fundamental types',
        body: "C++ has a small set of built-in types for simple values:\n\n- `bool`: `true` or `false`.\n- `char`: one character such as `'A'`. (It is also an integer type underneath, but treat it as a character.)\n- `int`: a whole number. On modern 64-bit systems it is 32 bits: about −2.1 billion to +2.1 billion. On some embedded systems it is 16 bits, so do not assume a size.\n- `long long`: a whole number of at least 64 bits: up to about 9.2 × 10^18.\n- `float`: a real number with about 7 significant digits.\n- `double`: a real number with about 15–17 significant digits. This is the default choice for real numbers.\n\nThe `sizeof` operator tells you how many bytes a type uses on the current system.",
        code: String.raw`#include <iostream>

int main() {
    std::cout << sizeof(int) << " bytes for int\n";            // usually 4
    std::cout << sizeof(long long) << " bytes for long long\n"; // usually 8
    std::cout << sizeof(double) << " bytes for double\n";       // usually 8
    std::cout << sizeof(bool) << " bytes for bool\n";           // usually 1
    return 0;
}`,
        callout: {
          tone: 'tip',
          title: 'Choosing a type',
          body: "Counts and indices: `int`. Values that can pass two billion: `long long`. Measurements and prices in calculations: `double`. Text: `std::string` (from `<string>`). When in doubt for whole numbers, `long long` costs a little memory and prevents surprises.",
        },
      },
      {
        id: 'm1-variables-and-types-demo-types',
        kind: 'demo',
        title: 'Explore type sizes and ranges',
        body: 'Switch between the 32-bit and 64-bit data models and look at how the range of each integer type changes. Then think about which type you would use for a value near the top of the `int` range.',
        demo: { widget: 'types' },
      },
      {
        id: 'm1-variables-and-types-concept-overflow',
        kind: 'concept',
        title: 'Integer overflow',
        body: "Each integer type has a largest value. When an arithmetic result does not fit, **signed integer overflow** happens, and in C++ that is undefined behaviour. In practice machines usually wrap around (the maximum plus one becomes the minimum), but the standard does not promise it, so a correct program must never rely on it.\n\nUnsigned types are different: they wrap around predictably, modulo 2 to the power of the bit width. That is occasionally useful (hashing, bit patterns) but is not a fix for signed overflow.\n\n`std::numeric_limits<int>::max()` from `<limits>` gives you the exact maximum for the current platform.",
        code: String.raw`#include <iostream>
#include <limits>

int main() {
    std::cout << std::numeric_limits<int>::max() << '\n';  // 2147483647 on most systems

    int big = 2000000000;
    // big + big is 4,000,000,000, which does not fit in int:
    // signed overflow -> undefined behaviour. Do not do this.
    long long safe = static_cast<long long>(big) + big;     // 4000000000
    std::cout << safe << '\n';

    unsigned char small = 255;
    small = static_cast<unsigned char>(small + 1);          // wraps to 0, defined for unsigned
    std::cout << static_cast<int>(small) << '\n';
    return 0;
}`,
        callout: {
          tone: 'warning',
          title: 'Overflow can happen in the middle of an expression',
          body: "`long long total = a * b;` still computes `a * b` as `int` if `a` and `b` are `int`. Convert one operand first: `static_cast<long long>(a) * b`.",
        },
      },
      {
        id: 'm1-variables-and-types-concept-floating',
        kind: 'concept',
        title: 'Floating-point numbers are approximations',
        body: "A `double` stores numbers in binary floating point. It can represent huge and tiny values, but most decimal fractions cannot be stored exactly, just as 1/3 cannot be written exactly in decimal.\n\nSo `0.1 + 0.2` is not exactly `0.3`. This is not a C++ bug; every language using binary floating point behaves the same way. The practical rules:\n\n- Do not compare two computed doubles with `==`. Check that their difference is small (`std::abs(a - b) < 1e-9`).\n- Print with fixed precision (`std::fixed << std::setprecision(2)`) instead of expecting a \"clean\" value.\n- For money, count in integer cents or use a dedicated decimal type; do not store pounds and pence in a `double` if exactness matters.",
        code: String.raw`#include <cmath>
#include <iostream>

int main() {
    double a = 0.1;
    double b = 0.2;
    std::cout << (a + b == 0.3) << '\n';                 // 0: not exactly equal
    std::cout << (std::abs((a + b) - 0.3) < 1e-9) << '\n'; // 1: equal within tolerance
    return 0;
}`,
        caption: 'Exact comparison fails; tolerance comparison succeeds.',
        callout: {
          tone: 'insight',
          title: 'float or double?',
          body: "`float` has about 7 significant digits; `double` has about 15–17 and is the normal choice. Use `float` only when memory or bandwidth really matters (large arrays of graphics data, for example).",
        },
      },
      {
        id: 'm1-variables-and-types-predict-int-double',
        kind: 'predict',
        title: 'Does the target type change the division?',
        prompt: 'What does this program print?',
        code: String.raw`#include <iostream>

int main() {
    int x = 7;
    double y = x / 2;
    std::cout << y << '\n';
    y = x / 2.0;
    std::cout << y << '\n';
    return 0;
}`,
        options: ['3\n3.5', '3.5\n3.5', '3.5\n3', '3\n3'],
        correctIndex: 0,
        explanation: "The first line is `3`: `x / 2` has two `int` operands, so the division is done in integer arithmetic and gives `3`. Only then is `3` converted to `double` and stored in `y`. Assigning to a `double` cannot bring back the lost half.\n\nThe second line is `3.5`: `2.0` is a `double`, so `x` is converted to `double` before dividing.\n\nThe rule: the **operands** decide how the operation is performed, not the variable that receives the result.",
        optionFeedback: {
          1: 'You expected the target variable to force real division. It does not: `x / 2` is evaluated first, using the types of `x` and `2`. Both are `int`, so the result is already `3` before `y` is involved.',
          2: 'The two lines are the other way round. `x / 2` is integer division (3); `x / 2.0` has a `double` operand, so it gives 3.5.',
          3: 'The second line uses `2.0` with a decimal point. That makes it a `double` literal, which forces the division to be a floating-point division.',
        },
      },
      {
        id: 'm1-variables-and-types-concept-const-auto',
        kind: 'concept',
        title: 'const, constexpr and auto',
        body: "- `const` means \"this value cannot be changed after initialisation\". The compiler rejects any attempt to assign to it. Use it for anything that should not change: configuration values, limits, function parameters you only read.\n- `constexpr` is stronger: the value must be computable at **compile time**, so it can be used where the language requires a constant (array sizes, template arguments) and costs nothing at run time.\n- `auto` asks the compiler to deduce the type from the initialiser. It is handy for long type names (iterators, smart pointers) and required in some generic code. It does require an initialiser, and it is not a licence to stop thinking about types: `auto x = 7 / 2;` is still an `int` with value `3`.",
        code: String.raw`#include <iostream>
#include <string>

int main() {
    const double taxRate = 0.2;            // runtime constant
    constexpr int maxUsers = 100;          // compile-time constant
    auto name = std::string{"FORGE"};      // deduced: std::string
    auto half = 7 / 2;                     // deduced: int, value 3

    std::cout << name << ' ' << maxUsers << ' ' << half << ' ' << taxRate << '\n';
    return 0;
}`,
        callout: {
          tone: 'tip',
          title: 'When to write the type',
          body: "Write the type explicitly when it documents intent (`double average = ...`) or when you want a specific type. Use `auto` when the type is obvious from the right-hand side or painful to spell out.",
        },
      },
      {
        id: 'm1-variables-and-types-concept-char-string',
        kind: 'concept',
        title: 'Characters and strings',
        body: "A `char` holds **one** character and uses single quotes: `'A'`, `'7'`, `'\\n'`. In C++ a char is a small integer in disguise, which is why `'A' + 1` compiles, but treat it as a character unless you have a reason not to.\n\nFor text, use `std::string` from `<string>`. Strings use double quotes and can grow and shrink. `name.size()` gives the number of characters, and `name + \"!\"` joins strings together. `'A'` and `\"A\"` are different things: a character and a one-character string.",
        code: String.raw`#include <iostream>
#include <string>

int main() {
    char grade = 'A';
    std::string name = "Ada";

    std::cout << name << " scored " << grade << '\n';
    std::cout << name.size() << '\n';        // 3
    std::cout << name + "!" << '\n';         // Ada!
    return 0;
}`,
      },
      {
        id: 'm1-variables-and-types-guided-rectangle',
        kind: 'guided',
        title: 'Guided practice: rectangle metrics',
        prompt: "The program has two sides of a rectangle, `width = 7` and `height = 4`. Complete it so it prints exactly:\n\n```\nArea: 28\nPerimeter: 22\n```\n\nStore the area and perimeter in variables before printing. The perimeter formula is `2 * (width + height)`.",
        starterCode: String.raw`#include <iostream>

int main() {
    int width = 7;
    int height = 4;

    // TODO: compute the area and the perimeter into variables

    // TODO: print "Area: " and "Perimeter: " lines

    return 0;
}`,
        solution: String.raw`#include <iostream>

int main() {
    int width = 7;
    int height = 4;

    int area = width * height;
    int perimeter = 2 * (width + height);

    std::cout << "Area: " << area << '\n';
    std::cout << "Perimeter: " << perimeter << '\n';

    return 0;
}`,
        hints: [
          'Create two `int` variables: `int area = width * height;` and then the perimeter. Both sides are integers, so the results are integers.',
          'For the perimeter, add before you multiply: `2 * (width + height)`. Without parentheses, `2 * width + height` would be a different (wrong) formula.',
          'Print each result on its own line, with the label in quotes and the variable outside quotes.',
          String.raw`Pseudocode:
area = width * height
perimeter = 2 * (width + height)
print "Area: ", area, newline
print "Perimeter: ", perimeter, newline`,
        ],
        explanation: "With `width = 7` and `height = 4`, `area` is `28` and `perimeter` is `2 * (7 + 4) = 22`. Integer multiplication is exact here because the values are small.\n\nIf you got `Perimeter: 18`, you probably wrote `2 * width + height`: multiplication binds tighter than addition, so the parentheses are required. If you got `Area: 74`, you may have printed `width` and `height` next to each other as text instead of multiplying them.",
        tests: [
          {
            id: 'm1-variables-and-types-guided-t1',
            name: 'Rectangle 7 by 4',
            input: '',
            expectedOutput: 'Area: 28\nPerimeter: 22',
            explanation: 'Area 7 * 4 = 28; perimeter 2 * (7 + 4) = 22.',
          },
        ],
        xp: 20,
      },
      {
        id: 'm1-variables-and-types-challenge-sum-product-average',
        kind: 'challenge',
        title: 'Challenge: sum, product and average',
        prompt: "Read three integers `a`, `b` and `c` and print their sum, their product, and their average to exactly two decimal places.\n\n**Input:** three integers, separated by whitespace (they may be on one line or on several lines).\n\n**Output:** exactly three lines:\n\n```\nSum: <a + b + c>\nProduct: <a * b * c>\nAverage: <(a + b + c) / 3> rounded to 2 decimal places>\n```\n\n### Example\n\nInput:\n```\n2 4 6\n```\n\nOutput:\n```\nSum: 12\nProduct: 48\nAverage: 4.00\n```\n\nEach input is between −1,000,000 and 1,000,000, so the product can be as large as 10^18. Use a type that can hold it. Print the average with `std::fixed` and `std::setprecision(2)` from `<iomanip>`.",
        starterCode: String.raw`#include <iomanip>
#include <iostream>

int main() {
    long long a = 0;
    long long b = 0;
    long long c = 0;
    std::cin >> a >> b >> c;

    // TODO: compute the sum, product and average, then print the three lines

    return 0;
}`,
        solution: String.raw`#include <iomanip>
#include <iostream>

int main() {
    long long a = 0;
    long long b = 0;
    long long c = 0;
    std::cin >> a >> b >> c;

    long long sum = a + b + c;

    std::cout << "Sum: " << sum << '\n';
    std::cout << "Product: " << a * b * c << '\n';
    std::cout << "Average: " << std::fixed << std::setprecision(2)
              << static_cast<double>(sum) / 3.0 << '\n';

    return 0;
}`,
        hints: [
          'The sum and the product stay whole numbers, so `long long` is the right type for them. The average needs a fractional part, so the division must happen in floating point.',
          'Sum first: `long long sum = a + b + c;`. Then the average is `static_cast<double>(sum) / 3.0`. Cast the sum, not the result. Otherwise the division has already thrown away the fraction.',
          'For the average line, set the format first: `std::fixed << std::setprecision(2)`. It affects every later floating-point value on `std::cout`. The labels are `Sum: `, `Product: ` and `Average: `, each followed by one space.',
          String.raw`Pseudocode:
sum = a + b + c
print "Sum: ", sum, newline
print "Product: ", a * b * c, newline
print "Average: ", fixed 2 decimals, double(sum) / 3.0, newline`,
        ],
        explanation: "`long long` keeps the product exact for inputs up to one million: one million cubed is 10^18, which fits under the `long long` limit of about 9.22 × 10^18. With `int`, the product would overflow, which is undefined behaviour.\n\nFor the average, `static_cast<double>(sum) / 3.0` converts the sum before dividing, so `7 / 3` becomes `2.3333...` and prints as `2.33`. Without the cast, `7 / 3` is the integer `2`, and printing it with two decimals gives `2.00`. That is a common mistake.\n\nThe three labels are fixed text. Automated tests do not tolerate `Average =` or `avg:`; match the format in the task exactly.",
        tests: [
          {
            id: 't1',
            name: 'Example from the task',
            input: '2 4 6\n',
            expectedOutput: 'Sum: 12\nProduct: 48\nAverage: 4.00',
            explanation: 'Sum 12, product 48, average 12 / 3 = 4.00.',
          },
          {
            id: 't2',
            name: 'Average that repeats',
            input: '1\n2\n4\n',
            expectedOutput: 'Sum: 7\nProduct: 8\nAverage: 2.33',
            explanation: '7 / 3 = 2.333..., printed with two decimals. Inputs on separate lines also work.',
          },
          {
            id: 't3',
            name: 'Negative, zero and positive',
            input: '-1 0 1\n',
            expectedOutput: 'Sum: 0\nProduct: 0\nAverage: 0.00',
            hidden: true,
            explanation: 'The product is zero; the average is zero with two decimals.',
          },
          {
            id: 't4',
            name: 'All equal',
            input: '5 5 5\n',
            expectedOutput: 'Sum: 15\nProduct: 125\nAverage: 5.00',
            hidden: true,
            explanation: 'An exact average still prints two decimals because of `std::fixed`.',
          },
          {
            id: 't5',
            name: 'Largest allowed inputs',
            input: '1000000 1000000 1000000\n',
            expectedOutput: 'Sum: 3000000\nProduct: 1000000000000000000\nAverage: 1000000.00',
            hidden: true,
            explanation: '10^18 fits in `long long` but not in `int`. Printing the product as a whole number works without `fixed`.',
          },
        ],
        xp: 40,
      },
      {
        id: 'm1-variables-and-types-check',
        kind: 'check',
        title: 'Knowledge check',
        questions: [
          {
            id: 'm1-variables-and-types-check-q1',
            question: 'Which of these leaves a local variable uninitialised?',
            options: ['`int x = 0;`', '`int x{};`', '`int x;`', '`int x{0};`'],
            correctIndex: 2,
            explanation: '`int x;` declares the variable with no initialiser. For a local variable, that means its value is indeterminate and reading it is undefined behaviour. `int x{};` value-initialises it to `0`.',
            optionFeedback: {
              0: '`int x = 0;` explicitly copies the value 0 into `x`. It is initialised.',
              1: '`int x{};` is value-initialisation: for an `int`, that sets it to 0. This is a safe way to declare a variable that starts empty.',
              3: '`int x{0};` initialises `x` with the value 0 using braces. It is equivalent to `int x = 0;` for an `int`.',
            },
          },
          {
            id: 'm1-variables-and-types-check-q2',
            question: 'What is the most accurate description of what happens here?\n\n```cpp\nint big = 2000000000;\nint total = big + big;\n```',
            options: [
              '`total` is 4000000000 because `int` grows when needed.',
              'Signed integer overflow is undefined behaviour, so the value of `total` is not reliable.',
              '`total` is guaranteed to wrap around to −294967296.',
              'The program does not compile because the result is too large.',
            ],
            correctIndex: 1,
            explanation: 'Both values are `int`, so the addition is done as `int`. 4,000,000,000 is larger than the largest `int`, and signed overflow is undefined behaviour in C++. The compiler is not required to diagnose it. Use `long long` for the result and convert an operand before adding.',
            optionFeedback: {
              0: 'Only dynamic languages like Python grow integers automatically. In C++ an `int` has a fixed width, usually 32 bits, and cannot hold 4,000,000,000.',
              2: 'On most machines the bits do wrap to −294967296, which is exactly why this bug is dangerous: it looks like it works. The C++ standard says signed overflow is undefined behaviour, so a correct program cannot depend on the wraparound.',
              3: 'The compiler usually does not detect overflow in a runtime expression such as a sum of variables; the program compiles and the result is undefined.',
            },
          },
          {
            id: 'm1-variables-and-types-check-q3',
            question: 'What is the type of `x` in `auto x = 5.0;`?',
            options: ['`float`', '`double`', '`int`', '`long double`'],
            correctIndex: 1,
            explanation: 'A floating-point literal without a suffix is a `double`. `auto` deduces exactly the type of the initialiser\'s value, so `x` is a `double`. Write `5.0f` for a `float`.',
            optionFeedback: {
              0: 'A literal is only a `float` if it has an `f` suffix, as in `5.0f`. Plain `5.0` is a `double`.',
              2: '`5.0` has a decimal point, so it is a floating-point literal, not an `int`. `auto x = 5;` would make `x` an `int`.',
              3: '`long double` literals need an `L` suffix, as in `5.0L`. Without a suffix the literal is a `double`.',
            },
          },
        ],
      },
    ],
  },

  /* ================================================================== */
  /* Lesson 3: Operators and expressions                                */
  /* ================================================================== */
  {
    id: 'm1-operators-and-expressions',
    moduleId: 'm1',
    title: 'Operators and expressions',
    subtitle: 'Integer division, modulo, precedence and conversions: the rules that decide what an expression really means.',
    estimatedMinutes: 18,
    xp: 120,
    objectives: [
      'Evaluate arithmetic expressions, including integer division and modulo.',
      'Apply operator precedence and use parentheses to make intent clear.',
      'Use comparison and logical operators correctly.',
      'Convert between types deliberately with `static_cast`.',
    ],
    concepts: ['operators', 'conversions'],
    steps: [
      {
        id: 'm1-operators-hook',
        kind: 'hook',
        title: 'Where did the cents go?',
        body: "Three friends split a bill of 100. The program computes each share as `100 / 3` and prints `33`. The money is right there in the machine. A rule you have not met yet threw it away.\n\nThe same rule makes `7 / 2` equal `3`, turns a percentage into `0`, and makes an average of test scores come out as a whole number. It is behind many subtle bugs in beginner C++ programs.\n\nBy the end of this lesson you will know exactly when it happens, and how to get the real result on purpose.",
        question: 'If `100 / 3` gives `33`, what would `1 / 3 * 3` give?',
      },
      {
        id: 'm1-operators-concept-arithmetic',
        kind: 'concept',
        title: 'Arithmetic operators',
        body: "C++ has the five operators you expect: `+` add, `-` subtract, `*` multiply, `/` divide and `%` remainder. They work on whole numbers and on floating-point numbers, with one important difference.\n\nWhen **both operands are integers**, `/` performs **integer division** and `%` gives the remainder of that division. When at least one operand is a `double`, `/` performs real division. The `%` operator only accepts integer operands in C++; for floating-point remainders use `std::fmod` from `<cmath>`.",
        code: String.raw`int whole = 7 / 2;             // 3   (both operands are int)
double real = 7 / 2.0;         // 3.5 (one operand is double)
int rem = 7 % 2;               // 1   (7 = 3 * 2 + 1)

std::cout << whole << ' ' << real << ' ' << rem << '\n';  // 3 3.5 1`,
      },
      {
        id: 'm1-operators-concept-integer-division',
        kind: 'concept',
        title: 'Integer division truncates toward zero',
        body: "For integers, `/` keeps only the whole part and **discards the fraction**. Since C++11 that means truncation toward zero, not rounding down:\n\n- `7 / 2` is `3`\n- `-7 / 2` is `-3` (not `-4`)\n- `7 / -2` is `-3`\n\nTo get the real result, make at least one operand a floating-point value **before** the division: write `7 / 2.0`, or use `static_cast<double>(a) / b` when both are variables.",
        code: String.raw`int total = 100;
int people = 3;

std::cout << total / people << '\n';                              // 33
std::cout << total / 3.0 << '\n';                                 // 33.3333
std::cout << static_cast<double>(total) / people << '\n';         // 33.3333`,
        callout: {
          tone: 'warning',
          title: 'The target type does not help',
          body: "`double average = sum / count;` does **not** compute a real average when `sum` and `count` are `int`. The division happens first, in integer arithmetic, and only the result is converted to `double`. Convert an operand before dividing.",
        },
      },
      {
        id: 'm1-operators-demo-arithmetic',
        kind: 'demo',
        title: 'Try the operators live',
        body: 'Change `a` and `b`, including negative values. Watch the `/` and `%` rows carefully: the integer row and the double row disagree whenever the division is not exact, and the remainder takes the sign of `a`.',
        demo: { widget: 'arithmetic', a: 7, b: 2 },
      },
      {
        id: 'm1-operators-concept-modulo',
        kind: 'concept',
        title: 'Modulo and its sign',
        body: "`a % b` is the remainder after dividing `a` by `b` using integer division. Since C++11 the result has the **sign of the left operand** (or is zero):\n\n- `7 % 3` is `1`\n- `-7 % 3` is `-1`\n- `7 % -3` is `1`\n- `-7 % -3` is `-1`\n\nThree patterns you will use constantly:",
        code: String.raw`int n = 47;

std::cout << n % 10 << '\n';        // 7  last digit
std::cout << n / 10 % 10 << '\n';   // 4  tens digit: first drop the 7, then take the last digit
std::cout << (n % 2 == 0) << '\n';  // 0  odd? false prints as 0

// wrap an index around the end of a collection of size 5
int next = (4 + 1) % 5;             // 0`,
        callout: {
          tone: 'tip',
          title: 'Check evenness with n % 2 == 0',
          body: 'For negative odd numbers, `n % 2` is `-1`, not `1`. Do not write `n % 2 == 1` as an oddness test; test `n % 2 != 0` instead.',
        },
      },
      {
        id: 'm1-operators-concept-precedence',
        kind: 'concept',
        title: 'Precedence and associativity',
        body: "When one expression has several operators, C++ decides the order with **precedence**. From highest to lowest, the levels you need now are:\n\n1. `*`, `/`, `%`\n2. `+`, `-`\n3. `<`, `<=`, `>`, `>=`\n4. `==`, `!=`\n5. `&&`\n6. `||`\n7. `=`, `+=`, `-=`, …\n\nOperators at the same level are evaluated **left to right**: `10 - 4 - 3` is `(10 - 4) - 3 = 3`. `&&` binds tighter than `||`, so `a || b && c` means `a || (b && c)`.\n\nParentheses override everything. If you have to stop and think about precedence, add parentheses: they cost nothing and make the intent obvious to the next reader.",
        code: String.raw`std::cout << 2 + 3 * 4 << '\n';               // 14
std::cout << (2 + 3) * 4 << '\n';             // 20
std::cout << 10 - 4 - 3 << '\n';              // 3
std::cout << (true || false && false) << '\n'; // 1  -> true || (false && false)`,
      },
      {
        id: 'm1-operators-predict-increment',
        kind: 'predict',
        title: 'Pre or post?',
        prompt: 'What does this program print?',
        code: String.raw`#include <iostream>

int main() {
    int i = 5;
    int a = ++i;
    int b = i++;
    std::cout << i << ' ' << a << ' ' << b << '\n';
    return 0;
}`,
        options: ['7 6 6', '7 7 5', '6 6 6', '7 6 5'],
        correctIndex: 0,
        explanation: "Start with `i = 5`.\n\n- `a = ++i`: the prefix form increments `i` first (to 6) and then yields the new value. So `a` is 6 and `i` is 6.\n- `b = i++`: the postfix form yields the current value (6) and then increments `i` (to 7). So `b` is 6 and `i` is 7.\n\nPrinting `i`, `a`, `b` gives `7 6 6`.",
        optionFeedback: {
          1: 'You treated `i++` as if it returned the new value. The postfix form returns a copy of the old value (6) and increments afterwards; only the prefix form `++i` yields the new value.',
          2: '`i` ends at 7, not 6: both statements increment it. The last increment happens after `b` receives its value, but it still happens before the `std::cout` line.',
          3: '`b` receives the value `i` had before the second increment, which is 6 (not the original 5): `++i` already raised `i` from 5 to 6. Only `i` becomes 7.',
        },
      },
      {
        id: 'm1-operators-concept-conversions',
        kind: 'concept',
        title: 'Conversions: implicit and explicit',
        body: "C++ converts between types in two ways. **Implicit conversions** happen automatically when the types do not match: in `7 / 2.0`, the `int` 7 is converted to `double`; in `int i = 3.99;`, the `double` is truncated to `3`. Converting a `double` to an integer drops the fraction (toward zero): `-3.99` becomes `-3`.\n\nYou can also convert explicitly with `static_cast<double>(x)`. Prefer it over C-style casts like `(double)x`: it is easy to search for and the compiler checks that the conversion is plausible.\n\nBrace-initialisation refuses **narrowing** conversions at compile time: `int bad{3.99};` is an error, not a silent truncation.",
        code: String.raw`int i = 3.99;                          // i is 3  (truncation, implicit)
int neg = -3.99;                       // neg is -3
double d = 7 / 2;                      // d is 3.0 (integer division happened first)
double e = static_cast<double>(7) / 2; // e is 3.5
bool b = 42;                           // b is true (any non-zero value)
// int bad{3.99};                      // compile error: narrowing conversion`,
      },
      {
        id: 'm1-operators-demo-conversion',
        kind: 'demo',
        title: 'Watch a value change type',
        body: 'Try a decimal such as `3.9`, a negative value such as `-3.9`, and a value above the range of a small integer such as `300`. Notice the difference between truncation and wrap-around.',
        demo: { widget: 'conversion', value: 3.9 },
      },
      {
        id: 'm1-operators-concept-logic',
        kind: 'concept',
        title: 'Comparisons, logic and shortcuts',
        body: "Comparisons (`==`, `!=`, `<`, `<=`, `>`, `>=`) produce a `bool`. Logical operators combine them: `&&` is AND, `||` is OR, `!` is NOT.\n\n`&&` and `||` **short-circuit**: if the left operand already decides the result, the right operand is not evaluated at all. That is what makes `(i != 0) && (10 / i > 1)` safe when `i` is zero, because the division never runs.\n\nTwo details to remember: `=` assigns while `==` compares, and `std::cout` prints a `bool` as `1` or `0` unless you ask for `std::boolalpha`.\n\nCompound assignment (`+=`, `-=`, `*=`, `/=`, `%=`) updates a variable in place: `x += 3` is shorthand for `x = x + 3`.",
        code: String.raw`int i = 5;
int a = ++i;   // i becomes 6, then a = 6
int b = i++;   // b = 6, then i becomes 7

bool ok = (i != 0) && (10 / i >= 1);   // safe: division skipped if i == 0

int x = 5;
x += 2 * 3;                            // x is 11 (x = x + (2 * 3))

std::cout << ok << ' ' << x << '\n';   // 1 11`,
      },
      {
        id: 'm1-operators-demo-logic',
        kind: 'demo',
        title: 'Truth table playground',
        body: 'Toggle `p` and `q` and check each row against your own reasoning. Then look at how short-circuit evaluation skips the right side when the left side already decides the answer.',
        demo: { widget: 'logic' },
      },
      {
        id: 'm1-operators-predict-precedence',
        kind: 'predict',
        title: 'Order of operations',
        prompt: 'What does this program print?',
        code: String.raw`#include <iostream>

int main() {
    int result = 10 - 2 * 3 + 4 / 2;
    std::cout << result << '\n';
    std::cout << (7 % 3 == 1 && 9 / 2 == 4) << '\n';
    return 0;
}`,
        options: ['6\n1', '5\n1', '6\ntrue', '2\n1'],
        correctIndex: 0,
        explanation: "First line: `*` and `/` run before `+` and `-`. So `2 * 3` is 6 and `4 / 2` is 2 (integer division, and it divides exactly). The expression becomes `10 - 6 + 2`. Subtraction and addition are left to right: `(10 - 6) + 2 = 6`.\n\nSecond line: `7 % 3` is 1, so `7 % 3 == 1` is true; `9 / 2` is 4 (integer division), so `9 / 2 == 4` is true; `true && true` is true. `std::cout` prints `bool` as `1` unless `std::boolalpha` is set. So the output is `6` then `1`.",
        optionFeedback: {
          1: 'You read `10 - 2 * 3 + 4 / 2` as `10 - (2 * 3 + 4) / 2`. Multiplication and division bind to their immediate operands only, and `+`/`-` are then evaluated left to right: `10 - 6 + 2 = 6`.',
          2: 'The value is right, but `std::cout` prints `bool` values as `1` and `0` by default. `true` only appears if you write `std::cout << std::boolalpha` first.',
          3: 'After `2 * 3 = 6` and `4 / 2 = 2`, you may have treated the expression as `10 - 6 - 2 = 2`. The operator before the last 2 is a plus: `10 - 6 + 2 = 6`. Resolve the multiplications and divisions first, then evaluate left to right.',
        },
      },
      {
        id: 'm1-operators-guided-average',
        kind: 'guided',
        title: 'Guided practice: fix the average',
        prompt: "The program wants to print the percentage `70` for 7 solved out of 10, but it prints `0`. There is one bug, in the calculation of `percent`: both operands of the division are `int`, so `7 / 10` is integer division and gives `0`.\n\nFix the calculation **without changing the `std::cout` line**. The program must print:\n\n```\n70\n```",
        starterCode: String.raw`#include <iostream>

int main() {
    int solved = 7;
    int total = 10;

    // BUG: both operands are int, so 7 / 10 is evaluated as integer division
    double percent = (solved / total) * 100;

    std::cout << percent << '\n';
    return 0;
}`,
        solution: String.raw`#include <iostream>

int main() {
    int solved = 7;
    int total = 10;

    double percent = static_cast<double>(solved) / total * 100;

    std::cout << percent << '\n';
    return 0;
}`,
        hints: [
          'Look at the types on each side of the `/` operator: `solved` and `total` are both `int`. The division is already finished (and has already produced `0`) before the result is multiplied by 100 and stored in `double percent`.',
          'Convert one operand to `double` **before** dividing: `static_cast<double>(solved) / total`. Then the division is floating point: `7.0 / 10 = 0.7`.',
          'Keep the multiplication by `100` after the division. With `percent` as `double`, printing it shows `70`.',
          String.raw`Pseudocode:
percent = static_cast<double>(solved) / total * 100
              7.0 / 10 * 100
              0.7 * 100
              70`,
        ],
        explanation: "`solved / total` is `7 / 10`. Both operands are `int`, so the compiler emits an integer division, which gives `0`. Then `0 * 100` is `0`, and only then is the result converted to `double` for `percent`. Printing `0.0` shows `0`.\n\n`static_cast<double>(solved) / total` converts the numerator first, so the division becomes `7.0 / 10 = 0.7`. Multiplying by 100 gives `70`, which prints as `70`.\n\nPattern to remember: when a division should keep a fraction, convert **an operand**, not the result.",
        tests: [
          {
            id: 'm1-operators-guided-t1',
            name: 'Percentage of solved problems',
            input: '',
            expectedOutput: '70',
            explanation: '7 of 10 is 70 percent; the value must be computed in floating point.',
          },
        ],
        xp: 20,
      },
      {
        id: 'm1-operators-challenge-report',
        kind: 'challenge',
        title: 'Challenge: integer report',
        prompt: "Read two integers `a` and `b`, where `b` is never zero. Print six lines describing them with C++ arithmetic.\n\n**Input:** two integers `a` and `b`, separated by whitespace. Absolute values are at most 1,000,000,000.\n\n**Output:** exactly six lines:\n\n```\nSum: <a + b>\nDifference: <a - b>\nProduct: <a * b>\nQuotient: <a / b>\nRemainder: <a % b>\nReal: <a / b> rounded to 2 decimal places>\n```\n\n`Quotient` and `Remainder` use C++ integer division: the quotient truncates toward zero, and the remainder has the sign of `a`.\n\n### Example\n\nInput:\n```\n7 2\n```\n\nOutput:\n```\nSum: 9\nDifference: 5\nProduct: 14\nQuotient: 3\nRemainder: 1\nReal: 3.50\n```\n\nAnother example: for `-7 2`, the quotient is `-3`, the remainder is `-1`, and `Real` is `-3.50`.",
        starterCode: String.raw`#include <iomanip>
#include <iostream>

int main() {
    long long a = 0;
    long long b = 0;
    std::cin >> a >> b;

    // TODO: print the six labelled lines exactly as described in the task

    return 0;
}`,
        solution: String.raw`#include <iomanip>
#include <iostream>

int main() {
    long long a = 0;
    long long b = 0;
    std::cin >> a >> b;

    std::cout << "Sum: " << a + b << '\n';
    std::cout << "Difference: " << a - b << '\n';
    std::cout << "Product: " << a * b << '\n';
    std::cout << "Quotient: " << a / b << '\n';
    std::cout << "Remainder: " << a % b << '\n';
    std::cout << std::fixed << std::setprecision(2);
    std::cout << "Real: " << static_cast<double>(a) / static_cast<double>(b) << '\n';
    return 0;
}`,
        hints: [
          '`long long` values with `/` and `%` already give the C++ quotient and remainder. Only the `Real` line needs a different type; convert before dividing there.',
          'Print the first five lines directly from the expressions `a + b`, `a - b`, `a * b`, `a / b` and `a % b`. For `Real`, use `static_cast<double>(a) / b` so the division keeps the fraction.',
          'Turn on fixed two-decimal formatting before the `Real` line: `std::cout << std::fixed << std::setprecision(2);`. Labels are `Sum: `, `Difference: `, `Product: `, `Quotient: `, `Remainder: ` and `Real: `, each followed by one space.',
          String.raw`Pseudocode:
read a, b
print "Sum: ", a + b, newline
print "Difference: ", a - b, newline
print "Product: ", a * b, newline
print "Quotient: ", a / b, newline
print "Remainder: ", a % b, newline
set fixed, precision 2
print "Real: ", double(a) / double(b), newline`,
        ],
        explanation: "The first five lines are direct C++ integer arithmetic on `long long`. With negative operands, `/` truncates toward zero and `%` keeps the sign of the **left** operand, so `-7 / 2` is `-3` and `-7 % 2` is `-1`. Keep the sign rule in mind: it is also what makes `a / b * b + a % b` always equal `a`.\n\nThe `Real` line converts at least one operand to `double` before dividing. Without the cast, `-7 / 2` would be `-3` and print as `-3.00`. With `std::fixed` and `setprecision(2)`, `-3.5` prints as `-3.50`.\n\n`long long` is used because `a - b` can reach 2,000,000,000 and `a * b` can reach 10^18, which overflows `int`.\n\nCommon mistake: writing `a / b` where the task wants `Real`, or formatting the integers with `fixed` (harmless for whole numbers, but it is cleaner to set it just before the `Real` line).",
        tests: [
          {
            id: 't1',
            name: 'Example from the task',
            input: '7 2\n',
            expectedOutput: 'Sum: 9\nDifference: 5\nProduct: 14\nQuotient: 3\nRemainder: 1\nReal: 3.50',
            explanation: '7 / 2 = 3 remainder 1; the real quotient is 3.5.',
          },
          {
            id: 't2',
            name: 'Negative dividend',
            input: '-7 2\n',
            expectedOutput: 'Sum: -5\nDifference: -9\nProduct: -14\nQuotient: -3\nRemainder: -1\nReal: -3.50',
            explanation: 'The quotient truncates toward zero (−3, not −4), and the remainder keeps the sign of the left operand.',
          },
          {
            id: 't3',
            name: 'Negative divisor',
            input: '7 -2\n',
            expectedOutput: 'Sum: 5\nDifference: 9\nProduct: -14\nQuotient: -3\nRemainder: 1\nReal: -3.50',
            hidden: true,
            explanation: 'The remainder takes the sign of the left operand (7), so it is +1 even though the divisor is negative.',
          },
          {
            id: 't4',
            name: 'Both negative and equal',
            input: '-1 -1\n',
            expectedOutput: 'Sum: -2\nDifference: 0\nProduct: 1\nQuotient: 1\nRemainder: 0\nReal: 1.00',
            hidden: true,
            explanation: 'A negative divided by a negative gives a positive result.',
          },
          {
            id: 't5',
            name: 'Zero dividend',
            input: '0 5\n',
            expectedOutput: 'Sum: 5\nDifference: -5\nProduct: 0\nQuotient: 0\nRemainder: 0\nReal: 0.00',
            hidden: true,
            explanation: 'Zero divided by anything non-zero is zero; with `fixed` it prints as 0.00 on the real line.',
          },
        ],
        xp: 40,
      },
      {
        id: 'm1-operators-check',
        kind: 'check',
        title: 'Knowledge check',
        questions: [
          {
            id: 'm1-operators-check-q1',
            question: 'What does `-7 / 2` evaluate to in C++?',
            options: ['`-3`', '`-4`', '`-3.5`', '`-1`'],
            correctIndex: 0,
            explanation: 'Both operands are integers, so the division is integer division. Since C++11 it truncates toward zero: `-3.5` becomes `-3` (not `-4`, which is rounding down).',
            optionFeedback: {
              1: '`-4` is what floor division gives (Python\'s `//`). C++ truncates toward zero, so the fraction is dropped and the result is −3.',
              2: 'Integer division never produces a fraction. If one operand were a `double` (for example `-7 / 2.0`), the result would be −3.5.',
              3: '`-1` is the remainder of `-7 % 2`, not the quotient of `-7 / 2`. Quotient and remainder are different operations.',
            },
          },
          {
            id: 'm1-operators-check-q2',
            question: 'What does `-7 % 3` evaluate to in C++?',
            options: ['`2`', '`-1`', '`1`', '`-2`'],
            correctIndex: 1,
            explanation: '`-7 / 3` is `-2` (truncated toward zero), and `-2 * 3 = -6`, so the remainder is `-7 - (-6) = -1`. Since C++11, `a % b` has the sign of `a`.',
            optionFeedback: {
              0: 'You expected a positive remainder, as in Euclidean division. C++ gives the remainder the sign of the left operand, so `-7 % 3` is negative.',
              2: 'The magnitude is right but the sign is not: the left operand is negative, so the remainder is negative too.',
              3: '`-2` is the quotient of `-7 / 3`. The remainder is `-7 - (-2 * 3) = -1`.',
            },
          },
          {
            id: 'm1-operators-check-q3',
            question: 'What does `static_cast<double>(3) / 2` evaluate to?',
            options: ['`1.5`', '`1`', '`1.0`', '`2`'],
            correctIndex: 0,
            explanation: '`static_cast<double>(3)` is `3.0`. Now one operand is a `double`, so the division is floating point: `3.0 / 2 = 1.5`.',
            optionFeedback: {
              1: '`1` is what `3 / 2` gives with no cast. The cast converts 3 to `3.0` **before** the division, so the division is not an integer division.',
              2: '`1.0` would come from `static_cast<double>(3 / 2)`: the integer division finishes first (giving 1), then the result is converted. Cast an operand, not the result.',
              3: '`2` would come from rounding `1.5` up. C++ does not round floating-point division results.',
            },
          },
        ],
      },
    ],
  },

  /* ================================================================== */
  /* Lesson 4: Input, output and formatting                             */
  /* ================================================================== */
  {
    id: 'm1-input-output',
    moduleId: 'm1',
    title: 'Input, output and formatting',
    subtitle: 'Read values the way a test harness does, and print results the way a judge expects.',
    estimatedMinutes: 14,
    xp: 100,
    objectives: [
      'Read and write values with `std::cin` and `std::cout`.',
      'Read a whole line safely with `std::getline`, including after numeric input.',
      'Format decimal numbers and other values for exact output.',
      'Write programs whose output is predictable under automated tests.',
    ],
    concepts: ['io'],
    steps: [
      {
        id: 'm1-io-hook',
        kind: 'hook',
        title: 'It works for me, but the test fails',
        body: "You write a program that asks for a name, reads it, and prints a greeting. You run it, type `Ada`, and it works. Then you run it against the automated test and it is marked **wrong**. The test expected `Hello, Ada!`, but the program printed `Enter your name: Hello, Ada!`.\n\nThe prompt you wrote for a human became part of the answer. A second bug hides in the same program: the way it reads input leaves a newline behind, and the next read returns an empty line.\n\nAutomated tests compare output exactly. This lesson teaches you to read input and print output the way a test harness does.",
        question: 'When output is compared line by line, which rules must a program follow?',
      },
      {
        id: 'm1-io-concept-streams',
        kind: 'concept',
        title: 'Streams: where the characters go',
        body: "C++ input and output are built on **streams**. A stream is a sequence of characters moving between your program and something else.\n\n- `std::cout` is the standard output stream: usually the terminal, or whatever captures the program's output during a test.\n- `std::cin` is the standard input stream.\n- `std::cerr` is for error messages. It goes to standard error, which automated tests usually ignore.\n\n`<<` **inserts** a value into an output stream; the stream converts the value to characters according to its type. `>>` **extracts** a value from an input stream: it skips leading whitespace, then reads characters and converts them to the type of the variable. `>>` stops at the first character that cannot belong to the value.\n\nThat is why `std::cin >> a >> b;` works whether the two numbers are on one line or on two lines: for numeric extraction, whitespace (spaces, tabs, newlines) only separates values.",
        code: String.raw`#include <iostream>

int main() {
    int apples = 0;
    int people = 0;
    std::cin >> apples >> people;
    std::cout << "Each person gets " << apples / people << '\n';
    return 0;
}`,
        caption: 'With input 14 4, this prints: Each person gets 3',
        callout: {
          tone: 'warning',
          title: 'Never print prompts in judged programs',
          body: "A judged program must write only the required result to `std::cout`. Text such as `Enter a number: ` is data as far as the test is concerned, so it makes every comparison fail. Print prompts only in programs that a person runs interactively.",
        },
      },
      {
        id: 'm1-io-concept-getline',
        kind: 'concept',
        title: 'Reading whole lines with std::getline',
        body: "`>>` reads one whitespace-separated **word** (or one number). It cannot read text that contains spaces, and it stops *before* the whitespace that ended the value.\n\nFor a full line, use `std::getline(std::cin, line)`. It reads characters up to the next newline, keeps spaces, and discards the newline itself.\n\nThe trap: after `std::cin >> age`, the newline that ended the number is still in the stream. An immediately following `std::getline` sees that newline first and returns an **empty string**. Clear the rest of the line before calling `getline`:\n\n```cpp\nstd::cin.ignore(std::numeric_limits<std::streamsize>::max(), '\\n');\n```\n\nThis discards characters until the end of the current line. `<limits>` provides `std::numeric_limits`.",
        code: String.raw`#include <iostream>
#include <limits>
#include <string>

int main() {
    int age = 0;
    std::string name;

    std::cin >> age;
    std::cin.ignore(std::numeric_limits<std::streamsize>::max(), '\n');
    std::getline(std::cin, name);

    std::cout << name << " is " << age << '\n';
    return 0;
}`,
        caption: 'Input 36 then Ada Lovelace prints: Ada Lovelace is 36',
        callout: {
          tone: 'pitfall',
          title: 'Empty line after a number?',
          body: "If a `getline` returns an empty string right after a `>>` read, the leftover newline is almost always the cause. Run `std::cin.ignore(...)` to the end of the line before calling `getline`.",
        },
      },
      {
        id: 'm1-io-concept-strings',
        kind: 'concept',
        title: 'Working with std::string',
        body: "`std::string` from `<string>` stores text and grows as needed.\n\n- `+` joins two strings; `+=` appends to one.\n- `.size()` returns the number of characters; `.empty()` tells you whether the string has none.\n- `==`, `<` and the other comparisons work as you would expect (character by character).\n- `s[i]` gives the character at position `i`, counting from `0`.\n- `std::getline` is the normal way to read a string that may contain spaces.",
        code: String.raw`#include <iostream>
#include <string>

int main() {
    std::string first = "Ada";
    std::string last = "Lovelace";
    std::string full = first + " " + last;

    std::cout << full << '\n';               // Ada Lovelace
    std::cout << full.size() << '\n';        // 12
    std::cout << full.substr(0, 3) << '\n';  // Ada
    std::cout << full[4] << '\n';            // L
    return 0;
}`,
      },
      {
        id: 'm1-io-predict-getline',
        kind: 'predict',
        title: 'The missing city',
        prompt: 'The program receives this input: first line `2026`, second line `Paris`. What does it print?',
        code: String.raw`#include <iostream>
#include <string>

int main() {
    int year = 0;
    std::string city;

    std::cin >> year;
    std::getline(std::cin, city);

    std::cout << '[' << city << ']' << '\n';
    return 0;
}`,
        options: ['[]', '[Paris]', '[ Paris]', 'It prints nothing'],
        correctIndex: 0,
        explanation: "`std::cin >> year` reads the digits `2026` and stops **before** the newline that follows them. The newline stays in the stream.\n\n`std::getline` then reads from the current position up to the next newline. The very first character it sees is that leftover newline, so the line it reads is empty and `city` stays `\"\"`. The program prints `[]`.\n\nTo read `Paris`, clear the rest of the line after reading the year: `std::cin.ignore(std::numeric_limits<std::streamsize>::max(), '\\n');`.",
        optionFeedback: {
          1: 'You expected `getline` to skip the rest of the first line and continue on the second, as `>>` does for whitespace. `getline` does not skip anything: it stops at the first newline, which is the one left over after reading the year.',
          2: 'Not quite: `>>` leaves the newline at the front of the stream, and `getline` stops at that newline at once, so there is nothing of the line left to read.',
          3: 'The program always prints something: the brackets and the newline are written before the program ends. The question is only what is inside the brackets.',
        },
      },
      {
        id: 'm1-io-demo-conversion',
        kind: 'demo',
        title: 'Types, values and what gets printed',
        body: 'Printing a number is a conversion as well: the stream turns your value into characters, using the type of the value and the formatting flags. Try `3.99`, `-3.99` and `300` to see truncation and wrap-around, then read the next step to see how `fixed` and `setprecision` control the printed form.',
        demo: { widget: 'conversion', value: 3.99 },
      },
      {
        id: 'm1-io-concept-formatting',
        kind: 'concept',
        title: 'Formatting numbers',
        body: "By default, `std::cout` prints a `double` with up to six significant digits and drops trailing zeros. When a task asks for a set number of decimals, use the manipulators from `<iomanip>`:\n\n- `std::fixed` makes floating-point output always show digits after the decimal point.\n- `std::setprecision(n)` sets how many digits follow the point (with `fixed`). Without `fixed`, it means significant digits.\n- `std::setw(n)` sets a minimum width for the **next** value only, padded with spaces and right-aligned by default.\n- `std::boolalpha` prints `bool` values as `true` and `false` instead of `1` and `0`.\n\n`std::fixed` and `setprecision` stay in effect for every later value on that stream until you change them.",
        code: String.raw`#include <iomanip>
#include <iostream>

int main() {
    std::cout << std::fixed << std::setprecision(2);
    std::cout << 7.0 / 2 << '\n';                 // 3.50
    std::cout << 100.0 << '\n';                   // 100.00
    std::cout << std::setw(6) << 42 << '\n';      // "    42"
    std::cout << std::boolalpha << true << '\n';  // true
    std::cout << 2.5 << '\n';                     // 2.50  (fixed is still active)
    return 0;
}`,
        callout: {
          tone: 'tip',
          title: 'Formatting changes the display, not the value',
          body: "`setprecision(2)` rounds only the text that is printed. The stored `double` is unchanged, and calculations still use its full precision.",
        },
      },
      {
        id: 'm1-io-concept-safe-reading',
        kind: 'concept',
        title: 'Reading input you can trust',
        body: "Each `>>` returns the stream, and a stream can be tested as a condition. If the input ends early or has the wrong type, extraction fails, `std::cin` enters a failed state, and further reads do nothing. Since C++11 a failed numeric extraction sets the variable to `0`.\n\n- Read all inputs first, then compute, then print. Do not print anything while you are still reading.\n- In coding tasks the input format is guaranteed, so plain `>>` is enough. Check the stream in interactive or production code.\n- Mixing `>>` and `getline` needs the `ignore` step you saw earlier. When in doubt, read the whole line with `getline` and convert it with `std::stoi` or `std::stod`.",
        code: String.raw`#include <iostream>

int main() {
    int n = 0;
    if (!(std::cin >> n)) {
        std::cerr << "Expected a number\n";
        return 1;
    }
    std::cout << n * 2 << '\n';
    return 0;
}`,
      },
      {
        id: 'm1-io-guided-profile',
        kind: 'guided',
        title: 'Guided practice: profile card',
        prompt: "Complete the program so it reads a first name (one word) and an age, then prints exactly:\n\n```\nName: Ada\nAge: 36\nNext year: 37\n```\n\nThe starter already reads the name and prints the first line. Add the read for the age and the two remaining lines. The name and age may be on separate lines or on the same line.",
        starterCode: String.raw`#include <iostream>
#include <string>

int main() {
    std::string name;
    int age = 0;

    std::cin >> name;
    // TODO: read the age from std::cin

    std::cout << "Name: " << name << '\n';
    // TODO: print "Age: " and the age on its own line
    // TODO: print "Next year: " and age + 1 on its own line

    return 0;
}`,
        solution: String.raw`#include <iostream>
#include <string>

int main() {
    std::string name;
    int age = 0;

    std::cin >> name;
    std::cin >> age;

    std::cout << "Name: " << name << '\n';
    std::cout << "Age: " << age << '\n';
    std::cout << "Next year: " << age + 1 << '\n';

    return 0;
}`,
        hints: [
          '`std::cin >> name` stops at the first space. For a one-word name that is exactly right, and the age is simply the next whitespace-separated value, so `std::cin >> age;` reads it whether it is on the same line or the next line.',
          'Print the label in quotes, the variable outside quotes, then a newline. For the last line print the expression `age + 1` rather than a variable.',
          String.raw`Pseudocode:
read name
read age
print "Name: ", name, newline
print "Age: ", age, newline
print "Next year: ", age + 1, newline`,
        ],
        explanation: "`>>` extracts whitespace-separated values, so `std::cin >> name >> age` reads a one-word name followed by the age. With input `Ada` then `36`, the program prints `Age: 36` and `Next year: 37`.\n\nIf you printed `Next year: 36`, you printed `age` instead of `age + 1`. If the second line was missing, check that the `\"Age: \"` label has a trailing space: the required format is `Age: 36`, not `Age:36`.",
        tests: [
          {
            id: 'm1-io-guided-t1',
            name: 'Name and age on separate lines',
            input: 'Ada\n36\n',
            expectedOutput: 'Name: Ada\nAge: 36\nNext year: 37',
            explanation: 'The example from the task.',
          },
          {
            id: 'm1-io-guided-t2',
            name: 'Name and age on one line',
            input: 'Grace 85\n',
            expectedOutput: 'Name: Grace\nAge: 85\nNext year: 86',
            explanation: '`>>` does not care whether values are separated by a newline or a space.',
          },
        ],
        xp: 20,
      },
      {
        id: 'm1-io-challenge-greeting',
        kind: 'challenge',
        title: 'Challenge: greeting with a full name',
        prompt: "Read a person's full name and birth year, then print a greeting and their age in 2026.\n\n**Input:**\n- first line: a full name, which may contain spaces, for example `Ada Lovelace`\n- second line: a birth year between 1900 and 2026\n\n**Output:** exactly two lines:\n\n```\nHello, <full name>!\nYou will be <2026 - birth year> in 2026.\n```\n\n### Example\n\nInput:\n```\nAda Lovelace\n1815\n```\n\nOutput:\n```\nHello, Ada Lovelace!\nYou will be 211 in 2026.\n```\n\nThe name is on the first line, so `std::getline` is the right tool. Because nothing has been read with `>>` before it, no `ignore` is needed. The comma, the exclamation mark and the final full stop are part of the required output.",
        starterCode: String.raw`#include <iostream>
#include <string>

int main() {
    std::string name;
    int birthYear = 0;

    // TODO: read the full name line and then the birth year

    // TODO: print the greeting line
    // TODO: print the age line

    return 0;
}`,
        solution: String.raw`#include <iostream>
#include <string>

int main() {
    std::string name;
    int birthYear = 0;

    std::getline(std::cin, name);
    std::cin >> birthYear;

    std::cout << "Hello, " << name << "!\n";
    std::cout << "You will be " << 2026 - birthYear << " in 2026.\n";
    return 0;
}`,
        hints: [
          '`>>` stops at the first space, so it cannot read a full name. Use `std::getline(std::cin, name)` for the first line. `getline` consumes the newline, so `std::cin >> birthYear` then reads the number on the second line.',
          'Compute the age as `2026 - birthYear` and print it inside the sentence. Keep the punctuation exact: comma after `Hello`, exclamation mark after the name, a full stop at the end.',
          'The first line is `Hello, `, then the name, then `!` and a newline. The second is `You will be `, then `2026 - birthYear`, then ` in 2026.` and a newline.',
          String.raw`Pseudocode:
getline name
read birthYear
print "Hello, ", name, "!", newline
print "You will be ", 2026 - birthYear, " in 2026.", newline`,
        ],
        explanation: "`std::getline(std::cin, name)` reads the whole first line, spaces included, and removes the newline at its end. The next extraction, `std::cin >> birthYear`, then reads the number from the second line.\n\nIf you used `std::cin >> name`, the name would stop at the first space and `Ada Lovelace` would become just `Ada`. That is the bug this task is built around.\n\nThe age is computed as `2026 - birthYear` and inserted directly into the output. The punctuation matters: automated tests compare characters, so `Hello, Ada Lovelace!` and `You will be 211 in 2026.` must match exactly, each on its own line.",
        tests: [
          {
            id: 't1',
            name: 'Example from the task',
            input: 'Ada Lovelace\n1815\n',
            expectedOutput: 'Hello, Ada Lovelace!\nYou will be 211 in 2026.',
            explanation: 'The full name is kept because the whole line is read.',
          },
          {
            id: 't2',
            name: 'Name with three words',
            input: 'Grace Brewster Murray Hopper\n1906\n',
            expectedOutput: 'Hello, Grace Brewster Murray Hopper!\nYou will be 120 in 2026.',
            explanation: 'All spaces in the name belong to the first line.',
          },
          {
            id: 't3',
            name: 'Shorter name',
            input: 'Alan Turing\n1912\n',
            expectedOutput: 'Hello, Alan Turing!\nYou will be 114 in 2026.',
            hidden: true,
            explanation: '2026 − 1912 = 114.',
          },
          {
            id: 't4',
            name: 'Another name and year',
            input: 'Mary Jackson\n1921\n',
            expectedOutput: 'Hello, Mary Jackson!\nYou will be 105 in 2026.',
            hidden: true,
            explanation: '2026 − 1921 = 105.',
          },
          {
            id: 't5',
            name: 'Name ending in a letter, recent year',
            input: 'Linus Torvalds\n1969\n',
            expectedOutput: 'Hello, Linus Torvalds!\nYou will be 57 in 2026.',
            hidden: true,
            explanation: '2026 − 1969 = 57.',
          },
          {
            id: 't6',
            name: 'Long name',
            input: 'Katherine Johnson\n1918\n',
            expectedOutput: 'Hello, Katherine Johnson!\nYou will be 108 in 2026.',
            hidden: true,
            explanation: '2026 − 1918 = 108.',
          },
        ],
        xp: 40,
      },
      {
        id: 'm1-io-check',
        kind: 'check',
        title: 'Knowledge check',
        questions: [
          {
            id: 'm1-io-check-q1',
            question: '`int n; std::cin >> n;` reads `42` from the first line. What does an immediate `std::getline(std::cin, s)` do?',
            options: [
              'Reads `42` into `s`.',
              'Reads an empty string, because the newline after 42 is still in the stream.',
              'Reads the next line of input.',
              'Throws an exception.',
            ],
            correctIndex: 1,
            explanation: '`>>` stops before the newline after `42`. `getline` reads up to the first newline it sees, so it reads nothing and `s` becomes empty. Run `std::cin.ignore(std::numeric_limits<std::streamsize>::max(), \'\\n\');` before `getline` to read the next line.',
            optionFeedback: {
              0: '`>>` already consumed the digits `42`. They are not left in the stream for `getline` to read.',
              2: 'It would read the next line only after the leftover newline is removed. As written, `getline` stops at that leftover newline at once.',
              3: 'Streams do not throw on extraction failure by default. `getline` simply reads an empty line here.',
            },
          },
          {
            id: 'm1-io-check-q2',
            question: 'How do you print `3.1` as `3.10`?',
            options: [
              '`std::cout << std::setprecision(2) << 3.1;`',
              '`std::cout << std::fixed << std::setprecision(2) << 3.1;`',
              '`std::cout << std::setw(2) << 3.1;`',
              '`std::cout << std::round(3.1) << ".10";`',
            ],
            correctIndex: 1,
            explanation: '`std::fixed` selects fixed-point notation, and `std::setprecision(2)` then means exactly two digits after the decimal point: `3.10`.',
            optionFeedback: {
              0: 'Without `std::fixed`, `setprecision(2)` means two **significant** digits, so `3.1` prints as `3.1`.',
              2: '`setw(2)` sets a minimum field width, not the number of decimal places. It has no effect on the digits here.',
              3: '`std::round(3.1)` is `3`, and appending text is not formatting. It also breaks for other values.',
            },
          },
          {
            id: 'm1-io-check-q3',
            question: 'Why should a judged program not print `"Enter a number: "`?',
            options: [
              'It makes the program run more slowly.',
              'The prompt becomes part of standard output, so the output no longer matches the expected result.',
              '`std::cin` cannot read input after something has been printed.',
              'Printing prompts causes undefined behaviour.',
            ],
            correctIndex: 1,
            explanation: 'A judge compares the full standard output with the expected output. The prompt is just extra characters in that output, so every test fails even though the calculation is right.',
            optionFeedback: {
              0: 'Speed is not the issue. Even one extra character makes exact comparison fail.',
              2: 'Input and output are separate streams and can be mixed freely. The problem is what appears in the output, not that anything was printed.',
              3: 'Printing text is well-defined. The issue is correctness against the required output format.',
            },
          },
        ],
      },
    ],
  },

  /* ================================================================== */
  /* Lesson 5: Putting it together: number lab                          */
  /* ================================================================== */
  {
    id: 'm1-practical-calculator',
    moduleId: 'm1',
    title: 'Putting it together: number lab',
    subtitle: 'Combine input, arithmetic, types and formatting into small tools you can trust.',
    estimatedMinutes: 20,
    xp: 110,
    objectives: [
      'Apply the Celsius to Fahrenheit formula without losing the fraction.',
      'Choose a type from the range of the values involved.',
      'Structure a small program as read, compute, print.',
      'Produce output formatted exactly as a task requires.',
    ],
    concepts: ['operators', 'io', 'conversions'],
    steps: [
      {
        id: 'm1-practical-hook',
        kind: 'hook',
        title: 'The missing sixth of a degree',
        body: "A weather station reports 37 degrees Celsius. The conversion program should print `98.6`. Instead it prints `98`. The formula is right: 37 × 9 ÷ 5 + 32 = 98.6. The code is short, it compiles, and it looks exactly like the formula on paper.\n\nSo where did `0.6` go? You have already met the culprit in this module. This lesson puts the whole toolkit together: types, division, input, output and formatting, used on purpose.",
        question: 'Before reading on: rewrite `c * 9 / 5 + 32` so that it works for c = 37, and for a temperature in Fahrenheit that should be 98.6.',
      },
      {
        id: 'm1-practical-concept-formula',
        kind: 'concept',
        title: 'The conversion formula and its traps',
        body: "The formula is `F = C × 9 / 5 + 32`. Written with `int` operands, `C * 9 / 5` is **integer division**: for C = 37, `37 * 9 = 333`, then `333 / 5 = 66`, and `66 + 32 = 98`. The fraction is lost at the division step.\n\nWhen `C` is a `double`, or when a literal such as `9.0` is a `double`, the division is real division: `37.0 * 9 / 5 + 32 = 98.6`.\n\nThe order of the operators matters too. `c * 9.0 / 5` is fine left to right, because after `c * 9.0` the value is already a `double`.",
        code: String.raw`int c = 37;
std::cout << c * 9 / 5 + 32 << '\n';    // 98   integer division

double cd = 37;
std::cout << cd * 9 / 5 + 32 << '\n';   // 98.6 real division
std::cout << c * 9.0 / 5 + 32 << '\n';  // 98.6 because 9.0 is a double`,
        callout: {
          tone: 'warning',
          title: 'Make the operand a double before the division',
          body: "`c / 5 * 9.0` is **not** the same as `c * 9.0 / 5`. In the first version `c / 5` is integer division and gives 7 for c = 37; the `9.0` comes too late to save the fraction.",
        },
      },
      {
        id: 'm1-practical-concept-choose-type',
        kind: 'concept',
        title: 'Choose the type from the range',
        body: "Before writing a calculation, ask three questions: can it be negative, does it need a fraction, and how large can it get?\n\n- Whole counts, sizes and indices that stay under about two billion: `int`.\n- Whole numbers that can grow beyond that, especially **products**: `long long`.\n- Measurements, rates and averages: `double`.\n\nThe trap with products: if both factors are `int`, the multiplication is done as `int` even when the result is stored in a `long long`. Convert one operand first, or multiply by `1LL`.",
        code: String.raw`int a = 100000;
int b = 100000;

long long wrong = a * b;                    // int multiplication overflows first
long long right = 1LL * a * b;              // 10000000000
long long alsoRight = static_cast<long long>(a) * b;`,
        callout: {
          tone: 'pitfall',
          title: 'Overflow happens before the assignment',
          body: "Assigning an `int` product to a `long long` does not make the multiplication safe. The type of the result is decided by the operands, not by the variable that receives it.",
        },
      },
      {
        id: 'm1-practical-demo-arithmetic',
        kind: 'demo',
        title: 'Explore the formula live',
        body: 'Set `a` to 37 and `b` to 5. Compare the integer `/` row with the double `/` row. Then try `a = 100`, `b = 9` and predict both rows before you look.',
        demo: { widget: 'arithmetic', a: 37, b: 5 },
      },
      {
        id: 'm1-practical-concept-three-phases',
        kind: 'concept',
        title: 'Read, compute, print',
        body: "Small programs are easiest to get right when they follow three phases:\n\n1. **Read** every input value into a clearly named variable.\n2. **Compute** the result into a named variable.\n3. **Print** the result in the required format.\n\nKeeping the phases separate makes the program easy to test and easy to fix. If the answer is wrong, you know which phase to inspect. It also prevents the habit of printing something before you know the final value.",
        code: String.raw`#include <iomanip>
#include <iostream>

int main() {
    double distanceKm = 0.0;
    double hours = 0.0;
    std::cin >> distanceKm >> hours;            // 1. read

    double speed = distanceKm / hours;          // 2. compute

    std::cout << std::fixed << std::setprecision(1);
    std::cout << speed << " km/h\n";            // 3. print
    return 0;
}`,
      },
      {
        id: 'm1-practical-predict-two-conversions',
        kind: 'predict',
        title: 'Two divisions, two outcomes',
        prompt: 'What does this program print?',
        code: String.raw`#include <iomanip>
#include <iostream>

int main() {
    double celsius = 100;
    double fahrenheit = celsius * 9 / 5 + 32;
    std::cout << std::fixed << std::setprecision(1) << fahrenheit << '\n';

    int a = 9;
    int b = 5;
    std::cout << a / b * 1.0 << '\n';
    return 0;
}`,
        options: ['212.0\n1.0', '212.0\n1.8', '212.0\n2.0', '212.00\n1.00'],
        correctIndex: 0,
        explanation: "First line: `celsius` is a `double`, so `100.0 * 9` is `900.0`, divided by `5` gives `180.0`, plus 32 gives `212.0`. With `fixed` and precision 1, it prints `212.0`.\n\nSecond line: `a / b` has two `int` operands, so it is integer division: `9 / 5 = 1`. Then `1 * 1.0` is `1.0`. The formatting flags are still active, so it prints `1.0`.\n\nThe `1.0` at the end is a `double` literal, but it arrives **after** the division. The operands of the division decide how it is performed.",
        optionFeedback: {
          1: '`a / b * 1.0` is evaluated left to right as `(a / b) * 1.0`. The division `9 / 5` happens first, with two `int` operands, and gives `1`. The `1.0` only multiplies afterwards: `1 * 1.0 = 1.0`.',
          2: 'Integer division truncates toward zero; it does not round. `9 / 5 = 1`, not `2`.',
          3: '`std::fixed` and `setprecision(1)` are still in effect for the second value, and they mean exactly one digit after the decimal point. You get `212.0` and `1.0`; the `1.00` style would need precision 2.',
        },
      },
      {
        id: 'm1-practical-guided-temperature-table',
        kind: 'guided',
        title: 'Guided practice: temperature table',
        prompt: "The program reads three integers (`start`, `end` and `step`) and should print a Celsius to Fahrenheit table, one row per temperature from `start` to `end` inclusive in steps of `step`:\n\n```\n<celsius> C = <fahrenheit> F\n```\n\nThe Fahrenheit value must have one decimal place. For input `0 20 10` the output is:\n\n```\n0 C = 32.0 F\n10 C = 50.0 F\n20 C = 68.0 F\n```\n\nThe `for` loop is already written for you (Module 2 explains loops in detail). For now, complete only the body of the loop.",
        starterCode: String.raw`#include <iomanip>
#include <iostream>

int main() {
    int start = 0;
    int end = 0;
    int step = 0;
    std::cin >> start >> end >> step;

    std::cout << std::fixed << std::setprecision(1);

    // The for loop is provided for you. Module 2 explains loops in detail.
    for (int c = start; c <= end; c += step) {
        // TODO: convert c to Fahrenheit and print one row:
        // <c> C = <fahrenheit> F
    }

    return 0;
}`,
        solution: String.raw`#include <iomanip>
#include <iostream>

int main() {
    int start = 0;
    int end = 0;
    int step = 0;
    std::cin >> start >> end >> step;

    std::cout << std::fixed << std::setprecision(1);

    for (int c = start; c <= end; c += step) {
        double fahrenheit = c * 9.0 / 5.0 + 32.0;
        std::cout << c << " C = " << fahrenheit << " F\n";
    }

    return 0;
}`,
        hints: [
          'Inside the loop, `c` is one `int` holding the current Celsius temperature. To keep the fraction, make at least one operand of the division a `double`.',
          '`c * 9.0 / 5.0 + 32.0` gives a `double`. `setprecision(1)` and `fixed` are already set on `std::cout`, so that value prints with one decimal place.',
          'Print in order: `c`, then `" C = "`, then the Fahrenheit value, then `" F"` and a newline. One statement inside the loop body is enough.',
          String.raw`Pseudocode:
for each c in the range:
  f = c * 9.0 / 5.0 + 32.0
  print c, " C = ", f, " F", newline`,
        ],
        explanation: "Each pass of the loop handles one temperature. `c * 9.0 / 5.0 + 32.0` converts it as a `double`, so `c = 10` gives `50.0` rather than `50`. Because `fixed` and `setprecision(1)` were set before the loop, every Fahrenheit value prints with exactly one decimal place, including `-40.0` for −40 °C.\n\nCommon mistakes: writing `c * 9 / 5 + 32` (integer division gives `50` instead of `50.0`, and `98` instead of `98.6`); printing in a different order, like `0C = 32.0F` without spaces; or printing the Celsius value with one decimal too (`0.0 C = 32.0 F`). The loop variable `c` is an `int`, so it prints as a whole number.\n\nRemember the loop itself is given. In Module 2 you will write loops like this from scratch.",
        tests: [
          {
            id: 'm1-practical-guided-t1',
            name: 'Example from the task',
            input: '0 20 10\n',
            expectedOutput: '0 C = 32.0 F\n10 C = 50.0 F\n20 C = 68.0 F',
            explanation: 'Three rows, including both ends of the range.',
          },
          {
            id: 'm1-practical-guided-t2',
            name: 'Negative temperatures',
            input: '-40 0 20\n',
            expectedOutput: '-40 C = -40.0 F\n-20 C = -4.0 F\n0 C = 32.0 F',
            explanation: '−40 °C equals −40 °F; the format stays the same for negative values.',
          },
          {
            id: 'm1-practical-guided-t3',
            name: 'Single row with a fraction',
            input: '37 37 1\n',
            expectedOutput: '37 C = 98.6 F',
            hidden: true,
            explanation: 'The case from the hook: the fraction must survive the division.',
          },
          {
            id: 'm1-practical-guided-t4',
            name: 'Boiling point',
            input: '100 100 5\n',
            expectedOutput: '100 C = 212.0 F',
            hidden: true,
            explanation: 'A range with one value still prints exactly one row.',
          },
          {
            id: 'm1-practical-guided-t5',
            name: 'Five rows across zero',
            input: '-10 10 5\n',
            expectedOutput: '-10 C = 14.0 F\n-5 C = 23.0 F\n0 C = 32.0 F\n5 C = 41.0 F\n10 C = 50.0 F',
            hidden: true,
            explanation: 'Negative, zero and positive rows in one run.',
          },
        ],
        xp: 20,
      },
      {
        id: 'm1-practical-challenge-simple-interest',
        kind: 'challenge',
        title: 'Challenge: simple interest',
        prompt: "Read a principal amount, an annual interest rate in percent, and a number of years. Compute simple interest and the total amount, then print them with two decimal places.\n\n**Input:**\n- first line: the principal, a decimal number such as `1500` or `1234.56`\n- second line: the annual rate in percent, such as `5` for 5%\n- third line: the number of years, a whole number\n\n**Output:** exactly two lines:\n\n```\nInterest: <principal * rate / 100 * years>\nTotal: <principal + interest>\n```\n\nBoth numbers must be printed with exactly two decimal places.\n\n### Example\n\nInput:\n```\n1000\n5\n2\n```\n\nOutput:\n```\nInterest: 100.00\nTotal: 1100.00\n```\n\nInterest is `principal × rate ÷ 100 × years`; the total is `principal + interest`.",
        starterCode: String.raw`#include <iomanip>
#include <iostream>

int main() {
    double principal = 0.0;
    double rate = 0.0;
    int years = 0;
    std::cin >> principal >> rate >> years;

    // TODO: compute the interest and the total, then print both lines with 2 decimals

    return 0;
}`,
        solution: String.raw`#include <iomanip>
#include <iostream>

int main() {
    double principal = 0.0;
    double rate = 0.0;
    int years = 0;
    std::cin >> principal >> rate >> years;

    double interest = principal * rate / 100.0 * years;
    double total = principal + interest;

    std::cout << std::fixed << std::setprecision(2);
    std::cout << "Interest: " << interest << '\n';
    std::cout << "Total: " << total << '\n';

    return 0;
}`,
        hints: [
          'The inputs describe money and a rate, which can have decimals, so `principal` and `rate` are `double` (they are already declared for you). `years` is a whole number, so `int` is fine. With a `double` operand, every multiplication and division in the formula is done in floating point.',
          'Compute `interest` first: `principal * rate / 100.0 * years`. Then `total = principal + interest`. Dividing by `100.0` (not `100`) keeps the calculation in `double` even if you later change a variable to an `int`.',
          'Set the output format once before printing: `std::cout << std::fixed << std::setprecision(2);`. Then print `Interest: ` followed by `interest`, and `Total: ` followed by `total`, each on its own line.',
          String.raw`Pseudocode:
read principal, rate, years
interest = principal * rate / 100.0 * years
total = principal + interest
set fixed, precision 2
print "Interest: ", interest, newline
print "Total: ", total, newline`,
        ],
        explanation: "All three values are read in one expression, `std::cin >> principal >> rate >> years;`. Extraction stops at whitespace, so the three lines of input are read one value at a time. `principal` and `rate` are `double`, so the formula `principal * rate / 100.0 * years` is computed in floating point from left to right, with no truncation.\n\nThe total is computed from the unrounded interest, and only the printed text is rounded to two decimals. That is the right order: round for display, never in the middle of a calculation.\n\nCommon mistakes:\n\n- Writing `std::setprecision(2)` without `std::fixed`. Then it means two significant digits, and `100.0` prints as `1e+02` instead of `100.00`.\n- Setting the format on one line and printing an earlier line before it. The first number printed before `fixed` is set uses the default format.\n- Computing the interest as `principal * (rate / 100) * years` with an integer `rate` would not lose anything when `principal` is a `double`, because the conversion happens as soon as the types mix. Still, `100.0` makes the intent clear.",
        tests: [
          {
            id: 't1',
            name: 'Example from the task',
            input: '1000\n5\n2\n',
            expectedOutput: 'Interest: 100.00\nTotal: 1100.00',
            explanation: '1000 × 5 / 100 × 2 = 100.00; total 1100.00.',
          },
          {
            id: 't2',
            name: 'Rate with a decimal',
            input: '2000\n2.5\n4\n',
            expectedOutput: 'Interest: 200.00\nTotal: 2200.00',
            explanation: '2000 × 2.5 / 100 × 4 = 200.00. Extraction into a `double` handles the decimal point.',
          },
          {
            id: 't3',
            name: 'Results that need rounding',
            input: '1234.56\n6\n1\n',
            expectedOutput: 'Interest: 74.07\nTotal: 1308.63',
            hidden: true,
            explanation: '1234.56 × 0.06 = 74.0736, printed as 74.07; the total uses the unrounded interest.',
          },
          {
            id: 't4',
            name: 'Zero rate',
            input: '10000\n0\n5\n',
            expectedOutput: 'Interest: 0.00\nTotal: 10000.00',
            hidden: true,
            explanation: 'The two decimal places must still be printed.',
          },
          {
            id: 't5',
            name: 'Rounding up at the second decimal',
            input: '999.99\n7.25\n2\n',
            expectedOutput: 'Interest: 145.00\nTotal: 1144.99',
            hidden: true,
            explanation: '999.99 × 0.0725 × 2 = 144.99855, which rounds to 145.00.',
          },
        ],
        xp: 40,
      },
      {
        id: 'm1-practical-check',
        kind: 'check',
        title: 'Knowledge check',
        questions: [
          {
            id: 'm1-practical-check-q1',
            question: 'Which type is the safest choice for the product of two whole numbers that can each be up to 1,000,000,000?',
            options: ['`int`', '`long long`', '`short`', '`float`'],
            correctIndex: 1,
            explanation: 'The product can reach 10^18. `long long` holds up to about 9.2 × 10^18, so it fits. `int` stops at about 2.1 × 10^9.',
            optionFeedback: {
              0: '`int` overflows as soon as the product passes about 2.1 billion, long before 10^18.',
              2: '`short` is usually 16 bits and holds at most 32767. It is far too small.',
              3: '`float` has only about 7 significant digits, so large whole numbers lose precision and the exact value cannot be represented.',
            },
          },
          {
            id: 'm1-practical-check-q2',
            question: 'What is the problem with this code?\n\n```cpp\nint a = 50000;\nlong long p = a * a;\n```',
            options: [
              'There is no problem: `p` is a `long long`.',
              '`a * a` is computed as `int` first and overflows before the assignment.',
              '`long long` cannot be initialised from an `int`.',
              '`a * a` is computed as `long long` because `p` is a `long long`.',
            ],
            correctIndex: 1,
            explanation: 'The type of an expression is decided by its operands. Both `a` values are `int`, so `a * a` is an `int` multiplication; 2,500,000,000 exceeds the `int` maximum and causes signed overflow (undefined behaviour) before `p` receives anything. Write `1LL * a * a` or `static_cast<long long>(a) * a`.',
            optionFeedback: {
              0: 'The target variable does not change how the right-hand side is calculated. The overflow happens before the assignment.',
              2: 'Converting an `int` to `long long` is always allowed. The problem is the multiplication, not the initialisation.',
              3: 'The variable being assigned does not influence the type of the expression. Operand types decide: both are `int`, so the multiplication is `int` multiplication.',
            },
          },
          {
            id: 'm1-practical-check-q3',
            question: 'A temperature reading of 36.6 °C should be stored in which type?',
            options: ['`int`', '`double`', '`char`', '`bool`'],
            correctIndex: 1,
            explanation: '36.6 has a fractional part, and 0.6 cannot be represented exactly in binary floating point, so `double` is the appropriate real-number type. `int` would truncate it to 36.',
            optionFeedback: {
              0: '`int` stores whole numbers only. `36.6` would be truncated to 36, losing the reading.',
              2: '`char` stores a single character, not a number with a fraction.',
              3: '`bool` stores only `true` or `false`.',
            },
          },
        ],
      },
    ],
  },
];
