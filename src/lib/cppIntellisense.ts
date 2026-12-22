import * as monaco from 'monaco-editor';

/**
 * Lightweight C++ intellisense for the Monaco editor.
 *
 * Monaco has no built-in C++ language service. This module registers static
 * completions (keywords, types, standard functions, container members and
 * snippets), short hover docs and signature help for the functions used most
 * in FORGE lessons and challenges. Registration is idempotent.
 */

let registered = false;

/* ------------------------------------------------------------------ */
/* Data                                                                */
/* ------------------------------------------------------------------ */

const KEYWORD_DOCS: Record<string, string> = {
  alignas: 'Specifies the alignment requirement of a type or object.',
  auto: 'Lets the compiler deduce the type from the initialiser.',
  bool: 'Boolean type: `true` or `false`.',
  break: 'Leaves the nearest `for`, `while`, `do` or `switch`.',
  case: 'A label inside `switch` that matches one constant value.',
  catch: 'Handles an exception thrown by a `try` block.',
  char: 'One character (usually 8 bits).',
  class: 'Defines a class. Members are `private` by default.',
  const: 'The value cannot change after initialisation. Also marks a member function that does not modify the object.',
  constexpr: 'The value (or function) can be evaluated at compile time.',
  const_cast: 'Adds or removes `const` from a type. Rarely needed.',
  continue: 'Skips to the next iteration of the nearest loop.',
  decltype: 'Yields the type of an expression.',
  default: 'The fallback label of a `switch`.',
  delete: 'Releases memory allocated with `new`, or disables a function.',
  do: 'Starts a loop that runs its body at least once.',
  double: 'Double-precision floating-point number.',
  dynamic_cast: 'Checked cast between related class types.',
  else: 'The alternative branch of an `if`.',
  enum: 'Defines a type whose values are named constants.',
  explicit: 'Stops a constructor or conversion operator from being used implicitly.',
  false: 'The boolean false value.',
  float: 'Single-precision floating-point number.',
  for: 'Counted loop: `for (init; condition; step)`.',
  friend: 'Grants a function or class access to private members.',
  if: 'Runs a block only when a condition is true.',
  inline: 'Suggests inlining a function; also allows a function definition in a header.',
  int: 'Integer type, usually 32 bits on common platforms.',
  long: 'At least 32 bits. `long long` is at least 64 bits.',
  mutable: 'Allows a member to change inside a `const` member function.',
  namespace: 'Groups names to avoid collisions, e.g. `std`.',
  new: 'Allocates an object on the heap and returns a pointer to it.',
  noexcept: 'Promises that a function does not throw exceptions.',
  nullptr: 'The null pointer literal. Use it instead of `NULL` or `0`.',
  operator: 'Declares an overloaded operator, e.g. `operator+`.',
  override: 'States that a member function overrides a virtual function. Checked by the compiler.',
  private: 'Only visible inside the class.',
  protected: 'Visible inside the class and its derived classes.',
  public: 'Visible to everyone.',
  return: 'Ends the function and returns a value.',
  short: 'Integer type, at least 16 bits.',
  signed: 'Signed integer type (the default for `int`).',
  sizeof: 'Yields the size in bytes of a type or expression.',
  static: 'Gives a local variable a single lifetime, or makes a member shared by the class.',
  static_assert: 'Fails the build at compile time when a condition is false.',
  static_cast: 'Explicit, checked-at-compile-time conversion, e.g. `static_cast<double>(n)`.',
  struct: 'Defines a class whose members are `public` by default.',
  switch: 'Chooses one of several `case` labels based on a value.',
  template: 'Declares a template: code parameterised by types or values.',
  this: 'Pointer to the current object inside a member function.',
  throw: 'Throws an exception.',
  true: 'The boolean true value.',
  try: 'Starts a block whose exceptions can be handled by `catch`.',
  typename: 'Names a dependent type inside a template.',
  unsigned: 'Unsigned integer type. Never negative; wraps around on underflow.',
  using: 'Alias declaration (`using T = ...`) or brings a name into scope (`using namespace std;`).',
  virtual: 'Allows a member function to be overridden in derived classes (dynamic dispatch).',
  void: 'No type: `void f()` returns nothing; `void*` points to unknown data.',
  volatile: 'Tells the compiler the value can change outside the program.',
  while: 'Loop that repeats while its condition is true.',
  final: 'Prevents further overriding or inheriting.',
  concept: 'C++20 named constraint on template parameters.',
  requires: 'C++20 constraint clause on a template.',
};

