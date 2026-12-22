import type { Lesson } from '../../types';

/**
 * Module 6: Object-Oriented Programming.
 * Prerequisites: Modules 1–5 (functions, references, arrays, vectors, pointers, RAII, smart pointers).
 */
export const module6Lessons: Lesson[] = [
  /* ================================================================== */
  /* 6.1 Classes and encapsulation                                      */
  /* ================================================================== */
  {
    id: 'm6-classes',
    moduleId: 'm6',
    title: 'Classes and encapsulation',
    subtitle: 'Bundle data with the functions that protect it.',
    estimatedMinutes: 22,
    xp: 100,
    objectives: [
      'Define a class with private data and public member functions',
      'Explain what an invariant is and how encapsulation protects it',
      'Mark read-only member functions const and explain why',
      'Predict when an object is copied and when it is shared by reference',
    ],
    concepts: ['classes'],
    steps: [
      {
        id: 'm6-classes-hook',
        kind: 'hook',
        title: 'A bag of loose variables',
        body: 'You track a bank account with three separate variables: a balance, an owner name and a count of withdrawals. Every function that needs them takes all three as parameters.\n\nNow a second account arrives. You add three more variables and more functions, or you write functions that take six parameters. Then someone withdraws more than the balance, and nothing stops them because the balance is just an `int` anyone can change.',
        question: 'What if the data and the code that protects it lived together under one name?',
      },
      {
        id: 'm6-classes-concept-1',
        kind: 'concept',
        title: 'A class is a type you design',
        body: 'A **class** is a user-defined type. It bundles member variables (the data each object holds) with member functions (the operations on that data). Each object created from the class is an **instance** with its own copy of the member variables.\n\nAccess is controlled by labels. `public` members are visible to all code. `private` members are visible only to the class’s own member functions. In a `class`, members are private by default. In a `struct`, they are public by default. Use `struct` for plain data with no rules, and `class` when there is a rule to protect.',
        code: `class Rectangle {
public:
    Rectangle(int width, int height) : width_(width), height_(height) {}

    int area() const { return width_ * height_; }

private:
    int width_;
    int height_;
};`,
        caption: '`width_` and `height_` are private. Only member functions of `Rectangle` can change them.',
        callout: {
          tone: 'tip',
          title: 'const member functions',
          body: 'A member function marked `const` promises not to modify the object. Mark every function that only reads. Then it can be called on a `const` object and on a `const&` parameter.',
        },
      },
      {
        id: 'm6-classes-concept-2',
        kind: 'concept',
        title: 'Encapsulation protects an invariant',
        body: 'A class is most useful when it keeps a rule that must always stay true. That rule is its **invariant**. A bank account must never have a negative balance. A rectangle must never have a negative width.\n\nIf the data were public, every caller could break the rule. Make the data private and expose member functions that check the rule: `deposit` refuses negative amounts, `withdraw` refuses to go below zero. Callers can read the balance, but they cannot bypass the check.',
        code: `#include <iostream>

class BankAccount {
public:
    explicit BankAccount(int balance) : balance_(balance < 0 ? 0 : balance) {}

    void deposit(int amount) {
        if (amount > 0) {
            balance_ += amount;
        }
    }

    bool withdraw(int amount) {
        if (amount <= 0 || amount > balance_) {
            return false;          // invariant kept: balance_ stays >= 0
        }
        balance_ -= amount;
        return true;
    }

    int balance() const { return balance_; }

private:
    int balance_;
};`,
        caption: 'Every change to `balance_` goes through a function that checks the invariant.',
      },
      {
        id: 'm6-classes-concept-3',
        kind: 'concept',
        title: 'Objects are values: copies and references',
        body: 'A class is a type, so objects follow the same rules as `int`. Assignment `b = a` copies every member. Passing an object by value makes a copy, so changes inside the function do not reach the caller. Passing by reference shares the caller’s object, so changes do reach the caller.\n\nPass small objects by value, pass an object you want to modify by reference (`BankAccount&`), and pass an object you only read as `const` reference (`const BankAccount&`) to avoid a copy.',
        code: `void addFee(BankAccount account) {     // copy: caller is unchanged
    account.withdraw(5);
}

void addFeeTo(BankAccount& account) {   // reference: caller changes
    account.withdraw(5);
}`,
        caption: 'The type in the parameter list decides whether the caller sees the change.',
      },
      {
        id: 'm6-classes-demo-1',
        kind: 'demo',
        title: 'Value, reference or const reference',
        body: 'Try the three parameter modes on the vector. A class object behaves in the same way: by value works on a copy, by reference works on the caller’s object.',
        demo: { widget: 'passBy', fn: 'append' },
      },
      {
        id: 'm6-classes-predict-1',
        kind: 'predict',
        title: 'Predict the output',
        prompt: 'What does this program print?',
        code: `#include <iostream>

class Rectangle {
public:
    Rectangle(int w, int h) : w_(w), h_(h) {}
    int area() const { return w_ * h_; }
    void grow(int by) {
        w_ += by;
        h_ += by;
    }

private:
    int w_;
    int h_;
};

int main() {
    Rectangle r(2, 3);
    r.grow(1);
    std::cout << r.area() << '\\n';
    return 0;
}`,
        options: ['12', '6', '9', '8'],
        correctIndex: 0,
        explanation: '`r` starts as 2 by 3. `grow(1)` adds 1 to both sides, so the rectangle becomes 3 by 4. `area()` returns `3 * 4 = 12`.',
        optionFeedback: {
          1: 'You computed the area before `grow(1)` ran. `grow` changes the object in place, and `area()` is called after it.',
          2: 'You added 1 to only one side: `3 * 3 = 9`. Both `w_` and `h_` grow.',
          3: 'You added 1 to each side but then added 1 to the area: `6 + 2 = 8`. The area is recomputed from the new sides, `3 * 4`.',
        },
      },
      {
        id: 'm6-classes-guided-1',
        kind: 'guided',
        title: 'Guided practice: a Rectangle class',
        prompt: 'Complete the `Rectangle` class. The constructor and the private members are already written.\n\nImplement:\n\n- `area()`: returns `width * height`.\n- `perimeter()`: returns `2 * (width + height)`.\n\nBoth functions must be `const`. Do not change `main`.',
        starterCode: `#include <iostream>

class Rectangle {
public:
    Rectangle(int width, int height) : width_(width), height_(height) {}

    // TODO: return width_ * height_.
    int area() const {
        return 0;
    }

    // TODO: return 2 * (width_ + height_).
    int perimeter() const {
        return 0;
    }

private:
    int width_;
    int height_;
};

int main() {
    int w = 0;
    int h = 0;
    std::cin >> w >> h;
    Rectangle r(w, h);
    std::cout << r.area() << ' ' << r.perimeter() << '\\n';
    return 0;
}`,
        solution: `#include <iostream>

class Rectangle {
public:
    Rectangle(int width, int height) : width_(width), height_(height) {}

    int area() const {
        return width_ * height_;
    }

    int perimeter() const {
        return 2 * (width_ + height_);
    }

private:
    int width_;
    int height_;
};

int main() {
    int w = 0;
    int h = 0;
    std::cin >> w >> h;
    Rectangle r(w, h);
    std::cout << r.area() << ' ' << r.perimeter() << '\\n';
    return 0;
}`,
        hints: [
          'A member function can use the member variables directly by name, because they belong to the object it was called on.',
          'Inside `area()`, `width_` and `height_` are already in scope. `perimeter()` adds them and doubles the sum.',
          '1. `area()` returns `width_ * height_`. 2. `perimeter()` returns `2 * (width_ + height_)`. 3. Keep `const` on both signatures.',
          '```\nint area() const { return width_ * height_; }\nint perimeter() const { return 2 * (width_ + height_); }\n```',
        ],
        explanation: 'A member function works on the object it belongs to, so it can read `width_` and `height_` without parameters. Marking both functions `const` tells the compiler, and the reader, that they do not change the rectangle.\n\nA common mistake is writing `2 * width_ + height_` for the perimeter. That doubles only one side. Use parentheses: `2 * (width_ + height_)`.',
        tests: [
          { id: 't1', name: 'Example', input: '3 4\n', expectedOutput: '12 14' },
          { id: 't2', name: 'Square', input: '5 5\n', expectedOutput: '25 20' },
          { id: 't3', name: 'Thin rectangle', input: '1 10\n', expectedOutput: '10 22', hidden: true },
          { id: 't4', name: 'Large rectangle', input: '100 250\n', expectedOutput: '25000 700', hidden: true },
        ],
        xp: 20,
      },
      {
        id: 'm6-classes-challenge-1',
        kind: 'challenge',
        title: 'Challenge: a BankAccount with an invariant',
        prompt: 'Read an opening balance and a list of operations. Process them with a `BankAccount` class that never lets the balance go below zero.\n\n**Input**\n\n- Line 1: an integer `balance` (may be negative; the account starts at `0` in that case).\n- Line 2: an integer `n`, the number of operations.\n- Next `n` lines: `D amount` (deposit) or `W amount` (withdraw), where `amount` is an integer.\n\n**Rules**\n\n- `D amount` adds `amount` when `amount > 0`; otherwise it changes nothing.\n- `W amount` removes `amount` only when `0 < amount <= balance`; otherwise it changes nothing.\n- After **every** operation, print the balance on its own line. If a withdrawal is refused, print `insufficient` on its own line instead.\n\nKeep `balance_` private and change it only through member functions.',
        starterCode: `#include <iostream>
#include <string>

class BankAccount {
public:
    explicit BankAccount(int balance) : balance_(balance) {}

    void deposit(int amount) {
        // TODO: add amount only when it is positive.
        (void)amount;
    }

    bool withdraw(int amount) {
        // TODO: return false without changing the balance when the
        // withdrawal is not allowed. Otherwise subtract and return true.
        (void)amount;
        return true;
    }

    int balance() const { return balance_; }

private:
    int balance_;
};

int main() {
    int opening = 0;
    int n = 0;
    std::cin >> opening >> n;
    BankAccount account(opening);
    for (int i = 0; i < n; ++i) {
        char op = ' ';
        int amount = 0;
        std::cin >> op >> amount;
        if (op == 'D') {
            account.deposit(amount);
            std::cout << account.balance() << '\\n';
        } else {
            if (account.withdraw(amount)) {
                std::cout << account.balance() << '\\n';
            } else {
                std::cout << "insufficient\\n";
            }
        }
    }
    return 0;
}`,
        solution: `#include <iostream>
#include <string>

class BankAccount {
public:
    explicit BankAccount(int balance) : balance_(balance < 0 ? 0 : balance) {}

    void deposit(int amount) {
        if (amount > 0) {
            balance_ += amount;
        }
    }

    bool withdraw(int amount) {
        if (amount <= 0 || amount > balance_) {
            return false;
        }
        balance_ -= amount;
        return true;
    }

    int balance() const { return balance_; }

private:
    int balance_;
};

int main() {
    int opening = 0;
    int n = 0;
    std::cin >> opening >> n;
    BankAccount account(opening);
    for (int i = 0; i < n; ++i) {
        char op = ' ';
        int amount = 0;
        std::cin >> op >> amount;
        if (op == 'D') {
            account.deposit(amount);
            std::cout << account.balance() << '\\n';
        } else {
            if (account.withdraw(amount)) {
                std::cout << account.balance() << '\\n';
            } else {
                std::cout << "insufficient\\n";
            }
        }
    }
    return 0;
}`,
        hints: [
          'Each operation is a chance to break the invariant. Decide the condition for a valid deposit and for a valid withdrawal before writing code.',
          'A deposit is valid when `amount > 0`. A withdrawal is valid when `amount > 0` and `amount <= balance_`. Anything else must leave the balance unchanged.',
          '1. In `deposit`, add only if `amount > 0`. 2. In `withdraw`, return `false` if `amount <= 0 || amount > balance_`. 3. Otherwise subtract, then return `true`. 4. In the constructor, clamp a negative opening balance to `0`.',
          '```\nconstructor(balance): balance_ = max(0, balance)\ndeposit(a):    if a > 0: balance_ += a\nwithdraw(a):   if a <= 0 or a > balance_: return false\n               balance_ -= a; return true\n```',
        ],
        explanation: 'The class keeps one invariant: `balance_ >= 0`. Both member functions enforce it, so no caller can break it by accident. The constructor clamps a negative opening balance, which means an edge case in the input cannot create an invalid object.\n\nBecause `withdraw` returns `bool`, `main` knows whether to print the new balance or `insufficient`. A common mistake is checking `amount < balance_` instead of `amount <= balance_`: withdrawing the full balance is allowed and leaves `0`.',
        tests: [
          {
            id: 't1',
            name: 'Example',
            input: '100 4\nD 50\nW 70\nW 100\nD -5\n',
            expectedOutput: '150\n80\ninsufficient\n80',
          },
          {
            id: 't2',
            name: 'Withdraw everything',
            input: '40 2\nW 40\nW 1\n',
            expectedOutput: '0\ninsufficient',
          },
          {
            id: 't3',
            name: 'Negative opening balance and zero operations',
            hidden: true,
            input: '-50 2\nD 10\nD 0\n',
            expectedOutput: '10\n10',
          },
          {
            id: 't4',
            name: 'Negative amounts are ignored',
            hidden: true,
            input: '10 4\nW -20\nW 0\nD 0\nW 5\n',
            expectedOutput: 'insufficient\ninsufficient\n10\n5',
          },
          {
            id: 't5',
            name: 'Long sequence',
            hidden: true,
            input: '0 6\nD 30\nW 31\nW 30\nD 5\nD 5\nW 10\n',
            expectedOutput: '30\ninsufficient\n0\n5\n10\n0',
          },
        ],
        xp: 40,
      },
      {
        id: 'm6-classes-check-1',
        kind: 'check',
        title: 'Knowledge check',
        questions: [
          {
            id: 'm6-classes-q1',
            question: 'What is an invariant in a class?',
            options: [
              'A rule about the object’s data that must hold before and after every member function call.',
              'A variable that never changes its value.',
              'A member function that is called in every constructor.',
              'The number of objects created from the class.',
            ],
            correctIndex: 0,
            explanation: 'An invariant is a condition that is always true for every valid object, such as “balance is never negative”. Encapsulation lets the class enforce it in every member function.',
            optionFeedback: {
              1: 'A `const` variable is one kind of fixed value, but an invariant is a rule about the relationship between members, such as “balance >= 0”.',
              2: 'A constructor sets up the object, but the invariant must also hold after every later member function call.',
              3: 'An invariant has nothing to do with how many objects exist. It is a rule about the state of each object.',
            },
          },
          {
            id: 'm6-classes-q2',
            question: 'You call `account.withdraw(10)` inside a function `void fee(BankAccount account)`. What happens to the caller’s account?',
            options: [
              'Nothing: `account` is a copy, so only the copy changes.',
              'It loses 10, because member functions always change the original object.',
              'The program does not compile, because `withdraw` is not allowed on a copy.',
              'It loses 10 only if `withdraw` is marked `const`.',
            ],
            correctIndex: 0,
            explanation: 'The parameter type is `BankAccount`, not `BankAccount&`. The argument is copied, and `withdraw` runs on the copy. The caller’s object is unchanged.',
            optionFeedback: {
              1: 'A member function changes the object it is called on. Here that object is the local copy, not the caller’s account.',
              2: 'The code compiles. `withdraw` is a member function, and a copy is a fully valid object of the class.',
              3: 'A `const` member function cannot change the object at all. The copy happens because of the parameter type, not `const`.',
            },
          },
          {
            id: 'm6-classes-q3',
            question: 'Why mark `int area() const` as `const`?',
            options: [
              'It promises not to change the object, so it can be called on `const` objects and `const&` parameters.',
              'It makes the function run faster at run time.',
              'It lets the function change the private members of the class.',
              'It is required for every member function in a class.',
            ],
            correctIndex: 0,
            explanation: 'A `const` member function cannot modify member variables. That lets callers mark objects and parameters `const` and still call it.',
            optionFeedback: {
              1: '`const` is a compile-time promise. It has no direct effect on speed.',
              2: 'It is the opposite: a `const` member function cannot modify member variables.',
              3: 'Only functions that read need to be `const`. Functions that change the object must stay non-const.',
            },
          },
        ],
      },
    ],
  },

  /* ================================================================== */
  /* 6.2 Constructors and destructors                                   */
  /* ================================================================== */
  {
    id: 'm6-constructors',
    moduleId: 'm6',
    title: 'Constructors and destructors',
    subtitle: 'Code that runs when an object starts, and when it ends.',
    estimatedMinutes: 22,
    xp: 100,
    objectives: [
      'Initialise members with a member initializer list',
      'Explain when constructors and destructors run, and in what order',
      'Use a destructor to release a resource deterministically',
      'Apply the idea of RAII: acquire in the constructor, release in the destructor',
    ],
    concepts: ['constructors'],
    steps: [
      {
        id: 'm6-constructors-hook',
        kind: 'hook',
        title: 'Who cleans up?',
        body: 'A class opens a file, or allocates a buffer, when it is created. Someone must close the file or free the buffer when the object is no longer needed.\n\nIf you rely on the caller to remember, someone will forget, return early, or let an exception skip the call. What if the object itself ran the cleanup code automatically at the end of its life?',
        question: 'What code would you want to run at the moment an object is created and at the moment it is destroyed?',
      },
      {
        id: 'm6-constructors-concept-1',
        kind: 'concept',
        title: 'A constructor initialises an object',
        body: 'A **constructor** has the same name as the class and no return type. The compiler calls it when an object is created. A class can have several constructors with different parameter lists, including a **default constructor** that takes no arguments.\n\nThe part after the colon is the **member initializer list**: `: width_(w), height_(h)`. It initialises each member directly, in the order the members are declared. Prefer it to assigning inside the body: it is required for `const` members and references, and it avoids a default-initialise-then-assign step.',
        code: `class Point {
public:
    Point() : x_(0), y_(0) {}                 // default constructor
    Point(int x, int y) : x_(x), y_(y) {}     // two-argument constructor

private:
    int x_;
    int y_;
};

int main() {
    Point origin;       // (0, 0)
    Point p(3, 4);      // (3, 4)
    return 0;
}`,
        caption: 'Members are initialised in declaration order: `x_` first, then `y_`.',
        callout: {
          tone: 'tip',
          title: 'explicit',
          body: 'Mark a one-argument constructor `explicit` when you do not want the compiler to convert another type into your class by accident: `explicit Point(int x)`.',
        },
      },
      {
        id: 'm6-constructors-concept-2',
        kind: 'concept',
        title: 'A destructor runs when the object ends',
        body: 'A **destructor** has the form `~ClassName()`. It takes no arguments and has no return type. The compiler calls it automatically when the object is destroyed: for a local variable, at the end of its block. A destructor is the place to release a resource the object owns.\n\nLocal objects are destroyed in the reverse of the order they were created. That order matters: an object can rely on anything created before it for as long as it lives.',
        code: `#include <iostream>

class Tracer {
public:
    explicit Tracer(const char* name) : name_(name) {
        std::cout << "make " << name_ << '\\n';
    }
    ~Tracer() {
        std::cout << "drop " << name_ << '\\n';
    }
private:
    const char* name_;
};

int main() {
    Tracer a("A");
    {
        Tracer b("B");
    }                       // b ends here
    Tracer c("C");
    return 0;               // c ends, then a
}`,
        caption: 'The output is: make A, make B, drop B, make C, drop C, drop A.',
      },
      {
        id: 'm6-constructors-concept-3',
        kind: 'concept',
        title: 'RAII: tie a resource to an object’s lifetime',
        body: '**RAII** means “resource acquisition is initialisation”. Acquire the resource in the constructor. Release it in the destructor. Because C++ destroys local objects automatically on every exit path, the resource is always released, even when a function returns early.\n\n`std::vector`, `std::string` and `std::unique_ptr` all use this pattern. That is why you never write `delete` by hand for them, and why Module 5 introduced smart pointers as the standard way to own heap memory.',
        code: `class IntBuffer {
public:
    explicit IntBuffer(int n) : data_(new int[n]), size_(n) {}  // acquire
    ~IntBuffer() { delete[] data_; }                            // release

private:
    int* data_;
    int size_;
};

void work() {
    IntBuffer buffer(1000);
    if (/* something is wrong */ false) {
        return;               // ~IntBuffer still runs: no leak
    }
}`,
        caption: 'The destructor runs on every way out of `work()`.',
      },
      {
        id: 'm6-constructors-demo-1',
        kind: 'demo',
        title: 'Watch objects live and die with their scope',
        body: 'Step through the memory explorer. Watch a local object appear on the stack when its block starts and disappear when the block ends.',
        demo: { widget: 'memory', scenario: 'basic' },
      },
      {
        id: 'm6-constructors-predict-1',
        kind: 'predict',
        title: 'Predict the output',
        prompt: 'What does this program print?',
        code: `#include <iostream>

class Tracker {
public:
    explicit Tracker(int id) : id_(id) {
        std::cout << "open " << id_ << '\\n';
    }
    ~Tracker() {
        std::cout << "close " << id_ << '\\n';
    }
private:
    int id_;
};

int main() {
    Tracker first(1);
    {
        Tracker second(2);
        Tracker third(3);
    }
    Tracker fourth(4);
    return 0;
}`,
        options: [
          'open 1, open 2, open 3, close 3, close 2, open 4, close 4, close 1',
          'open 1, open 2, open 3, close 2, close 3, open 4, close 4, close 1',
          'open 1, open 2, open 3, close 3, close 2, open 4, close 1, close 4',
          'open 1, open 2, open 3, close 1, close 2, close 3, open 4, close 4',
        ],
        correctIndex: 0,
        explanation: 'Objects are destroyed in reverse order of creation within their block: `third` then `second` when the inner block ends. `first` lives until the end of `main`, so it closes after `fourth`.',
        optionFeedback: {
          1: 'That uses creation order for the inner block. Destruction reverses the order: the last object created is destroyed first.',
          2: 'You closed `first` before `fourth`. `first` was created before the inner block, so it is destroyed last, after `fourth`.',
          3: 'That destroys `first`, `second` and `third` at the end of the inner block. `first` is declared outside the block, so it lives until the end of `main`.',
        },
      },
      {
        id: 'm6-constructors-guided-1',
        kind: 'guided',
        title: 'Guided practice: scope log',
        prompt: 'Complete the `ScopeLog` class. It must print `enter <id>` in the constructor and `leave <id>` in the destructor.\n\nThe given `main` reads two numbers, `x` and `y`, creates one log at the outer scope and one inside a block. Do not change `main`.',
        starterCode: `#include <iostream>

class ScopeLog {
public:
    // TODO: store id and print "enter <id>" on its own line.
    explicit ScopeLog(int id) : id_(id) {
    }

    // TODO: print "leave <id>" on its own line.
    ~ScopeLog() {
    }

private:
    int id_;
};

int main() {
    int x = 0;
    int y = 0;
    std::cin >> x >> y;
    ScopeLog outer(x);
    {
        ScopeLog inner(y);
    }
    return 0;
}`,
        solution: `#include <iostream>

class ScopeLog {
public:
    explicit ScopeLog(int id) : id_(id) {
        std::cout << "enter " << id_ << '\\n';
    }

    ~ScopeLog() {
        std::cout << "leave " << id_ << '\\n';
    }

private:
    int id_;
};

int main() {
    int x = 0;
    int y = 0;
    std::cin >> x >> y;
    ScopeLog outer(x);
    {
        ScopeLog inner(y);
    }
    return 0;
}`,
        hints: [
          'The constructor body runs when the object is created. The destructor body runs when the object’s block ends.',
          'Both functions print a word and `id_`. The inner object is created after `outer` and destroyed before it.',
          '1. In the constructor body, print `enter ` then `id_` then a newline. 2. In the destructor body, print `leave ` then `id_` then a newline.',
          '```\nScopeLog(id):  cout << "enter " << id_ << \'\\n\';\n~ScopeLog():   cout << "leave " << id_ << \'\\n\';\n```',
        ],
        explanation: 'The inner object is destroyed at its closing brace, so its `leave` line comes first. The outer object is destroyed when `main` ends, so its `leave` line comes last.\n\nYou do not call the destructor yourself. A common mistake is writing `outer.~ScopeLog();` in `main`. That destroys the object early, and the automatic destruction at the end of the block destroys it a second time.',
        tests: [
          { id: 't1', name: 'Example', input: '1 2\n', expectedOutput: 'enter 1\nenter 2\nleave 2\nleave 1' },
          { id: 't2', name: 'Another pair', input: '7 3\n', expectedOutput: 'enter 7\nenter 3\nleave 3\nleave 7' },
          { id: 't3', name: 'Equal ids', input: '5 5\n', expectedOutput: 'enter 5\nenter 5\nleave 5\nleave 5', hidden: true },
        ],
        xp: 20,
      },
      {
        id: 'm6-constructors-challenge-1',
        kind: 'challenge',
        title: 'Challenge: a Score class with an invariant',
        prompt: 'Read a list of scores and keep them valid with a `Score` class. A score must always be between `0` and `100` inclusive.\n\n**Input**\n\n- Line 1: an integer `n`.\n- Line 2: `n` space-separated integers.\n\n**Rules**\n\n- The `Score` constructor takes one integer and clamps it: values below `0` become `0`, values above `100` become `100`.\n- `value()` returns the stored score.\n- `main` creates a `Score` for every input value and computes the sum of the clamped values.\n\n**Output**: one line with the sum of the clamped scores.',
        starterCode: `#include <iostream>
#include <vector>

class Score {
public:
    // TODO: clamp the input to the range [0, 100].
    explicit Score(int value) : value_(value) {
    }

    int value() const { return value_; }

private:
    int value_;
};

int main() {
    int n = 0;
    std::cin >> n;
    long long total = 0;
    for (int i = 0; i < n; ++i) {
        int x = 0;
        std::cin >> x;
        Score score(x);
        total += score.value();
    }
    std::cout << total << '\\n';
    return 0;
}`,
        solution: `#include <iostream>
#include <vector>

class Score {
public:
    explicit Score(int value) : value_(value < 0 ? 0 : (value > 100 ? 100 : value)) {}

    int value() const { return value_; }

private:
    int value_;
};

int main() {
    int n = 0;
    std::cin >> n;
    long long total = 0;
    for (int i = 0; i < n; ++i) {
        int x = 0;
        std::cin >> x;
        Score score(x);
        total += score.value();
    }
    std::cout << total << '\\n';
    return 0;
}`,
        hints: [
          'The constructor is the only place that sets `value_`. Make sure every object leaves it inside the allowed range.',
          'There are three cases: below 0, above 100, and in range. A conditional expression can handle all three in the initializer list.',
          '1. If `value < 0`, store `0`. 2. Else if `value > 100`, store `100`. 3. Else store `value`. Nested ternary or an `if` in the body both work.',
          '```\nvalue_ = value < 0 ? 0 : (value > 100 ? 100 : value)\n```',
        ],
        explanation: 'Clamping in the constructor means every `Score` object is valid from the moment it exists. `main` can then trust `value()` without a second check.\n\nIf you assign in the constructor body instead of the initializer list, the member is first initialised with the raw value and then overwritten. That still works for `int`, but the initializer list is the habit to build: it is required for `const` members.',
        tests: [
          { id: 't1', name: 'Example', input: '4\n50 120 -10 100\n', expectedOutput: '250' },
          { id: 't2', name: 'All valid', input: '3\n0 100 50\n', expectedOutput: '150' },
          { id: 't3', name: 'All too large', input: '3\n101 500 1000\n', expectedOutput: '300', hidden: true },
          { id: 't4', name: 'All negative', input: '3\n-1 -100 -5\n', expectedOutput: '0', hidden: true },
          { id: 't5', name: 'Large n', input: '6\n99 -1 0 101 50 100\n', expectedOutput: '349', hidden: true },
        ],
        xp: 40,
      },
      {
        id: 'm6-constructors-check-1',
        kind: 'check',
        title: 'Knowledge check',
        questions: [
          {
            id: 'm6-constructors-q1',
            question: 'When does the destructor of a local object run?',
            options: [
              'Automatically, when the object goes out of scope or the program ends.',
              'Only when you call it by name, like `object.~Class()`.',
              'Only when `delete` is used, even for local objects.',
              'At the start of the block in which the object is declared.',
            ],
            correctIndex: 0,
            explanation: 'The compiler inserts the destructor call at the end of the object’s scope, on every path out of the block. You never call it by hand for local objects.',
            optionFeedback: {
              1: 'You should not call the destructor of a local object by hand. The object would then be destroyed twice.',
              2: '`delete` frees memory created with `new`. A local object on the stack is destroyed automatically when its scope ends.',
              3: 'A local object is created at its declaration and destroyed at the end of its scope, not at the start of the block.',
            },
          },
          {
            id: 'm6-constructors-q2',
            question: 'What is the member initializer list for?',
            options: [
              'It initialises member variables directly, in declaration order, before the constructor body runs.',
              'It sets default values for all objects of the class.',
              'It is the only place where you can change private members.',
              'It calls all member functions once after construction.',
            ],
            correctIndex: 0,
            explanation: 'The list after the colon initialises each member in declaration order. It is the only way to initialise `const` members and references, and it avoids a separate assignment step.',
            optionFeedback: {
              1: 'Default member initialisers (`int x_ = 0;`) are a different feature. The initializer list belongs to one constructor.',
              2: 'Constructors can change private members in their body too. The initializer list is about how members are initialised, not access.',
              3: 'The initializer list initialises variables. It does not call member functions.',
            },
          },
          {
            id: 'm6-constructors-q3',
            question: 'What does RAII mean in practice?',
            options: [
              'Acquire a resource in a constructor and release it in the destructor.',
              'Never use destructors; release everything manually at the end of the program.',
              'Allocate every object on the heap with `new`.',
              'Free memory only after the program prints its output.',
            ],
            correctIndex: 0,
            explanation: 'RAII ties the resource to the object’s lifetime. When the object is destroyed, the resource is released on every exit path.',
            optionFeedback: {
              1: 'RAII is the opposite of manual release. Automatic destructor calls are what make it reliable.',
              2: 'RAII prefers automatic storage and owning members. Heap allocation is the exception, wrapped in a class or smart pointer.',
              3: 'Resources are released when their owning object is destroyed, which is usually at the end of a block, long before the program ends.',
            },
          },
        ],
      },
    ],
  },

  /* ================================================================== */
  /* 6.3 Inheritance and polymorphism                                   */
  /* ================================================================== */
  {
    id: 'm6-inheritance-and-polymorphism',
    moduleId: 'm6',
    title: 'Inheritance and polymorphism',
    subtitle: 'Share one interface across types, and choose the right behaviour at run time.',
    estimatedMinutes: 25,
    xp: 110,
    objectives: [
      'Derive a class from a base class and explain construction order',
      'Use virtual functions and override for run-time dispatch through a base pointer or reference',
      'Explain object slicing and how a reference avoids it',
      'Write abstract classes with pure virtual functions and virtual destructors',
    ],
    concepts: ['inheritance', 'polymorphism'],
    steps: [
      {
        id: 'm6-inheritance-hook',
        kind: 'hook',
        title: 'A list of different things',
        body: 'A drawing has rectangles, circles and triangles. You want one loop that prints the area of every shape. Without a shared type you keep three separate vectors and three separate loops, and every new shape means editing the loop.\n\nWhat if every shape shared one base type with one `area()` function, and the loop only knew about that type?',
        question: 'How can one function call mean “rectangle area” for one object and “triangle area” for the next?',
      },
      {
        id: 'm6-inheritance-concept-1',
        kind: 'concept',
        title: 'Inheritance models an is-a relationship',
        body: 'Writing `class Rectangle : public Shape` makes `Rectangle` a **derived class** of `Shape` and `Shape` its **base class**. A rectangle *is a* shape: it inherits the base members and can add its own.\n\nWhen a derived object is created, the base part is constructed first, then the derived part. When it is destroyed, the order is reversed. Prefer inheritance only for a real is-a relationship. A car *has an* engine, so a car should contain an engine, not inherit from one.',
        code: `#include <iostream>

class Shape {
public:
    explicit Shape(const char* name) : name_(name) {}
    const char* name() const { return name_; }
protected:
    const char* name_;
};

class Rectangle : public Shape {
public:
    Rectangle(int w, int h) : Shape("rectangle"), w_(w), h_(h) {}
    int area() const { return w_ * h_; }
private:
    int w_;
    int h_;
};`,
        caption: '`protected` members are visible to derived classes but not to other code.',
      },
      {
        id: 'm6-inheritance-concept-2',
        kind: 'concept',
        title: 'Virtual functions choose at run time',
        body: 'A call through a base pointer or reference normally uses the base version of the function. Mark the base function `virtual` and the call is **dispatched dynamically**: the program uses the version that belongs to the object’s real type. Write `override` in the derived class so the compiler checks that you really override a virtual function.\n\nIf you pass a derived object **by value** to a function that takes a base object, only the base part is copied. This is **object slicing**, and the derived behaviour is lost. Use a reference or pointer to keep the real object.',
        code: `class Shape {
public:
    virtual ~Shape() = default;
    virtual double area() const = 0;     // pure virtual: no implementation
};

class Rectangle : public Shape {
public:
    Rectangle(double w, double h) : w_(w), h_(h) {}
    double area() const override { return w_ * h_; }
private:
    double w_;
    double h_;
};

void printArea(const Shape& shape) {     // reference: no slicing
    std::cout << shape.area() << '\\n';  // picks the real type's override
}`,
        caption: 'A reference or pointer to the base class can hold any derived object.',
      },
      {
        id: 'm6-inheritance-concept-3',
        kind: 'concept',
        title: 'Abstract classes and virtual destructors',
        body: 'A **pure virtual** function has no base implementation: `virtual double area() const = 0;`. A class with at least one pure virtual function is **abstract**: you cannot create an object of it, only derive from it. Derived classes must implement every pure virtual function or stay abstract themselves.\n\nA base class that is used polymorphically needs a **virtual destructor**: `virtual ~Shape() = default;`. Without it, deleting a derived object through a base pointer only runs the base destructor, which is undefined behaviour. With it, the whole object is destroyed correctly.',
        code: `class Shape {
public:
    virtual ~Shape() = default;          // safe deletion through Shape*
    virtual double area() const = 0;     // every shape must answer
    virtual const char* label() const { return "shape"; }
};`,
        callout: {
          tone: 'pitfall',
          title: 'Missing override or missing virtual',
          body: 'If the base function is not `virtual`, `override` does not compile. If you forget `override` and your signature differs by `const` or a parameter type, the compiler accepts a new, unrelated function instead of an override. Use `override` every time.',
        },
      },
      {
        id: 'm6-inheritance-demo-1',
        kind: 'demo',
        title: 'References keep the real object',
        body: 'Try passing the vector by value, by reference and by const reference. A derived object passed by value as a base object is sliced: only the base part is copied. A reference keeps the whole object, so virtual calls reach the override.',
        demo: { widget: 'passBy', fn: 'append' },
      },
      {
        id: 'm6-inheritance-predict-1',
        kind: 'predict',
        title: 'Predict the output',
        prompt: 'What does this program print?',
        code: `#include <iostream>

class Base {
public:
    virtual void name() const { std::cout << "Base\\n"; }
};

class Derived : public Base {
public:
    void name() const override { std::cout << "Derived\\n"; }
};

int main() {
    Derived d;
    Base& ref = d;
    Base copy = d;
    ref.name();
    copy.name();
    return 0;
}`,
        options: ['Derived\nBase', 'Base\nBase', 'Derived\nDerived', 'Base\nDerived'],
        correctIndex: 0,
        explanation: '`ref` is a reference bound to `d`, so the virtual call reaches `Derived::name`. `copy` is a separate `Base` object created by slicing the base part of `d`, so `copy.name()` calls `Base::name`.',
        optionFeedback: {
          1: 'You ignored `virtual`. A call through a reference to a base class uses the real object’s type when the function is virtual.',
          2: 'You ignored slicing on `Base copy = d;`. `copy` has type `Base`; the `Derived` part of `d` is not copied, so no override exists on it.',
          3: 'You swapped the two lines. `ref` is the reference that keeps the real object; `copy` is the sliced base object.',
        },
      },
      {
        id: 'm6-inheritance-guided-1',
        kind: 'guided',
        title: 'Guided practice: an abstract Shape',
        prompt: 'The `Shape` base class and `Rectangle` are complete. Complete `Triangle` by implementing `area()`.\n\n`Triangle` takes a base and a height. Its area is `base * height / 2.0`. `main` reads the rectangle’s width and height, then the triangle’s base and height. It stores both shapes through `Shape*` and prints each area with one decimal place. Do not change `main`.',
        starterCode: `#include <iostream>
#include <iomanip>

class Shape {
public:
    virtual ~Shape() = default;
    virtual double area() const = 0;
};

class Rectangle : public Shape {
public:
    Rectangle(double w, double h) : w_(w), h_(h) {}
    double area() const override { return w_ * h_; }
private:
    double w_;
    double h_;
};

class Triangle : public Shape {
public:
    Triangle(double base, double height) : base_(base), height_(height) {}

    // TODO: return base_ * height_ / 2.0
    double area() const override {
        return 0.0;
    }

private:
    double base_;
    double height_;
};

int main() {
    double w = 0.0, h = 0.0, b = 0.0, height = 0.0;
    std::cin >> w >> h >> b >> height;
    Rectangle r(w, h);
    Triangle t(b, height);
    Shape* shapes[2] = {&r, &t};
    std::cout << std::fixed << std::setprecision(1);
    for (Shape* shape : shapes) {
        std::cout << shape->area() << '\\n';
    }
    return 0;
}`,
        solution: `#include <iostream>
#include <iomanip>

class Shape {
public:
    virtual ~Shape() = default;
    virtual double area() const = 0;
};

class Rectangle : public Shape {
public:
    Rectangle(double w, double h) : w_(w), h_(h) {}
    double area() const override { return w_ * h_; }
private:
    double w_;
    double h_;
};

class Triangle : public Shape {
public:
    Triangle(double base, double height) : base_(base), height_(height) {}

    double area() const override {
        return base_ * height_ / 2.0;
    }

private:
    double base_;
    double height_;
};

int main() {
    double w = 0.0, h = 0.0, b = 0.0, height = 0.0;
    std::cin >> w >> h >> b >> height;
    Rectangle r(w, h);
    Triangle t(b, height);
    Shape* shapes[2] = {&r, &t};
    std::cout << std::fixed << std::setprecision(1);
    for (Shape* shape : shapes) {
        std::cout << shape->area() << '\\n';
    }
    return 0;
}`,
        hints: [
          '`Triangle` inherits from `Shape`, which declares `area()` as a pure virtual function. `Triangle` must provide its own version.',
          'The area of a triangle is half the product of base and height. Use `2.0` so the division is done in floating point.',
          '1. Keep the `override` keyword on the `Triangle::area` signature. 2. Return `base_ * height_ / 2.0`.',
          '```\ndouble area() const override { return base_ * height_ / 2.0; }\n```',
        ],
        explanation: '`main` loops over `Shape*` pointers. Because `area()` is virtual, each call reaches the override that belongs to the real object: `Rectangle::area` for `r`, `Triangle::area` for `t`.\n\nA common mistake is writing `/ 2` instead of `/ 2.0`. With integer literals the division would truncate, so use `2.0` (the member `base_` is a `double` too, which makes the division floating point).',
        tests: [
          { id: 't1', name: 'Example', input: '3 4 3 4\n', expectedOutput: '12.0\n6.0' },
          { id: 't2', name: 'Different sides', input: '5 2 10 7\n', expectedOutput: '10.0\n35.0' },
          { id: 't3', name: 'Odd base and height', input: '1 1 3 5\n', expectedOutput: '1.0\n7.5', hidden: true },
          { id: 't4', name: 'Zero height', input: '4 0 6 0\n', expectedOutput: '0.0\n0.0', hidden: true },
        ],
        xp: 20,
      },
      {
        id: 'm6-inheritance-challenge-1',
        kind: 'challenge',
        title: 'Challenge: virtual zoo',
        prompt: 'Build a small hierarchy of animals and print their sounds through a base class interface.\n\n**Input**\n\n- Line 1: an integer `n`, the number of animals.\n- Next `n` lines: a letter `kind` and a `name` (no spaces):\n  - `D` is a dog: sound `Woof`, 4 legs.\n  - `C` is a cat: sound `Meow`, 4 legs.\n  - `B` is a bird: sound `Tweet`, 2 legs.\n\n**Output**\n\n- One line per animal, in input order: `<name> says <sound>`\n- Then one final line: `total legs: <sum>`\n\n**Design rules**\n\n- Define an abstract base class `Animal` with two pure virtual functions: `std::string sound() const` and `int legs() const`.\n- Derive `Dog`, `Cat` and `Bird` from `Animal`.\n- Store all animals in one `std::vector<std::unique_ptr<Animal>>` and process them through `Animal&` or `Animal*` references.',
        starterCode: `#include <iostream>
#include <memory>
#include <string>
#include <vector>

class Animal {
public:
    explicit Animal(std::string name) : name_(std::move(name)) {}
    virtual ~Animal() = default;

    const std::string& name() const { return name_; }

    // TODO: declare sound() and legs() as pure virtual functions.
    virtual std::string sound() const = 0;
    virtual int legs() const = 0;

protected:
    std::string name_;
};

// TODO: derive Dog, Cat and Bird from Animal and override sound() and legs().
class Dog : public Animal {
public:
    explicit Dog(std::string name) : Animal(std::move(name)) {}
    std::string sound() const override { return "Woof"; }
    int legs() const override { return 4; }
};

class Cat : public Animal {
public:
    explicit Cat(std::string name) : Animal(std::move(name)) {}
    std::string sound() const override { return "Meow"; }
    int legs() const override { return 4; }
};

class Bird : public Animal {
public:
    explicit Bird(std::string name) : Animal(std::move(name)) {}
    std::string sound() const override { return "Tweet"; }
    int legs() const override { return 2; }
};

int main() {
    int n = 0;
    std::cin >> n;
    std::vector<std::unique_ptr<Animal>> animals;
    for (int i = 0; i < n; ++i) {
        char kind = ' ';
        std::string name;
        std::cin >> kind >> name;
        if (kind == 'D') {
            animals.push_back(std::make_unique<Dog>(name));
        } else if (kind == 'C') {
            animals.push_back(std::make_unique<Cat>(name));
        } else {
            animals.push_back(std::make_unique<Bird>(name));
        }
    }
    int totalLegs = 0;
    for (const auto& animal : animals) {
        std::cout << animal->name() << " says " << animal->sound() << '\\n';
        totalLegs += animal->legs();
    }
    std::cout << "total legs: " << totalLegs << '\\n';
    return 0;
}`,
        solution: `#include <iostream>
#include <memory>
#include <string>
#include <vector>

class Animal {
public:
    explicit Animal(std::string name) : name_(std::move(name)) {}
    virtual ~Animal() = default;

    const std::string& name() const { return name_; }

    virtual std::string sound() const = 0;
    virtual int legs() const = 0;

protected:
    std::string name_;
};

class Dog : public Animal {
public:
    explicit Dog(std::string name) : Animal(std::move(name)) {}
    std::string sound() const override { return "Woof"; }
    int legs() const override { return 4; }
};

class Cat : public Animal {
public:
    explicit Cat(std::string name) : Animal(std::move(name)) {}
    std::string sound() const override { return "Meow"; }
    int legs() const override { return 4; }
};

class Bird : public Animal {
public:
    explicit Bird(std::string name) : Animal(std::move(name)) {}
    std::string sound() const override { return "Tweet"; }
    int legs() const override { return 2; }
};

int main() {
    int n = 0;
    std::cin >> n;
    std::vector<std::unique_ptr<Animal>> animals;
    for (int i = 0; i < n; ++i) {
        char kind = ' ';
        std::string name;
        std::cin >> kind >> name;
        if (kind == 'D') {
            animals.push_back(std::make_unique<Dog>(name));
        } else if (kind == 'C') {
            animals.push_back(std::make_unique<Cat>(name));
        } else {
            animals.push_back(std::make_unique<Bird>(name));
        }
    }
    int totalLegs = 0;
    for (const auto& animal : animals) {
        std::cout << animal->name() << " says " << animal->sound() << '\\n';
        totalLegs += animal->legs();
    }
    std::cout << "total legs: " << totalLegs << '\\n';
    return 0;
}`,
        hints: [
          'The base class declares the interface. Each derived class provides its own answer to `sound()` and `legs()`.',
          '`Animal::sound()` and `Animal::legs()` are pure virtual because `Animal` has no single correct answer. Each derived class overrides both and returns its own values.',
          '1. Check each derived class uses `override` with the same signature as the base: `std::string sound() const` and `int legs() const`. 2. Return the sound and leg count for that animal. 3. `main` calls them through `unique_ptr<Animal>`, so the virtual dispatch reaches the right class.',
          '```\nDog::sound() -> "Woof",  Dog::legs() -> 4\nCat::sound() -> "Meow",  Cat::legs() -> 4\nBird::sound() -> "Tweet", Bird::legs() -> 2\n```',
        ],
        explanation: 'Every animal is owned by a `std::unique_ptr<Animal>`, but each pointer holds a derived object. The base class defines what every animal can do; each derived class defines how.\n\nThe virtual destructor in `Animal` matters here: when the vector destroys a `Dog` through an `Animal` pointer, it must run `~Dog()` as well as `~Animal()`. Without `virtual ~Animal()`, that deletion would be undefined behaviour. A common mistake is leaving out `override` and then having the signature differ (for example, missing the trailing `const`), so the derived function is never called.',
        tests: [
          {
            id: 't1',
            name: 'Example',
            input: '3\nD Rex\nC Misty\nB Pip\n',
            expectedOutput: 'Rex says Woof\nMisty says Meow\nPip says Tweet\ntotal legs: 10',
          },
          {
            id: 't2',
            name: 'Birds only',
            input: '2\nB Kiwi\nB Robin\n',
            expectedOutput: 'Kiwi says Tweet\nRobin says Tweet\ntotal legs: 4',
          },
          {
            id: 't3',
            name: 'Single dog',
            hidden: true,
            input: '1\nD Bolt\n',
            expectedOutput: 'Bolt says Woof\ntotal legs: 4',
          },
          {
            id: 't4',
            name: 'Mixed order',
            hidden: true,
            input: '4\nB Tweety\nC Tom\nD Spike\nC Sylvester\n',
            expectedOutput:
              'Tweety says Tweet\nTom says Meow\nSpike says Woof\nSylvester says Meow\ntotal legs: 14',
          },
        ],
        xp: 40,
      },
      {
        id: 'm6-inheritance-check-1',
        kind: 'check',
        title: 'Knowledge check',
        questions: [
          {
            id: 'm6-inheritance-q1',
            question: 'What does the `override` keyword do?',
            options: [
              'Tells the compiler to check that the function overrides a virtual function with the same signature.',
              'Makes the function virtual in the base class.',
              'Forces the function to be called at run time instead of compile time.',
              'Prevents derived classes from changing the function.',
            ],
            correctIndex: 0,
            explanation: '`override` is a safety check. If the base function is not virtual or the signature differs, the compiler reports an error.',
            optionFeedback: {
              1: 'The function must already be virtual in the base class. `override` checks that it is; it does not make it virtual.',
              2: 'The choice between run-time dispatch and normal calls is made by `virtual` in the base class, not by `override`.',
              3: '`final` stops further overriding. `override` only checks the override and has no effect on derived classes of this class.',
            },
          },
          {
            id: 'm6-inheritance-q2',
            question: 'A `Shape` base class has a virtual `area()`. You write `void printArea(Shape shape)` and pass a `Rectangle`. What happens?',
            options: [
              'Only the `Shape` part is copied: the object is sliced, so `shape.area()` calls `Shape::area`.',
              'The function prints the rectangle’s area, because `area()` is virtual.',
              'The program does not compile, because `Shape` is abstract.',
              'The rectangle is moved into the parameter, so the caller loses its object.',
            ],
            correctIndex: 0,
            explanation: 'Passing by value copies only the `Shape` part of the argument. The copy has static and dynamic type `Shape`, so virtual dispatch has no derived override to reach.',
            optionFeedback: {
              1: 'Virtual dispatch needs a pointer or reference. A by-value parameter is a new `Shape` object, not the rectangle.',
              2: 'If `Shape` is abstract, this code does not compile for a different reason, but slicing is the issue for any by-value base parameter. With a concrete base, it compiles and slices.',
              3: 'Passing by value copies. There is no move, and the caller keeps its rectangle.',
            },
          },
          {
            id: 'm6-inheritance-q3',
            question: 'Why does a polymorphic base class need a virtual destructor?',
            options: [
              'So deleting a derived object through a base pointer runs the derived destructor too.',
              'Because destructors cannot be called on abstract classes otherwise.',
              'So the base destructor runs before the derived destructor.',
              'Because C++ does not allow non-virtual destructors in `class` types.',
            ],
            correctIndex: 0,
            explanation: 'If the destructor is not virtual, `delete basePointer` only calls the base destructor, which is undefined behaviour for a derived object. A virtual destructor fixes the dispatch.',
            optionFeedback: {
              1: 'Abstract classes can have virtual destructors, and that is exactly the case this rule is about. The reason is correct deletion through a base pointer.',
              2: 'Destruction order is fixed: derived part first, then base part. `virtual` changes which destructor is selected, not the order.',
              3: 'Non-virtual destructors are allowed. They are only a problem when you delete through a base pointer.',
            },
          },
        ],
      },
    ],
  },

  /* ================================================================== */
  /* 6.4 Operator overloading                                           */
  /* ================================================================== */
  {
    id: 'm6-operator-overloading',
    moduleId: 'm6',
    title: 'Operator overloading',
    subtitle: 'Let your types work with the syntax people already expect.',
    estimatedMinutes: 20,
    xp: 100,
    objectives: [
      'Write operator functions as members and as free functions',
      'Overload arithmetic, comparison and stream operators with natural meaning',
      'Return stream references so output expressions chain',
      'Decide when an operator should not be overloaded',
    ],
    concepts: ['operator-overloading', 'classes'],
    steps: [
      {
        id: 'm6-operator-hook',
        kind: 'hook',
        title: 'A natural line of code',
        body: 'You have a `Point` class with `x` and `y`. To add two points you write `add(a, b)`. To check that two points are equal you write `equals(a, b)`. To print one you call `print(p, std::cout)`.\n\nEvery reader has to learn your function names, even though `a + b`, `a == b` and `std::cout << a` already have an obvious meaning for a point.',
        question: 'How can your own types use `+`, `==` and `<<`?',
      },
      {
        id: 'm6-operator-concept-1',
        kind: 'concept',
        title: 'An operator is a function with a special name',
        body: 'Overloading an operator means writing a function whose name is `operator` followed by the symbol: `operator+`, `operator==`, `operator<<`. When you write `a + b`, the compiler calls `operator+(a, b)`.\n\nYou can write it as a member function (`a.operator+(b)`, so the left operand is the object) or as a free function (`operator+(a, b)`). Arithmetic operators take `const` references and return a **new** object by value. They do not change their operands.',
        code: `class Point {
public:
    Point(int x, int y) : x_(x), y_(y) {}
    Point operator+(const Point& other) const {
        return Point(x_ + other.x_, y_ + other.y_);
    }
    int x() const { return x_; }
    int y() const { return y_; }
private:
    int x_;
    int y_;
};

int main() {
    Point a(1, 2);
    Point b(3, 4);
    Point c = a + b;       // c is (4, 6)
    return 0;
}`,
        caption: '`const` on the member function and on the parameter: neither point changes.',
      },
      {
        id: 'm6-operator-concept-2',
        kind: 'concept',
        title: 'Comparisons and output streams',
        body: 'Comparison operators let your type work with `std::sort`, `std::map` and `std::set`. `operator<` must define a strict order: return `true` only when the left object must come before the right one. `operator==` should agree with it: if neither `a < b` nor `b < a`, then `a == b`.\n\n`operator<<` prints an object to a stream. It must be a **free function** that takes the stream on the left, writes, and returns the same stream, so that chained output like `std::cout << a << b` keeps working.',
        code: `#include <ostream>

class Point {
public:
    // ...
    friend bool operator==(const Point& a, const Point& b);
    friend bool operator<(const Point& a, const Point& b);
    friend std::ostream& operator<<(std::ostream& out, const Point& p);
};

bool operator==(const Point& a, const Point& b) {
    return a.x() == b.x() && a.y() == b.y();
}

bool operator<(const Point& a, const Point& b) {
    if (a.x() != b.x()) return a.x() < b.x();
    return a.y() < b.y();
}

std::ostream& operator<<(std::ostream& out, const Point& p) {
    return out << '(' << p.x() << ", " << p.y() << ')';
}`,
        caption: '`operator<<` returns `std::ostream&`. That is why `std::cout << a << b` works for two points in a row.',
        callout: {
          tone: 'tip',
          title: 'friend gives access',
          body: 'A free operator function cannot read private members unless the class names it as a `friend`. Alternatively, keep the members private and use the public accessors, as this example does.',
        },
      },
      {
        id: 'm6-operator-concept-3',
        kind: 'concept',
        title: 'Overload only when it reads naturally',
        body: 'Overloading is good when the symbol has one obvious meaning for your type: `+` for vectors, `==` for values, `<<` for printing, `[]` for a container. It is bad when readers must look up what the symbol does. `operator+` for a `Car` is a puzzle, not a feature.\n\nThree rules:\n\n- Do not overload `&&`, `||`, `,` or `&`. They lose short-circuit behaviour or take their address.\n- If you provide `+`, consider `+=` too, and make `+` return a new value while `+=` changes the left operand.\n- Return `operator[]` by reference when callers must be able to assign through it.',
        code: `class Vec2 {
public:
    Vec2& operator+=(const Vec2& other) {     // changes *this
        x_ += other.x_;
        y_ += other.y_;
        return *this;
    }
    Vec2 operator+(const Vec2& other) const { // returns a new value
        Vec2 result = *this;
        result += other;
        return result;
    }
private:
    int x_ = 0;
    int y_ = 0;
};`,
        caption: '`return *this;` from `+=` lets callers write `a += b += c`.',
      },
      {
        id: 'm6-operator-demo-1',
        kind: 'demo',
        title: 'In-place change versus a new value',
        body: 'Look at how `increment` changes the caller’s value only in reference mode. `+=` works like the reference mode: it changes the left operand. `+` works like by-value mode: it returns a new object and leaves its operands alone.',
        demo: { widget: 'passBy', fn: 'increment' },
      },
      {
        id: 'm6-operator-predict-1',
        kind: 'predict',
        title: 'Predict the output',
        prompt: 'What does this program print?',
        code: `#include <iostream>

class Point {
public:
    Point(int x, int y) : x_(x), y_(y) {}
    Point operator+(const Point& other) const {
        return Point(x_ + other.x_, y_ + other.y_);
    }
    int x() const { return x_; }
    int y() const { return y_; }
private:
    int x_;
    int y_;
};

int main() {
    Point a(1, 2);
    Point b(3, 4);
    Point c = a + b;
    std::cout << c.x() << ' ' << c.y() << '\\n';
    return 0;
}`,
        options: ['4 6', '4 4', '6 4', '1 2'],
        correctIndex: 0,
        explanation: '`a + b` adds each coordinate: `x = 1 + 3 = 4`, `y = 2 + 4 = 6`. The program prints `4 6`.',
        optionFeedback: {
          1: 'You added `x` correctly but kept `y` from one operand. The operator adds both coordinates: `2 + 4 = 6`.',
          2: 'You swapped the coordinates after adding. `x_` comes from the first argument and `y_` from the second.',
          3: 'You printed `a`. Nothing changed `a`: `operator+` returns a new `Point`, and `c` holds it.',
        },
      },
      {
        id: 'm6-operator-guided-1',
        kind: 'guided',
        title: 'Guided practice: operators for Point',
        prompt: 'Complete two operator functions for `Point`:\n\n- `operator+` returns a new point whose coordinates are the sums of the two operands.\n- `operator==` returns `true` when both coordinates match.\n\nBoth should be free functions that use the public accessors. Do not change `main`.',
        starterCode: `#include <iostream>

class Point {
public:
    Point(int x, int y) : x_(x), y_(y) {}
    int x() const { return x_; }
    int y() const { return y_; }
private:
    int x_;
    int y_;
};

// TODO: return a Point with the summed coordinates.
Point operator+(const Point& a, const Point& b) {
    return Point(0, 0);
}

// TODO: return true when both coordinates are equal.
bool operator==(const Point& a, const Point& b) {
    return false;
}

int main() {
    int ax = 0, ay = 0, bx = 0, by = 0;
    std::cin >> ax >> ay >> bx >> by;
    Point a(ax, ay);
    Point b(bx, by);
    Point sum = a + b;
    std::cout << sum.x() << ' ' << sum.y() << '\\n';
    std::cout << (a == b ? "equal" : "different") << '\\n';
    return 0;
}`,
        solution: `#include <iostream>

class Point {
public:
    Point(int x, int y) : x_(x), y_(y) {}
    int x() const { return x_; }
    int y() const { return y_; }
private:
    int x_;
    int y_;
};

Point operator+(const Point& a, const Point& b) {
    return Point(a.x() + b.x(), a.y() + b.y());
}

bool operator==(const Point& a, const Point& b) {
    return a.x() == b.x() && a.y() == b.y();
}

int main() {
    int ax = 0, ay = 0, bx = 0, by = 0;
    std::cin >> ax >> ay >> bx >> by;
    Point a(ax, ay);
    Point b(bx, by);
    Point sum = a + b;
    std::cout << sum.x() << ' ' << sum.y() << '\\n';
    std::cout << (a == b ? "equal" : "different") << '\\n';
    return 0;
}`,
        hints: [
          'Both operators take both operands as parameters because they are free functions, not members.',
          'Use the public accessors `x()` and `y()` to read each coordinate. `operator+` builds and returns a new `Point`; `operator==` combines two comparisons with `&&`.',
          '1. `operator+` returns `Point(a.x() + b.x(), a.y() + b.y())`. 2. `operator==` returns `a.x() == b.x() && a.y() == b.y()`.',
          '```\nPoint operator+(a, b):  return Point(a.x()+b.x(), a.y()+b.y())\nbool operator==(a, b):   return a.x()==b.x() && a.y()==b.y()\n```',
        ],
        explanation: 'Both operators are free functions, so both operands appear in the parameter list. `operator+` does not change `a` or `b`: it creates a new `Point` and returns it. `operator==` reads both objects through `const` references and returns a `bool`.\n\nA common mistake is writing `return Point(a.x() + b.x(), a.x() + b.y());`, mixing the coordinates. Another is using `=` instead of `==` inside the comparison, which does not compile for `int` members because the accessors return values.',
        tests: [
          { id: 't1', name: 'Example', input: '1 2 3 4\n', expectedOutput: '4 6\ndifferent' },
          { id: 't2', name: 'Equal points', input: '2 5 2 5\n', expectedOutput: '4 10\nequal' },
          { id: 't3', name: 'Negative coordinates', input: '-1 4 1 -4\n', expectedOutput: '0 0\ndifferent', hidden: true },
          { id: 't4', name: 'Same x, different y', input: '3 1 3 2\n', expectedOutput: '6 3\ndifferent', hidden: true },
        ],
        xp: 20,
      },
      {
        id: 'm6-operator-challenge-1',
        kind: 'challenge',
        title: 'Challenge: Money with operators',
        prompt: 'Build a `Money` class that stores whole dollars and cents and supports natural operators.\n\n**Input**: two lines, each with two non-negative integers `dollars cents` (cents between 0 and 99).\n\n**Output**\n\n- Line 1: `sum = <total>` where `<total>` is the sum formatted as `D.CC` with exactly two cents digits.\n- Line 2: `smaller = <amount>` where `<amount>` is the smaller of the two values, in the same format.\n\n**Rules**\n\n- `operator+` returns a new `Money` with the correct carry: `150` cents is `1` dollar and `50` cents.\n- `operator<` returns `true` when the left amount is smaller.\n- `operator<<` prints `D.CC` with two cents digits (`5` cents prints as `0.05`).\n- `main` prints `smaller = ` followed by `a < b ? a : b` using your `operator<<`.\n\nDo not change `main`.',
        starterCode: `#include <iostream>
#include <iomanip>

class Money {
public:
    Money(int dollars, int cents) : cents_(dollars * 100 + cents) {}

    int totalCents() const { return cents_; }

    // TODO: return a Money equal to the sum of a and b.
    friend Money operator+(const Money& a, const Money& b);

    // TODO: return true when a is worth less than b.
    friend bool operator<(const Money& a, const Money& b);

    // TODO: print D.CC (two cents digits) and return out.
    friend std::ostream& operator<<(std::ostream& out, const Money& money);

private:
    int cents_;
};

Money operator+(const Money& a, const Money& b) {
    return Money(0, 0);
}

bool operator<(const Money& a, const Money& b) {
    return false;
}

std::ostream& operator<<(std::ostream& out, const Money& money) {
    return out;
}

int main() {
    int d1 = 0, c1 = 0, d2 = 0, c2 = 0;
    std::cin >> d1 >> c1 >> d2 >> c2;
    Money a(d1, c1);
    Money b(d2, c2);
    std::cout << "sum = " << a + b << '\\n';
    std::cout << "smaller = " << (a < b ? a : b) << '\\n';
    return 0;
}`,
        solution: `#include <iostream>
#include <iomanip>

class Money {
public:
    Money(int dollars, int cents) : cents_(dollars * 100 + cents) {}

    int totalCents() const { return cents_; }

    friend Money operator+(const Money& a, const Money& b);
    friend bool operator<(const Money& a, const Money& b);
    friend std::ostream& operator<<(std::ostream& out, const Money& money);

private:
    int cents_;
};

Money operator+(const Money& a, const Money& b) {
    return Money(0, a.totalCents() + b.totalCents());
}

bool operator<(const Money& a, const Money& b) {
    return a.totalCents() < b.totalCents();
}

std::ostream& operator<<(std::ostream& out, const Money& money) {
    int total = money.totalCents();
    out << total / 100 << '.' << std::setw(2) << std::setfill('0') << total % 100;
    return out;
}

int main() {
    int d1 = 0, c1 = 0, d2 = 0, c2 = 0;
    std::cin >> d1 >> c1 >> d2 >> c2;
    Money a(d1, c1);
    Money b(d2, c2);
    std::cout << "sum = " << a + b << '\\n';
    std::cout << "smaller = " << (a < b ? a : b) << '\\n';
    return 0;
}`,
        hints: [
          'Store the amount in one unit (cents) to make arithmetic and comparison simple. The constructor already does this.',
          '`operator+` builds a new `Money` from the two total-cent values. `operator<` compares totals. `operator<<` separates the whole dollars from the cents with `/ 100` and `% 100`.',
          '1. `operator+` returns `Money(0, a.totalCents() + b.totalCents())`. 2. `operator<` returns `a.totalCents() < b.totalCents()`. 3. `operator<<` prints `total / 100`, then `.`, then `total % 100` with `std::setw(2)` and `std::setfill(\'0\')`, then returns `out`.',
          '```\noperator+(a, b): return Money(0, a.totalCents() + b.totalCents())\noperator<(a, b): return a.totalCents() < b.totalCents()\noperator<<(out, m): out << m.totalCents()/100 << \'.\' << setw(2) << setfill(\'0\') << m.totalCents()%100; return out\n```',
        ],
        explanation: 'Storing the amount in cents removes every special case: adding two totals gives the right carry because `150` cents is one dollar and fifty cents once you divide by 100. Comparison is a single integer comparison.\n\n`operator<<` must set the fill character and the width on the stream each time. `std::setw(2)` applies only to the next value, so print the dollars before setting it. Remember to return `out`; without that, chaining `std::cout << "sum = " << a + b` would not compile.',
        tests: [
          { id: 't1', name: 'Example with carry', input: '1 50\n2 75\n', expectedOutput: 'sum = 4.25\nsmaller = 1.50' },
          { id: 't2', name: 'Equal amounts', input: '3 5\n3 5\n', expectedOutput: 'sum = 6.10\nsmaller = 3.05' },
          { id: 't3', name: 'Two-digit padding', hidden: true, input: '10 0\n0 5\n', expectedOutput: 'sum = 10.05\nsmaller = 0.05' },
          { id: 't4', name: 'First is larger', hidden: true, input: '0 99\n0 1\n', expectedOutput: 'sum = 1.00\nsmaller = 0.01' },
          { id: 't5', name: 'Large values', hidden: true, input: '1234 99\n0 1\n', expectedOutput: 'sum = 1235.00\nsmaller = 0.01' },
        ],
        xp: 40,
      },
      {
        id: 'm6-operator-check-1',
        kind: 'check',
        title: 'Knowledge check',
        questions: [
          {
            id: 'm6-operator-q1',
            question: 'Why must `operator<<` be a free function (often a `friend`) and not a member of `Point`?',
            options: [
              'Because its left operand is the stream, not the `Point`; a member would need `Point` on the left.',
              'Because member functions cannot return a reference to a stream.',
              'Because free functions are always faster than member functions.',
              'Because `operator<<` can only access public members as a free function.',
            ],
            correctIndex: 0,
            explanation: 'A member operator always gets the object as its left operand. In `std::cout << p`, the left operand is `std::cout`, so the operator must be a free function taking the stream and the point.',
            optionFeedback: {
              1: 'Member functions can return any type, including `std::ostream&`. The issue is which operand ends up on the left.',
              2: 'Speed is not the reason. Operator choice follows the syntax: the left operand of `<<` is the stream.',
              3: 'A free function can be a `friend` and read private members. The reason is the left operand.',
            },
          },
          {
            id: 'm6-operator-q2',
            question: 'What should `Vec2::operator+` do?',
            options: [
              'Return a new `Vec2` and leave both operands unchanged.',
              'Change the left operand and return a reference to it.',
              'Change both operands and return `void`.',
              'Change the left operand and return `void`.',
            ],
            correctIndex: 0,
            explanation: '`+` produces a new value, as it does for numbers. Changing an operand is the job of `+=`.',
            optionFeedback: {
              1: 'That is the behaviour of `operator+=`. `+` must leave its operands alone, so that `c = a + b` does not change `a`.',
              2: '`+` should not change either operand. That surprise breaks expressions such as `a + b + c`.',
              3: 'Returning `void` would stop the result being stored or chained. `+` returns a new value of the same type.',
            },
          },
          {
            id: 'm6-operator-q3',
            question: 'Which operator should you avoid overloading?',
            options: [
              '`operator&&`, because overloading it loses short-circuit evaluation.',
              '`operator==`, because it disables copying.',
              '`operator<<`, because it breaks `std::cout`.',
              '`operator+`, because it conflicts with `operator+=`.',
            ],
            correctIndex: 0,
            explanation: 'Overloaded `&&` and `||` are ordinary function calls: both operands are evaluated, so short-circuit behaviour is lost. Avoid overloading them (and `,` and `&`).',
            optionFeedback: {
              1: '`operator==` is a good overload for value types. It has nothing to do with copying.',
              2: '`operator<<` for your own types is a standard and useful overload. The stream operators still work.',
              3: '`+` and `+=` are designed to work together. `+` returns a new value and `+=` changes the left operand.',
            },
          },
        ],
      },
    ],
  },

  /* ================================================================== */
  /* 6.5 Copy, move and the Rule of Five                                */
  /* ================================================================== */
  {
    id: 'm6-rule-of-five',
    moduleId: 'm6',
    title: 'Copy, move and the Rule of Five',
    subtitle: 'Keep resource-owning classes correct, or let standard types do it for you.',
    estimatedMinutes: 26,
    xp: 120,
    objectives: [
      'Explain why the default copy is shallow for a raw pointer member',
      'Write a deep copy constructor and copy assignment',
      'Write a move constructor that transfers ownership and leaves the source valid',
      'Apply the Rule of Zero by using owning standard members instead of raw pointers',
    ],
    concepts: ['rule-of-five', 'classes', 'constructors'],
    steps: [
      {
        id: 'm6-rule-of-five-hook',
        kind: 'hook',
        title: 'Two objects, one array',
        body: 'A class owns a dynamic array: it calls `new int[n]` in its constructor and `delete[]` in its destructor. Someone copies an object of the class with `Buffer b = a;`.\n\nThe default copy copies the pointer, not the array. Now `a` and `b` point to the same memory. When both destructors run, the same array is deleted twice. The program crashes, or corrupts the heap quietly.',
        question: 'What should a copy of an object that owns a resource actually do?',
      },
      {
        id: 'm6-rule-of-five-concept-1',
        kind: 'concept',
        title: 'The default copy is shallow',
        body: 'If you do not write a copy constructor or copy assignment operator, the compiler generates them. They copy each member. For an `int` that is exactly right. For a raw pointer member, it copies the **address**, so two objects now own the same resource.\n\n**Rule of Three**: if a class needs a custom destructor, copy constructor or copy assignment operator, it almost certainly needs all three. A deep copy allocates its own memory and copies the values.',
        code: `class IntArray {
public:
    explicit IntArray(int n) : data_(new int[n]), size_(n) {}
    ~IntArray() { delete[] data_; }

    IntArray(const IntArray& other)             // deep copy
        : data_(new int[other.size_]), size_(other.size_) {
        for (int i = 0; i < size_; ++i) {
            data_[i] = other.data_[i];
        }
    }

    IntArray& operator=(const IntArray& other) { // copy assignment
        if (this == &other) return *this;        // self-assignment
        int* fresh = new int[other.size_];       // allocate first
        for (int i = 0; i < other.size_; ++i) fresh[i] = other.data_[i];
        delete[] data_;
        data_ = fresh;
        size_ = other.size_;
        return *this;
    }

private:
    int* data_;
    int size_;
};`,
        caption: 'The copy constructor allocates its own array and copies the values into it.',
      },
      {
        id: 'm6-rule-of-five-concept-2',
        kind: 'concept',
        title: 'Moves transfer ownership',
        body: 'When the source object is about to be destroyed anyway (a temporary, or something you marked with `std::move`), copying its data is wasted work. A **move constructor** takes an rvalue reference `T&&`, steals the resource from the source, and leaves the source empty.\n\n`std::move(x)` does not move anything. It is a cast that says “treat `x` as an rvalue, so a move constructor may be used”. A moved-from object must still be in a valid state: its destructor must be safe to run, which is why the source pointer is set to `nullptr`. Mark move operations `noexcept` so that containers like `std::vector` will use them.',
        code: `class IntArray {
public:
    IntArray(IntArray&& other) noexcept          // move constructor
        : data_(other.data_), size_(other.size_) {
        other.data_ = nullptr;                   // source is now empty
        other.size_ = 0;
    }

    IntArray& operator=(IntArray&& other) noexcept { // move assignment
        if (this == &other) return *this;
        delete[] data_;
        data_ = other.data_;
        size_ = other.size_;
        other.data_ = nullptr;
        other.size_ = 0;
        return *this;
    }
private:
    int* data_ = nullptr;
    int size_ = 0;
};`,
        caption: 'After the move, `other` is valid but empty: destroying it calls `delete[] nullptr`, which is safe.',
      },
      {
        id: 'm6-rule-of-five-concept-3',
        kind: 'concept',
        title: 'Rule of Five, and the better Rule of Zero',
        body: 'The five **special member functions** are: destructor, copy constructor, copy assignment, move constructor and move assignment. If you write one of them for a resource-owning class, think about all five. That is the **Rule of Five**.\n\nThe **Rule of Zero** is usually better: do not own raw resources directly. Store a `std::vector`, `std::string` or `std::unique_ptr` member. These types already implement the five correctly, so your class needs none of them and the compiler-generated versions do the right thing. Use `= default` to ask for the compiler version explicitly, and `= delete` to forbid copying.',
        code: `class Team {
public:
    // Rule of Zero: every member manages its own resource.
    // The compiler writes a correct destructor, copy and move for Team.
    void add(const std::string& name) { members_.push_back(name); }
    std::size_t size() const { return members_.size(); }

private:
    std::vector<std::string> members_;
};

class Handle {
public:
    Handle() = default;
    Handle(const Handle&) = delete;             // copying not allowed
    Handle& operator=(const Handle&) = delete;
};`,
        caption: 'With standard containers as members, there is nothing to write.',
        callout: {
          tone: 'tip',
          title: 'Which rule applies here?',
          body: 'If the class has a raw `new[]`, a file handle or another resource that is not wrapped in a standard type, apply the Rule of Five. If it is built from `vector`, `string` and smart pointers, apply the Rule of Zero.',
        },
      },
      {
        id: 'm6-rule-of-five-demo-1',
        kind: 'demo',
        title: 'Copy versus move in memory',
        body: 'Step through the copy scenario in the memory explorer. Watch the new object get its own storage. A shallow copy would copy only the address; a move hands the address over without copying the data.',
        demo: { widget: 'memory', scenario: 'copy' },
      },
      {
        id: 'm6-rule-of-five-predict-1',
        kind: 'predict',
        title: 'Predict the output',
        prompt: 'What does this program print?',
        code: `#include <iostream>
#include <utility>

class Box {
public:
    explicit Box(int value) : value_(value) {}
    Box(const Box& other) : value_(other.value_) {
        std::cout << "copy\\n";
    }
    Box(Box&& other) noexcept : value_(other.value_) {
        other.value_ = 0;
        std::cout << "move\\n";
    }
    int value() const { return value_; }
private:
    int value_;
};

int main() {
    Box a(7);
    Box b = a;
    Box c = std::move(a);
    std::cout << b.value() << ' ' << c.value() << ' ' << a.value() << '\\n';
    return 0;
}`,
        options: [
          'copy\nmove\n7 7 0',
          'move\ncopy\n7 0 7',
          'copy\nmove\n7 7 7',
          'copy\nmove\n0 7 7',
        ],
        correctIndex: 0,
        explanation: '`b = a` uses the copy constructor: `b` holds 7 and `a` is unchanged. `c = std::move(a)` uses the move constructor: `c` gets 7 and the constructor sets `a` to 0.',
        optionFeedback: {
          1: 'You swapped the constructors. `b = a` has an lvalue source, so it copies. `std::move(a)` has an rvalue source, so it moves.',
          2: 'You forgot that the move constructor sets `other.value_ = 0`. A moved-from object is left empty on purpose.',
          3: 'You set the copy to 0. The copy constructor leaves the source unchanged; only the move constructor empties its source.',
        },
      },
      {
        id: 'm6-rule-of-five-guided-1',
        kind: 'guided',
        title: 'Guided practice: deep copy of an owning class',
        prompt: '`IntBuffer` owns a dynamic array of `size_` integers. The destructor, constructor and accessors are complete.\n\nThe copy constructor currently copies the pointer. That is a shallow copy: after `IntBuffer b = a;`, both objects share one array. Replace it with a **deep copy** that allocates its own array and copies the values.\n\nDo not change `main`, or the other member functions.',
        starterCode: `#include <iostream>

class IntBuffer {
public:
    explicit IntBuffer(int size) : data_(new int[size]), size_(size) {}

    // TODO: deep copy: allocate your own array and copy every value.
    IntBuffer(const IntBuffer& other) : data_(other.data_), size_(other.size_) {}

    ~IntBuffer() { delete[] data_; }

    void set(int index, int value) { data_[index] = value; }
    int get(int index) const { return data_[index]; }

private:
    int* data_;
    int size_;
};

int main() {
    int n = 0;
    std::cin >> n;
    IntBuffer a(n);
    for (int i = 0; i < n; ++i) {
        int v = 0;
        std::cin >> v;
        a.set(i, v);
    }
    IntBuffer b = a;
    b.set(0, 0);
    for (int i = 0; i < n; ++i) {
        std::cout << a.get(i) << (i + 1 < n ? ' ' : '\\n');
    }
    return 0;
}`,
        solution: `#include <iostream>

class IntBuffer {
public:
    explicit IntBuffer(int size) : data_(new int[size]), size_(size) {}

    IntBuffer(const IntBuffer& other)
        : data_(new int[other.size_]), size_(other.size_) {
        for (int i = 0; i < size_; ++i) {
            data_[i] = other.data_[i];
        }
    }

    ~IntBuffer() { delete[] data_; }

    void set(int index, int value) { data_[index] = value; }
    int get(int index) const { return data_[index]; }

private:
    int* data_;
    int size_;
};

int main() {
    int n = 0;
    std::cin >> n;
    IntBuffer a(n);
    for (int i = 0; i < n; ++i) {
        int v = 0;
        std::cin >> v;
        a.set(i, v);
    }
    IntBuffer b = a;
    b.set(0, 0);
    for (int i = 0; i < n; ++i) {
        std::cout << a.get(i) << (i + 1 < n ? ' ' : '\\n');
    }
    return 0;
}`,
        hints: [
          'A deep copy needs its own memory. Then it copies the values, not the address.',
          'In the initializer list, allocate `new int[other.size_]` and copy `other.size_` into `size_`. Then copy each element from `other.data_` into `data_` in a loop.',
          '1. Initialise `data_(new int[other.size_])` and `size_(other.size_)`. 2. Loop `i` from `0` to `size_ - 1`: `data_[i] = other.data_[i]`.',
          '```\nIntBuffer(const IntBuffer& other)\n    : data_(new int[other.size_]), size_(other.size_) {\n    for (int i = 0; i < size_; ++i) data_[i] = other.data_[i];\n}\n```',
        ],
        explanation: 'The copied object now owns a separate array with the same values. Changing `b` does not touch `a`, and each destructor frees its own memory.\n\nWith the original shallow copy, `b.set(0, 0)` changed `a.get(0)` too, because both pointed at one array. It also freed the same array twice when the objects were destroyed. If you find yourself writing these five functions often, switch the member to `std::vector<int>` and let the Rule of Zero do the work.',
        tests: [
          { id: 't1', name: 'Example', input: '3\n4 5 6\n', expectedOutput: '4 5 6' },
          { id: 't2', name: 'Single element becomes zero in the copy', input: '1\n9\n', expectedOutput: '9' },
          { id: 't3', name: 'Negative values', hidden: true, input: '4\n-7 0 8 -1\n', expectedOutput: '-7 0 8 -1' },
          { id: 't4', name: 'Larger buffer', hidden: true, input: '5\n10 20 30 40 50\n', expectedOutput: '10 20 30 40 50' },
        ],
        xp: 20,
      },
      {
        id: 'm6-rule-of-five-challenge-1',
        kind: 'challenge',
        title: 'Challenge: copy and move a Buffer',
        prompt: '`Buffer` owns a dynamic array of `n` integers. It has a constructor that reads `n` values from input, a shallow-free starter shell, and a given `main` that copies one buffer and moves another.\n\nComplete two special member functions:\n\n- **Copy constructor** `Buffer(const Buffer& other)`: allocate a new array of `other.size_` integers and copy the values. Print `copy` on its own line.\n- **Move constructor** `Buffer(Buffer&& other) noexcept`: take ownership of `other`’s array and size, set `other.data_ = nullptr` and `other.size_ = 0`, and print `move` on its own line.\n\n**Input**: line 1 has `n`; line 2 has `n` space-separated integers.\n\n**Output**: `copy`, then `move`, then the values of `b`, then the values of `c`, each on its own line. Do not change `main`.',
        starterCode: `#include <iostream>
#include <utility>

class Buffer {
public:
    explicit Buffer(int n) : data_(new int[n]), size_(n) {}

    // TODO: deep copy other.data_ into a new array; print "copy" on its own line.
    Buffer(const Buffer& other) : data_(nullptr), size_(0) {
        (void)other;
    }

    // TODO: take other's array and size; empty other; print "move" on its own line.
    Buffer(Buffer&& other) noexcept : data_(nullptr), size_(0) {
        (void)other;
    }

    ~Buffer() { delete[] data_; }

    void read() {
        for (int i = 0; i < size_; ++i) {
            std::cin >> data_[i];
        }
    }

    void print() const {
        for (int i = 0; i < size_; ++i) {
            std::cout << data_[i] << (i + 1 < size_ ? ' ' : '\\n');
        }
    }

private:
    int* data_;
    int size_;
};

int main() {
    int n = 0;
    std::cin >> n;
    Buffer a(n);
    a.read();
    Buffer b = a;
    Buffer c = std::move(a);
    b.print();
    c.print();
    return 0;
}`,
        solution: `#include <iostream>
#include <utility>

class Buffer {
public:
    explicit Buffer(int n) : data_(new int[n]), size_(n) {}

    Buffer(const Buffer& other)
        : data_(new int[other.size_]), size_(other.size_) {
        for (int i = 0; i < size_; ++i) {
            data_[i] = other.data_[i];
        }
        std::cout << "copy\\n";
    }

    Buffer(Buffer&& other) noexcept : data_(other.data_), size_(other.size_) {
        other.data_ = nullptr;
        other.size_ = 0;
        std::cout << "move\\n";
    }

    ~Buffer() { delete[] data_; }

    void read() {
        for (int i = 0; i < size_; ++i) {
            std::cin >> data_[i];
        }
    }

    void print() const {
        for (int i = 0; i < size_; ++i) {
            std::cout << data_[i] << (i + 1 < size_ ? ' ' : '\\n');
        }
    }

private:
    int* data_;
    int size_;
};

int main() {
    int n = 0;
    std::cin >> n;
    Buffer a(n);
    a.read();
    Buffer b = a;
    Buffer c = std::move(a);
    b.print();
    c.print();
    return 0;
}`,
        hints: [
          'Copy: make new memory, then copy values. Move: do not allocate; hand the pointer and size over, and leave the source empty.',
          'The copy constructor initialises `data_` with `new int[other.size_]` and `size_` with `other.size_`, copies in a loop, then prints `copy`. The move constructor copies the two members from `other`, nulls `other`, then prints `move`.',
          '1. Copy ctor: initialise `data_(new int[other.size_]), size_(other.size_)`; loop and copy; `std::cout << "copy\\n";`. 2. Move ctor: initialise `data_(other.data_), size_(other.size_)`; set `other.data_ = nullptr; other.size_ = 0;`; `std::cout << "move\\n";`.',
          '```\nBuffer(const Buffer& o) : data_(new int[o.size_]), size_(o.size_) {\n    for (i = 0; i < size_; ++i) data_[i] = o.data_[i];\n    cout << "copy\\n";\n}\nBuffer(Buffer&& o) noexcept : data_(o.data_), size_(o.size_) {\n    o.data_ = nullptr; o.size_ = 0;\n    cout << "move\\n";\n}\n```',
        ],
        explanation: 'The copy constructor allocates independent memory, so `b` and the original `a` own different arrays. The move constructor takes the pointer from `a` without allocating or copying. Setting `other.data_ = nullptr` and `other.size_ = 0` leaves `a` valid: `a.print()` would print nothing, and its destructor safely deletes `nullptr`.\n\nMarking the move constructor `noexcept` is what lets `std::vector<Buffer>` move its elements during growth instead of copying them. A common mistake is forgetting to empty the source: then both objects delete the same array.',
        tests: [
          { id: 't1', name: 'Example', input: '3\n1 2 3\n', expectedOutput: 'copy\nmove\n1 2 3\n1 2 3' },
          { id: 't2', name: 'Single value', input: '1\n7\n', expectedOutput: 'copy\nmove\n7\n7' },
          { id: 't3', name: 'Negative values', hidden: true, input: '4\n-1 0 9 -4\n', expectedOutput: 'copy\nmove\n-1 0 9 -4\n-1 0 9 -4' },
          { id: 't4', name: 'Larger buffer', hidden: true, input: '5\n10 20 30 40 50\n', expectedOutput: 'copy\nmove\n10 20 30 40 50\n10 20 30 40 50' },
        ],
        xp: 40,
      },
      {
        id: 'm6-rule-of-five-check-1',
        kind: 'check',
        title: 'Knowledge check',
        questions: [
          {
            id: 'm6-rule-of-five-q1',
            question: 'A class owns a raw `int*` array and frees it in its destructor. What happens when you copy an object of the class with the compiler-generated copy constructor?',
            options: [
              'Both objects point to the same array, so the array is deleted twice when they are destroyed.',
              'The array is copied automatically, element by element.',
              'The copy has a null pointer and the program prints an error.',
              'The copy constructor is deleted by the compiler and the code does not compile.',
            ],
            correctIndex: 0,
            explanation: 'The generated copy copies each member, including the pointer value. Two pointers to one allocation means a double delete, which is undefined behaviour.',
            optionFeedback: {
              1: 'The compiler does not know the pointer owns an array. It copies the address, not the elements.',
              2: 'The compiler does not detect ownership and does not print an error. You get two owners of one array.',
              3: 'The compiler still generates the copy constructor. Your own `delete[]` is what makes the copy unsafe.',
            },
          },
          {
            id: 'm6-rule-of-five-q2',
            question: 'What does `std::move(a)` do to the object `a`?',
            options: [
              'Nothing to `a` itself: it is a cast that allows a move constructor or move assignment to be selected.',
              'It immediately clears the memory owned by `a`.',
              'It copies `a` and then destroys the original.',
              'It forces the move constructor to run, even for `const` objects.',
            ],
            correctIndex: 0,
            explanation: '`std::move` is a cast to an rvalue reference. The move constructor that gets called is what transfers ownership and leaves `a` empty.',
            optionFeedback: {
              1: '`std::move` does not touch the object’s data. The move constructor sets the source to an empty state after it steals the resource.',
              2: 'A move does not copy. It transfers ownership without copying the data.',
              3: '`std::move` on a `const` object produces a `const` rvalue, which cannot bind to a `T&&` move constructor, so a copy is selected instead.',
            },
          },
          {
            id: 'm6-rule-of-five-q3',
            question: 'What is the Rule of Zero?',
            options: [
              'Let standard members (`vector`, `string`, `unique_ptr`) own resources, and write none of the five special member functions.',
              'Never write a destructor in any class.',
              'Always write all five special member functions for every class.',
              'A class with no member variables needs no constructors.',
            ],
            correctIndex: 0,
            explanation: 'When every resource is owned by a standard type, the compiler-generated destructor, copy and move operations are already correct. That is the Rule of Zero.',
            optionFeedback: {
              1: 'You may still write a destructor if the class owns something directly. The Rule of Zero says: avoid owning directly, by using standard members.',
              2: 'That is closer to the Rule of Five, and only for classes that manage a resource directly.',
              3: 'A class with no members still has compiler-generated constructors, and that is not what the Rule of Zero is about.',
            },
          },
        ],
      },
    ],
  },
];
