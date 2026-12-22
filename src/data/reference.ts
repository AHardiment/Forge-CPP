import type { ReferenceEntry } from '../types';

/**
 * Searchable C++ quick reference. Every code block is a complete program that
 * compiles with g++ -std=c++20 and was checked before being added.
 */
export const referenceEntries: ReferenceEntry[] = [
  /* ------------------------------ Syntax & Basics ------------------------------ */
  {
    id: 'ref-hello-world',
    title: 'Hello, World and program structure',
    category: 'Syntax & Basics',
    summary: 'Every C++ program starts execution at `main`, which returns an `int` status. `std::cout` is the buffered standard output stream; `\\n` is a newline character.',
    syntax: '#include <header>\n\nint main() {\n    // statements\n    return 0;\n}',
    code: `#include <iostream>

int main() {
    std::cout << "Hello, FORGE!" << '\\n';
    return 0;
}`,
    mistakes: [
      'Using `void main()`: the standard requires `int main()`.',
      'Forgetting `#include <iostream>` or the `std::` prefix before `cout`.',
      'Leaving out the semicolon at the end of a statement.',
    ],
    useCases: ['First program and compiler sanity check', 'Template for small command-line tools'],
    tags: ['hello world', 'main', 'iostream', 'cout', 'first program'],
  },
  {
    id: 'ref-headers-namespaces',
    title: 'Headers, namespaces and using',
    category: 'Syntax & Basics',
    summary: 'Each standard facility lives in a header (`<vector>`, `<string>`, `<algorithm>`). The standard library is in namespace `std`. Writing `using namespace std;` at file scope in headers pollutes every file that includes them, so prefer qualified names or narrow `using std::cout;` declarations inside a function.',
    syntax: 'std::vector<int> v;      // qualified\nusing std::cout;          // one name at a time',
    code: `#include <iostream>
#include <string>
#include <vector>

int main() {
    std::vector<std::string> names{"Ada", "Linus", "Grace"};
    for (const auto& name : names) {
        std::cout << name << '\\n';
    }
    return 0;
}`,
    mistakes: [
      'Putting `using namespace std;` in a header file.',
      'Forgetting that `#include` pastes the whole file: include only what you use.',
      'Relying on one header including another standard header for you.',
    ],
    useCases: ['Organising imports at the top of a file', 'Keeping headers safe to include anywhere'],
    tags: ['include', 'namespace', 'std', 'using', 'headers'],
  },
  {
    id: 'ref-types-sizes',
    title: 'Fundamental types and sizes',
    category: 'Syntax & Basics',
    summary: '`bool`, `char`, integer types (`short`, `int`, `long`, `long long`) and floating types (`float`, `double`, `long double`) are built in. The standard fixes minimum ranges, not exact sizes: `int` is 32 bits on common desktop platforms but only guaranteed to hold at least 16. Use `<cstdint>` (`std::int64_t`, `std::uint32_t`) when the width matters.',
    syntax: 'int x = 42;  double pi = 3.14159;  char c = \'A\';  bool ok = true;  std::int64_t big = 9\'000\'000\'000LL;',
    code: `#include <cstdint>
#include <iostream>
#include <limits>

int main() {
    std::cout << "int: " << sizeof(int) << " bytes\\n";
    std::cout << "long long: " << sizeof(long long) << " bytes\\n";
    std::cout << "int range: " << std::numeric_limits<int>::min()
              << " .. " << std::numeric_limits<int>::max() << '\\n';
    std::cout << "int8_t max: " << int(std::numeric_limits<std::int8_t>::max()) << '\\n';
    return 0;
}`,
    mistakes: [
      'Assuming `int` can hold values beyond about 2 billion. Use `long long` for large sums and products.',
      'Signed integer overflow is undefined behaviour, not wrap-around.',
      'Mixing signed and unsigned values: `-1 < 1u` is `false` because `-1` converts to a huge unsigned value.',
    ],
    useCases: ['Choosing a type for counters, money, sizes and coordinates', 'Portable code with fixed-width integers'],
    tags: ['int', 'double', 'char', 'bool', 'sizeof', 'cstdint', 'limits', 'types'],
  },
  {
    id: 'ref-const-constexpr',
    title: 'const and constexpr',
    category: 'Syntax & Basics',
    summary: '`const` means a value cannot be changed through that name; it may be set at run time. `constexpr` means the value or function can be evaluated at compile time, so it can be used for array bounds, template arguments and `static_assert`. Use `constexpr` for true constants and `const` for read-only runtime values.',
    syntax: 'const int limit = readLimit();\nconstexpr int width = 8;\nconstexpr int area(int w, int h) { return w * h; }',
    code: `#include <iostream>

constexpr int square(int x) { return x * x; }

int main() {
    constexpr int size = 4;
    int arr[size] = {1, 2, 3, 4};
    static_assert(square(5) == 25, "compile-time check");
    const int runtimeValue = arr[0];
    std::cout << square(size) << ' ' << runtimeValue << '\\n';
    return 0;
}`,
    mistakes: [
      'Using `#define WIDTH 8` where `constexpr int WIDTH = 8;` gives type safety and scope.',
      'Expecting a `const` variable initialised from input to be usable as an array bound.',
      'Casting away `const` with `const_cast` and then writing through the pointer.',
    ],
    useCases: ['Named constants', 'Compile-time tables and checks with `static_assert`', 'const parameters and member functions'],
    tags: ['const', 'constexpr', 'constant', 'compile time', 'static_assert'],
  },
  {
    id: 'ref-operators-precedence',
    title: 'Operators and precedence',
    category: 'Syntax & Basics',
    summary: 'Precedence, from highest to lowest: postfix (`++ -- () [] .`), unary (`! ~ ++ -- + - * &`), `* / %`, `+ -`, shifts `<< >>`, relational `< <= > >=`, equality `== !=`, bitwise AND, XOR, OR, `&&`, `||`, `?:`, assignment `= += ...`, comma. When in doubt, add parentheses.',
    syntax: 'result = (a + b) * c;\nbool ok = (x > 0) && (x < limit);',
    code: `#include <iostream>

int main() {
    int a = 2 + 3 * 4;         // * before +        -> 14
    int b = (2 + 3) * 4;       // parentheses first -> 20
    bool c = 1 < 2 && 3 < 4;   // comparisons before &&
    int d = 10 - 3 - 2;        // left to right      -> 5
    std::cout << a << ' ' << b << ' ' << c << ' ' << d << '\\n';
    return 0;
}`,
    mistakes: [
      '`a < b < c` parses as `(a < b) < c`, which compares a `bool` with `c`. Write `a < b && b < c`.',
      'Using bitwise `&` or `|` instead of logical `&&` or `||`.',
      '`!a == b` means `(!a) == b`; write `!(a == b)` when that is what you mean.',
    ],
    useCases: ['Writing clear arithmetic and conditions', 'Debugging expressions that evaluate unexpectedly'],
    tags: ['operators', 'precedence', 'arithmetic', 'logical', 'comparison', 'expression'],
  },
  {
    id: 'ref-casts-conversions',
    title: 'Conversions and static_cast',
    category: 'Syntax & Basics',
    summary: 'Conversions from a smaller to a larger type (int to double, float to double) are usually safe. Conversions to a narrower type (double to int, int to short) can lose data: `static_cast<int>(3.99)` truncates to `3`. Prefer `static_cast<T>(x)` to C-style `(T)x` because it is easy to search and the compiler rejects unsafe cases.',
    syntax: 'auto d = static_cast<double>(a) / b;   // cast before dividing\nint n = static_cast<int>(value);        // truncates toward zero',
    code: `#include <iostream>

int main() {
    double d = 3.99;
    int truncated = static_cast<int>(d);                             // 3
    int wrapped = static_cast<int>(static_cast<unsigned char>(300)); // 44 (8-bit byte)
    double lateCast = 1 / 2;                                         // 0.0
    double earlyCast = static_cast<double>(1) / 2;                   // 0.5
    std::cout << truncated << ' ' << wrapped << ' ' << lateCast << ' ' << earlyCast << '\\n';
    return 0;
}`,
    mistakes: [
      'Casting after integer division (`static_cast<double>(a / b)`) instead of before it.',
      'Converting a negative `double` to an unsigned type: the value wraps unpredictably.',
      'Using C-style casts `(int)x`, which silently allow casts that `static_cast` would reject.',
    ],
    useCases: ['Floating-point division of integers', 'Passing values to APIs with specific types'],
    tags: ['cast', 'static_cast', 'conversion', 'truncation', 'narrowing', 'integer division'],
  },

  /* ------------------------------ Control Flow ------------------------------ */
  {
    id: 'ref-if-else',
    title: 'if, else if and else',
    category: 'Control Flow',
    summary: 'An `if` chain runs the first branch whose condition is true. Order matters when conditions overlap: put the most specific or extreme test first. Conditions are converted to `bool`; any non-zero number is true, which is why `if (x = 5)` is a silent bug.',
    syntax: 'if (condition) {\n    // ...\n} else if (other) {\n    // ...\n} else {\n    // ...\n}',
    code: `#include <iostream>

int main() {
    int score = 78;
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
    mistakes: [
      '`if (score = 100)` assigns; use `==` for comparison or put the constant first (`100 == score`).',
      'Testing a wide range first (`if (score >= 70)`) so later branches can never run.',
      'Trailing semicolon after `if (...);` which makes the branch empty.',
    ],
    useCases: ['Validation and classification', 'Early returns for error handling'],
    tags: ['if', 'else', 'condition', 'branch'],
  },
  {
    id: 'ref-switch',
    title: 'switch statements',
    category: 'Control Flow',
    summary: '`switch` compares one integral or enum value against constant `case` labels. Execution jumps to the matching label and continues until `break` or `return`, so group empty labels to share a branch and end every non-empty case with `break`. Include `default` for unexpected values.',
    syntax: 'switch (value) {\n    case A:\n    case B:\n        // shared branch\n        break;\n    default:\n        break;\n}',
    code: `#include <iostream>

int main() {
    for (int day = 1; day <= 7; ++day) {
        switch (day) {
            case 6:
            case 7:
                std::cout << day << ": weekend\\n";
                break;
            default:
                std::cout << day << ": weekday\\n";
                break;
        }
    }
    return 0;
}`,
    mistakes: [
      'Forgetting `break`: execution falls through to the next case.',
      'Using `switch` on a `std::string` or a `double` (not allowed; use `if`).',
      'Declaring a variable inside a case without braces (`case 1: int x = 1; break;`).',
    ],
    useCases: ['Command or menu dispatch', 'Mapping enum values to behaviour'],
    tags: ['switch', 'case', 'break', 'fallthrough', 'default'],
  },
  {
    id: 'ref-for-loop',
    title: 'for loops',
    category: 'Control Flow',
    summary: 'A `for` loop has three parts: initialisation, condition and update. Use `i < n` for ranges starting at 0 and `i <= n` for ranges starting at 1; count the iterations if the bound is not obvious. With unsigned sizes, compare against `v.size()` using `std::size_t` or cast the size once.',
    syntax: 'for (init; condition; update) {\n    // body\n}',
    code: `#include <iostream>
#include <vector>

int main() {
    std::vector<int> v{3, 1, 4};
    for (int i = 0; i < static_cast<int>(v.size()); ++i) {
        std::cout << i << ':' << v[i] << ' ';
    }
    std::cout << '\\n';
    for (int i = 10; i > 0; i -= 5) {
        std::cout << i << ' ';
    }
    std::cout << '\\n';
    return 0;
}`,
    mistakes: [
      '`i <= v.size()` reads one element past the end.',
      'Comparing a signed `int` with unsigned `v.size()` gives a warning and can loop wrongly for negative values.',
      'Changing the loop variable inside the body, which makes the exit condition hard to reason about.',
    ],
    useCases: ['Indexed access into arrays and vectors', 'Counting with a fixed number of iterations'],
    tags: ['for', 'loop', 'iteration', 'off-by-one'],
  },
  {
    id: 'ref-while-do-while',
    title: 'while and do-while loops',
    category: 'Control Flow',
    summary: 'A `while` loop tests before each iteration and may run zero times. A `do`-`while` loop runs the body once and then tests, which suits input validation and menus. Make sure something inside the loop changes the condition, or the loop never ends.',
    syntax: 'while (condition) {\n    // ...\n}\n\ndo {\n    // runs at least once\n} while (condition);',
    code: `#include <iostream>

int main() {
    int n = 3;
    while (n > 0) {
        std::cout << n << ' ';
        --n;
    }
    std::cout << '\\n';

    int x = 10;
    do {
        std::cout << "body ran once\\n";
        --x;
    } while (x > 100);
    return 0;
}`,
    mistakes: [
      'Forgetting to update the loop variable → infinite loop.',
      'Using the wrong loop for reading input: `while (std::cin >> x)` stops when input runs out.',
      'A `do`-`while` missing its trailing semicolon.',
    ],
    useCases: ['Repeating until a condition changes', 'Reading input until end of file', 'Validating input at least once'],
    tags: ['while', 'do-while', 'loop', 'input', 'infinite loop'],
  },
  {
    id: 'ref-range-for-break-continue',
    title: 'Range-based for, break and continue',
    category: 'Control Flow',
    summary: '`for (int x : v)` visits every element in order. Use `const auto&` to read without copying and `auto&` to modify elements in place. `break` leaves the loop immediately; `continue` skips the rest of the current iteration and proceeds to the next one (running the update step in a `for` loop).',
    syntax: 'for (const auto& x : container) { ... }\nfor (auto& x : container) { x += 1; }',
    code: `#include <iostream>
#include <vector>

int main() {
    std::vector<int> v{4, 8, 15, 16, 23, 42};
    for (int x : v) {
        if (x == 15) continue;  // skip 15
        if (x > 20) break;      // stop at 23
        std::cout << x << ' ';
    }
    std::cout << '\\n';
    for (int& x : v) x *= 2;    // modify in place
    std::cout << v.front() << ' ' << v.back() << '\\n';
    return 0;
}`,
    mistakes: [
      'Using `for (int x : v) x *= 2;` and expecting `v` to change. `x` is a copy.',
      'Modifying a `std::vector` (push_back/erase) while a range-based loop iterates over it.',
      'Expecting `continue` inside a `while` loop to run an update step: there is no update step there.',
    ],
    useCases: ['Iterating over every element of a container', 'Searching with early `break`', 'Filtering elements with `continue`'],
    tags: ['range-for', 'auto', 'break', 'continue', 'loop', 'vector'],
  },

  /* ------------------------------ Functions ------------------------------ */
  {
    id: 'ref-functions-overloading',
    title: 'Functions, overloading and default arguments',
    category: 'Functions',
    summary: 'A function has a return type, a name and a parameter list; it must be declared before it is called. Overloading lets several functions share a name when their parameter lists differ; the compiler picks the best match from the argument types. Default arguments fill in missing trailing parameters and belong in the declaration.',
    syntax: 'ReturnType name(Type a, Type b = defaultValue);\n\nReturnType name(Type a, Type b) {\n    return result;\n}',
    code: `#include <iostream>
#include <string>

int add(int a, int b) { return a + b; }
double add(double a, double b) { return a + b; }
std::string add(const std::string& a, const std::string& b) { return a + b; }

int repeat(int value, int times = 2) { return value * times; }

int main() {
    std::cout << add(2, 3) << ' ' << add(2.5, 3.5) << ' '
              << add(std::string("for"), std::string("ge")) << ' '
              << repeat(5) << ' ' << repeat(5, 3) << '\\n';
    return 0;
}`,
    mistakes: [
      'Trying to overload on return type only; that is not allowed.',
      'Calling `add(2, 3.5)` when two overloads exist: the call is ambiguous.',
      'Putting a default argument on both the declaration and the definition.',
    ],
    useCases: ['Readable APIs with natural variations', 'Small helpers reused across a program'],
    tags: ['function', 'overload', 'parameters', 'return', 'default argument', 'declaration'],
  },
  {
    id: 'ref-scope-and-static',
    title: 'Scope, lifetime and static locals',
    category: 'Functions',
    summary: 'A name declared inside a block is visible only in that block; an inner declaration with the same name shadows the outer one. Automatic local variables live until the end of their block. A `static` local variable is created once and lives until the program ends, keeping its value between calls. Avoid globals and static locals for shared state: they hide dependencies.',
    syntax: '{\n    int x = 1;      // block scope\n}\nstatic int counter = 0;   // one instance, program lifetime',
    code: `#include <iostream>

int nextId() {
    static int id = 0;   // created once, keeps its value between calls
    return ++id;
}

int main() {
    int x = 10;
    {
        int x = 20;      // shadows the outer x
        std::cout << x << ' ';
    }
    std::cout << x << ' ' << nextId() << nextId() << '\\n';
    return 0;
}`,
    mistakes: [
      'Returning a reference or pointer to a local variable: it dangles after the function returns.',
      'Reading an uninitialised local variable. `int x;` has an indeterminate value; write `int x = 0;`.',
      'Relying on the initialisation order of globals in different translation units.',
    ],
    useCases: ['Keeping a value between calls (counters, caches)', 'Limiting names to the smallest useful scope'],
    tags: ['scope', 'lifetime', 'static', 'shadowing', 'local', 'global'],
  },
  {
    id: 'ref-recursion',
    title: 'Recursion',
    category: 'Functions',
    summary: 'A recursive function calls itself on a smaller input. Every recursion needs a base case that stops the calls and a recursive case that moves towards it. Each pending call occupies a stack frame, so recursion depth is limited by stack size (thousands to hundreds of thousands of frames on typical systems).',
    syntax: 'ReturnType solve(Input n) {\n    if (baseCase(n)) return baseResult;\n    return combine(n, solve(smaller(n)));\n}',
    code: `#include <iostream>

int factorial(int n) {
    if (n <= 1) return 1;          // base case
    return n * factorial(n - 1);   // recursive case
}

void printDigits(int n) {
    if (n < 10) {
        std::cout << n;
        return;
    }
    printDigits(n / 10);
    std::cout << ' ' << n % 10;
}

int main() {
    std::cout << factorial(6) << '\\n';
    printDigits(1234);
    std::cout << '\\n';
    return 0;
}`,
    mistakes: [
      'A missing or unreachable base case → infinite recursion → stack overflow.',
      'Recursing on the same input size (for example `n / 10` when `n < 10`) so progress stops.',
      'Using naive recursion for Fibonacci (`fib(n-1) + fib(n-2)`) which is O(2^n); memoise or use a loop.',
    ],
    useCases: ['Trees, graphs and divide-and-conquer algorithms', 'Backtracking and parsing', 'Simple definitions like factorial and power'],
    tags: ['recursion', 'base case', 'call stack', 'factorial', 'divide and conquer'],
  },
  {
    id: 'ref-const-correctness',
    title: 'const correctness',
    category: 'Functions',
    summary: 'Mark variables and parameters `const` when they should not change. Mark member functions `const` when they do not modify the object; then a `const` object can call them, and the compiler prevents accidental writes. `const` on a member function does not make the object immutable from other threads; use it as a correctness tool.',
    syntax: 'int size() const { return data_.size(); }\nvoid print(const std::string& text);',
    code: `#include <iostream>
#include <string>
#include <utility>

class Account {
public:
    explicit Account(std::string owner, int balance)
        : owner_(std::move(owner)), balance_(balance) {}

    const std::string& owner() const { return owner_; }   // read-only; callable on const objects
    int balance() const { return balance_; }
    void deposit(int amount) { balance_ += amount; }       // modifies: not const

private:
    std::string owner_;
    int balance_;
};

int main() {
    const Account a("Ada", 100);
    // a.deposit(50);   // error: deposit() is not const
    std::cout << a.owner() << ' ' << a.balance() << '\\n';
    return 0;
}`,
    mistakes: [
      'Forgetting `const` on getters, which then cannot be called through `const T&` parameters.',
      'Taking large objects by value just to read them; use `const T&`.',
      'Marking a member function `const` and then using `const_cast` to modify a member.',
    ],
    useCases: ['Read-only parameters and getters', 'Making the compiler enforce design decisions'],
    tags: ['const', 'const correctness', 'const member function', 'parameters'],
  },

  /* ------------------------------ Memory ------------------------------ */
  {
    id: 'ref-references-vs-pointers',
    title: 'References vs pointers',
    category: 'Memory',
    summary: 'A reference is an alias for an existing object: it must be initialised, cannot be reseated and is never null. A pointer stores an address: it can be null, reseated and arithmetic-stepped, and needs explicit dereference. Use references for parameters and aliases; use pointers for optional targets, reseating and C APIs. Owning pointers should be smart pointers.',
    syntax: `int& r = a;       // alias, must be initialised
int* p = &a;      // address of a
*p = 7;           // write through the pointer
if (p != nullptr) { /* safe to use */ }`,
    code: `#include <iostream>

void incrementRef(int& x) { ++x; }
void incrementPtr(int* p) { if (p != nullptr) ++(*p); }

int main() {
    int a = 5, b = 10;
    incrementRef(a);
    incrementPtr(&b);
    int& r = a;
    r = 7;                 // changes a
    int* p = &b;
    p = &a;                // pointers can be reseated
    *p = 9;
    std::cout << a << ' ' << b << '\\n';
    return 0;
}`,
    mistakes: [
      'Returning a reference or pointer to a local variable (dangling).',
      'Dereferencing a null pointer or a pointer that was never initialised.',
      'Using `r = b` on a reference and expecting it to reseat: it assigns the value of `b` into `a`.',
    ],
    useCases: ['`const T&` parameters to avoid copies', 'Optional or changeable targets with pointers', 'Output parameters (`T&`) when a function must modify its argument'],
    tags: ['reference', 'pointer', 'address', 'dereference', 'nullptr', 'aliasing'],
  },
  {
    id: 'ref-stack-vs-heap',
    title: 'Stack vs heap',
    category: 'Memory',
    summary: 'Automatic (stack) objects are created when their declaration runs and destroyed at the end of the scope; allocation is fast and the space is limited (often 1–8 MB per thread). Dynamic (heap) objects live until deleted or until their owner destroys them; allocation is slower and the space is limited by available memory. Prefer automatic objects and containers; use the heap through `std::vector`, `std::string` or smart pointers when an object must outlive its scope or is large.',
    syntax: `int local = 5;                          // stack
int* heap = new int(42);                // heap (manual)
auto owned = std::make_unique<int>(7);  // heap, freed automatically`,
    code: `#include <iostream>
#include <memory>

int main() {
    int local = 5;                          // stack: freed at end of scope
    int* heap = new int(42);                // heap: manual lifetime
    auto owned = std::make_unique<int>(7);  // heap with automatic cleanup
    std::cout << local << ' ' << *heap << ' ' << *owned << '\\n';
    delete heap;                            // must delete, or the memory leaks
    return 0;
}`,
    mistakes: [
      'Returning the address of a local variable: the stack frame is gone after the return.',
      'Forgetting `delete` on every path, or deleting the same pointer twice.',
      'Declaring large arrays as locals and overflowing the stack; use `std::vector` instead.',
    ],
    useCases: ['Choosing where an object should live', 'Understanding dangling pointers and memory leaks'],
    tags: ['stack', 'heap', 'memory', 'lifetime', 'new', 'delete', 'unique_ptr'],
  },
  {
    id: 'ref-new-delete',
    title: 'Raw new and delete',
    category: 'Memory',
    summary: '`new T` creates one object on the heap; `delete p` destroys and frees it. `new T[n]` creates an array; it must be released with `delete[] p`. `delete` on a null pointer is safe. In modern C++ this pair is rare: use `std::vector`, `std::string`, `std::unique_ptr` or `std::make_unique<T[]>` so cleanup is automatic.',
    syntax: `T* p = new T(args);
// ...
delete p;

T* arr = new T[n];
// ...
delete[] arr;`,
    code: `#include <iostream>

int main() {
    int* single = new int(10);
    int* array = new int[5]{1, 2, 3, 4, 5};
    std::cout << *single << ' ' << array[4] << '\\n';
    delete single;         // one object -> delete
    delete[] array;        // array -> delete[]
    single = nullptr;      // avoid reusing a dangling pointer
    return 0;
}`,
    mistakes: [
      'Mixing `new[]` with plain `delete` (undefined behaviour).',
      'Leaking memory when a function returns early or throws before `delete`.',
      'Deleting the same pointer twice (double free).',
    ],
    useCases: ['Reading legacy code', 'Understanding how smart pointers and containers work underneath'],
    tags: ['new', 'delete', 'new[]', 'delete[]', 'dynamic allocation', 'leak'],
  },
  {
    id: 'ref-unique-ptr',
    title: 'std::unique_ptr',
    category: 'Memory',
    summary: '`std::unique_ptr<T>` owns a heap object exclusively. It cannot be copied, only moved, so ownership transfer is explicit with `std::move`. It has no size or speed overhead compared with a raw pointer. Create it with `std::make_unique<T>(args...)` (C++14). When it is destroyed, it deletes the object.',
    syntax: `auto p = std::make_unique<T>(args);
p->method();
auto q = std::move(p);   // ownership moves to q; p becomes null`,
    code: `#include <iostream>
#include <memory>
#include <string>
#include <utility>
#include <vector>

class Widget {
public:
    explicit Widget(std::string name) : name_(std::move(name)) {}
    const std::string& name() const { return name_; }
private:
    std::string name_;
};

int main() {
    auto w = std::make_unique<Widget>("gauge");
    std::vector<std::unique_ptr<Widget>> list;
    list.push_back(std::move(w));       // ownership transferred; w is now null
    std::cout << list[0]->name() << ' ' << (w == nullptr) << '\\n';
    return 0;
}`,
    mistakes: [
      'Trying to copy a `unique_ptr`: the compiler rejects it; use `std::move`.',
      'Using the pointer after it was moved from (it is null).',
      'Constructing two `unique_ptr`s from the same raw pointer; use `std::make_unique`.',
    ],
    useCases: ['Sole ownership of a polymorphic object', 'Factory functions that return a new object', 'Pimpl idiom and optional owned members'],
    tags: ['unique_ptr', 'smart pointer', 'make_unique', 'ownership', 'move', 'raii'],
    since: 'C++11 (std::make_unique: C++14)',
  },
  {
    id: 'ref-shared-ptr',
    title: 'std::shared_ptr',
    category: 'Memory',
    summary: '`std::shared_ptr<T>` shares ownership of a heap object. A control block counts owners; the object is deleted when the last `shared_ptr` is destroyed. Create it with `std::make_shared<T>(args...)`, which allocates object and control block together. Copying a `shared_ptr` updates the count (atomic, so it is safe across threads but not free). Shared ownership makes lifetimes harder to reason about: use it only when ownership is shared.',
    syntax: `auto a = std::make_shared<T>(args);
auto b = a;                 // two owners
a.use_count();              // number of shared owners
if (a) { a->method(); }`,
    code: `#include <iostream>
#include <memory>

int main() {
    auto a = std::make_shared<int>(100);
    {
        auto b = a;                 // two owners
        std::cout << a.use_count() << ' ' << *b << '\\n';
    }                               // b destroyed; the int survives
    std::cout << a.use_count() << ' ' << *a << '\\n';
    return 0;
}`,
    mistakes: [
      'Creating two `shared_ptr`s from the same raw pointer, which leads to a double free.',
      'Ownership cycles: two objects holding `shared_ptr` to each other never free. Break the cycle with `weak_ptr`.',
      'Passing `shared_ptr` by value everywhere, which bumps the count unnecessarily; take `const T&` or `const std::shared_ptr<T>&` instead.',
    ],
    useCases: ['Objects shared between several owners (graphs, caches, session state)', 'Interfaces that outlive the caller'],
    tags: ['shared_ptr', 'smart pointer', 'make_shared', 'ownership', 'reference count', 'raii'],
    since: 'C++11',
  },
  {
    id: 'ref-weak-ptr',
    title: 'std::weak_ptr',
    category: 'Memory',
    summary: '`std::weak_ptr<T>` observes an object owned by `shared_ptr` without keeping it alive. It does not increase the reference count. Call `lock()` to get a temporary `shared_ptr`; the result is empty if the object is already destroyed. Use it to break ownership cycles and for caches or observer lists.',
    syntax: `std::weak_ptr<T> w = sharedOwner;
if (auto sp = w.lock()) { sp->method(); }
w.expired();   // true when the object is gone`,
    code: `#include <iostream>
#include <memory>

int main() {
    auto owner = std::make_shared<int>(42);
    std::weak_ptr<int> observer = owner;   // does not increase the count
    std::cout << owner.use_count() << ' ';
    if (auto locked = observer.lock()) {   // temporary shared_ptr, or null
        std::cout << *locked << ' ';
    }
    owner.reset();                         // last owner gone: object destroyed
    std::cout << (observer.expired() ? "expired" : "alive") << '\\n';
    return 0;
}`,
    mistakes: [
      'Dereferencing a `weak_ptr` directly: it has no `*` or `->`; call `lock()` first.',
      'Storing the `shared_ptr` returned by `lock()` for too long, which keeps the object alive.',
      'Returning a `weak_ptr` when the caller needs ownership; return a `shared_ptr` instead.',
    ],
    useCases: ['Breaking `shared_ptr` cycles', 'Caches that should not keep entries alive', 'Observer lists and back-references to a parent'],
    tags: ['weak_ptr', 'shared_ptr', 'smart pointer', 'lock', 'expired', 'cycle'],
    since: 'C++11',
  },
  {
    id: 'ref-raii',
    title: 'RAII (Resource Acquisition Is Initialization)',
    category: 'Memory',
    summary: 'RAII ties a resource to an object lifetime: acquire in the constructor, release in the destructor. Because destructors run automatically at scope exit and during exceptions, cleanup cannot be skipped. Standard examples are `std::vector`, `std::string`, `std::unique_ptr`, `std::shared_ptr`, `std::lock_guard`, `std::jthread` and file streams.',
    syntax: `class Resource {
public:
    Resource() { acquire(); }
    ~Resource() { release(); }   // runs on every exit path
};`,
    code: `#include <fstream>
#include <iostream>
#include <string>

class FileHandle {
public:
    explicit FileHandle(const std::string& path) : file_(path) {}
    ~FileHandle() { if (file_.is_open()) file_.close(); }  // release on scope exit
    std::ofstream& stream() { return file_; }
    explicit operator bool() const { return file_.is_open(); }
private:
    std::ofstream file_;
};

int main() {
    FileHandle fh("forge_raii_demo.txt");
    fh.stream() << "RAII closes this file automatically\\n";
    std::cout << (fh ? "open" : "failed") << '\\n';
    return 0;
}`,
    mistakes: [
      'Calling a function that throws on the stack unwinding? Destructors must not let exceptions escape.',
      'Writing a class that allocates a resource but has no destructor (or relies on the caller to call `close()`).',
      'Forgetting the copy/move side: a copyable RAII class must not free the resource twice (Rule of Zero or Five).',
    ],
    useCases: ['File, socket and lock management', 'Custom deleters for C libraries', 'Any resource that must be released exactly once'],
    tags: ['raii', 'resource', 'destructor', 'scope', 'exception safety', 'lock_guard'],
  },
  {
    id: 'ref-undefined-behaviour',
    title: 'Undefined behaviour',
    category: 'Memory',
    summary: 'Undefined behaviour (UB) means the standard imposes no requirements: the program may appear to work, crash later, or do something else after any change. Common sources are out-of-bounds access, signed integer overflow, reading uninitialised values, dangling pointers or references, null dereference, double free, and unsequenced modifications. Use `.at()`, `std::vector`, sanitizers and warnings to stay safe.',
    syntax: `v.at(i)      // bounds-checked: throws std::out_of_range
v[i]         // unchecked: UB when i >= v.size()
-fsanitize=address,undefined   // compile flag for testing`,
    code: `#include <iostream>
#include <vector>

int main() {
    std::vector<int> v{1, 2, 3};
    int safe = v.at(1);              // bounds-checked
    // int bad = v[3];               // out of bounds: undefined behaviour
    // int over = 2147483647 + 1;    // signed overflow: undefined behaviour
    int i = 0;
    int defined = i++ + 1;           // OK: sequenced, i becomes 1
    std::cout << safe << ' ' << defined << ' ' << i << '\\n';
    return 0;
}`,
    mistakes: [
      'Assuming "it printed the right answer" means there is no UB. It may fail on another compiler, build or input.',
      'Using `v[i]` with `i == v.size()` or a negative index.',
      'Reading an uninitialised variable, or using a pointer after `delete` or after its scope ended.',
    ],
    useCases: ['Diagnosing crashes and "impossible" results', 'Writing safer code with `at()`, containers and smart pointers'],
    tags: ['undefined behaviour', 'ub', 'out of bounds', 'overflow', 'sanitizer', 'dangling'],
  },

  /* ------------------------------ Object-Oriented ------------------------------ */
  {
    id: 'ref-classes-encapsulation',
    title: 'Classes and encapsulation',
    category: 'Object-Oriented',
    summary: 'A class bundles data (member variables) with operations (member functions). `public` members form the interface, `private` members hold the state and the invariants. Keep data private and expose functions that keep the object valid. Member functions marked `const` do not change the object.',
    syntax: `class Name {
public:
    Name(args);            // interface
    ReturnType method() const;
private:
    Type data_;            // state
};`,
    code: `#include <iostream>
#include <stdexcept>
#include <string>
#include <utility>

class BankAccount {
public:
    explicit BankAccount(std::string owner, long long balance = 0)
        : owner_(std::move(owner)), balance_(balance) {
        if (balance_ < 0) throw std::invalid_argument("negative balance");
    }
    void deposit(long long amount) {
        if (amount <= 0) throw std::invalid_argument("amount must be positive");
        balance_ += amount;
    }
    long long balance() const { return balance_; }
    const std::string& owner() const { return owner_; }

private:
    std::string owner_;
    long long balance_;
};

int main() {
    BankAccount acc("Ada", 50);
    acc.deposit(25);
    std::cout << acc.owner() << ": " << acc.balance() << '\\n';
    return 0;
}`,
    mistakes: [
      'Making data members public so callers can set them to invalid values.',
      'Forgetting to validate in the constructor, so invalid objects can exist.',
      'Treating a class as just a bag of data and putting logic in unrelated free functions.',
    ],
    useCases: ['Modelling entities with invariants (accounts, inventory, game characters)', 'Hiding implementation details behind a stable interface'],
    tags: ['class', 'object', 'encapsulation', 'private', 'public', 'member function'],
  },
  {
    id: 'ref-constructors-destructors',
    title: 'Constructors, destructors and rule of zero basics',
    category: 'Object-Oriented',
    summary: 'A constructor initialises an object; a destructor releases its resources automatically when the object dies. Prefer member initialiser lists to assignments in the constructor body. The destructor runs in reverse order of construction for locals and at the end of the object lifetime for members. Disable copying with `= delete` when copying makes no sense.',
    syntax: `class Name {
public:
    Name(args) : member_(value), count_(0) {}
    ~Name() { /* release */ }
    Name(const Name&) = delete;             // non-copyable
    Name& operator=(const Name&) = delete;
};`,
    code: `#include <iostream>
#include <string>
#include <utility>

class Logger {
public:
    explicit Logger(std::string name) : name_(std::move(name)) {
        std::cout << "open " << name_ << '\\n';
    }
    Logger(const Logger&) = delete;
    Logger& operator=(const Logger&) = delete;
    ~Logger() { std::cout << "close " << name_ << '\\n'; }
private:
    std::string name_;
};

int main() {
    Logger a("session");
    {
        Logger b("temporary");
    }                          // b destroyed here
    std::cout << "end\\n";
    return 0;                  // a destroyed here
}`,
    mistakes: [
      'Leaving a member uninitialised (for example an `int` without a default value).',
      'Letting exceptions escape from a destructor.',
      'Forgetting that member initialisation follows declaration order, not the order in the list.',
    ],
    useCases: ['Opening and closing files or connections', 'Objects that must be non-copyable (locks, unique owners)'],
    tags: ['constructor', 'destructor', 'initializer list', 'delete', 'lifetime'],
  },
  {
    id: 'ref-inheritance',
    title: 'Inheritance and abstract base classes',
    category: 'Object-Oriented',
    summary: 'Inheritance (`class Derived : public Base`) expresses an "is-a" relationship: a derived object contains a base subobject and can be used wherever a base reference is expected. A class with a pure virtual (`= 0`) function is abstract and cannot be instantiated; it defines an interface. Prefer composition ("has-a") unless the substitution is valid.',
    syntax: `class Base {
public:
    virtual ~Base() = default;
    virtual ReturnType method() const = 0;
};

class Derived : public Base {
    ReturnType method() const override { ... }
};`,
    code: `#include <iostream>
#include <string>
#include <utility>

class Animal {
public:
    explicit Animal(std::string name) : name_(std::move(name)) {}
    virtual ~Animal() = default;
    virtual std::string sound() const = 0;
    const std::string& name() const { return name_; }
private:
    std::string name_;
};

class Dog : public Animal {
public:
    Dog() : Animal("Dog") {}
    std::string sound() const override { return "Woof"; }
};

int main() {
    Dog d;
    const Animal& a = d;              // derived used as base
    std::cout << a.name() << " says " << a.sound() << '\\n';
    return 0;
}`,
    mistakes: [
      'Forgetting `virtual` on the base function, so calls through a base reference do not dispatch to the derived version.',
      'Object slicing: copying a derived object into a base variable by value drops the derived part; use references, pointers or smart pointers.',
      'Using inheritance for "has-a" relationships (a Car has an Engine → make the Engine a member).',
    ],
    useCases: ['Interface definitions for interchangeable implementations', 'Modelling genuine type hierarchies: shapes, vehicles, game entities'],
    tags: ['inheritance', 'derived', 'base', 'abstract class', 'interface', 'slicing', 'override'],
  },
  {
    id: 'ref-virtual-functions',
    title: 'Virtual functions and polymorphism',
    category: 'Object-Oriented',
    summary: 'A virtual function is chosen at run time from the object\'s dynamic type; a non-virtual call is fixed at compile time by the pointer\'s static type. Mark overriding functions with `override` and non-overridable ones with `final`. A polymorphic base needs a virtual destructor. Calling a virtual function costs one extra pointer lookup; do not make everything virtual without reason.',
    syntax: `class Base {
public:
    virtual ~Base() = default;
    virtual ReturnType method() const = 0;
};

class Derived : public Base {
public:
    ReturnType method() const override { ... }
};`,
    code: `#include <iostream>
#include <memory>
#include <vector>

class Shape {
public:
    virtual ~Shape() = default;
    virtual double area() const = 0;
    virtual const char* name() const = 0;
};

class Rectangle : public Shape {
public:
    Rectangle(double w, double h) : w_(w), h_(h) {}
    double area() const override { return w_ * h_; }
    const char* name() const override { return "rectangle"; }
private:
    double w_, h_;
};

class Square : public Shape {
public:
    explicit Square(double s) : s_(s) {}
    double area() const override { return s_ * s_; }
    const char* name() const override { return "square"; }
private:
    double s_;
};

int main() {
    std::vector<std::unique_ptr<Shape>> shapes;
    shapes.push_back(std::make_unique<Rectangle>(3, 4));
    shapes.push_back(std::make_unique<Square>(5));
    for (const auto& s : shapes) {
        std::cout << s->name() << ": " << s->area() << '\\n';
    }
    return 0;
}`,
    mistakes: [
      'A non-virtual base destructor: deleting a derived object through `Base*` is undefined behaviour and leaks.',
      'A signature mismatch (missing `const`, wrong parameter type) that silently hides the base function; `override` makes this a compile error.',
      'Storing polymorphic objects by value in a `std::vector<Base>` instead of `std::vector<std::unique_ptr<Base>>`.',
    ],
    useCases: ['Collections of different shapes, commands, or game entities', 'Dependency injection behind an interface', 'Plugin-style architecture'],
    tags: ['virtual', 'override', 'final', 'polymorphism', 'dynamic dispatch', 'vtable', 'destructor'],
  },
  {
    id: 'ref-operator-overloading',
    title: 'Operator overloading',
    category: 'Object-Oriented',
    summary: 'Operators can be given meaning for your types. Member operators take one explicit operand (the left one is `*this`); binary operators are often free functions (or `friend`) so both operands convert naturally. Keep meanings conventional, return `*this` from compound assignment operators, and do not overload operators just for novelty.',
    syntax: `Type& operator+=(const Type& other) { ... return *this; }
Type operator+(Type a, const Type& b) { return a += b; }
bool operator==(const Type& other) const = default;   // C++20`,
    code: `#include <iostream>

struct Vec2 {
    double x = 0, y = 0;

    Vec2& operator+=(const Vec2& other) {
        x += other.x;
        y += other.y;
        return *this;
    }
};

Vec2 operator+(Vec2 a, const Vec2& b) {
    return a += b;
}

bool operator==(const Vec2& a, const Vec2& b) {
    return a.x == b.x && a.y == b.y;
}

std::ostream& operator<<(std::ostream& out, const Vec2& v) {
    return out << '(' << v.x << ", " << v.y << ')';
}

int main() {
    Vec2 a{1, 2};
    Vec2 sum = a + Vec2{3, 4};
    std::cout << sum << ' ' << (sum == Vec2{4, 6}) << '\\n';
    return 0;
}`,
    mistakes: [
      'Overloading `+` to mutate its left operand; users expect `a + b` not to change `a`.',
      'Forgetting `const` on comparison operators, which then cannot compare const objects.',
      'Returning `bool` from a stream operator instead of the stream reference, which breaks chaining `std::cout << a << b`.',
    ],
    useCases: ['Value types with arithmetic (vectors, complex numbers, money)', 'Stream output for debugging and logging', 'Comparison operators for containers and sorting'],
    tags: ['operator overloading', 'operator+', 'ostream', 'operator==', 'friend'],
  },
  {
    id: 'ref-rule-of-five',
    title: 'Rule of Five (and Rule of Zero)',
    category: 'Object-Oriented',
    summary: 'The five special members are: destructor, copy constructor, copy assignment, move constructor and move assignment. If you declare one of them, declare or `= default` / `= delete` all five, because declaring a destructor or copy operation suppresses implicit moves. The best design is Rule of Zero: hold resources through `std::vector`, `std::string` or smart pointers, then write none of the five. The example shows the full set for a raw owning class.',
    syntax: `class T {
public:
    T(const T&);              // copy constructor
    T& operator=(const T&);   // copy assignment
    T(T&&) noexcept;          // move constructor
    T& operator=(T&&) noexcept; // move assignment
    ~T();
};`,
    code: `#include <algorithm>
#include <iostream>
#include <memory>
#include <utility>

class Buffer {
public:
    explicit Buffer(std::size_t n) : size_(n), data_(std::make_unique<int[]>(n)) {}

    Buffer(const Buffer& other) : size_(other.size_), data_(std::make_unique<int[]>(other.size_)) {
        std::copy(other.data_.get(), other.data_.get() + size_, data_.get());
    }

    Buffer& operator=(const Buffer& other) {
        if (this != &other) {
            Buffer copy(other);   // deep copy first: strong exception guarantee
            swap(*this, copy);
        }
        return *this;
    }

    Buffer(Buffer&& other) noexcept : size_(other.size_), data_(std::move(other.data_)) {
        other.size_ = 0;
    }

    Buffer& operator=(Buffer&& other) noexcept {
        if (this != &other) {
            size_ = other.size_;
            data_ = std::move(other.data_);
            other.size_ = 0;
        }
        return *this;
    }

    ~Buffer() = default;   // unique_ptr<int[]> frees the memory

    friend void swap(Buffer& a, Buffer& b) noexcept {
        std::swap(a.size_, b.size_);
        std::swap(a.data_, b.data_);
    }

    void set(std::size_t i, int v) { data_[i] = v; }
    int get(std::size_t i) const { return data_[i]; }
    std::size_t size() const { return size_; }

private:
    std::size_t size_ = 0;
    std::unique_ptr<int[]> data_;
};

int main() {
    Buffer a(3);
    a.set(0, 7);
    Buffer b = a;              // deep copy: independent storage
    b.set(0, 9);
    Buffer c = std::move(a);   // move: cheap ownership transfer
    std::cout << c.get(0) << ' ' << b.get(0) << ' ' << c.size() << '\\n';
    return 0;
}`,
    mistakes: [
      'Declaring only a destructor: the compiler still generates copies, which copy raw pointers and double free.',
      'Forgetting `noexcept` on move operations, which stops `std::vector` from using moves during reallocation.',
      'Writing the five by hand when `std::vector` or `std::unique_ptr` members would make the Rule of Zero apply.',
    ],
    useCases: ['Writing a class that owns a raw resource', 'Understanding why standard containers are cheap to move but expensive to copy'],
    tags: ['rule of five', 'rule of three', 'rule of zero', 'copy constructor', 'move constructor', 'assignment', 'swap'],
    since: 'Move operations: C++11',
  },

  /* ------------------------------ Modern C++ ------------------------------ */
  {
    id: 'ref-auto',
    title: 'auto and type deduction',
    category: 'Modern C++',
    summary: '`auto` lets the compiler deduce a variable\'s type from its initialiser, which keeps code short when the type is obvious or unwieldy (iterators, lambdas, smart pointers). Deduction drops references and top-level `const`, so write `auto&` or `const auto&` when you need them. Use `auto` where the type is clear from the right-hand side, and name the type when it documents intent.',
    syntax: `auto copy = v[0];        // int (copy)
auto& ref = v[0];        // int&
const auto& ro = v;      // const std::vector<int>&
auto it = m.find(key);   // iterator type spelled once`,
    code: `#include <iostream>
#include <map>
#include <string>
#include <vector>

int main() {
    auto count = 3;                          // int
    auto ratio = 3.0 / 2;                    // double
    std::vector<int> v{1, 2, 3};
    auto copy = v;                           // std::vector<int>
    auto& ref = v[0];                        // int&
    std::map<std::string, int> scores{{"Ada", 10}};
    for (const auto& [name, score] : scores) {
        std::cout << name << '=' << score << ' ';
    }
    ref = 99;
    std::cout << v[0] << ' ' << copy[0] << ' ' << count << ' ' << ratio << '\\n';
    return 0;
}`,
    mistakes: [
      '`auto x = v[0];` copies the element. Add `&` if you meant to modify it or avoid the copy.',
      '`auto x{1, 2, 3};` does not deduce a vector; write `std::vector<int> x{1, 2, 3};`.',
      'Expecting `const` or `&` to be deduced automatically: `const auto&` must be written out.',
    ],
    useCases: ['Loop variables (`const auto& x : v`)', 'Iterators and long template types', 'Structured bindings and lambdas'],
    tags: ['auto', 'deduction', 'type inference', 'range-for'],
    since: 'C++11 (auto return type: C++14)',
  },
  {
    id: 'ref-lambdas',
    title: 'Lambdas and captures',
    category: 'Modern C++',
    summary: 'A lambda is an unnamed function object defined in place: `[capture](parameters) { body }`. The capture list decides which local variables are visible: `[x]` copies, `[&x]` refers, `[=]` copies everything used, `[&]` refers to everything used. Prefer explicit captures. A lambda that captures by reference must not outlive the referenced variables.',
    syntax: `auto f = [capture](int x) -> int { return x + 1; };
auto cmp = [](int a, int b) { return a > b; };
auto sum = [&total](int x) { total += x; };   // by reference`,
    code: `#include <algorithm>
#include <functional>
#include <iostream>
#include <vector>

int main() {
    int threshold = 10;
    std::vector<int> v{5, 12, 7, 20, 3};
    auto above = [threshold](int x) { return x > threshold; };   // capture by value
    std::cout << std::count_if(v.begin(), v.end(), above) << ' ';
    int total = 0;
    std::for_each(v.begin(), v.end(), [&total](int x) { total += x; });  // by reference
    std::sort(v.begin(), v.end(), [](int a, int b) { return a > b; });
    auto add = [](int a, int b) { return a + b; };
    std::function<int(int)> twice = [add](int x) { return add(x, x); };
    std::cout << total << ' ' << v.front() << ' ' << twice(6) << '\\n';
    return 0;
}`,
    mistakes: [
      'Returning a lambda that captured a local by reference: the reference dangles.',
      'Using `[=]` in a member function: it captures `this` by pointer, not a copy of the object.',
      'Modifying a variable captured by value without `mutable` (compile error).',
    ],
    useCases: ['Comparators and predicates for STL algorithms', 'Callbacks and event handlers', 'Short local helpers'],
    tags: ['lambda', 'capture', 'closure', 'functional', 'sort', 'callback'],
    since: 'C++11 (generic lambdas: C++14; init-capture: C++14)',
  },
  {
    id: 'ref-move-semantics',
    title: 'Move semantics and std::move',
    category: 'Modern C++',
    summary: 'Moving transfers a resource (like a heap buffer) from one object to another instead of copying it, which is O(1) for containers. `std::move(x)` is just a cast to an rvalue reference: it says "treat `x` as movable". A moved-from standard container is valid but unspecified (usually empty); do not rely on its contents. Use moves when transferring ownership you no longer need, and do not write `std::move` on returned locals (the compiler already elides the copy).',
    syntax: `std::vector<int> b = std::move(a);   // b takes a's buffer; a is valid but unspecified
void take(std::string s);          // by-value + std::move at the call site
v.push_back(std::move(item));      // item is destroyed/empty afterwards`,
    code: `#include <iostream>
#include <utility>
#include <vector>

int main() {
    std::vector<int> source{1, 2, 3};
    std::vector<int> moved = std::move(source);   // pointer swap: O(1), no element copies
    std::vector<int> copied = moved;              // O(n) copy
    moved.push_back(4);
    std::cout << copied.size() << ' ' << copied[0] << ' ' << moved.size() << '\\n';
    return 0;
}`,
    mistakes: [
      'Using an object after `std::move` and expecting its old value.',
      'Writing `return std::move(local);` disables copy elision (NRVO). Return `local` directly.',
      'Marking move constructors without `noexcept`: containers then copy instead of moving on reallocation.',
    ],
    useCases: ['Transferring big objects into containers', 'Sink parameters and factory functions', 'Implementing move constructors for custom classes'],
    tags: ['move', 'std::move', 'rvalue reference', 'move constructor', 'elision', 'noexcept'],
    since: 'C++11',
  },
  {
    id: 'ref-optional',
    title: 'std::optional',
    category: 'Modern C++',
    summary: '`std::optional<T>` holds either a `T` or nothing. Use it as the return type when a function may have no result and "none" is not an error (for example, a lookup that finds nothing). Check with `has_value()`, test with `if (opt)`, read with `*opt`, `opt->member` or `value_or(default)`. It does not replace error reporting for failures such as invalid input or I/O errors.',
    syntax: `std::optional<int> find(...);
if (auto v = find(key)) { use(*v); }
int x = opt.value_or(0);`,
    code: `#include <iostream>
#include <optional>
#include <string>

std::optional<int> parsePositive(const std::string& s) {
    try {
        int value = std::stoi(s);
        if (value > 0) return value;
    } catch (const std::exception&) {
    }
    return std::nullopt;
}

int main() {
    auto a = parsePositive("42");
    auto b = parsePositive("-7");
    if (a) std::cout << *a << ' ';
    std::cout << (b.has_value() ? "has value" : "empty") << ' ';
    std::cout << b.value_or(0) << '\\n';
    return 0;
}`,
    mistakes: [
      'Dereferencing `*opt` or calling `value()` when the optional is empty (undefined behaviour; `value()` throws `std::bad_optional_access`).',
      'Returning `optional<T&>` is not allowed; use a pointer or `std::reference_wrapper`.',
      'Using `optional<bool>`: it has three states; prefer a plain `bool` or an `enum class`.',
    ],
    useCases: ['Lookup functions that may find nothing', 'Optional configuration values and parsed fields', 'Replacing sentinel values like `-1`'],
    tags: ['optional', 'nullopt', 'value_or', 'has_value', 'nullable'],
    since: 'C++17',
  },
  {
    id: 'ref-variant',
    title: 'std::variant',
    category: 'Modern C++',
    summary: '`std::variant<A, B, ...>` is a type-safe union: it holds exactly one of the listed alternatives at a time and knows which one. Access with `std::get<T>` (throws `std::bad_variant_access` on mismatch), `std::get_if<T>` (returns a pointer or null), or `std::visit` with a lambda that handles every alternative.',
    syntax: `std::variant<int, double, std::string> v = 42;
std::holds_alternative<int>(v);
std::visit(overloaded{...}, v);`,
    code: `#include <iostream>
#include <string>
#include <variant>
#include <vector>

using Value = std::variant<int, double, std::string>;

int main() {
    std::vector<Value> values{42, 3.14, std::string("forge")};
    for (const auto& v : values) {
        std::visit([](const auto& x) { std::cout << x << ' '; }, v);
    }
    std::cout << '\\n';
    Value v = 7;
    if (auto* i = std::get_if<int>(&v)) std::cout << "int: " << *i << '\\n';
    try {
        std::cout << std::get<std::string>(v) << '\\n';
    } catch (const std::bad_variant_access&) {
        std::cout << "not a string\\n";
    }
    return 0;
}`,
    mistakes: [
      'Calling `std::get<T>` when the variant holds a different alternative: it throws.',
      'Assuming `std::visit` handles all alternatives with a generic lambda but accessing members only some types have (compile error).',
      'Using a variant for an open set of types: only fixed alternatives can be listed.',
    ],
    useCases: ['Values that can be one of several types (JSON-like data, tokens, events)', 'Replacing `union` with a safe tagged type', 'State machines'],
    tags: ['variant', 'visit', 'get_if', 'holds_alternative', 'tagged union'],
    since: 'C++17',
  },
  {
    id: 'ref-structured-bindings',
    title: 'Structured bindings',
    category: 'Modern C++',
    summary: 'Structured bindings unpack pairs, tuples, arrays and simple structs into named variables in one declaration: `auto [a, b] = pair;`. Use `const auto&` when iterating over a map to avoid copying and to keep keys read-only. The names are bound directly to the elements, so with `auto&` you can modify them.',
    syntax: `auto [lo, hi] = minMax(v);
for (const auto& [key, value] : map) { ... }
auto [a, b, c] = std::tuple{1, 2.5, 'z'};`,
    code: `#include <iostream>
#include <map>
#include <string>
#include <tuple>
#include <utility>
#include <vector>

std::pair<int, int> minMax(const std::vector<int>& v) {
    int lo = v[0], hi = v[0];
    for (int x : v) {
        if (x < lo) lo = x;
        if (x > hi) hi = x;
    }
    return {lo, hi};
}

int main() {
    auto [lo, hi] = minMax({4, 9, 2, 7});
    std::cout << lo << ' ' << hi << '\\n';
    std::map<std::string, int> ages{{"Ada", 36}, {"Linus", 55}};
    for (const auto& [name, age] : ages) {
        std::cout << name << ':' << age << ' ';
    }
    std::cout << '\\n';
    auto [name, age] = std::pair{std::string("Grace"), 85};
    std::tuple<int, double, char> t{1, 2.5, 'z'};
    auto [a, b, c] = t;
    std::cout << name << ' ' << age << ' ' << a << ' ' << b << ' ' << c << '\\n';
    return 0;
}`,
    mistakes: [
      'Writing `auto [k, v]` in a map loop, which copies each entry; use `const auto&`.',
      'Trying to use a structured binding in a lambda capture before C++20 (capture the underlying object instead).',
      'Forgetting that `auto [a, b] = p;` copies, so modifying `a` does not change `p.first`; use `auto&`.',
    ],
    useCases: ['Unpacking `std::pair`/`std::tuple` results', 'Looping over maps with readable names', 'Grouping related return values without an output parameter'],
    tags: ['structured bindings', 'pair', 'tuple', 'auto', 'map'],
    since: 'C++17 (lambda capture: C++20)',
  },
  {
    id: 'ref-enum-class',
    title: 'enum class (scoped enumerations)',
    category: 'Modern C++',
    summary: '`enum class` defines a scoped enumeration: values live inside the enum\'s name (`Color::Red`), do not implicitly convert to integers and do not leak into the surrounding scope. Compare with `==` and switch on it; cast to `int` explicitly with `static_cast<int>` when you need the numeric value. Prefer `enum class` over plain `enum` in almost all code.',
    syntax: `enum class Color { Red, Green, Blue };
enum class Status : int { Ok = 0, Error = 1 };
Color c = Color::Red;
int n = static_cast<int>(c);`,
    code: `#include <iostream>

enum class Color { Red, Green, Blue };
enum class LogLevel : int { Debug = 0, Info = 1, Warn = 2, Error = 3 };

const char* toText(Color c) {
    switch (c) {
        case Color::Red: return "red";
        case Color::Green: return "green";
        case Color::Blue: return "blue";
    }
    return "unknown";
}

int main() {
    Color c = Color::Green;
    std::cout << toText(c) << ' ' << static_cast<int>(LogLevel::Warn) << '\\n';
    if (c == Color::Green) std::cout << "equal\\n";
    return 0;
}`,
    mistakes: [
      'Comparing an `enum class` value with an `int` without a cast (it does not compile, and that is a feature).',
      'Forgetting a `case` in a switch: the compiler warns with `-Wswitch`; handle every enumerator or add `default`.',
      'Using plain `enum` in headers, which leaks names and converts to `int` implicitly.',
    ],
    useCases: ['Type-safe state, mode and level flags', 'Switch-based dispatch tables', 'Bitmask flags with explicit `operator|`'],
    tags: ['enum', 'enum class', 'scoped enum', 'switch'],
    since: 'C++11 (underlying type: C++11)',
  },
  {
    id: 'ref-string-view',
    title: 'std::string_view',
    category: 'Modern C++',
    summary: '`std::string_view` is a non-owning reference to characters: a pointer plus a length. It accepts `std::string`, string literals and substrings without allocating. Use it for read-only string parameters. It is not null-terminated and it does not keep the source alive, so never store or return a view whose source may expire.',
    syntax: `void analyse(std::string_view s);
s.substr(1, 3);            // C++17: returns a string_view, no allocation
s.starts_with("for");      // C++20
s.remove_prefix(1);`,
    code: `#include <iostream>
#include <string>
#include <string_view>

std::size_t countChar(std::string_view text, char needle) {
    std::size_t count = 0;
    for (char c : text) {
        if (c == needle) ++count;
    }
    return count;
}

int main() {
    std::string s = "forge forever";
    std::cout << countChar(s, 'e') << ' ' << countChar("banana", 'a') << '\\n';
    std::string_view view = s;
    view.remove_prefix(6);                 // "forever"
    std::cout << view << ' ' << view.substr(0, 3) << ' ' << view.starts_with("for") << '\\n';
    return 0;
}`,
    mistakes: [
      'Returning a `string_view` that points into a local `std::string` (dangling).',
      'Assuming the view is null-terminated and passing `view.data()` to a C API.',
      'Storing a `string_view` member whose source string is later modified or destroyed.',
    ],
    useCases: ['Read-only function parameters that accept any string-like input', 'Parsing and tokenising without allocations', 'Substring operations that do not need a new string'],
    tags: ['string_view', 'view', 'string', 'allocation', 'parameter', 'dangling'],
    since: 'C++17 (starts_with/ends_with: C++20)',
  },

  /* ------------------------------ STL Containers ------------------------------ */
  {
    id: 'ref-std-array',
    title: 'std::array',
    category: 'STL Containers',
    summary: '`std::array<T, N>` is a fixed-size array on the stack that knows its size. Unlike a C array it can be copied, compared, passed to algorithms through `begin()`/`end()`, and bounds-checked with `.at()`. The size is part of the type, so it must be known at compile time; use `std::vector` when the size changes.',
    syntax: `std::array<int, 5> a{1, 2, 3, 4, 5};
a.size();  a[i];  a.at(i);  a.front();  a.back();
for (int x : a) { ... }`,
    code: `#include <algorithm>
#include <array>
#include <iostream>

int main() {
    std::array<int, 5> a{5, 3, 4, 1, 2};
    std::sort(a.begin(), a.end());
    std::cout << a.front() << ' ' << a.back() << ' ' << a.size() << '\\n';
    // a.at(10) throws std::out_of_range; a[10] is undefined behaviour
    std::array<int, 3> point{1, 2, 3};
    std::cout << point[0] + point[1] + point[2] << '\\n';
    return 0;
}`,
    mistakes: [
      'Forgetting that the size is fixed: `std::array` cannot grow; use `std::vector`.',
      'Large `std::array` locals: they live on the stack, which is small; use `std::vector` for big data.',
      'Default-initialising `std::array<int, 5> a;` leaves the elements uninitialised; use `{}` to zero them.',
    ],
    useCases: ['Small fixed tables, directions and lookup arrays', 'Replacing C arrays in modern code'],
    tags: ['array', 'std::array', 'fixed size', 'container'],
    since: 'C++11 (std::get and constexpr: C++14/C++17)',
  },
  {
    id: 'ref-vector',
    title: 'std::vector',
    category: 'STL Containers',
    summary: '`std::vector<T>` is a dynamic, contiguous array and the default container for sequences. `push_back` is amortised O(1); reallocation moves elements to a bigger buffer, so `reserve(n)` when the size is known. Access is O(1) with `v[i]` (unchecked) or `v.at(i)` (checked). Insert/erase in the middle is O(n). Iterators and references are invalidated by reallocation and by erases.',
    syntax: `std::vector<int> v{1, 2, 3};
v.push_back(4);  v.pop_back();  v.size();  v.empty();
v.reserve(100);  v.resize(10);  v.assign(5, 0);`,
    code: `#include <algorithm>
#include <iostream>
#include <vector>

int main() {
    std::vector<int> v;
    v.reserve(10);                    // room for 10: avoids reallocations
    for (int i = 1; i <= 5; ++i) v.push_back(i * i);
    v.insert(v.begin() + 1, 99);      // O(n): shifts elements
    v.erase(v.begin());               // removes 1
    std::sort(v.rbegin(), v.rend());  // descending: 99, 25, 16, 9, 4
    std::cout << v.size() << ' ' << v.front() << ' ' << v.back() << '\\n';
    std::cout << (v.empty() ? "empty" : "not empty") << ' ' << v.capacity() << '\\n';
    return 0;
}`,
    mistakes: [
      'Holding an iterator or reference across `push_back`: reallocation makes it dangle. Use an index or re-fetch.',
      'Erasing while iterating with `for (auto it = v.begin(); it != v.end(); ++it) v.erase(it);`. Use `it = v.erase(it);` instead.',
      'Using `v[i]` after `size()` grew without initialising the new elements; use `push_back` or `resize`.',
    ],
    useCases: ['General-purpose lists of elements', 'Stacks (push_back/pop_back), dynamic arrays, adjacency lists', 'Buffers passed to algorithms'],
    tags: ['vector', 'push_back', 'reserve', 'capacity', 'size', 'dynamic array'],
  },
  {
    id: 'ref-deque',
    title: 'std::deque',
    category: 'STL Containers',
    summary: '`std::deque<T>` is a double-ended queue: O(1) push/pop at both ends, O(1) random access, and existing elements are not moved when the deque grows. It is not one contiguous block, so it cannot be passed to code that expects a pointer to a C array. Use it for queues, sliding windows and when you need fast insertion at the front as well as the back.',
    syntax: `std::deque<int> d{2, 3};
d.push_front(1);  d.push_back(4);
d.pop_front();    d.pop_back();
d[i];  d.front();  d.back();`,
    code: `#include <deque>
#include <iostream>

int main() {
    std::deque<int> d{2, 3};
    d.push_front(1);   // O(1)
    d.push_back(4);    // O(1)
    d.pop_front();     // removes 1
    for (int x : d) std::cout << x << ' ';
    std::cout << '\\n' << d[0] << ' ' << d.size() << ' ' << d.front() << ' ' << d.back() << '\\n';
    return 0;
}`,
    mistakes: [
      'Assuming all elements are contiguous: `&d[0]` is not an array of the whole deque.',
      'Using `deque` where `vector` is enough: vector has better locality and less overhead.',
      'Inserting/erasing in the middle and expecting O(1): that is O(n).',
    ],
    useCases: ['Queue and stack storage (digest default underneath `std::stack`/`std::queue`)', 'Sliding-window algorithms', 'Tasks that push and pop at both ends'],
    tags: ['deque', 'queue', 'push_front', 'push_back', 'container'],
  },
  {
    id: 'ref-list',
    title: 'std::list',
    category: 'STL Containers',
    summary: '`std::list<T>` is a doubly linked list: one node per element, O(1) insert/erase given an iterator, O(1) `splice`. It has no random access, uses more memory per element, and has poor cache locality, so it is usually slower than `std::vector` even for mid-list inserts unless the working set is huge or iterators must stay valid. Use it mainly for stable references and splicing.',
    syntax: `std::list<int> l{1, 2, 3};
l.push_back(4);  l.push_front(0);
l.insert(it, 99);  l.erase(it);
l.remove(2);       // erase all elements equal to 2
l.splice(l.end(), other, other.begin());   // O(1) move a node`,
    code: `#include <iostream>
#include <iterator>
#include <list>

int main() {
    std::list<int> l{1, 2, 3, 4};
    auto it = l.begin();
    std::advance(it, 2);          // O(n): lists have no random access
    l.insert(it, 99);             // points before 3
    l.remove(2);                  // erase all elements equal to 2
    for (int x : l) std::cout << x << ' ';
    l.splice(l.end(), l, l.begin());  // move the first node to the end: O(1)
    std::cout << '\\n' << l.front() << ' ' << l.back() << ' ' << l.size() << '\\n';
    return 0;
}`,
    mistakes: [
      'Trying `l[i]` or `l.begin() + 2`: lists have no random access; use iterators and `std::advance`.',
      'Erasing from a `list` using `std::remove` (which only rearranges values); use `l.remove(x)` or `l.erase(it)`.',
      'Choosing a list "because there are inserts" without measuring: vector is often faster in practice.',
    ],
    useCases: ['Algorithms that splice nodes between lists', 'Keeping stable iterators/references to inserted elements', 'LRU-style intrusive orderings'],
    tags: ['list', 'linked list', 'splice', 'iterator', 'container'],
  },
  {
    id: 'ref-stack-and-queue',
    title: 'std::stack and std::queue',
    category: 'STL Containers',
    summary: 'Stack (LIFO) and queue (FIFO) are container adaptors: they restrict the interface of an underlying container (by default `std::deque`) to `push`, `pop`, `top`/`front` and `size`. `top()` and `front()` return references; `pop()` returns `void`, so copy the value before popping. They do not provide iterators.',
    syntax: `std::stack<int> st;  st.push(1);  st.top();  st.pop();  st.empty();
std::queue<int> q;   q.push(1);   q.front(); q.back(); q.pop();`,
    code: `#include <iostream>
#include <queue>
#include <stack>

int main() {
    std::stack<int> st;
    st.push(1);
    st.push(2);
    st.push(3);
    std::cout << st.top() << ' ';   // 3
    st.pop();
    std::cout << st.top() << ' ' << st.size() << '\\n';

    std::queue<int> q;
    q.push(10);
    q.push(20);
    q.push(30);
    std::cout << q.front() << ' ' << q.back() << ' ';
    q.pop();
    std::cout << q.front() << ' ' << q.size() << '\\n';
    return 0;
}`,
    mistakes: [
      'Writing `int x = st.top(); st.pop();` in the wrong order (`st.pop(); int x = st.top();` reads the next element).',
      'Calling `top()`/`front()` on an empty adaptor is undefined behaviour; check `empty()` first.',
      'Trying to iterate over a stack or queue: use the underlying container or a `std::deque`/`std::vector` directly.',
    ],
    useCases: ['Bracket matching and expression evaluation (stack)', 'BFS and level-order traversal (queue)', 'DFS and backtracking (stack)'],
    tags: ['stack', 'queue', 'lifo', 'fifo', 'push', 'pop', 'top', 'front'],
    since: 'C++98 (both adaptors)',
  },
  {
    id: 'ref-priority-queue',
    title: 'std::priority_queue',
    category: 'STL Containers',
    summary: 'A priority queue is a binary heap stored in a vector. `top()` is O(1), `push` and `pop` are O(log n); building from a range is O(n). By default the largest element is on top; use `std::greater<T>` for a min-heap or write a custom comparator. Ideal for k-th largest/smallest, Dijkstra, task scheduling and merging sorted sequences.',
    syntax: `std::priority_queue<int> maxHeap;
std::priority_queue<int, std::vector<int>, std::greater<int>> minHeap;
std::priority_queue<pair<int,int>> byFirstThenSecond;`,
    code: `#include <functional>
#include <iostream>
#include <queue>
#include <vector>

int main() {
    std::priority_queue<int> maxHeap;
    for (int x : {3, 1, 4, 1, 5}) maxHeap.push(x);
    std::cout << maxHeap.top() << ' ';   // 5
    maxHeap.pop();

    std::priority_queue<int, std::vector<int>, std::greater<int>> minHeap;
    for (int x : {3, 1, 4, 1, 5}) minHeap.push(x);
    std::cout << minHeap.top() << ' ';   // 1

    using Task = std::pair<int, int>;    // (priority, id), largest priority first
    std::priority_queue<Task> tasks;
    tasks.push({2, 100});
    tasks.push({5, 200});
    std::cout << tasks.top().first << ':' << tasks.top().second << '\\n';
    return 0;
}`,
    mistakes: [
      'Forgetting that `std::priority_queue` is a max-heap by default, then printing the smallest element.',
      'Trying to erase an element in the middle: heaps only expose the top. Use a set or lazy deletion.',
      'Using a comparator that is not a strict weak ordering (for example `a <= b`).',
    ],
    useCases: ['K-th largest/smallest elements', 'Dijkstra and Prim with a min-heap', 'Scheduling by priority and merging k sorted lists'],
    tags: ['priority_queue', 'heap', 'min-heap', 'max-heap', 'greater', 'dijkstra', 'top'],
  },
  {
    id: 'ref-set-unordered-set',
    title: 'std::set and std::unordered_set',
    category: 'STL Containers',
    summary: 'Both store unique keys. `std::set` keeps them sorted and gives O(log n) find/insert/erase plus `lower_bound`/`upper_bound` for range queries. `std::unordered_set` is a hash set: O(1) average operations, O(n) worst case, no ordering. Use `unordered_set` for membership tests and deduplication; use `set` when you need sorted order or ranges. In C++20 use `contains(x)` for a readable membership test.',
    syntax: `std::set<int> s{3, 1, 2};          // 1 2 3
s.insert(4);  s.erase(2);  s.count(x);  s.contains(x);
auto it = s.lower_bound(3);        // first element >= 3
std::unordered_set<int> u;  u.insert(5);`,
    code: `#include <iostream>
#include <set>
#include <unordered_set>

int main() {
    std::set<int> ordered{5, 1, 3, 1, 2};          // duplicates ignored, sorted
    std::unordered_set<int> seen{5, 1, 3, 1, 2};   // no order, O(1) average
    ordered.insert(4);
    std::cout << ordered.count(3) << ' ' << ordered.size() << ' ';
    for (int x : ordered) std::cout << x << ' ';
    std::cout << '\\n' << (seen.contains(3) ? "has 3" : "no 3") << ' ' << seen.size() << '\\n';
    auto it = ordered.lower_bound(3);
    std::cout << "first >= 3 is " << *it << '\\n';
    return 0;
}`,
    mistakes: [
      'Modifying an element through a set iterator: keys are `const`; erase and insert instead.',
      'Expecting sorted iteration from `std::unordered_set`.',
      'Using `unordered_set` with a custom struct and forgetting to provide `std::hash` and `operator==`.',
    ],
    useCases: ['Deduplicating values', 'Fast membership tests (seen sets in BFS, two pointers, cycle detection)', 'Sorted unique keys and successor queries with `set`'],
    tags: ['set', 'unordered_set', 'hash set', 'unique', 'contains', 'lower_bound', 'deduplicate'],
  },
  {
    id: 'ref-map-unordered-map',
    title: 'std::map and std::unordered_map',
    category: 'STL Containers',
    summary: 'Both store key → value pairs with unique keys. `std::map` is ordered by key with O(log n) operations; `std::unordered_map` is a hash table with O(1) average operations. `operator[]` **inserts** a default value when the key is missing. Use `find`, `contains` or `at` to test or read without inserting. `map[key]++` is the idiomatic frequency counter.',
    syntax: `std::map<K, V> m;   m[k] = v;  m.at(k);  m.find(k);  m.contains(k);  m.erase(k);
std::unordered_map<K, V> u;  u.reserve(n);  ++u[key];
for (const auto& [k, v] : m) { ... }   // sorted for map`,
    code: `#include <iostream>
#include <map>
#include <string>
#include <unordered_map>
#include <vector>

int main() {
    std::vector<std::string> words{"the", "cat", "the", "dog", "the", "cat"};
    std::unordered_map<std::string, int> freq;
    for (const auto& w : words) ++freq[w];

    std::map<std::string, int> sorted(freq.begin(), freq.end());  // sorted by key
    for (const auto& [word, count] : sorted) {
        std::cout << word << '=' << count << ' ';
    }
    std::cout << '\\n';

    // find without inserting:
    auto it = freq.find("bird");
    std::cout << (it == freq.end() ? "no bird" : "found") << ' ';
    // operator[] inserts a default value if the key is missing:
    std::cout << freq["bird"] << ' ' << freq.size() << '\\n';
    return 0;
}`,
    mistakes: [
      'Using `m[key]` in an `if` to test membership: it inserts `key` with a default value.',
      'Using `std::map` for pure lookup/counting work and paying O(log n) per operation unnecessarily.',
      'Iterating with `auto [k, v]` (copies) instead of `const auto& [k, v]`.',
    ],
    useCases: ['Counting frequencies', 'Indexing records by an identifier', 'Sorted reports and range queries (`lower_bound`)'],
    tags: ['map', 'unordered_map', 'hash map', 'frequency', 'find', 'operator[]', 'key value'],
  },
  {
    id: 'ref-std-string',
    title: 'std::string operations',
    category: 'STL Containers',
    summary: '`std::string` owns a resizable character buffer. Common operations: `size`, `empty`, `push_back`, `+=`, `append`, `substr`, `find`, `rfind`, `replace`, `insert`, `erase`, `compare`. `std::stoi`, `std::stoll` and `std::stod` parse numbers; `std::to_string` converts to text. For tokenising, `std::istringstream` splits on whitespace; for reading lines, use `std::getline` while remembering the leftover-newline rule for `std::cin >>`.',
    syntax: `s.size();  s.empty();  s += "x";  s.push_back(c);
s.substr(pos, len);  s.find(sub);  // npos if not found
s.erase(pos, len);   s.replace(pos, len, text);
std::stoi(s);  std::to_string(n);`,
    code: `#include <algorithm>
#include <cctype>
#include <iostream>
#include <sstream>
#include <string>
#include <vector>

int main() {
    std::string s = "forge";
    s += " makes";
    s.push_back('!');
    s.replace(0, 5, "FORGE");
    auto pos = s.find("makes");
    std::string word = s.substr(pos, 5);
    std::transform(s.begin(), s.end(), s.begin(),
                   [](unsigned char c) { return static_cast<char>(std::tolower(c)); });
    std::istringstream in("7 8 9");
    std::vector<int> nums;
    for (int x; in >> x;) nums.push_back(x);
    std::cout << s << ' ' << word << ' ' << nums.size() << '\\n';
    return 0;
}`,
    mistakes: [
      'Comparing `find` with `-1` instead of `std::string::npos`.',
      'Using `std::stoi` on untrusted input without handling `std::invalid_argument` / `std::out_of_range`.',
      'Mixing `>>` and `getline` on `std::cin` without `std::cin.ignore(...)`.',
    ],
    useCases: ['Manipulating names, tokens and formatted output', 'Parsing lines with `istringstream`', 'Building strings in loops with `+=` or by reserving capacity'],
    tags: ['string', 'substr', 'find', 'getline', 'stoi', 'to_string', 'stringstream', 'npos'],
  },

  /* ------------------------------ STL Algorithms ------------------------------ */
  {
    id: 'ref-iterators',
    title: 'Iterators',
    category: 'STL Algorithms',
    summary: 'An iterator is a generalised pointer into a range: `begin()` points at the first element, `end()` at one-past-the-last (never dereference it). Algorithms take iterator pairs `[first, last)`. Vector and deque iterators support random access (`it + n`, `it1 - it2`); list and map iterators only step one at a time. Any operation that reallocates or erases can invalidate iterators.',
    syntax: `for (auto it = v.begin(); it != v.end(); ++it) { *it; }
auto n = v.end() - v.begin();      // random-access only
for (const auto& x : v) { ... }    // range-based for uses iterators`,
    code: `#include <iostream>
#include <vector>

int main() {
    std::vector<int> v{10, 20, 30, 40};
    for (auto it = v.begin(); it != v.end(); ++it) {
        std::cout << *it << ' ';
    }
    std::cout << '\\n' << (v.end() - v.begin()) << ' ' << *(v.begin() + 2) << ' ';
    auto rit = v.rbegin();               // reverse iterator
    std::cout << *rit << ' ' << *(v.rend() - 1) << '\\n';
    return 0;
}`,
    mistakes: [
      'Dereferencing `end()` or an iterator that was invalidated by `push_back`, `insert` or `erase`.',
      'Using `it + n` on `std::list` or `std::map` iterators (no random access).',
      'Comparing iterators from different containers.',
    ],
    useCases: ['Passing ranges to STL algorithms', 'Erasing while iterating with `it = v.erase(it)`', 'Reverse traversal with `rbegin()`/`rend()`'],
    tags: ['iterator', 'begin', 'end', 'rbegin', 'range', 'invalidation'],
  },
  {
    id: 'ref-sort-comparators',
    title: 'std::sort and custom comparators',
    category: 'STL Algorithms',
    summary: '`std::sort(first, last)` sorts in ascending order with `operator<` in O(n log n) comparisons and O(log n) stack space. It is not stable. A comparator returns `true` when the first argument should come *before* the second and must be a strict weak ordering (never `a <= b` or `a >= b`). Use `std::greater<T>()` for descending order, `std::stable_sort` to keep equal elements in their original order.',
    syntax: `std::sort(v.begin(), v.end());
std::sort(v.begin(), v.end(), std::greater<int>());
std::sort(v.begin(), v.end(), [](const T& a, const T& b) {
    if (a.key != b.key) return a.key < b.key;
    return a.other < b.other;
});`,
    code: `#include <algorithm>
#include <functional>
#include <iostream>
#include <string>
#include <vector>

struct Student {
    std::string name;
    int score;
};

int main() {
    std::vector<Student> students{{"Ada", 90}, {"Linus", 90}, {"Grace", 95}};
    std::sort(students.begin(), students.end(), [](const Student& a, const Student& b) {
        if (a.score != b.score) return a.score > b.score;  // higher score first
        return a.name < b.name;                            // then alphabetical
    });
    for (const auto& s : students) std::cout << s.name << ':' << s.score << ' ';
    std::cout << '\\n';

    std::vector<int> v{4, 2, 5, 1};
    std::sort(v.begin(), v.end(), std::greater<int>());
    std::sort(v.begin(), v.end(), [](int a, int b) { return a < b; });  // ascending again
    std::cout << v.front() << ' ' << v.back() << '\\n';
    return 0;
}`,
    mistakes: [
      'Returning `a <= b` from the comparator; `comp(x, x)` must be false, otherwise `std::sort` may crash.',
      'Forgetting to tie-break when the first key is equal, which makes the order unpredictable.',
      'Expecting `std::sort` to keep equal elements in their original order; use `std::stable_sort`.',
    ],
    useCases: ['Sorting records by multiple fields', 'Descending order with `std::greater`', 'Sorting for binary search or two-pointer passes'],
    tags: ['sort', 'stable_sort', 'comparator', 'lambda', 'greater', 'strict weak ordering'],
  },
  {
    id: 'ref-find-count',
    title: 'find, count, any_of, all_of, none_of',
    category: 'STL Algorithms',
    summary: '`std::find` returns an iterator to the first match or `end()`; `std::count` returns how many elements equal a value. The predicates `std::any_of`, `std::all_of` and `std::none_of` answer yes/no questions about a range. All of these are O(n) linear scans; sort first and use `std::binary_search` / `lower_bound` if you search the same data many times.',
    syntax: `auto it = std::find(first, last, value);
long n = std::count(first, last, value);
bool ok = std::any_of(first, last, pred);`,
    code: `#include <algorithm>
#include <iostream>
#include <string>
#include <vector>

int main() {
    std::vector<std::string> words{"cpp", "rust", "cpp", "go", "cpp"};
    auto it = std::find(words.begin(), words.end(), "rust");
    std::cout << (it != words.end() ? "found rust" : "no rust") << ' ';
    long count = std::count(words.begin(), words.end(), "cpp");
    bool anyLong = std::any_of(words.begin(), words.end(),
                               [](const std::string& w) { return w.size() > 3; });
    bool allShort = std::all_of(words.begin(), words.end(),
                                [](const std::string& w) { return w.size() <= 3; });
    bool none = std::none_of(words.begin(), words.end(),
                             [](const std::string& w) { return w == "java"; });
    std::cout << count << ' ' << anyLong << ' ' << allShort << ' ' << none << '\\n';
    return 0;
}`,
    mistakes: [
      'Using the iterator returned by `std::find` without checking it against `end()`.',
      'Calling `std::find` on a container that has a faster `find` member (`set`, `map`, `unordered_map`).',
      'Expecting `std::count` to count substrings: it compares whole elements.',
    ],
    useCases: ['Checking membership in a vector', 'Counting occurrences of a value', 'Validating or screening a collection with a predicate'],
    tags: ['find', 'count', 'count_if', 'any_of', 'all_of', 'none_of', 'search'],
  },
  {
    id: 'ref-transform',
    title: 'std::transform',
    category: 'STL Algorithms',
    summary: '`std::transform` applies a function to each element of a range and writes the results to an output iterator. Output can be a new container (via `std::back_inserter`) or the same range for in-place changes. For a binary operation, pass two input ranges. It is a clear replacement for a hand-written loop that pushes transformed values.',
    syntax: `std::transform(in.begin(), in.end(), std::back_inserter(out),
               [](int x) { return x * x; });
std::transform(a.begin(), a.end(), b.begin(), out.begin(), std::plus<int>());`,
    code: `#include <algorithm>
#include <cctype>
#include <iostream>
#include <iterator>
#include <string>
#include <vector>

int main() {
    std::vector<int> nums{1, 2, 3, 4};
    std::vector<int> squares;
    squares.reserve(nums.size());
    std::transform(nums.begin(), nums.end(), std::back_inserter(squares),
                   [](int x) { return x * x; });
    for (int x : squares) std::cout << x << ' ';
    std::cout << '\\n';

    std::string s = "hello";
    std::transform(s.begin(), s.end(), s.begin(),
                   [](unsigned char c) { return static_cast<char>(std::toupper(c)); });
    std::cout << s << '\\n';
    return 0;
}`,
    mistakes: [
      'Writing to a `std::vector` output iterator without reserving space (`out.begin()` on an empty vector).',
      'Transforming a range whose output overlaps the input in a way that is not element-by-element.',
      'Using `std::toupper` on plain `char` instead of casting to `unsigned char`.',
    ],
    useCases: ['Mapping values (squares, normalisation, parsing)', 'Converting case or trimming strings', 'Producing one range from another'],
    tags: ['transform', 'map', 'lambda', 'back_inserter', 'toupper'],
  },
  {
    id: 'ref-accumulate',
    title: 'std::accumulate (and std::reduce)',
    category: 'STL Algorithms',
    summary: '`std::accumulate(first, last, init)` folds a range into one value, left to right, using `+` by default. The type of `init` decides the result type: use `0LL` for `long long` sums and `std::string{}` for joining strings. For products or other folds, pass a binary operation such as `std::multiplies<long long>()` or a lambda. C++17 `std::reduce` is similar but may reorder operations (parallel-friendly).',
    syntax: `int sum = std::accumulate(v.begin(), v.end(), 0);
long long big = std::accumulate(v.begin(), v.end(), 0LL);
double avg = static_cast<double>(sum) / v.size();`,
    code: `#include <functional>
#include <iostream>
#include <numeric>
#include <string>
#include <vector>

int main() {
    std::vector<int> nums{1, 2, 3, 4, 5};
    int sum = std::accumulate(nums.begin(), nums.end(), 0);
    long long product = std::accumulate(nums.begin(), nums.end(), 1LL,
                                        std::multiplies<long long>());
    double average = static_cast<double>(sum) / nums.size();
    std::vector<std::string> words{"for", "ge"};
    std::string joined = std::accumulate(
        words.begin(), words.end(), std::string{},
        [](const std::string& acc, const std::string& w) {
            return acc.empty() ? w : acc + "-" + w;
        });
    std::cout << sum << ' ' << product << ' ' << average << ' ' << joined << '\\n';
    return 0;
}`,
    mistakes: [
      'Accumulating large values into `int` and overflowing; start with `0LL`.',
      'Joining strings starting from `""` (a `const char*`); use `std::string{}` as the init value.',
      'Using `std::accumulate` with a non-commutative operation and expecting parallel behaviour; use `std::reduce` only with commutative and associative operations.',
    ],
    useCases: ['Sums, products and weighted totals', 'Averages and statistics', 'Folding a range into a string or struct'],
    tags: ['accumulate', 'reduce', 'numeric', 'sum', 'product', 'fold', 'iota'],
  },
  {
    id: 'ref-binary-search-lower-bound',
    title: 'binary_search, lower_bound and upper_bound',
    category: 'STL Algorithms',
    summary: 'These operations work on sorted ranges in O(log n) comparisons. `std::binary_search` answers "is the value present?" with a `bool`. `std::lower_bound` returns the first element `>= value`; `std::upper_bound` the first element `> value`. On a sorted vector with duplicates, `upper_bound - lower_bound` is the count of equal elements. For custom types pass the same comparator to both `sort` and the search.',
    syntax: `bool present = std::binary_search(first, last, value);
auto lo = std::lower_bound(first, last, value);   // first >= value
auto hi = std::upper_bound(first, last, value);   // first > value`,
    code: `#include <algorithm>
#include <iostream>
#include <vector>

int main() {
    std::vector<int> v{1, 3, 3, 3, 5, 8, 9};
    std::cout << (std::binary_search(v.begin(), v.end(), 5) ? "yes" : "no") << ' ';
    auto lo = std::lower_bound(v.begin(), v.end(), 3);   // first element >= 3
    auto hi = std::upper_bound(v.begin(), v.end(), 3);   // first element > 3
    std::cout << (lo - v.begin()) << ' ' << (hi - v.begin()) << ' ' << (hi - lo) << ' ';
    auto it = std::lower_bound(v.begin(), v.end(), 4);
    std::cout << (it != v.end() ? *it : -1) << '\\n';
    return 0;
}`,
    mistakes: [
      'Calling these on an unsorted range: the result is meaningless.',
      'Using `std::binary_search` when you need the position; use `lower_bound`.',
      'Sorting with one comparator and searching with another.',
    ],
    useCases: ['Fast membership tests in sorted data', 'Finding insertion positions and ranges of equal keys', 'Count of values in [lo, hi] with two bounds'],
    tags: ['binary_search', 'lower_bound', 'upper_bound', 'sorted', 'log n', 'binary search'],
  },
  {
    id: 'ref-remove-erase',
    title: 'The erase-remove idiom',
    category: 'STL Algorithms',
    summary: '`std::remove` and `std::remove_if` do **not** shrink a container: they move the kept elements to the front and return the new logical end. To remove them, pass that iterator to `erase`: `v.erase(std::remove(v.begin(), v.end(), x), v.end())`. C++20 adds one-step `std::erase` and `std::erase_if` for standard containers.',
    syntax: `v.erase(std::remove(v.begin(), v.end(), x), v.end());
v.erase(std::remove_if(v.begin(), v.end(), pred), v.end());
std::erase(v, x);          // C++20
std::erase_if(v, pred);    // C++20`,
    code: `#include <algorithm>
#include <iostream>
#include <vector>

int main() {
    std::vector<int> v{1, 2, 3, 2, 4, 2};
    v.erase(std::remove(v.begin(), v.end(), 2), v.end());
    for (int x : v) std::cout << x << ' ';
    std::cout << '|' << v.size() << '\\n';

    std::vector<int> w{1, 2, 3, 4, 5, 6};
    w.erase(std::remove_if(w.begin(), w.end(), [](int x) { return x % 2 == 0; }), w.end());
    for (int x : w) std::cout << x << ' ';
    std::cout << '\\n';

    std::vector<int> u{5, 1, 4};
    std::erase(u, 1);   // C++20: one call
    std::cout << u.size() << '\\n';
    return 0;
}`,
    mistakes: [
      'Calling only `std::remove` and expecting `size()` to shrink.',
      'Erasing single elements in a loop with `v.erase(it)` without reassigning `it = v.erase(it)`.',
      'Using `std::remove` on a `std::list` instead of the list\'s own `remove` member.',
    ],
    useCases: ['Filtering a vector by value or predicate', 'Removing elements while preserving order of the rest', 'Cleaning up data before the next phase'],
    tags: ['remove', 'remove_if', 'erase', 'erase-remove', 'filter'],
    since: 'Idiom: C++98; std::erase / std::erase_if: C++20',
  },

  /* ------------------------------ Complexity ------------------------------ */
  {
    id: 'ref-big-o',
    title: 'Big-O notation cheat sheet',
    category: 'Complexity',
    summary: 'Big-O describes how work grows with input size n, ignoring constants and lower-order terms. Common growth rates, slowest to fastest: O(1) < O(log n) < O(n) < O(n log n) < O(n²) < O(2^n) < O(n!). State which variable you mean (n, m, rows × cols). Space complexity counts extra memory beyond the input; recursion uses O(depth) stack space.',
    syntax: `O(1)        constant      hash lookup, array index
O(log n)    halving       binary search
O(n)        linear        single loop, find
O(n log n)  sorting       std::sort, merge sort
O(n²)       quadratic     nested loops over the same n
O(2^n)      exponential   subsets, naive Fibonacci`,
    code: `#include <iostream>
#include <vector>

int main() {
    int n = 1000;
    std::vector<int> v(static_cast<std::size_t>(n), 1);

    int first = v[0];                                         // O(1)
    int sum = 0;
    for (int x : v) sum += x;                                 // O(n)
    int pairs = 0;
    for (int i = 0; i < n; ++i)
        for (int j = i + 1; j < n; ++j) pairs += v[i] * v[j]; // O(n^2)
    int steps = 0;
    for (int size = n; size > 1; size /= 2) ++steps;          // O(log n)

    std::cout << first << ' ' << sum << ' ' << pairs << ' ' << steps << '\\n';
    return 0;
}`,
    mistakes: [
      'Counting loops instead of operations: a loop that halves its range is O(log n), not O(n).',
      'Forgetting hidden costs inside a loop: string concatenation, copying a vector by value, or `list` traversal.',
      'Confusing average and worst case: hash lookups are O(1) on average but O(n) in the worst case.',
    ],
    useCases: ['Choosing between algorithms before coding', 'Explaining a solution in an interview', 'Deciding whether an O(n²) approach will pass the limits'],
    tags: ['big o', 'complexity', 'time', 'space', 'growth', 'cheat sheet'],
  },
  {
    id: 'ref-container-complexity',
    title: 'STL container complexity table',
    category: 'Complexity',
    summary: 'Average/worst-case costs. vector: access O(1), push_back amortised O(1), insert/erase in middle O(n), find O(n). deque: access O(1), push/pop both ends O(1). list: access O(n), insert/erase given iterator O(1). stack/queue: push/pop O(1). priority_queue: top O(1), push/pop O(log n). set/map: find/insert/erase O(log n). unordered_set/unordered_map: average O(1), worst O(n). array: access O(1), fixed size.',
    syntax: `Need index access?      vector / deque / array
Need both ends?         deque
Need sorted keys?       set / map
Need fastest lookup?    unordered_set / unordered_map
Need min/max quickly?   priority_queue`,
    code: `#include <iostream>
#include <map>
#include <set>
#include <string>
#include <unordered_map>
#include <unordered_set>
#include <vector>

int main() {
    std::vector<int> v{3, 1, 2};
    v.push_back(4);                       // amortised O(1)
    std::cout << v[2] << ' ';             // O(1) random access

    std::map<std::string, int> ordered;
    ordered["b"] = 2;
    ordered["a"] = 1;
    std::cout << ordered.begin()->first << ' ';  // "a": sorted keys

    std::unordered_map<std::string, int> hashed;
    hashed.reserve(64);
    hashed["b"] = 2;
    hashed["a"] = 1;
    std::cout << hashed.at("b") << ' ';   // average O(1)

    std::set<int> s{3, 1, 2};
    std::unordered_set<int> us{3, 1, 2};
    std::cout << *s.begin() << ' ' << us.count(2) << ' ' << us.size() << '\\n';
    return 0;
}`,
    mistakes: [
      'Picking a container by habit instead of by the operation that dominates the program.',
      'Using `std::list` for frequent inserts and then paying O(n) to find the position each time.',
      'Do not assume `std::unordered_map` is always O(1): adversarial inputs can force collisions.',
    ],
    useCases: ['Choosing the right container for a problem', 'Explaining complexity of an STL-based solution'],
    tags: ['container', 'complexity', 'vector', 'map', 'unordered_map', 'set', 'priority_queue', 'table'],
  },
  {
    id: 'ref-algorithm-complexity',
    title: 'Common algorithm complexities',
    category: 'Complexity',
    summary: 'sort O(n log n); stable_sort O(n log n) with O(n) extra memory; nth_element O(n) average; binary_search/lower_bound O(log n); find/count/min_element/reverse/transform/accumulate O(n); push/pop on a heap O(log n) and building a heap O(n); BFS/DFS O(V + E); Dijkstra with a priority queue O((V + E) log V); merge sort O(n log n) time and O(n) space; quicksort O(n log n) average, O(n²) worst case, O(log n) stack.',
    syntax: `std::sort            O(n log n)   not stable, in place
std::stable_sort      O(n log n)   O(n) extra, stable
std::nth_element      O(n) average k-th element in place
std::binary_search     O(log n)    sorted range only`,
    code: `#include <algorithm>
#include <iostream>
#include <vector>

int main() {
    std::vector<int> v{5, 2, 9, 1, 7, 3};
    std::sort(v.begin(), v.end());                          // O(n log n)
    bool found = std::binary_search(v.begin(), v.end(), 7); // O(log n)
    int smallest = *std::min_element(v.begin(), v.end());    // O(n)
    std::nth_element(v.begin(), v.begin() + 2, v.end());    // O(n) average
    int thirdSmallest = v[2];
    std::reverse(v.begin(), v.end());                       // O(n)
    std::cout << found << ' ' << smallest << ' ' << thirdSmallest << ' ' << v.front() << '\\n';
    return 0;
}`,
    mistakes: [
      'Using an O(n²) sort for large inputs when `std::sort` is available.',
      'Calling `nth_element` and expecting the whole range to be sorted: only the nth position is guaranteed.',
      'Assuming `std::sort` is stable; equal elements can change order.',
    ],
    useCases: ['Estimating whether a solution fits the time limit', 'Picking the right STL algorithm', 'Comparing sorting and selection strategies'],
    tags: ['complexity', 'sort', 'binary search', 'heap', 'graph', 'dijkstra', 'cheat sheet'],
  },

  /* ------------------------------ Patterns ------------------------------ */
  {
    id: 'ref-two-pointers',
    title: 'Two pointers',
    category: 'Patterns',
    summary: 'Use two indices that move through the data, usually from opposite ends (sorted pair sum, palindrome check, container with most water, deduplication) or in the same direction at different speeds (remove in place, merge, fast/slow cycle detection). It replaces a nested O(n²) loop with an O(n) scan, usually with O(1) extra space.',
    syntax: `int left = 0, right = n - 1;
while (left < right) {
    // decide which pointer to move based on a[left], a[right]
}`,
    code: `#include <iostream>
#include <vector>

// Sorted array: does any pair sum to target? O(n) time, O(1) space.
bool hasPairWithSum(const std::vector<int>& a, int target) {
    int left = 0;
    int right = static_cast<int>(a.size()) - 1;
    while (left < right) {
        int sum = a[left] + a[right];
        if (sum == target) return true;
        if (sum < target) {
            ++left;   // need a larger value
        } else {
            --right;  // need a smaller value
        }
    }
    return false;
}

int main() {
    std::vector<int> a{1, 3, 4, 7, 11};
    std::cout << hasPairWithSum(a, 10) << ' ' << hasPairWithSum(a, 9) << ' '
              << hasPairWithSum(a, 100) << '\\n';
    return 0;
}`,
    mistakes: [
      'Using the opposite-ends variant on unsorted data (sort first, or use a hash map).',
      'Moving both pointers on the same iteration and skipping a valid pair.',
      'Using `left <= right` when the two indices must be distinct (`left < right`).',
    ],
    useCases: ['Pair and triplet sums in sorted arrays', 'Palindrome and reversal checks', 'In-place removal, deduplication and merging'],
    tags: ['two pointers', 'sorted', 'pair sum', 'palindrome', 'in place', 'o(n)'],
  },
  {
    id: 'ref-sliding-window',
    title: 'Sliding window',
    category: 'Patterns',
    summary: 'Maintain a window `[left, right]` as `right` sweeps forward, and move `left` to keep the window valid. Fixed-size windows compute each window from the previous one in O(1); variable-size windows find the longest or shortest subarray/substring that satisfies a condition. Works best when validity is monotone as the window grows (counts, sums of non-negative numbers, all-distinct constraints).',
    syntax: `int left = 0, best = 0;
for (int right = 0; right < n; ++right) {
    add(a[right]);
    while (!valid()) { remove(a[left++]); }
    best = std::max(best, right - left + 1);
}`,
    code: `#include <algorithm>
#include <iostream>
#include <string>
#include <unordered_map>

int longestUniqueSubstring(const std::string& s) {
    std::unordered_map<char, int> lastSeen;
    int left = 0, best = 0;
    for (int right = 0; right < static_cast<int>(s.size()); ++right) {
        auto it = lastSeen.find(s[right]);
        if (it != lastSeen.end() && it->second >= left) {
            left = it->second + 1;          // jump past the duplicate
        }
        lastSeen[s[right]] = right;
        best = std::max(best, right - left + 1);
    }
    return best;
}

int main() {
    std::cout << longestUniqueSubstring("abcabcbb") << ' '
              << longestUniqueSubstring("bbbbb") << ' '
              << longestUniqueSubstring("") << '\\n';
    return 0;
}`,
    mistakes: [
      'Using a sliding window when the constraint is not monotone (subarray sum with negative numbers → use prefix sums).',
      'Removing elements one by one when jumping `left` directly is enough (still O(n), but more code).',
      'Forgetting to shrink the window before updating the answer.',
    ],
    useCases: ['Longest substring without repeats', 'Smallest subarray with sum at least k (positive numbers)', 'Maximum sum of any k consecutive elements'],
    tags: ['sliding window', 'substring', 'subarray', 'two pointers', 'window'],
  },
  {
    id: 'ref-prefix-sums',
    title: 'Prefix sums',
    category: 'Patterns',
    summary: 'Build `prefix[0] = 0`, `prefix[i + 1] = prefix[i] + a[i]` in O(n); then the sum of `a[l..r)` is `prefix[r] - prefix[l]` in O(1). For counting subarrays with sum k (including negative numbers), scan once with a hash map of prefix counts: a subarray ending here sums to k when an earlier prefix equals `running - k`. Use `long long` when sums can be large.',
    syntax: `prefix[0] = 0;
for (int i = 0; i < n; ++i) prefix[i + 1] = prefix[i] + a[i];
sum(l, r) = prefix[r] - prefix[l];   // [l, r)

// Count subarrays summing to k:
counts = {0: 1}; answer += counts[running - k]; ++counts[running];`,
    code: `#include <iostream>
#include <unordered_map>
#include <vector>

int subarraysWithSum(const std::vector<int>& a, int k) {
    std::unordered_map<long long, int> prefixCount{{0, 1}};
    long long running = 0;
    int answer = 0;
    for (int x : a) {
        running += x;
        auto it = prefixCount.find(running - k);
        if (it != prefixCount.end()) answer += it->second;
        ++prefixCount[running];
    }
    return answer;
}

int main() {
    std::vector<int> a{1, 2, 3, -2, 2};
    std::cout << subarraysWithSum(a, 4) << ' ' << subarraysWithSum(a, 7) << '\\n';
    return 0;
}`,
    mistakes: [
      'Forgetting the initial `0 → 1` entry, which loses subarrays that start at index 0.',
      'Using an `int` prefix array when sums can exceed about 2 billion.',
      'Using a sliding window for subarray sums with negative numbers.',
    ],
    useCases: ['Range-sum queries with no updates', 'Counting subarrays with a target sum or divisibility property', 'Difference arrays for range additions (the dual technique)'],
    tags: ['prefix sum', 'range sum', 'subarray', 'hash map', 'running sum'],
  },
  {
    id: 'ref-binary-search-template',
    title: 'Binary search template',
    category: 'Patterns',
    summary: 'This half-open template (`lo` inclusive, `hi` exclusive) is hard to get wrong: the loop runs while `lo < hi`, `mid` never equals `hi`, and the answer is `lo` when the loop ends. Use it for `lower_bound`-style searches. For "binary search on the answer", `lo` and `hi` are answer values and the condition `feasible(mid)` replaces `a[mid] < target`.',
    syntax: `int lo = 0, hi = n;            // [lo, hi)
while (lo < hi) {
    int mid = lo + (hi - lo) / 2;
    if (predicate(mid)) hi = mid;  // answer is at mid or left of it
    else lo = mid + 1;
}
return lo;`,
    code: `#include <iostream>
#include <vector>

// First index in a sorted array where a[i] >= target (a.size() if none).
int lowerBound(const std::vector<int>& a, int target) {
    int lo = 0;
    int hi = static_cast<int>(a.size());     // half-open range [lo, hi)
    while (lo < hi) {
        int mid = lo + (hi - lo) / 2;
        if (a[mid] < target) {
            lo = mid + 1;
        } else {
            hi = mid;
        }
    }
    return lo;
}

int main() {
    std::vector<int> a{1, 2, 2, 2, 5, 8};
    std::cout << lowerBound(a, 2) << ' ' << lowerBound(a, 3) << ' ' << lowerBound(a, 9) << '\\n';
    return 0;
}`,
    mistakes: [
      'Mixing inclusive and exclusive bounds, which causes off-by-one results or infinite loops.',
      '`hi = mid` where `mid` can equal `lo`, causing an infinite loop; only use `hi = mid` when `mid` is strictly less than `hi` on failure paths.',
      'Using `(lo + hi) / 2` when the range can exceed `INT_MAX`; use `lo + (hi - lo) / 2`.',
    ],
    useCases: ['First/last position of a value in a sorted array', 'Minimise a capacity or speed with a monotone feasibility check', 'Searching rotated or nearly sorted arrays with a modified predicate'],
    tags: ['binary search', 'lower bound', 'template', 'answer', 'monotone', 'off-by-one'],
  },
  {
    id: 'ref-bfs',
    title: 'Breadth-first search (BFS)',
    category: 'Patterns',
    summary: 'BFS explores a graph level by level with a queue: push the start node, then repeatedly pop a node and push its unvisited neighbours. The first time you reach a node is via a shortest path in an unweighted graph, so BFS gives shortest distances. Track visited nodes with a `dist` array or a `visited` grid. Complexity: O(V + E) time and O(V) space.',
    syntax: `queue<int> q;  dist[start] = 0;  q.push(start);
while (!q.empty()) {
    int u = q.front(); q.pop();
    for (int v : adj[u])
        if (dist[v] == -1) { dist[v] = dist[u] + 1; q.push(v); }
}`,
    code: `#include <iostream>
#include <queue>
#include <vector>

int main() {
    const int n = 6;
    std::vector<std::vector<int>> adj(n);
    auto addEdge = [&](int u, int v) { adj[u].push_back(v); adj[v].push_back(u); };
    addEdge(0, 1); addEdge(0, 2); addEdge(1, 3); addEdge(2, 4); addEdge(4, 5);

    std::vector<int> dist(n, -1);
    std::queue<int> q;
    dist[0] = 0;
    q.push(0);
    while (!q.empty()) {
        int u = q.front();
        q.pop();
        for (int v : adj[u]) {
            if (dist[v] != -1) continue;   // already visited
            dist[v] = dist[u] + 1;
            q.push(v);
        }
    }
    for (int d : dist) std::cout << d << ' ';
    std::cout << '\\n';
    return 0;
}`,
    mistakes: [
      'Marking a node visited only when it is popped instead of when it is pushed, which adds duplicates to the queue.',
      'Forgetting to check grid bounds before accessing neighbours in a 2D BFS.',
      'Using BFS with weighted edges; use Dijkstra with a priority queue instead.',
    ],
    useCases: ['Shortest path in unweighted graphs and grids', 'Level-order traversal of trees', 'Multi-source spread problems (rotting oranges, flood fill distance)'],
    tags: ['bfs', 'breadth first', 'queue', 'shortest path', 'graph', 'grid', 'level order'],
  },
  {
    id: 'ref-dfs',
    title: 'Depth-first search (DFS)',
    category: 'Patterns',
    summary: 'DFS explores as far as possible along each branch before backtracking, using recursion or an explicit stack. Use it for connectivity, components, cycle detection, topological sorting and backtracking. Always mark nodes visited before recursing; on large graphs use an explicit stack because recursion depth can exceed the call stack limit. Complexity: O(V + E) time and O(V) space.',
    syntax: `void dfs(int u) {
    visited[u] = true;
    for (int v : adj[u])
        if (!visited[v]) dfs(v);
}`,
    code: `#include <algorithm>
#include <iostream>
#include <vector>

void dfs(int u, const std::vector<std::vector<int>>& adj, std::vector<bool>& visited) {
    visited[u] = true;
    std::cout << u << ' ';
    for (int v : adj[u]) {
        if (!visited[v]) dfs(v, adj, visited);
    }
}

int main() {
    const int n = 6;
    std::vector<std::vector<int>> adj(n);
    auto addEdge = [&](int u, int v) { adj[u].push_back(v); adj[v].push_back(u); };
    addEdge(0, 1); addEdge(0, 2); addEdge(1, 3); addEdge(2, 4); addEdge(4, 5);

    std::vector<bool> visited(n, false);
    dfs(0, adj, visited);
    std::cout << '\\n';

    int components = 0;
    std::fill(visited.begin(), visited.end(), false);
    adj.push_back({});
    visited.push_back(false);
    for (int u = 0; u <= n; ++u) {
        if (!visited[u]) {
            ++components;
            dfs(u, adj, visited);
        }
    }
    std::cout << "components: " << components << '\\n';
    return 0;
}`,
    mistakes: [
      'Forgetting to mark the start node visited, which causes infinite recursion on undirected graphs.',
      'Deep recursion on a path-like graph of 100,000+ nodes → stack overflow; use an iterative stack.',
      'Using plain DFS for shortest paths in unweighted graphs; use BFS.',
    ],
    useCases: ['Counting connected components', 'Cycle detection and topological sort', 'Backtracking search (permutations, subsets, mazes)'],
    tags: ['dfs', 'depth first', 'recursion', 'stack', 'components', 'graph', 'backtracking'],
  },
  {
    id: 'ref-dp-basics',
    title: 'Dynamic programming basics',
    category: 'Patterns',
    summary: 'Dynamic programming solves problems with overlapping subproblems and optimal substructure by storing each subproblem answer once. Steps: define the state, write the recurrence, set base cases, choose the order (bottom-up table or top-down memoised recursion), and read the answer. Complexity = number of states × work per state. Coin change shown here is O(amount × coins) time and O(amount) space.',
    syntax: `dp[0] = base;
for (state in increasing order)
    dp[state] = best over transitions (dp[prev] + cost);
answer = dp[target];`,
    code: `#include <algorithm>
#include <iostream>
#include <vector>

// Minimum number of coins to make amount, or -1 if impossible.
int coinChange(const std::vector<int>& coins, int amount) {
    const int INF = amount + 1;
    std::vector<int> dp(static_cast<std::size_t>(amount + 1), INF);
    dp[0] = 0;                                        // base case
    for (int x = 1; x <= amount; ++x) {
        for (int coin : coins) {
            if (coin <= x) dp[x] = std::min(dp[x], dp[x - coin] + 1);  // recurrence
        }
    }
    return dp[amount] == INF ? -1 : dp[amount];
}

int main() {
    std::cout << coinChange({1, 2, 5}, 11) << ' '
              << coinChange({2}, 3) << ' '
              << coinChange({1, 2, 5}, 0) << '\\n';
    return 0;
}`,
    mistakes: [
      'Choosing an unreachable "infinity" that overflows when you add 1 to it; use `amount + 1` or a large `const` value.',
      'Looping over coins in the wrong order for 0/1 vs unbounded problems (combinations double-count).',
      'Trying to apply the DP directly without a correct base row/column; write small cases on paper first.',
    ],
    useCases: ['Coin change, knapsack and ways-to-climb problems', 'Longest common subsequence, edit distance (2D states)', 'Optimisation problems where greedy fails'],
    tags: ['dynamic programming', 'dp', 'memoisation', 'tabulation', 'coin change', 'recurrence'],
  },
];