interface SymbolEntry {
  label: string;
  detail: string;
  doc: string;
}

const TYPES: SymbolEntry[] = [
  { label: 'std::vector', detail: 'std::vector<T>', doc: 'Dynamic array with contiguous storage. Default choice for a list of values.' },
  { label: 'std::string', detail: 'std::string', doc: 'Owned text. Use `size()`, `substr()`, `find()` and range-for.' },
  { label: 'std::string_view', detail: 'std::string_view (C++17)', doc: 'Non-owning view of a string. Cheap to pass; do not return one that points to a temporary.' },
  { label: 'std::array', detail: 'std::array<T, N>', doc: 'Fixed-size array with `.size()`, iterators and bounds-checked `.at()`.' },
  { label: 'std::map', detail: 'std::map<K, V>', doc: 'Sorted key-value pairs. Operations are O(log n).' },
  { label: 'std::unordered_map', detail: 'std::unordered_map<K, V>', doc: 'Hash table. Average O(1) lookup, no key order.' },
  { label: 'std::set', detail: 'std::set<T>', doc: 'Sorted unique keys. Operations are O(log n).' },
  { label: 'std::unordered_set', detail: 'std::unordered_set<T>', doc: 'Hash set with average O(1) membership tests.' },
  { label: 'std::pair', detail: 'std::pair<A, B>', doc: 'Two values with members `.first` and `.second`.' },
  { label: 'std::tuple', detail: 'std::tuple<...>', doc: 'Fixed set of values, read with `std::get<0>(t)` or structured bindings.' },
  { label: 'std::queue', detail: 'std::queue<T>', doc: 'First-in, first-out container: `push`, `pop`, `front`.' },
  { label: 'std::priority_queue', detail: 'std::priority_queue<T>', doc: 'Max-heap by default: `push`, `pop`, `top`. Pass a comparator for a min-heap.' },
  { label: 'std::stack', detail: 'std::stack<T>', doc: 'Last-in, first-out container: `push`, `pop`, `top`.' },
  { label: 'std::deque', detail: 'std::deque<T>', doc: 'Double-ended queue: O(1) push and pop at both ends.' },
  { label: 'std::list', detail: 'std::list<T>', doc: 'Doubly linked list. O(1) splice; poor cache locality.' },
  { label: 'std::optional', detail: 'std::optional<T> (C++17)', doc: 'Either a value of type T or nothing. Check with `.has_value()`, read with `.value()` or `*`.' },
  { label: 'std::variant', detail: 'std::variant<A, B, ...> (C++17)', doc: 'Type-safe union. Read with `std::get` or `std::visit`.' },
  { label: 'std::unique_ptr', detail: 'std::unique_ptr<T>', doc: 'Single owner of a heap object. Cannot be copied; can be moved.' },
  { label: 'std::shared_ptr', detail: 'std::shared_ptr<T>', doc: 'Shared owner. The object dies when the last owner goes away.' },
  { label: 'std::weak_ptr', detail: 'std::weak_ptr<T>', doc: 'Observes a shared_ptr without owning it. Breaks ownership cycles.' },
  { label: 'std::size_t', detail: 'std::size_t', doc: 'Unsigned type used for sizes and indices, e.g. `.size()`.' },
  { label: 'std::int64_t', detail: 'std::int64_t', doc: 'Exactly 64-bit signed integer. Use for large sums and products.' },
  { label: 'std::uint64_t', detail: 'std::uint64_t', doc: 'Exactly 64-bit unsigned integer.' },
  { label: 'std::istringstream', detail: 'std::istringstream', doc: 'Reads from a string with `>>`, like `std::cin`.' },
  { label: 'std::ostringstream', detail: 'std::ostringstream', doc: 'Builds a string with `<<`; read the result with `.str()`.' },
];

