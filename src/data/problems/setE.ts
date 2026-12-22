import type { Problem } from '../../types';

/**
 * Problem set E: Object-Oriented Programming (Module 6).
 * Each problem asks the learner to design or complete small types:
 * classes, operators, inheritance, polymorphism and the Rule of Three.
 */
export const setEProblems: Problem[] = [
  /* ------------------------------------------------------------------ */
  /* 1. Rectangle Report                                                 */
  /* ------------------------------------------------------------------ */
  {
    id: 'oop-rectangle-report',
    title: 'Rectangle Report',
    difficulty: 'easy',
    topics: ['classes', 'constructors'],
    techniques: ['class design', 'loop accumulation'],
    estimatedMinutes: 10,
    xp: 20,
    statement:
      'A small drawing tool stores rectangles. Each rectangle has an integer width and height. Write a `Rectangle` class and use it to produce a short report.\n\nFor every rectangle, compute its **area** (`width * height`) and its **perimeter** (`2 * (width + height)`). Then report the total area of all rectangles and the largest perimeter.',
    inputFormat:
      'Line 1: an integer `n`.\nNext `n` lines: two integers `w h`, the width and height of one rectangle.',
    outputFormat:
      '`n` lines: `<area> <perimeter>` for each rectangle, in input order.\nThen line `n + 1`: `total area: <sum>`.\nThen line `n + 2`: `largest perimeter: <max>`.',
    constraints: ['1 <= n <= 1000', '1 <= w, h <= 100000', 'The total area can exceed 32-bit `int`; use `long long`.'],
    examples: [
      {
        input: '3\n2 3\n4 5\n1 1\n',
        output: '6 10\n20 18\n1 4\ntotal area: 27\nlargest perimeter: 18',
        explanation:
          'The rectangles are 2×3 (area 6, perimeter `2 * (2 + 3) = 10`), 4×5 (area 20, perimeter 18) and 1×1 (area 1, perimeter 4). The total area is `6 + 20 + 1 = 27` and the largest perimeter is 18.',
      },
      {
        input: '1\n10 10\n',
        output: '100 40\ntotal area: 100\nlargest perimeter: 40',
      },
    ],
    edgeCases: [
      'One rectangle only: the total area and largest perimeter are its own values.',
      'Very thin rectangles, such as 1 by 100000.',
      'Large sides: the combined area overflows `int`, so use `long long`.',
    ],
    starterCode: `#include <iostream>

class Rectangle {
public:
    Rectangle(long long width, long long height) : width_(width), height_(height) {}

    // TODO: return width_ * height_.
    long long area() const {
        return 0;
    }

    // TODO: return 2 * (width_ + height_).
    long long perimeter() const {
        return 0;
    }

private:
    long long width_;
    long long height_;
};

int main() {
    int n = 0;
    std::cin >> n;
    long long totalArea = 0;
    long long largestPerimeter = 0;
    for (int i = 0; i < n; ++i) {
        long long w = 0;
        long long h = 0;
        std::cin >> w >> h;
        Rectangle r(w, h);
        std::cout << r.area() << ' ' << r.perimeter() << '\\n';
        totalArea += r.area();
        if (r.perimeter() > largestPerimeter) {
            largestPerimeter = r.perimeter();
        }
    }
    std::cout << "total area: " << totalArea << '\\n';
    std::cout << "largest perimeter: " << largestPerimeter << '\\n';
    return 0;
}`,
    solution: `#include <iostream>

class Rectangle {
public:
    Rectangle(long long width, long long height) : width_(width), height_(height) {}

    long long area() const {
        return width_ * height_;
    }

    long long perimeter() const {
        return 2 * (width_ + height_);
    }

private:
    long long width_;
    long long height_;
};

int main() {
    int n = 0;
    std::cin >> n;
    long long totalArea = 0;
    long long largestPerimeter = 0;
    for (int i = 0; i < n; ++i) {
        long long w = 0;
        long long h = 0;
        std::cin >> w >> h;
        Rectangle r(w, h);
        std::cout << r.area() << ' ' << r.perimeter() << '\\n';
        totalArea += r.area();
        if (r.perimeter() > largestPerimeter) {
            largestPerimeter = r.perimeter();
        }
    }
    std::cout << "total area: " << totalArea << '\\n';
    std::cout << "largest perimeter: " << largestPerimeter << '\\n';
    return 0;
}`,
    solutionExplanation: `The class holds the two sides as private members and exposes two read-only member functions. \`main\` builds one object per rectangle, asks it for the two values and folds them into running totals.

**Why a class helps here**

The perimeter formula appears once, inside \`Rectangle\`. If the rule changes, one function changes. The increasing totals use \`long long\` because the total area of 1000 rectangles with sides up to 100,000 can reach 10^13, which does not fit in a 32-bit \`int\`.

**Common mistakes**

- Writing \`2 * width_ + height_\`: the perimeter doubles only one side. Use parentheses: \`2 * (width_ + height_)\`.
- Starting \`largestPerimeter\` at \`0\` is safe here because every rectangle has a positive perimeter. For values that can be negative, start from the first value instead.
- Using \`int\` for the return type of \`area()\`: \`100000 * 100000\` overflows.`,
    complexity: { time: 'O(n)', space: 'O(1)' },
    hints: [
      'Each member function can read `width_` and `height_` directly: they belong to the object it was called on.',
      '`area()` multiplies the two sides. `perimeter()` adds the two sides and doubles the sum, so that both sides are counted twice.',
      '1. `area()` returns `width_ * height_`. 2. `perimeter()` returns `2 * (width_ + height_)`. 3. Both are `const` and return `long long`.',
      '```\nlong long area() const { return width_ * height_; }\nlong long perimeter() const { return 2 * (width_ + height_); }\n```',
    ],
    tests: [
      {
        id: 't1',
        name: 'Example',
        input: '3\n2 3\n4 5\n1 1\n',
        expectedOutput: '6 10\n20 18\n1 4\ntotal area: 27\nlargest perimeter: 18',
      },
      {
        id: 't2',
        name: 'Single rectangle',
        input: '1\n10 10\n',
        expectedOutput: '100 40\ntotal area: 100\nlargest perimeter: 40',
      },
      {
        id: 't3',
        name: 'Thin rectangles',
        hidden: true,
        input: '2\n1 100\n50 2\n',
        expectedOutput: '100 202\n100 104\ntotal area: 200\nlargest perimeter: 202',
      },
      {
        id: 't4',
        name: 'Largest perimeter in the middle',
        hidden: true,
        input: '4\n3 4\n6 8\n5 5\n2 7\n',
        expectedOutput: '12 14\n48 28\n25 20\n14 18\ntotal area: 99\nlargest perimeter: 28',
      },
      {
        id: 't5',
        name: 'Large area needs 64-bit integers',
        hidden: true,
        input: '2\n100000 100000\n1000 1000\n',
        expectedOutput: '10000000000 400000\n1000000 4000\ntotal area: 10001000000\nlargest perimeter: 400000',
      },
    ],
  },

  /* ------------------------------------------------------------------ */
  /* 2. Clock Formatter                                                  */
  /* ------------------------------------------------------------------ */
  {
    id: 'oop-clock-format',
    title: 'Clock Formatter',
    difficulty: 'easy',
    topics: ['classes', 'constructors'],
    techniques: ['constructor normalisation', 'stream formatting'],
    estimatedMinutes: 10,
    xp: 20,
    statement:
      'Timestamps from a sensor are given as the number of seconds since midnight. Build a `ClockTime` class that converts the number into hours, minutes and seconds, and print each timestamp as `HH:MM:SS` with two digits for each field.\n\nAfter all timestamps, print the latest one in the same format.',
    inputFormat: 'Line 1: an integer `n`.\nNext `n` lines: one integer `seconds` per line.',
    outputFormat:
      '`n` lines: `<HH>:<MM>:<SS>` for each timestamp, in input order.\nThen one line: `latest: <HH>:<MM>:<SS>`.',
    constraints: ['1 <= n <= 1000', '0 <= seconds <= 86399', 'Hours range from 00 to 23; the clock never wraps past midnight.'],
    examples: [
      {
        input: '3\n0\n3661\n86399\n',
        output: '00:00:00\n01:01:01\n23:59:59\nlatest: 23:59:59',
        explanation:
          'In the sample, the third line is `latest: 23:59:59`. `3661` seconds is 1 hour, 1 minute and 1 second: `3661 = 3600 + 60 + 1`.',
      },
      { input: '1\n45296\n', output: '12:34:56\nlatest: 12:34:56' },
    ],
    edgeCases: [
      'Midnight: `0` becomes `00:00:00`.',
      'The last second of the day: `86399` becomes `23:59:59`.',
      'Values with zero minutes or zero seconds must still print two digits, for example `01:00:00`.',
      'Hours below 10 must print with a leading zero, for example `09:05:07`.',
    ],
    starterCode: `#include <iostream>
#include <iomanip>

class ClockTime {
public:
    // TODO: store the fields computed from totalSeconds.
    explicit ClockTime(int totalSeconds)
        : hours_(0), minutes_(0), seconds_(0) {
        (void)totalSeconds;
    }

    int hours() const { return hours_; }
    int minutes() const { return minutes_; }
    int seconds() const { return seconds_; }

private:
    int hours_;
    int minutes_;
    int seconds_;
};

void printTime(const ClockTime& t) {
    std::cout << std::setw(2) << std::setfill('0') << t.hours() << ':'
              << std::setw(2) << std::setfill('0') << t.minutes() << ':'
              << std::setw(2) << std::setfill('0') << t.seconds() << '\\n';
}

int main() {
    int n = 0;
    std::cin >> n;
    ClockTime latest(0);
    int latestSeconds = -1;
    for (int i = 0; i < n; ++i) {
        int total = 0;
        std::cin >> total;
        ClockTime t(total);
        printTime(t);
        if (total > latestSeconds) {
            latestSeconds = total;
            latest = t;
        }
    }
    std::cout << "latest: ";
    printTime(latest);
    return 0;
}`,
    solution: `#include <iostream>
#include <iomanip>

class ClockTime {
public:
    explicit ClockTime(int totalSeconds)
        : hours_(totalSeconds / 3600),
          minutes_((totalSeconds % 3600) / 60),
          seconds_(totalSeconds % 60) {}

    int hours() const { return hours_; }
    int minutes() const { return minutes_; }
    int seconds() const { return seconds_; }

private:
    int hours_;
    int minutes_;
    int seconds_;
};

void printTime(const ClockTime& t) {
    std::cout << std::setw(2) << std::setfill('0') << t.hours() << ':'
              << std::setw(2) << std::setfill('0') << t.minutes() << ':'
              << std::setw(2) << std::setfill('0') << t.seconds() << '\\n';
}

int main() {
    int n = 0;
    std::cin >> n;
    ClockTime latest(0);
    int latestSeconds = -1;
    for (int i = 0; i < n; ++i) {
        int total = 0;
        std::cin >> total;
        ClockTime t(total);
        printTime(t);
        if (total > latestSeconds) {
            latestSeconds = total;
            latest = t;
        }
    }
    std::cout << "latest: ";
    printTime(latest);
    return 0;
}`,
    solutionExplanation: `One division and two remainders split the input:

- Hours: \`totalSeconds / 3600\` (whole hours).
- Minutes: \`(totalSeconds % 3600) / 60\`, the seconds left after removing whole hours, divided by 60.
- Seconds: \`totalSeconds % 60\`.

The constructor does this work once, using the member initializer list, so every \`ClockTime\` object holds a consistent triple. The accessors then just read the fields.

**Printing with leading zeros**

\`std::setw(2)\` sets the minimum width for the **next** value only, and \`std::setfill('0')\` chooses the padding character. Repeat \`setw(2)\` before each field. Forgetting to reset the width is not a problem, because \`setw\` resets itself after every output.

**A constructor detail**

The constructor is marked \`explicit\` so that an \`int\` is not silently converted into a \`ClockTime\`. \`main\` also keeps the raw seconds in \`latestSeconds\` to compare timestamps: comparing formatted strings would work for \`HH:MM:SS\` but only by luck of the format.`,
    complexity: { time: 'O(n)', space: 'O(1)' },
    hints: [
      'One hour is 3600 seconds and one minute is 60 seconds. Use division for the whole units and `%` for the remainder.',
      'Hours come from `totalSeconds / 3600`. Remove those seconds with `totalSeconds % 3600`, then divide by 60 for the minutes and take `% 60` for the seconds.',
      '1. `hours_ = totalSeconds / 3600`. 2. `minutes_ = (totalSeconds % 3600) / 60`. 3. `seconds_ = totalSeconds % 60`. 4. Initialise the members in the initializer list.',
      '```\nClockTime(total):\n    hours_   = total / 3600\n    minutes_ = (total % 3600) / 60\n    seconds_ = total % 60\n```',
    ],
    tests: [
      { id: 't1', name: 'Example', input: '3\n0\n3661\n86399\n', expectedOutput: '00:00:00\n01:01:01\n23:59:59\nlatest: 23:59:59' },
      { id: 't2', name: 'Single timestamp', input: '1\n45296\n', expectedOutput: '12:34:56\nlatest: 12:34:56' },
      { id: 't3', name: 'Latest is first', hidden: true, input: '2\n86399\n3600\n', expectedOutput: '23:59:59\n01:00:00\nlatest: 23:59:59' },
      { id: 't4', name: 'Leading zeros', hidden: true, input: '3\n59\n60\n3609\n', expectedOutput: '00:00:59\n00:01:00\n01:00:09\nlatest: 01:00:09' },
      { id: 't5', name: 'Same timestamp twice', hidden: true, input: '2\n5400\n5400\n', expectedOutput: '01:30:00\n01:30:00\nlatest: 01:30:00' },
    ],
  },

  /* ------------------------------------------------------------------ */
  /* 3. Fraction Sum                                                     */
  /* ------------------------------------------------------------------ */
  {
    id: 'oop-fraction-sum',
    title: 'Fraction Sum',
    difficulty: 'intermediate',
    topics: ['classes', 'operator-overloading'],
    techniques: ['greatest common divisor', 'value type'],
    estimatedMinutes: 20,
    xp: 35,
    statement:
      'Build a reduced fraction type and use it to add a list of fractions.\n\nA fraction is a pair `p/q` with `q != 0`. Its reduced form has a positive denominator and no common divisor greater than 1 between the numerator and the denominator. For example, `6/8` becomes `3/4`, and `3/-6` becomes `-1/2`.\n\nAdd all fractions with the `+` operator and print the reduced result. A zero result prints as `0/1`.',
    inputFormat: 'Line 1: an integer `n`.\nNext `n` lines: two integers `p q`, the numerator and denominator of one fraction.',
    outputFormat: 'One line: the reduced sum as `p/q`, with `q > 0`. Print `0/1` when the sum is zero.',
    constraints: ['1 <= n <= 20', '-1000 <= p <= 1000', '-1000 <= q <= 1000', 'q is never 0', 'The unreduced numerator and denominator can exceed 32-bit `int` during addition; use `long long`.'],
    examples: [
      {
        input: '2\n1 2\n1 3\n',
        output: '5/6',
        explanation: '`1/2 + 1/3 = 3/6 + 2/6 = 5/6`. The numerator and denominator share no divisor greater than 1.',
      },
      { input: '2\n1 4\n1 4\n', output: '1/2', explanation: '`2/4` reduces to `1/2`.' },
    ],
    edgeCases: [
      'A negative denominator, such as `3/-6`: move the sign to the numerator, giving `-1/2`.',
      'A result of zero prints as `0/1`, not `0/5` or `0/-1`.',
      'Fractions that cancel completely, such as `1/3 + -1/3`.',
      'Results that add up to a whole number, such as `1/2 + 1/3 + 1/6 = 1/1`.',
    ],
    starterCode: `#include <iostream>
#include <numeric>

class Fraction {
public:
    // TODO: store the fraction with a positive denominator, in lowest terms.
    // Hint: if denominator < 0, negate both; then divide both by gcd.
    Fraction(long long numerator, long long denominator)
        : num_(numerator), den_(denominator) {}

    // TODO: return a new reduced Fraction equal to a + b.
    Fraction operator+(const Fraction& other) const {
        return Fraction(0, 1);
    }

    long long numerator() const { return num_; }
    long long denominator() const { return den_; }

private:
    long long num_;
    long long den_;
};

int main() {
    int n = 0;
    std::cin >> n;
    Fraction sum(0, 1);
    for (int i = 0; i < n; ++i) {
        long long p = 0;
        long long q = 1;
        std::cin >> p >> q;
        sum = sum + Fraction(p, q);
    }
    std::cout << sum.numerator() << '/' << sum.denominator() << '\\n';
    return 0;
}`,
    solution: `#include <iostream>
#include <numeric>

class Fraction {
public:
    Fraction(long long numerator, long long denominator)
        : num_(numerator), den_(denominator) {
        normalise();
    }

    Fraction operator+(const Fraction& other) const {
        return Fraction(num_ * other.den_ + other.num_ * den_, den_ * other.den_);
    }

    long long numerator() const { return num_; }
    long long denominator() const { return den_; }

private:
    void normalise() {
        if (den_ < 0) {
            num_ = -num_;
            den_ = -den_;
        }
        if (num_ == 0) {
            den_ = 1;
            return;
        }
        long long g = std::gcd(num_ < 0 ? -num_ : num_, den_);
        num_ /= g;
        den_ /= g;
    }

    long long num_;
    long long den_;
};

int main() {
    int n = 0;
    std::cin >> n;
    Fraction sum(0, 1);
    for (int i = 0; i < n; ++i) {
        long long p = 0;
        long long q = 1;
        std::cin >> p >> q;
        sum = sum + Fraction(p, q);
    }
    std::cout << sum.numerator() << '/' << sum.denominator() << '\\n';
    return 0;
}`,
    solutionExplanation: `A fraction has an invariant: the denominator is positive and the numerator and denominator share no divisor greater than 1. The constructor restores the invariant with a private \`normalise()\` step, so every \`Fraction\` object is always in reduced form.

**Addition**

\`a/b + c/d = (a*d + c*b) / (b*d)\`. Building the result through the constructor reduces it automatically, so the sum stays small as the loop continues. Reducing after every addition also keeps the numbers small enough for values of this size.

**Sign handling**

If the denominator is negative, negate both parts. Two sign flips never change the value of the fraction, and afterwards the denominator is positive. Zero is a special case: without it, \`0/6\` would reduce to \`0/1\` anyway, but \`0/-3\` needs the denominator fixed to 1 explicitly after the sign step.

**Common mistakes**

- Reducing only with \`std::gcd(num, den)\` on a negative numerator: \`std::gcd\` returns a non-negative result in C++, so the division still works, but the sign must be fixed first or the denominator may stay negative.
- Using \`int\` during addition: \`den_ * other.den_\` can overflow, so both fields are \`long long\`.`,
    complexity: { time: 'O(n log V)', space: 'O(1)' },
    hints: [
      'Keep the fraction in one canonical form. Every object should have a positive denominator and no common factor between the top and bottom.',
      'To add `a/b` and `c/d`, use the common denominator `b*d`: the result is `(a*d + c*b) / (b*d)`. Reduce it straight away in the constructor.',
      '1. In the constructor, if the denominator is negative, negate both parts. 2. If the numerator is zero, set the denominator to `1` and stop. 3. Divide both by `std::gcd` of their absolute values. 4. In `operator+`, return a new `Fraction` built from `num_ * other.den_ + other.num_ * den_` over `den_ * other.den_`.',
      '```\nnormalise():\n    if den < 0: num = -num; den = -den\n    if num == 0: den = 1; return\n    g = gcd(|num|, den)\n    num /= g; den /= g\noperator+(other):\n    return Fraction(num*other.den + other.num*den, den*other.den)\n```',
    ],
    tests: [
      { id: 't1', name: 'Example', input: '2\n1 2\n1 3\n', expectedOutput: '5/6' },
      { id: 't2', name: 'Reduces to one half', input: '2\n1 4\n1 4\n', expectedOutput: '1/2' },
      { id: 't3', name: 'Sum is zero', hidden: true, input: '2\n1 3\n-1 3\n', expectedOutput: '0/1' },
      { id: 't4', name: 'Negative denominator', hidden: true, input: '1\n3 -6\n', expectedOutput: '-1/2' },
      { id: 't5', name: 'Sum is a whole number', hidden: true, input: '3\n1 2\n1 3\n1 6\n', expectedOutput: '1/1' },
      { id: 't6', name: 'Three fractions', hidden: true, input: '3\n2 3\n1 6\n1 6\n', expectedOutput: '1/1' },
      { id: 't7', name: 'Mixed signs', hidden: true, input: '3\n5 7\n-2 7\n1 -7\n', expectedOutput: '2/7' },
    ],
  },

  /* ------------------------------------------------------------------ */
  /* 4. Matrix Multiply                                                  */
  /* ------------------------------------------------------------------ */
  {
    id: 'oop-matrix-multiply',
    title: 'Matrix Multiply',
    difficulty: 'intermediate',
    topics: ['classes', 'operator-overloading'],
    techniques: ['square matrix', 'triple loop'],
    estimatedMinutes: 20,
    xp: 40,
    statement:
      'A small class `Matrix` stores a square matrix of integers. Overload `operator*` so that `a * b` returns the matrix product, then print the product of two input matrices.\n\nFor two `n × n` matrices `A` and `B`, the product `C` has entries `C[i][j] = A[i][0]*B[0][j] + A[i][1]*B[1][j] + ... + A[i][n-1]*B[n-1][j]`.',
    inputFormat: 'Line 1: an integer `n`.\nNext `n` lines: `n` integers, the rows of `A`.\nNext `n` lines: `n` integers, the rows of `B`.',
    outputFormat: '`n` lines: `n` space-separated integers each, the rows of `A * B`.',
    constraints: ['1 <= n <= 50', '-100 <= value <= 100', 'Use `long long` for the cells and the accumulator.'],
    examples: [
      {
        input: '2\n1 2\n3 4\n5 6\n7 8\n',
        output: '19 22\n43 50',
        explanation: 'Row 0 of the product is `[1*5 + 2*7, 1*6 + 2*8] = [19, 22]`. Row 1 is `[3*5 + 4*7, 3*6 + 4*8] = [43, 50]`.',
      },
      { input: '1\n5\n-3\n', output: '-15', explanation: 'A 1×1 product is a single multiplication: `5 * -3 = -15`.' },
    ],
    edgeCases: [
      '`n = 1`: the product is one multiplication.',
      'Negative entries and subtraction in the sum.',
      'An identity matrix times `B` gives `B`.',
      'A zero matrix times anything gives a zero matrix.',
    ],
    starterCode: `#include <iostream>
#include <vector>

class Matrix {
public:
    explicit Matrix(int n) : n_(n), cell_(n, std::vector<long long>(n, 0)) {}

    int size() const { return n_; }
    long long& at(int row, int col) { return cell_[row][col]; }
    long long at(int row, int col) const { return cell_[row][col]; }

    // TODO: return the n x n product of *this and other.
    Matrix operator*(const Matrix& other) const {
        Matrix result(n_);
        return result;
    }

private:
    int n_;
    std::vector<std::vector<long long>> cell_;
};

int main() {
    int n = 0;
    std::cin >> n;
    Matrix a(n);
    Matrix b(n);
    for (int i = 0; i < n; ++i) {
        for (int j = 0; j < n; ++j) {
            std::cin >> a.at(i, j);
        }
    }
    for (int i = 0; i < n; ++i) {
        for (int j = 0; j < n; ++j) {
            std::cin >> b.at(i, j);
        }
    }
    Matrix c = a * b;
    for (int i = 0; i < n; ++i) {
        for (int j = 0; j < n; ++j) {
            std::cout << c.at(i, j) << (j + 1 < n ? ' ' : '\\n');
        }
    }
    return 0;
}`,
    solution: `#include <iostream>
#include <vector>

class Matrix {
public:
    explicit Matrix(int n) : n_(n), cell_(n, std::vector<long long>(n, 0)) {}

    int size() const { return n_; }
    long long& at(int row, int col) { return cell_[row][col]; }
    long long at(int row, int col) const { return cell_[row][col]; }

    Matrix operator*(const Matrix& other) const {
        Matrix result(n_);
        for (int i = 0; i < n_; ++i) {
            for (int k = 0; k < n_; ++k) {
                long long left = cell_[i][k];
                if (left == 0) continue;
                for (int j = 0; j < n_; ++j) {
                    result.cell_[i][j] += left * other.cell_[k][j];
                }
            }
        }
        return result;
    }

private:
    int n_;
    std::vector<std::vector<long long>> cell_;
};

int main() {
    int n = 0;
    std::cin >> n;
    Matrix a(n);
    Matrix b(n);
    for (int i = 0; i < n; ++i) {
        for (int j = 0; j < n; ++j) {
            std::cin >> a.at(i, j);
        }
    }
    for (int i = 0; i < n; ++i) {
        for (int j = 0; j < n; ++j) {
            std::cin >> b.at(i, j);
        }
    }
    Matrix c = a * b;
    for (int i = 0; i < n; ++i) {
        for (int j = 0; j < n; ++j) {
            std::cout << c.at(i, j) << (j + 1 < n ? ' ' : '\\n');
        }
    }
    return 0;
}`,
    solutionExplanation: `The product is built with three loops in the order \`i\`, \`k\`, \`j\`. For each cell \`(i, k)\` of the left matrix, its value \`left\` is added to the whole row \`i\` of the result:

\`result[i][j] += left * other[k][j]\`

That is the same sum as the definition, grouped so that each \`other\` row is read once for a given \`left\`. Skipping zero values of \`left\` is a small optimisation that also makes identity matrices cheap. The complexity stays O(n³) time and O(n²) space for the result.

**Why a member operator works here**

The left operand is a \`Matrix\`, so \`operator*\` can be a member function. It takes \`other\` as a \`const\` reference and returns a new \`Matrix\` by value.

**Common mistakes**

- Using \`int\` for the accumulator: with \`n = 50\` and values up to 100, one cell can reach \`50 * 100 * 100 = 500000\`, and larger limits overflow \`int\` quickly.
- Reversing the \`k\` and \`j\` loops when indexing: the formula needs \`A[i][k] * B[k][j]\`, not \`A[i][j] * B[k][j]\`.`,
    complexity: { time: 'O(n³)', space: 'O(n²)' },
    hints: [
      'Each cell of the result is a dot product of one row of `A` with one column of `B`.',
      'Use three indices: `i` for the result row, `k` for the shared inner dimension, `j` for the result column. Add `cell_[i][k] * other.cell_[k][j]` into `result.cell_[i][j]`.',
      '1. Create `Matrix result(n_)`. 2. For each `i`, `k`, `j`: `result.cell_[i][j] += cell_[i][k] * other.cell_[k][j]`. 3. Return `result`. Optionally skip when `cell_[i][k] == 0`.',
      '```\nresult = Matrix(n)\nfor i in 0..n-1:\n  for k in 0..n-1:\n    for j in 0..n-1:\n      result[i][j] += this[i][k] * other[k][j]\nreturn result\n```',
    ],
    tests: [
      { id: 't1', name: 'Example', input: '2\n1 2\n3 4\n5 6\n7 8\n', expectedOutput: '19 22\n43 50' },
      { id: 't2', name: 'One by one', input: '1\n5\n-3\n', expectedOutput: '-15' },
      {
        id: 't3',
        name: 'Identity on the left',
        hidden: true,
        input: '3\n1 0 0\n0 1 0\n0 0 1\n1 2 3\n4 5 6\n7 8 9\n',
        expectedOutput: '1 2 3\n4 5 6\n7 8 9',
      },
      {
        id: 't4',
        name: 'Negative entries',
        hidden: true,
        input: '2\n0 -1\n2 3\n4 5\n-6 7\n',
        expectedOutput: '6 -7\n-10 31',
      },
      {
        id: 't5',
        name: 'Zero matrix',
        hidden: true,
        input: '2\n0 0\n0 0\n9 8\n7 6\n',
        expectedOutput: '0 0\n0 0',
      },
      {
        id: 't6',
        name: 'Order matters',
        hidden: true,
        input: '2\n1 2\n3 4\n0 1\n1 0\n',
        expectedOutput: '2 1\n4 3',
      },
    ],
  },

  /* ------------------------------------------------------------------ */
  /* 5. Polymorphic Shape Areas                                          */
  /* ------------------------------------------------------------------ */
  {
    id: 'oop-shape-areas',
    title: 'Polymorphic Shape Areas',
    difficulty: 'intermediate',
    topics: ['inheritance', 'polymorphism'],
    techniques: ['abstract base class', 'virtual dispatch'],
    estimatedMinutes: 20,
    xp: 40,
    statement:
      'A drawing tool reports the total area of a mixed list of shapes. Each input line describes one shape:\n\n- `R w h`: a rectangle with width `w` and height `h`, area `w * h`.\n- `T b h`: a triangle with base `b` and height `h`, area `b * h / 2`.\n- `C r`: a circle with radius `r`, area `3.14159 * r * r`.\n\nComplete the class hierarchy and print each area and the total, both with two decimal places.',
    inputFormat: 'Line 1: an integer `n`.\nNext `n` lines: `R w h`, `T b h` or `C r`, with integer values.',
    outputFormat: '`n` lines: the area of each shape in input order, with two decimal places.\nThen one line: `total area: <sum>` with two decimal places.',
    constraints: ['1 <= n <= 1000', '0 <= w, h, b, r <= 1000', 'Use the value `3.14159` for π.'],
    examples: [
      {
        input: '3\nR 3 4\nT 3 5\nC 2\n',
        output: '12.00\n7.50\n12.57\ntotal area: 32.07',
        explanation:
          'Rectangle: `3 * 4 = 12`. Triangle: `3 * 5 / 2 = 7.5`. Circle: `3.14159 * 4 = 12.56636`, which prints as `12.57`.',
      },
      { input: '2\nC 1\nR 1 1\n', output: '3.14\n1.00\ntotal area: 4.14' },
    ],
    edgeCases: [
      'Zero height or radius: the area is `0.00`.',
      'A triangle with odd base and height gives a `.50` area, for example `3 * 5 / 2 = 7.50`.',
      'The total must be the sum of the unrounded areas, printed once with two decimals.',
      'A circle is the only shape that uses π; use `3.14159`, not `3.14`, for the calculation.',
    ],
    starterCode: `#include <iostream>
#include <iomanip>
#include <memory>
#include <string>
#include <vector>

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

class Circle : public Shape {
public:
    explicit Circle(double r) : r_(r) {}
    double area() const override { return 3.14159 * r_ * r_; }
private:
    double r_;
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
    int n = 0;
    std::cin >> n;
    std::vector<std::unique_ptr<Shape>> shapes;
    for (int i = 0; i < n; ++i) {
        char kind = ' ';
        std::cin >> kind;
        if (kind == 'R') {
            double w = 0.0, h = 0.0;
            std::cin >> w >> h;
            shapes.push_back(std::make_unique<Rectangle>(w, h));
        } else if (kind == 'T') {
            double b = 0.0, h = 0.0;
            std::cin >> b >> h;
            shapes.push_back(std::make_unique<Triangle>(b, h));
        } else {
            double r = 0.0;
            std::cin >> r;
            shapes.push_back(std::make_unique<Circle>(r));
        }
    }
    double total = 0.0;
    std::cout << std::fixed << std::setprecision(2);
    for (const auto& shape : shapes) {
        double a = shape->area();
        total += a;
        std::cout << a << '\\n';
    }
    std::cout << "total area: " << total << '\\n';
    return 0;
}`,
    solution: `#include <iostream>
#include <iomanip>
#include <memory>
#include <string>
#include <vector>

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

class Circle : public Shape {
public:
    explicit Circle(double r) : r_(r) {}
    double area() const override { return 3.14159 * r_ * r_; }
private:
    double r_;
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
    int n = 0;
    std::cin >> n;
    std::vector<std::unique_ptr<Shape>> shapes;
    for (int i = 0; i < n; ++i) {
        char kind = ' ';
        std::cin >> kind;
        if (kind == 'R') {
            double w = 0.0, h = 0.0;
            std::cin >> w >> h;
            shapes.push_back(std::make_unique<Rectangle>(w, h));
        } else if (kind == 'T') {
            double b = 0.0, h = 0.0;
            std::cin >> b >> h;
            shapes.push_back(std::make_unique<Triangle>(b, h));
        } else {
            double r = 0.0;
            std::cin >> r;
            shapes.push_back(std::make_unique<Circle>(r));
        }
    }
    double total = 0.0;
    std::cout << std::fixed << std::setprecision(2);
    for (const auto& shape : shapes) {
        double a = shape->area();
        total += a;
        std::cout << a << '\\n';
    }
    std::cout << "total area: " << total << '\\n';
    return 0;
}`,
    solutionExplanation: `\`Shape\` is an abstract base class: it declares \`area()\` as a pure virtual function and a virtual destructor, and nothing else. Each concrete shape stores its own dimensions and overrides \`area()\`.

\`main\` keeps every object in a \`std::vector<std::unique_ptr<Shape>>\`. When it calls \`shape->area()\`, virtual dispatch reaches the override of the object’s real type (rectangle, triangle or circle) without the loop knowing which one it holds.

**Why the virtual destructor matters**

When the vector is destroyed, each \`unique_ptr<Shape>\` deletes its object through a \`Shape\` pointer. With \`virtual ~Shape() = default;\` the derived destructor runs as well. Without it, that delete would be undefined behaviour.

**Formatting**

\`std::fixed\` and \`std::setprecision(2)\` are set once before the loop, so every value prints with two decimals. The total is accumulated from the unrounded areas and printed once at the end, which avoids rounding drift.

**Common mistakes**

- Using \`/ 2\` instead of \`/ 2.0\` in \`Triangle::area\`: with two integer-valued doubles it still works because the operands are \`double\`, but with integer fields it would truncate. Keep the fields and the divisor as floating point.
- Storing shapes by value in a \`std::vector<Shape>\`: the class is abstract and cannot be instantiated; even for a concrete base, by-value storage slices the derived objects.`,
    complexity: { time: 'O(n)', space: 'O(n)' },
    hints: [
      '`Shape` declares what every shape can do. Each derived class must answer `area()` in its own way.',
      'A triangle’s area is half the product of base and height. Keep the `override` keyword and the `const` qualifier exactly as the base declares them.',
      '1. In `Triangle::area`, return `base_ * height_ / 2.0`. 2. Leave `main` and the other classes unchanged; the base pointer loop already calls the right override.',
      '```\ndouble area() const override { return base_ * height_ / 2.0; }\n```',
    ],
    tests: [
      { id: 't1', name: 'Example', input: '3\nR 3 4\nT 3 5\nC 2\n', expectedOutput: '12.00\n7.50\n12.57\ntotal area: 32.07' },
      { id: 't2', name: 'Circle and square', input: '2\nC 1\nR 1 1\n', expectedOutput: '3.14\n1.00\ntotal area: 4.14' },
      { id: 't3', name: 'Odd triangle sides', hidden: true, input: '2\nT 7 4\nR 5 5\n', expectedOutput: '14.00\n25.00\ntotal area: 39.00' },
      { id: 't4', name: 'Large circle', hidden: true, input: '3\nC 10\nT 1 1\nR 2 2\n', expectedOutput: '314.16\n0.50\n4.00\ntotal area: 318.66' },
      { id: 't5', name: 'Zero sizes', hidden: true, input: '3\nR 0 5\nT 0 0\nC 0\n', expectedOutput: '0.00\n0.00\n0.00\ntotal area: 0.00' },
      { id: 't6', name: 'Only triangles', hidden: true, input: '2\nT 5 3\nT 1 1\n', expectedOutput: '7.50\n0.50\ntotal area: 8.00' },
    ],
  },

  /* ------------------------------------------------------------------ */
  /* 6. Polymorphic Payroll                                              */
  /* ------------------------------------------------------------------ */
  {
    id: 'oop-polymorphic-payroll',
    title: 'Polymorphic Payroll',
    difficulty: 'intermediate',
    topics: ['inheritance', 'polymorphism'],
    techniques: ['abstract base class', 'virtual function'],
    estimatedMinutes: 20,
    xp: 40,
    statement:
      'A company pays two kinds of employees each week:\n\n- `S base`: a salaried employee, paid `base` every week.\n- `H rate hours`: an hourly employee, paid `rate` for each of the first 40 hours. Each hour beyond 40 is paid at one and a half times the rate: `(hours - 40) * rate * 3 / 2`.\n\nHourly rates are always even, so every payment is a whole number. Use an abstract `Employee` base class with a virtual `pay()` function and print the total payroll.',
    inputFormat: 'Line 1: an integer `n`.\nNext `n` lines: `S base` or `H rate hours`, all integers.',
    outputFormat: 'One line: the total weekly payroll as an integer.',
    constraints: ['1 <= n <= 1000', '0 <= base <= 100000', '0 <= rate <= 1000, always even', '0 <= hours <= 200', 'Use `long long` for the total.'],
    examples: [
      {
        input: '3\nS 3000\nH 20 50\nH 40 45\n',
        output: '6000',
        explanation:
          'Salaried: `3000`. Hourly 50 h at rate 20: `20 * 40 + 10 * 20 * 3 / 2 = 800 + 300 = 1100`. Hourly 45 h at rate 40: `40 * 40 + 5 * 40 * 3 / 2 = 1600 + 300 = 1900`. Total: `3000 + 1100 + 1900 = 6000`.',
      },
      { input: '1\nH 30 10\n', output: '300', explanation: 'Ten hours at rate 30, with no overtime: `30 * 10 = 300`.' },
    ],
    edgeCases: [
      'Exactly 40 hours: no overtime pay.',
      'One hour of overtime: `rate * 40 + rate * 3 / 2`.',
      'A salaried employee with a base of 0 contributes 0.',
      'More than 100 hours: only the hours beyond 40 get the higher rate.',
    ],
    starterCode: `#include <iostream>
#include <memory>
#include <string>
#include <vector>

class Employee {
public:
    virtual ~Employee() = default;
    virtual long long pay() const = 0;
};

class Salaried : public Employee {
public:
    explicit Salaried(long long base) : base_(base) {}
    long long pay() const override { return base_; }
private:
    long long base_;
};

class Hourly : public Employee {
public:
    Hourly(long long rate, long long hours) : rate_(rate), hours_(hours) {}

    // TODO: first 40 hours at rate_; extra hours at 1.5 * rate_
    // (rate_ is even, so (hours_ - 40) * rate_ * 3 / 2 is exact).
    long long pay() const override {
        return 0;
    }

private:
    long long rate_;
    long long hours_;
};

int main() {
    int n = 0;
    std::cin >> n;
    std::vector<std::unique_ptr<Employee>> staff;
    for (int i = 0; i < n; ++i) {
        char kind = ' ';
        std::cin >> kind;
        if (kind == 'S') {
            long long base = 0;
            std::cin >> base;
            staff.push_back(std::make_unique<Salaried>(base));
        } else {
            long long rate = 0;
            long long hours = 0;
            std::cin >> rate >> hours;
            staff.push_back(std::make_unique<Hourly>(rate, hours));
        }
    }
    long long total = 0;
    for (const auto& employee : staff) {
        total += employee->pay();
    }
    std::cout << total << '\\n';
    return 0;
}`,
    solution: `#include <iostream>
#include <memory>
#include <string>
#include <vector>

class Employee {
public:
    virtual ~Employee() = default;
    virtual long long pay() const = 0;
};

class Salaried : public Employee {
public:
    explicit Salaried(long long base) : base_(base) {}
    long long pay() const override { return base_; }
private:
    long long base_;
};

class Hourly : public Employee {
public:
    Hourly(long long rate, long long hours) : rate_(rate), hours_(hours) {}

    long long pay() const override {
        if (hours_ <= 40) {
            return rate_ * hours_;
        }
        return rate_ * 40 + (hours_ - 40) * rate_ * 3 / 2;
    }

private:
    long long rate_;
    long long hours_;
};

int main() {
    int n = 0;
    std::cin >> n;
    std::vector<std::unique_ptr<Employee>> staff;
    for (int i = 0; i < n; ++i) {
        char kind = ' ';
        std::cin >> kind;
        if (kind == 'S') {
            long long base = 0;
            std::cin >> base;
            staff.push_back(std::make_unique<Salaried>(base));
        } else {
            long long rate = 0;
            long long hours = 0;
            std::cin >> rate >> hours;
            staff.push_back(std::make_unique<Hourly>(rate, hours));
        }
    }
    long long total = 0;
    for (const auto& employee : staff) {
        total += employee->pay();
    }
    std::cout << total << '\\n';
    return 0;
}`,
    solutionExplanation: `The payroll loop only knows \`Employee\`. Each subclass answers \`pay()\` for itself: \`Salaried\` returns its base, \`Hourly\` splits the hours into regular and overtime.

For an hourly employee with more than 40 hours:

\`rate * 40 + (hours - 40) * rate * 3 / 2\`

The rate is guaranteed even, so \`rate * 3 / 2\` is exact and the whole expression can stay in integers. \`long long\` is used throughout because the total across 1000 employees can exceed the 32-bit range.

**Why the hierarchy helps**

Adding a new kind of employee (a contractor, say) means adding one class with its own \`pay()\`. The loop in \`main\` does not change. That is the open/closed idea behind polymorphism: new behaviour, same interface.

**Common mistakes**

- Paying overtime to all hours: \`rate * hours * 3 / 2\` gives too much. Only the hours beyond 40 get the higher rate.
- Overflowing \`int\`: \`(hours - 40) * rate * 3\` can reach \`160 * 1000 * 3 = 480000\`, which is fine alone, but the running total across many employees is not.`,
    complexity: { time: 'O(n)', space: 'O(n)' },
    hints: [
      'Each kind of employee calculates pay differently. Put the common interface in the base class and the calculation in each derived class.',
      'For an hourly employee, first check whether `hours_` is at most 40. If it is, pay is simply `rate_ * hours_`. Otherwise split the hours into the first 40 and the extra.',
      '1. If `hours_ <= 40`, return `rate_ * hours_`. 2. Otherwise return `rate_ * 40 + (hours_ - 40) * rate_ * 3 / 2`. 3. Keep the `override` keyword and `const`.',
      '```\nif hours <= 40: return rate * hours\nreturn rate * 40 + (hours - 40) * rate * 3 / 2\n```',
    ],
    tests: [
      { id: 't1', name: 'Example', input: '3\nS 3000\nH 20 50\nH 40 45\n', expectedOutput: '6000' },
      { id: 't2', name: 'No overtime', input: '1\nH 30 10\n', expectedOutput: '300' },
      { id: 't3', name: 'Salaried only', hidden: true, input: '2\nS 123456\nS 0\n', expectedOutput: '123456' },
      { id: 't4', name: 'One hour of overtime', hidden: true, input: '2\nS 0\nH 10 41\n', expectedOutput: '415' },
      { id: 't5', name: 'Boundary at forty hours', hidden: true, input: '3\nH 100 40\nH 100 60\nS 5000\n', expectedOutput: '16000' },
      { id: 't6', name: 'Zero hours', hidden: true, input: '2\nH 50 0\nS 750\n', expectedOutput: '750' },
    ],
  },

  /* ------------------------------------------------------------------ */
  /* 7. Deep Copy Array                                                  */
  /* ------------------------------------------------------------------ */
  {
    id: 'oop-deep-copy-array',
    title: 'Deep Copy Array',
    difficulty: 'intermediate',
    topics: ['rule-of-five', 'classes', 'dynamic-memory'],
    techniques: ['Rule of Three', 'deep copy'],
    estimatedMinutes: 22,
    xp: 45,
    statement:
      '`IntArray` owns a dynamic array of integers. It has a constructor, a destructor, and a setter. Its copy constructor and copy assignment operator are still the shallow versions the compiler would write: they copy the pointer, so two objects share one array.\n\nReplace both with **deep copies** so that each object owns its own array. Do not change `main` or the other member functions. `main` makes a copy with the copy constructor, makes another with copy assignment, changes the first value of the copied object, and prints all three objects. The original must stay unchanged.',
    inputFormat: 'Line 1: an integer `n`.\nLine 2: `n` space-separated integers.',
    outputFormat:
      'Line 1: `a: ` followed by the values of `a`.\nLine 2: `b: ` followed by the values of `b`.\nLine 3: `c: ` followed by the values of `c`.',
    constraints: ['1 <= n <= 1000', '-1000000 <= value <= 1000000', 'Two objects must never share one array.'],
    examples: [
      {
        input: '3\n1 2 3\n',
        output: 'a: 1 2 3\nb: -1 2 3\nc: 1 2 3',
        explanation: '`b` starts as a copy of `a`, then its first value becomes `-1`. `c` is copied from `a` with `=`, so both `a` and `c` keep the original values.',
      },
      { input: '1\n5\n', output: 'a: 5\nb: -1\nc: 5', explanation: 'With a shallow copy, `b.set(0, -1)` would also change `a`.' },
    ],
    edgeCases: [
      'Single element: the copy still needs its own one-element array.',
      'Assigning to an object that already owns an array: free the old array before taking new values.',
      'Self-assignment `a = a`: handle it without freeing the data being copied.',
      'Zero or negative values inside the array.',
    ],
    starterCode: `#include <iostream>

class IntArray {
public:
    explicit IntArray(int size) : data_(new int[size]), size_(size) {}

    IntArray() : data_(nullptr), size_(0) {}

    // TODO: deep copy: allocate your own array and copy the values.
    IntArray(const IntArray& other) : data_(other.data_), size_(other.size_) {}

    // TODO: deep copy assignment: handle self-assignment, free the old array,
    // allocate a new one, copy the values, and return *this.
    IntArray& operator=(const IntArray& other) {
        (void)other;
        return *this;
    }

    ~IntArray() { delete[] data_; }

    void set(int index, int value) { data_[index] = value; }
    int get(int index) const { return data_[index]; }
    int size() const { return size_; }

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
    IntArray a(n);
    for (int i = 0; i < n; ++i) {
        int v = 0;
        std::cin >> v;
        a.set(i, v);
    }
    IntArray b = a;
    IntArray c;
    c = a;
    b.set(0, -1);
    std::cout << "a: ";
    a.print();
    std::cout << "b: ";
    b.print();
    std::cout << "c: ";
    c.print();
    return 0;
}`,
    solution: `#include <iostream>

class IntArray {
public:
    explicit IntArray(int size) : data_(new int[size]), size_(size) {}

    IntArray() : data_(nullptr), size_(0) {}

    IntArray(const IntArray& other)
        : data_(new int[other.size_]), size_(other.size_) {
        for (int i = 0; i < size_; ++i) {
            data_[i] = other.data_[i];
        }
    }

    IntArray& operator=(const IntArray& other) {
        if (this == &other) {
            return *this;
        }
        int* fresh = new int[other.size_];
        for (int i = 0; i < other.size_; ++i) {
            fresh[i] = other.data_[i];
        }
        delete[] data_;
        data_ = fresh;
        size_ = other.size_;
        return *this;
    }

    ~IntArray() { delete[] data_; }

    void set(int index, int value) { data_[index] = value; }
    int get(int index) const { return data_[index]; }
    int size() const { return size_; }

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
    IntArray a(n);
    for (int i = 0; i < n; ++i) {
        int v = 0;
        std::cin >> v;
        a.set(i, v);
    }
    IntArray b = a;
    IntArray c;
    c = a;
    b.set(0, -1);
    std::cout << "a: ";
    a.print();
    std::cout << "b: ";
    b.print();
    std::cout << "c: ";
    c.print();
    return 0;
}`,
    solutionExplanation: `Each object must own its own memory. The copy constructor allocates a new array of the right size and copies the values. Copy assignment does the same, but first it must deal with the array the object already owns.

**The correct order in copy assignment**

1. Check for self-assignment: if \`this == &other\`, return immediately. Without this check, the delete below would free the data you are about to copy from.
2. Allocate and fill the new array **before** freeing the old one. If the allocation throws, the object is still valid.
3. Free the old array, then store the new pointer and size.
4. Return \`*this\` so that chained assignment works.

**Common mistakes**

- Freeing the old array first and then reading from \`other\`: if \`other\` is the same object, the data is already gone.
- Copying the pointer in either function: then \`b.set(0, -1)\` changes \`a\`, and both destructors free the same memory.
- Using \`memcpy\` on objects with constructors: not an issue for plain \`int\`, but dangerous in general.

**A simpler option**

In real code, replace the three special members with a \`std::vector<int>\` member and delete them. That is the Rule of Zero; this problem exists so you can see what the vector does for you.`,
    complexity: { time: 'O(n)', space: 'O(n)' },
    hints: [
      'A deep copy does not copy the pointer. It allocates its own memory and copies the values across.',
      'For the constructor, allocate `new int[other.size_]` in the initializer list and loop over the elements. For `operator=`, guard against self-assignment, copy into a new array first, then free the old one.',
      '1. Copy constructor: `data_(new int[other.size_]), size_(other.size_)`, then copy each element. 2. Copy assignment: `if (this == &other) return *this;`, allocate `fresh`, copy, `delete[] data_`, assign `data_ = fresh; size_ = other.size_; return *this;`.',
      '```\nIntArray(const IntArray& o): data_(new int[o.size_]), size_(o.size_) {\n    for i: data_[i] = o.data_[i];\n}\nIntArray& operator=(const IntArray& o) {\n    if (this == &o) return *this;\n    int* fresh = new int[o.size_];\n    for i: fresh[i] = o.data_[i];\n    delete[] data_; data_ = fresh; size_ = o.size_;\n    return *this;\n}\n```',
    ],
    tests: [
      { id: 't1', name: 'Example', input: '3\n1 2 3\n', expectedOutput: 'a: 1 2 3\nb: -1 2 3\nc: 1 2 3' },
      { id: 't2', name: 'Single element', input: '1\n5\n', expectedOutput: 'a: 5\nb: -1\nc: 5' },
      { id: 't3', name: 'Negative and zero values', hidden: true, input: '4\n-2 0 7 8\n', expectedOutput: 'a: -2 0 7 8\nb: -1 0 7 8\nc: -2 0 7 8' },
      { id: 't4', name: 'Two elements', hidden: true, input: '2\n10 20\n', expectedOutput: 'a: 10 20\nb: -1 20\nc: 10 20' },
      { id: 't5', name: 'Larger array', hidden: true, input: '5\n3 1 4 1 5\n', expectedOutput: 'a: 3 1 4 1 5\nb: -1 1 4 1 5\nc: 3 1 4 1 5' },
    ],
  },

  /* ------------------------------------------------------------------ */
  /* 8. Student Ranking                                                  */
  /* ------------------------------------------------------------------ */
  {
    id: 'oop-student-ranking',
    title: 'Student Ranking',
    difficulty: 'intermediate',
    topics: ['classes', 'operator-overloading', 'sorting-basics'],
    techniques: ['strict weak ordering', 'custom comparison', 'std::sort'],
    estimatedMinutes: 18,
    xp: 35,
    statement:
      'A class list holds a name and a score for each student. Rank the students by **score from highest to lowest**. When two students have the same score, the one whose name comes **first alphabetically** ranks higher.\n\nDefine a `Student` class and overload `operator<` so that **“comes before in the ranking” means “less than”**. Then `std::sort` can sort the students with no extra comparator.',
    inputFormat: 'Line 1: an integer `n`.\nNext `n` lines: a name (letters only, no spaces) and an integer score.',
    outputFormat: '`n` lines: `<name> <score>` in ranked order.',
    constraints: ['1 <= n <= 10000', '0 <= score <= 100', 'Names are unique and contain only letters.', 'Name comparison is case-sensitive, like `std::string` comparison.'],
    examples: [
      {
        input: '3\nalice 80\nbob 95\ncarol 80\n',
        output: 'bob 95\nalice 80\ncarol 80',
        explanation: '`bob` has the highest score. `alice` and `carol` both have 80, so the alphabetical order puts `alice` first.',
      },
      { input: '1\nzoe 0\n', output: 'zoe 0' },
    ],
    edgeCases: [
      'All students have the same score: the output is alphabetical by name.',
      'Equal scores with names in reverse alphabetical input order.',
      '`n = 1`: the single student is printed unchanged.',
      'Score 0 and score 100 are both valid.',
    ],
    starterCode: `#include <algorithm>
#include <iostream>
#include <string>
#include <vector>

class Student {
public:
    Student(std::string name, int score) : name_(std::move(name)), score_(score) {}

    const std::string& name() const { return name_; }
    int score() const { return score_; }

    // TODO: rank order. Higher score comes first; for equal scores,
    // the alphabetically smaller name comes first.
    bool operator<(const Student& other) const {
        return false;
    }

private:
    std::string name_;
    int score_;
};

int main() {
    int n = 0;
    std::cin >> n;
    std::vector<Student> students;
    for (int i = 0; i < n; ++i) {
        std::string name;
        int score = 0;
        std::cin >> name >> score;
        students.push_back(Student(name, score));
    }
    std::sort(students.begin(), students.end());
    for (const Student& s : students) {
        std::cout << s.name() << ' ' << s.score() << '\\n';
    }
    return 0;
}`,
    solution: `#include <algorithm>
#include <iostream>
#include <string>
#include <vector>

class Student {
public:
    Student(std::string name, int score) : name_(std::move(name)), score_(score) {}

    const std::string& name() const { return name_; }
    int score() const { return score_; }

    bool operator<(const Student& other) const {
        if (score_ != other.score_) {
            return score_ > other.score_;
        }
        return name_ < other.name_;
    }

private:
    std::string name_;
    int score_;
};

int main() {
    int n = 0;
    std::cin >> n;
    std::vector<Student> students;
    for (int i = 0; i < n; ++i) {
        std::string name;
        int score = 0;
        std::cin >> name >> score;
        students.push_back(Student(name, score));
    }
    std::sort(students.begin(), students.end());
    for (const Student& s : students) {
        std::cout << s.name() << ' ' << s.score() << '\\n';
    }
    return 0;
}`,
    solutionExplanation: `\`std::sort\` puts elements in increasing order according to \`operator<\`. To rank by a descending score, the operator answers the reversed question: \`a < b\` is true when \`a.score_ > b.score_\`.

When the scores are equal, the tie is broken by the name: \`name_ < other.name_\` gives the usual alphabetical order. The result is a **strict weak ordering**:

- No element is less than itself.
- If \`a < b\`, then \`b < a\` is false (scores differ, or names differ).
- If \`a\` and \`b\` tie on both fields, neither is less than the other.

\`std::sort\` only requires that property, so a member \`operator<\` is enough. Sorting costs O(n log n) comparisons and O(log n) stack space in the standard library implementation.

**Common mistakes**

- Writing \`if (score_ < other.score_) return true;\` which sorts ascending instead of descending.
- Comparing the score with \`<=\` instead of \`!=\`: returning true for equal objects breaks the strict weak ordering and \`std::sort\` may crash or loop.
- Comparing names only in the tie case and using \`score_ > other.score_\` otherwise: correct. Comparing names in the wrong direction gives reverse alphabetical order for ties.`,
    complexity: { time: 'O(n log n)', space: 'O(log n)' },
    hints: [
      '`std::sort` places objects in increasing order according to `operator<`. Decide what “a comes before b” means for the ranking.',
      'First handle the score: if the scores differ, the student with the higher score is “less”. If they are equal, compare the names with `<`.',
      '1. If `score_ != other.score_`, return `score_ > other.score_`. 2. Otherwise return `name_ < other.name_`.',
      '```\nbool operator<(const Student& o) const {\n    if (score_ != o.score_) return score_ > o.score_;\n    return name_ < o.name_;\n}\n```',
    ],
    tests: [
      { id: 't1', name: 'Example', input: '3\nalice 80\nbob 95\ncarol 80\n', expectedOutput: 'bob 95\nalice 80\ncarol 80' },
      { id: 't2', name: 'Single student', input: '1\nzoe 0\n', expectedOutput: 'zoe 0' },
      { id: 't3', name: 'Ties sorted by name', hidden: true, input: '4\ndan 70\name 70\nben 100\ncat 70\n', expectedOutput: 'ben 100\name 70\ncat 70\ndan 70' },
      { id: 't4', name: 'All equal scores', hidden: true, input: '3\nzara 50\nadam 50\nmark 50\n', expectedOutput: 'adam 50\nmark 50\nzara 50' },
      { id: 't5', name: 'Scores close together', hidden: true, input: '2\nleo 90\namy 91\n', expectedOutput: 'amy 91\nleo 90' },
      {
        id: 't6',
        name: 'Mixed order',
        hidden: true,
        input: '5\nrita 65\nomar 90\npia 90\nnina 100\nkyle 65\n',
        expectedOutput: 'nina 100\nomar 90\npia 90\nkyle 65\nrita 65',
      },
    ],
  },
];