const FUNCTIONS: SymbolEntry[] = [
  { label: 'std::cout', detail: 'std::ostream std::cout', doc: 'Standard output stream: `std::cout << value << \'\\n\';`.' },
  { label: 'std::cin', detail: 'std::istream std::cin', doc: 'Standard input stream: `std::cin >> value;`.' },
  { label: 'std::cerr', detail: 'std::ostream std::cerr', doc: 'Standard error stream for messages.' },
  { label: 'std::endl', detail: 'std::endl', doc: 'Writes a newline and flushes. Prefer `\'\\n\'` in hot loops.' },
  { label: 'std::getline', detail: 'std::getline(std::istream& in, std::string& line)', doc: 'Reads a whole line into a string, including spaces.' },
  { label: 'std::sort', detail: 'std::sort(first, last[, comp])', doc: 'Sorts a range in O(n log n). Not stable; use `std::stable_sort` to keep equal elements in order.' },
  { label: 'std::stable_sort', detail: 'std::stable_sort(first, last[, comp])', doc: 'Sort that keeps the relative order of equal elements.' },
  { label: 'std::find', detail: 'std::find(first, last, value)', doc: 'Returns an iterator to the first match, or `last`.' },
  { label: 'std::find_if', detail: 'std::find_if(first, last, predicate)', doc: 'Returns the first element for which the predicate is true, or `last`.' },
  { label: 'std::count', detail: 'std::count(first, last, value)', doc: 'Counts elements equal to `value`.' },
  { label: 'std::count_if', detail: 'std::count_if(first, last, predicate)', doc: 'Counts elements for which the predicate is true.' },
  { label: 'std::accumulate', detail: 'std::accumulate(first, last, initial)', doc: 'Folds a range into one value (sum by default). Use `0LL` for large sums.' },
  { label: 'std::max', detail: 'std::max(a, b)', doc: 'Returns the larger of two values.' },
  { label: 'std::min', detail: 'std::min(a, b)', doc: 'Returns the smaller of two values.' },
  { label: 'std::max_element', detail: 'std::max_element(first, last)', doc: 'Iterator to the largest element, or `last` for an empty range.' },
  { label: 'std::min_element', detail: 'std::min_element(first, last)', doc: 'Iterator to the smallest element, or `last` for an empty range.' },
  { label: 'std::swap', detail: 'std::swap(a, b)', doc: 'Exchanges the values of two objects.' },
  { label: 'std::reverse', detail: 'std::reverse(first, last)', doc: 'Reverses the order of a range in place.' },
  { label: 'std::lower_bound', detail: 'std::lower_bound(first, last, value)', doc: 'First position where `value` could be inserted to keep sorted order (first element >= value). O(log n).' },
  { label: 'std::upper_bound', detail: 'std::upper_bound(first, last, value)', doc: 'First element strictly greater than `value`. O(log n).' },
  { label: 'std::binary_search', detail: 'std::binary_search(first, last, value)', doc: 'True when `value` exists in a sorted range. O(log n).' },
  { label: 'std::transform', detail: 'std::transform(first, last, out, fn)', doc: 'Applies a function to each element and writes the results.' },
  { label: 'std::fill', detail: 'std::fill(first, last, value)', doc: 'Sets every element in a range to `value`.' },
  { label: 'std::unique', detail: 'std::unique(first, last)', doc: 'Removes consecutive duplicates in a sorted range; returns the new end.' },
  { label: 'std::iota', detail: 'std::iota(first, last, start)', doc: 'Fills a range with consecutive values starting at `start`.' },
  { label: 'std::to_string', detail: 'std::to_string(value)', doc: 'Converts a number to a string.' },
  { label: 'std::stoi', detail: 'std::stoi(str)', doc: 'Parses a string prefix as an `int`. Throws on invalid input.' },
  { label: 'std::stoll', detail: 'std::stoll(str)', doc: 'Parses a string prefix as a `long long`.' },
  { label: 'std::stod', detail: 'std::stod(str)', doc: 'Parses a string prefix as a `double`.' },
  { label: 'std::isdigit', detail: 'std::isdigit(char)', doc: 'True when the character is a decimal digit.' },
  { label: 'std::isalpha', detail: 'std::isalpha(char)', doc: 'True when the character is a letter.' },
  { label: 'std::tolower', detail: 'std::tolower(char)', doc: 'Returns the lowercase form of a character (cast to `unsigned char` first for safety).' },
  { label: 'std::toupper', detail: 'std::toupper(char)', doc: 'Returns the uppercase form of a character.' },
  { label: 'std::move', detail: 'std::move(object)', doc: 'Casts to an rvalue so the object can be moved from. It does not move anything by itself.' },
  { label: 'std::make_unique', detail: 'std::make_unique<T>(args...)', doc: 'Creates a `std::unique_ptr<T>` safely.' },
  { label: 'std::make_shared', detail: 'std::make_shared<T>(args...)', doc: 'Creates a `std::shared_ptr<T>` with one allocation.' },
  { label: 'std::make_pair', detail: 'std::make_pair(a, b)', doc: 'Builds a `std::pair` with deduced types.' },
  { label: 'std::abs', detail: 'std::abs(value)', doc: 'Absolute value. Use `std::llabs` or `std::abs(long long)` for large integers.' },
  { label: 'std::sqrt', detail: 'std::sqrt(double)', doc: 'Square root (include `<cmath>`).' },
  { label: 'std::setw', detail: 'std::setw(n)', doc: 'Sets the width of the next formatted output field (include `<iomanip>`).' },
  { label: 'std::setprecision', detail: 'std::setprecision(n)', doc: 'Sets the number of digits printed for floating-point output.' },
  { label: 'std::fixed', detail: 'std::fixed', doc: 'Prints floating-point values in fixed notation, e.g. `12.50`.' },
];

const MEMBERS: SymbolEntry[] = [
  { label: 'push_back', detail: 'push_back(value)', doc: 'Adds an element to the end. Amortised O(1) for `std::vector`.' },
  { label: 'pop_back', detail: 'pop_back()', doc: 'Removes the last element. The container must not be empty.' },
  { label: 'emplace_back', detail: 'emplace_back(args...)', doc: 'Constructs a new element in place at the end.' },
  { label: 'size', detail: 'size()', doc: 'Number of elements.' },
  { label: 'empty', detail: 'empty()', doc: 'True when there are no elements.' },
  { label: 'clear', detail: 'clear()', doc: 'Removes every element.' },
  { label: 'reserve', detail: 'reserve(n)', doc: 'Makes room for at least `n` elements so `push_back` does not reallocate.' },
  { label: 'resize', detail: 'resize(n)', doc: 'Grows or shrinks to `n` elements.' },
  { label: 'capacity', detail: 'capacity()', doc: 'How many elements fit before the next reallocation.' },
  { label: 'front', detail: 'front()', doc: 'First element. Undefined on an empty container.' },
  { label: 'back', detail: 'back()', doc: 'Last element. Undefined on an empty container.' },
  { label: 'at', detail: 'at(index)', doc: 'Element at `index`, with a bounds check that throws `std::out_of_range`.' },
  { label: 'insert', detail: 'insert(position, value)', doc: 'Inserts before `position`. Returns an iterator to the new element.' },
  { label: 'erase', detail: 'erase(position)', doc: 'Removes the element at `position`. Returns the next iterator.' },
  { label: 'begin', detail: 'begin()', doc: 'Iterator to the first element.' },
  { label: 'end', detail: 'end()', doc: 'Iterator one past the last element.' },
  { label: 'rbegin', detail: 'rbegin()', doc: 'Reverse iterator to the last element.' },
  { label: 'rend', detail: 'rend()', doc: 'Reverse iterator before the first element.' },
  { label: 'find', detail: 'find(key)', doc: 'Returns an iterator to the key, or `end()` when it is absent.' },
  { label: 'count', detail: 'count(key)', doc: 'Number of elements equal to `key` (0 or 1 for a set or map).' },
  { label: 'substr', detail: 'substr(start, length)', doc: 'New string from `start` with at most `length` characters.' },
  { label: 'length', detail: 'length()', doc: 'Number of characters in a string. Same as `size()`.' },
  { label: 'c_str', detail: 'c_str()', doc: 'Null-terminated C string view of the contents.' },
  { label: 'append', detail: 'append(text)', doc: 'Adds `text` to the end of the string.' },
  { label: 'to_string', detail: 'to_string()', doc: 'String form of a number, e.g. `int::to_string`; the free function is `std::to_string`.' },
  { label: 'top', detail: 'top()', doc: 'Top element of a stack or priority queue.' },
  { label: 'push', detail: 'push(value)', doc: 'Adds an element to a stack or queue.' },
  { label: 'pop', detail: 'pop()', doc: 'Removes the top element of a stack or the front element of a queue.' },
  { label: 'first', detail: 'first', doc: 'First value of a `std::pair`.' },
  { label: 'second', detail: 'second', doc: 'Second value of a `std::pair`.' },
  { label: 'has_value', detail: 'has_value()', doc: 'True when a `std::optional` holds a value.' },
  { label: 'value', detail: 'value()', doc: 'Returns the stored value; throws `std::bad_optional_access` if empty.' },
  { label: 'value_or', detail: 'value_or(fallback)', doc: 'Stored value, or `fallback` when the optional is empty.' },
  { label: 'get', detail: 'get()', doc: 'Raw pointer held by a `unique_ptr` or `shared_ptr`.' },
  { label: 'reset', detail: 'reset()', doc: 'Releases the object held by a smart pointer; `vector::clear`-like for smart pointers.' },
];

interface SnippetEntry {
  label: string;
  detail: string;
  body: string;
  doc: string;
}

const SNIPPETS: SnippetEntry[] = [
  {
    label: 'for loop',
    detail: 'for (int i = 0; i < n; ++i)',
    body: 'for (int ${1:i} = 0; ${1:i} < ${2:n}; ++${1:i}) {\n    $0\n}',
    doc: 'Counted loop over indices `0 .. n-1`.',
  },
  {
    label: 'range for',
    detail: 'for (const auto& x : v)',
    body: 'for (const auto& ${1:x} : ${2:values}) {\n    $0\n}',
    doc: 'Visits each element without copying it.',
  },
  {
    label: 'while loop',
    detail: 'while (condition)',
    body: 'while (${1:condition}) {\n    $0\n}',
    doc: 'Repeats while the condition is true.',
  },
  {
    label: 'if else',
    detail: 'if (condition) { ... } else { ... }',
    body: 'if (${1:condition}) {\n    $2\n} else {\n    $0\n}',
    doc: 'Two-way branch.',
  },
  {
    label: 'function',
    detail: 'return type name(parameters)',
    body: '${1:int} ${2:name}(${3:parameters}) {\n    $0\n}',
    doc: 'A free function with a clear name and return type.',
  },
  {
    label: 'class',
    detail: 'class Name { public: ... };',
    body: 'class ${1:Name} {\npublic:\n    ${2:explicit} ${1:Name}(${3:params}) {\n        $0\n    }\n\nprivate:\n};',
    doc: 'Class with a public constructor and private data.',
  },
  {
    label: 'struct',
    detail: 'struct Name { ... };',
    body: 'struct ${1:Name} {\n    $0\n};',
    doc: 'Data type with public members by default.',
  },
  {
    label: 'main',
    detail: 'int main() { ... }',
    body: 'int main() {\n    std::ios::sync_with_stdio(false);\n    std::cin.tie(nullptr);\n    $0\n    return 0;\n}',
    doc: 'Program entry point with fast iostream settings.',
  },
  {
    label: '#include <vector>',
    detail: '#include <vector>',
    body: '#include <vector>',
    doc: 'Header for `std::vector`.',
  },
  {
    label: '#include <iostream>',
    detail: '#include <iostream>',
    body: '#include <iostream>',
    doc: 'Header for `std::cin` and `std::cout`.',
  },
  {
    label: '#include <string>',
    detail: '#include <string>',
    body: '#include <string>',
    doc: 'Header for `std::string` and `std::getline`.',
  },
  {
    label: 'cout',
    detail: "std::cout << ... << '\\n';",
    body: 'std::cout << ${1:value} << \'\\n\';',
    doc: 'Print a value and a newline.',
  },
  {
    label: 'cin',
    detail: 'std::cin >> ...;',
    body: 'std::cin >> ${1:value};',
    doc: 'Read a value from standard input.',
  },
  {
    label: 'vector int',
    detail: 'std::vector<int> v;',
    body: 'std::vector<int> ${1:v}${2:(${3:n})};',
    doc: 'Declare an int vector. Pass an optional size.',
  },
  {
    label: 'sort vector',
    detail: 'std::sort(v.begin(), v.end());',
    body: 'std::sort(${1:v}.begin(), ${1:v}.end());',
    doc: 'Sort a whole container in ascending order.',
  },
  {
    label: 'unordered_map',
    detail: 'std::unordered_map<K, V> m;',
    body: 'std::unordered_map<${1:std::string}, ${2:int}> ${3:count};',
    doc: 'Hash map for counting and lookups in average O(1).',
  },
  {
    label: 'lambda',
    detail: '[] (params) { ... }',
    body: '[${1:}](${2:params}) {\n    $0\n}',
    doc: 'Anonymous function, often passed to an algorithm.',
  },
  {
    label: 'constexpr',
    detail: 'constexpr type name = value;',
    body: 'constexpr ${1:int} ${2:NAME} = ${3:value};',
    doc: 'Compile-time constant.',
  },
  {
    label: 'try catch',
    detail: 'try { ... } catch (const std::exception& e) { ... }',
    body: 'try {\n    $1\n} catch (const std::exception& e) {\n    std::cerr << e.what() << \'\\n\';\n}',
    doc: 'Handle exceptions from a block of code.',
  },
];

/* ------------------------------------------------------------------ */
/* Hover docs                                                          */
/* ------------------------------------------------------------------ */

const HOVER_DOCS: Record<string, string> = (() => {
  const map: Record<string, string> = {};
  for (const [keyword, doc] of Object.entries(KEYWORD_DOCS)) map[keyword] = doc;
  for (const entry of [...TYPES, ...FUNCTIONS, ...MEMBERS]) {
    map[entry.label] = entry.doc;
    if (entry.label.startsWith('std::')) {
      const bare = entry.label.slice('std::'.length);
      if (!map[bare]) map[bare] = entry.doc;
    }
  }
  return map;
})();

function hoverMarkdown(signature: string, doc: string): string {
  return `\`\`\`cpp\n${signature}\n\`\`\`\n\n${doc}`;
}

/* ------------------------------------------------------------------ */
/* Signature help                                                      */
/* ------------------------------------------------------------------ */

interface SignatureEntry {
  label: string;
  doc: string;
  params?: string[];
}

const SIGNATURES: Record<string, SignatureEntry[]> = {
  sort: [
    { label: 'std::sort(first, last)', doc: 'Sorts the range [first, last).', params: ['first: random-access iterator', 'last: one past the end'] },
    { label: 'std::sort(first, last, comp)', doc: 'Sorts with a comparator: return true when a must come before b.', params: ['first', 'last', 'comp: strict weak ordering'] },
  ],
  stable_sort: [{ label: 'std::stable_sort(first, last[, comp])', doc: 'Sorts and keeps equal elements in their original order.', params: ['first', 'last', 'comp (optional)'] }],
  find: [{ label: 'std::find(first, last, value)', doc: 'Iterator to the first element equal to value, or last.', params: ['first', 'last', 'value'] }],
  count: [{ label: 'std::count(first, last, value)', doc: 'Counts elements equal to value.', params: ['first', 'last', 'value'] }],
  accumulate: [{ label: 'std::accumulate(first, last, initial)', doc: 'Sums the range starting from initial. Use 0LL for large sums.', params: ['first', 'last', 'initial value'] }],
  max: [{ label: 'std::max(a, b)', doc: 'The larger of a and b.', params: ['a', 'b'] }],
  min: [{ label: 'std::min(a, b)', doc: 'The smaller of a and b.', params: ['a', 'b'] }],
  swap: [{ label: 'std::swap(a, b)', doc: 'Exchanges two values.', params: ['a', 'b'] }],
  reverse: [{ label: 'std::reverse(first, last)', doc: 'Reverses the range in place.', params: ['first', 'last'] }],
  lower_bound: [{ label: 'std::lower_bound(first, last, value)', doc: 'First position where value can be inserted in a sorted range.', params: ['first', 'last', 'value'] }],
  upper_bound: [{ label: 'std::upper_bound(first, last, value)', doc: 'First element greater than value.', params: ['first', 'last', 'value'] }],
  binary_search: [{ label: 'std::binary_search(first, last, value)', doc: 'True when value is found in a sorted range.', params: ['first', 'last', 'value'] }],
  getline: [{ label: 'std::getline(in, line)', doc: 'Reads a full line, including spaces, into a string.', params: ['in: input stream', 'line: string to fill'] }],
  push_back: [{ label: 'push_back(value)', doc: 'Adds a copy of value to the end.', params: ['value'] }],
  insert: [
    { label: 'insert(position, value)', doc: 'Inserts before position.', params: ['position', 'value'] },
    { label: 'insert(pos, count, value)', doc: 'Inserts count copies of value.', params: ['position', 'count', 'value'] },
  ],
  substr: [{ label: 'substr(start, length)', doc: 'Returns a new string starting at start.', params: ['start index', 'length (optional)'] }],
  erase: [{ label: 'erase(position)', doc: 'Removes the element at position.', params: ['position'] }],
  to_string: [{ label: 'std::to_string(value)', doc: 'Converts a number to a string.', params: ['value'] }],
  stoi: [{ label: 'std::stoi(text)', doc: 'Parses an int from a string.', params: ['text'] }],
  make_unique: [{ label: 'std::make_unique<T>(args...)', doc: 'Creates a unique_ptr that owns a new T.', params: ['constructor arguments'] }],
  make_shared: [{ label: 'std::make_shared<T>(args...)', doc: 'Creates a shared_ptr that owns a new T.', params: ['constructor arguments'] }],
  stoll: [{ label: 'std::stoll(text)', doc: 'Parses a long long from a string.', params: ['text'] }],
  stod: [{ label: 'std::stod(text)', doc: 'Parses a double from a string.', params: ['text'] }],
  min_element: [{ label: 'std::min_element(first, last)', doc: 'Iterator to the smallest element.', params: ['first', 'last'] }],
  max_element: [{ label: 'std::max_element(first, last)', doc: 'Iterator to the largest element.', params: ['first', 'last'] }],
  transform: [{ label: 'std::transform(first, last, out, fn)', doc: 'Writes fn(x) for each element to out.', params: ['first', 'last', 'out: output iterator', 'fn: unary function'] }],
  fill: [{ label: 'std::fill(first, last, value)', doc: 'Sets each element in the range to value.', params: ['first', 'last', 'value'] }],
  iota: [{ label: 'std::iota(first, last, start)', doc: 'Fills the range with consecutive values.', params: ['first', 'last', 'start value'] }],
};

const STDLESS_SIGNATURES = new Set(['push_back', 'insert', 'substr', 'erase', 'sort', 'find', 'count', 'accumulate', 'getline']);

/* ------------------------------------------------------------------ */
/* Provider registration                                               */
/* ------------------------------------------------------------------ */

export function registerCppIntellisense(): void {
  if (registered) return;
  registered = true;

  const { CompletionItemKind, CompletionItemInsertTextRule } = monaco.languages;

  const completionProvider: monaco.languages.CompletionItemProvider = {
    triggerCharacters: ['.', '>', ':'],
    provideCompletionItems(model, position) {
      const word = model.getWordUntilPosition(position);
      const range: monaco.IRange = {
        startLineNumber: position.lineNumber,
        endLineNumber: position.lineNumber,
        startColumn: word.startColumn,
        endColumn: word.endColumn,
      };
      const lineText = model.getLineContent(position.lineNumber);
      const before = lineText.slice(0, position.column - 1);
      const memberContext = /(\.|->)\s*[A-Za-z_]*$/.test(before);
      const qualifiedStd = /(?:^|[^\w:])std::\s*[A-Za-z_]*$/.test(before);

      if (memberContext) {
        return {
          suggestions: MEMBERS.map(
            (m): monaco.languages.CompletionItem => ({
              label: m.label,
              kind: CompletionItemKind.Method,
              detail: m.detail,
              documentation: { value: m.doc },
              insertText: m.label,
              range,
            }),
          ),
        };
      }

      const suggestions: monaco.languages.CompletionItem[] = [];

      for (const keyword of Object.keys(KEYWORD_DOCS)) {
        suggestions.push({
          label: keyword,
          kind: CompletionItemKind.Keyword,
          detail: 'keyword',
          documentation: { value: KEYWORD_DOCS[keyword] ?? '' },
          insertText: keyword,
          range,
        });
      }

      for (const type of TYPES) {
        suggestions.push({
          label: type.label,
          kind: CompletionItemKind.Class,
          detail: type.detail,
          documentation: { value: type.doc },
          insertText: type.label,
          range,
        });
        if (type.label.startsWith('std::')) {
          const bare = type.label.slice(5);
          suggestions.push({
            label: bare,
            kind: CompletionItemKind.Class,
            detail: type.detail,
            documentation: { value: `${type.doc}\n\nUse the qualified name \`${type.label}\`.` },
            insertText: bare,
            range,
          });
        }
      }

      for (const fn of FUNCTIONS) {
        if (fn.label.startsWith('std::')) {
          const bare = fn.label.slice(5);
          suggestions.push({
            label: bare,
            kind: CompletionItemKind.Function,
            detail: fn.detail,
            documentation: { value: fn.doc },
            // When the user already typed `std::`, insert the bare name so it is not doubled.
            insertText: qualifiedStd ? bare : fn.label,
            range,
          });
        } else {
          suggestions.push({
            label: fn.label,
            kind: CompletionItemKind.Function,
            detail: fn.detail,
            documentation: { value: fn.doc },
            insertText: fn.label,
            range,
          });
        }
      }

      for (const snippet of SNIPPETS) {
        suggestions.push({
          label: snippet.label,
          kind: CompletionItemKind.Snippet,
          detail: snippet.detail,
          documentation: { value: snippet.doc },
          insertText: snippet.body,
          insertTextRules: CompletionItemInsertTextRule.InsertAsSnippet,
          range,
          sortText: `0${snippet.label}`,
        });
      }

      return { suggestions };
    },
  };

  const hoverProvider: monaco.languages.HoverProvider = {
    provideHover(model, position) {
      const word = model.getWordAtPosition(position);
      if (!word) return null;
      const lineText = model.getLineContent(position.lineNumber);
      const beforeWord = lineText.slice(0, word.startColumn - 1);
      const qualified = /std::\s*$/.test(beforeWord);
      const range = new monaco.Range(position.lineNumber, word.startColumn, position.lineNumber, word.endColumn);

      if (qualified) {
        const key = `std::${word.word}`;
        const doc = HOVER_DOCS[key];
        if (doc) {
          const entry = [...TYPES, ...FUNCTIONS].find((e) => e.label === key);
          return {
            range,
            contents: [{ value: hoverMarkdown(entry?.detail ?? key, doc) }],
          };
        }
      }

      const doc = HOVER_DOCS[word.word];
      if (!doc) return null;
      const entry = [...TYPES, ...FUNCTIONS, ...MEMBERS].find((e) => e.label === word.word || e.label === `std::${word.word}`);
      return {
        range,
        contents: [{ value: hoverMarkdown(entry?.detail ?? word.word, doc) }],
      };
    },
  };

  const signatureProvider: monaco.languages.SignatureHelpProvider = {
    signatureHelpTriggerCharacters: ['(', ','],
    provideSignatureHelp(model, position) {
      const lineText = model.getLineContent(position.lineNumber);
      const before = lineText.slice(0, position.column - 1);
      const match = /([A-Za-z_][\w:]*)\s*\(([^()]*)$/.exec(before);
      if (!match) return null;
      const fullName = match[1] ?? '';
      const argsText = match[2] ?? '';
      const bare = fullName.includes('::') ? (fullName.split('::').pop() ?? fullName) : fullName;
      const isStd = fullName.startsWith('std::');
      const entries = SIGNATURES[bare];
      if (!entries) return null;
      if (!isStd && !STDLESS_SIGNATURES.has(bare)) return null;

      const signatures: monaco.languages.SignatureInformation[] = entries.map((entry) => ({
        label: entry.label,
        documentation: { value: entry.doc },
        parameters: (entry.params ?? ['...']).map((p) => ({ label: p })),
      }));

      let activeParameter = 0;
      let depth = 0;
      for (const ch of argsText) {
        if (ch === '(' || ch === '[' || ch === '{') depth++;
        else if (ch === ')' || ch === ']' || ch === '}') depth--;
        else if (ch === ',' && depth === 0) activeParameter++;
      }
      activeParameter = Math.min(activeParameter, (entries[0]?.params?.length ?? 1) - 1);

      return {
        value: {
          signatures,
          activeSignature: 0,
          activeParameter: Math.max(0, activeParameter),
        },
        dispose() {},
      };
    },
  };

  monaco.languages.registerCompletionItemProvider('cpp', completionProvider);
  monaco.languages.registerHoverProvider('cpp', hoverProvider);
  monaco.languages.registerSignatureHelpProvider('cpp', signatureProvider);
}
