# FORGE Content Authoring Guide

FORGE teaches people to **understand problems and reason about solutions**, not to memorise code.
Every piece of content must be technically accurate, modern, idiomatic C++ and well structured.

Read these files before writing content:

- `src/types/content.ts`: the exact data shapes.
- `src/data/topics.ts`: the canonical topic ids.
- `src/types/execution.ts`: how tests are judged.

## Non-negotiable rules

1. **Types must compile in strict mode** with `noUncheckedIndexedAccess` and `noUnusedLocals`.
   Data files import types with a relative path: `import type { Lesson } from '../../types';`
   (no `@/` alias inside data files, so the file can be typechecked on its own).
2. **Every C++ solution must be real, correct C++20 and pass every test case you write.**
   Compile and run each solution with `g++ -std=c++20 -O2 -Wall` (write the test harness in `/tmp`, not in the repo)
   before you finish. Never ship untested C++.
3. **Tests are stdin → stdout.** The program reads from `std::cin` and writes to `std::cout` only.
   Never print prompts such as `"Enter a number: "`. Print only the required output.
4. Use standard headers (`<iostream>`, `<vector>`, `<string>`, `<algorithm>`, …). Never use `<bits/stdc++.h>`.
   Prefer `std::` qualified names in lesson code. In solutions you may add `using namespace std;` sparingly, but qualified names are preferred.
5. Output comparison trims trailing spaces on each line and trailing blank lines, but match the expected
   formatting exactly otherwise (spaces between numbers, newlines, capitalisation).
6. Every `Test` needs `id` (unique within the exercise, e.g. `t1`), `input`, `expectedOutput`.
   Mark at least 2 tests `hidden: true` for every problem and independent challenge.
   The first 1–2 tests are visible examples and must appear in `examples` of a Problem.
7. **Ids are globally unique and stable.** Prefix exercise/step ids with the lesson id, e.g. `m1-variables-guided-1`.
8. Write markdown in `body`, `prompt`, `explanation` fields: short paragraphs (1–3 sentences), `**bold**` for key
   terms, inline backticks for code, fenced blocks for multi-line code, `-` lists. No HTML, no images.
9. Do not introduce a concept before its prerequisites are explained in the same lesson or an earlier lesson.
10. Where there is a trade-off, say so. Where beginners are often taught a simplification, state the accurate version
    in plain words and explain the difference. Never state something technically false.

## Lesson structure (the teaching loop)

A lesson has 8–15 steps, in this order (some steps may repeat):

1. `hook`: a relatable problem or surprising question that creates curiosity. No answers yet.
2. `concept` (2–4 steps): short explanations, syntax-highlighted `code`, optional `callout`
   (`tip` | `warning` | `insight` | `pitfall`) for misconceptions and key rules.
3. `demo` (1–2 steps): an interactive widget the learner manipulates. See the widget list below.
4. `predict` (1–2 steps): show real C++ and make the learner commit to the output before revealing why.
5. `guided`: partially completed program. Starter code must compile but is incomplete (e.g. a `// TODO` that gives wrong
   output or an empty function body). Prompt tells the learner exactly what to complete. Hints are progressive.
6. `challenge`: an independent program to write from a minimal starter, judged by real tests.
7. `check`: 2–3 quiz questions closing the lesson, with misconception feedback.

Every lesson MUST contain at least: 3 `concept` steps, 1 `demo`, 1 `predict`, 1 `guided`, 1 `challenge`, 1 `check`.
XP: guided `xp: 20`, challenge `xp: 40`, lesson `xp` = 80–120.

### Hints

`hints` on a guided/challenge step: 3–4 strings, each a markdown block:
1. a nudge towards the relevant concept; 2. the approach without code; 3. the algorithm in numbered steps;
4. short pseudocode. Hints must never be the full solution copied verbatim.

### `predict` steps

- `code`: a short complete program (5–15 lines).
- `options`: 4 distinct outputs; distractors must come from **real misconceptions** (off-by-one, integer division,
  precedence, uninitialised/short-circuit, pre/post increment, loop condition).
- `correctIndex`, `explanation` (why the right answer is right, step by step), `optionFeedback` keyed by each wrong
  option index explaining the specific mistake and how to spot it next time.

### `check` steps

- 2–3 `QuizQuestion`s. `options` 4 choices. `explanation` explains the correct reasoning.
- `optionFeedback` for every wrong option: what the learner probably thought and the correct reasoning.

### Interactive demo widgets (`DemoSpec`)

Use exactly these `widget` values and config shapes (all other fields optional):

| widget | config | what it shows |
| --- | --- | --- |
| `compilePipeline` | none | source → preprocessor → compiler → linker → executable, step by step |
| `types` | none | primitive type sizes/ranges with a 32/64-bit toggle |
| `arithmetic` | `{ a?: number; b?: number }` | live `+ - * / %` for ints and doubles, highlights integer division |
| `conversion` | `{ value?: number }` | `static_cast`, truncation, narrowing wrap-around |
| `logic` | none | truth table toggles for `!`, `&&`, `||` and short-circuit |
| `branch` | `{ kind: 'grade' \| 'sign' \| 'year'; value?: number }` | slider that shows which `if/else if` branch runs |
| `loop` | `{ mode: 'count' \| 'sum' \| 'product' \| 'fizzbuzz' \| 'digits'; from?: number; to?: number; step?: number; n?: number }` | step-through loop trace table (iteration, variables, output) |
| `callStack` | `{ fn: 'factorial' \| 'fibonacci' \| 'sumTo'; n?: number }` | recursive call stack growing and unwinding |
| `passBy` | `{ fn: 'increment' \| 'swap' \| 'append' }` | choose value / reference / const reference and watch the caller change |
| `arrayIndex` | `{ values?: number[] }` | click array cells, see index, address, bounds check |
| `vectorOps` | `{ initial?: number[] }` | push_back / pop_back / insert / erase with size, capacity |
| `memory` | `{ scenario: 'basic' \| 'array' \| 'dangling' \| 'unique' \| 'shared' \| 'copy' }` | memory explorer: stack, heap, pointers, smart pointers |

Choose demos that genuinely help the step; the `body` markdown should tell the learner what to try.

## C++ standards

Default to **C++20** (e.g. `std::span`-free code, ranges optional, designated initialisers, `std::string_view`,
`constexpr`). Mention C++17 vs C++20 differences only where useful. Lessons on modern C++ should point out
when an older approach still appears in interviews or legacy code.

Performance notes in lessons must be correct: e.g. `std::vector` push_back is amortised O(1); `std::map` is O(log n);
`std::unordered_map` average O(1), worst case O(n).

## Problem authoring (challenges)

Each `Problem` must have:

- `statement` (markdown): a clear scenario, what to compute, and one worked example in prose.
- `inputFormat`, `outputFormat`: unambiguous, line-by-line.
- `constraints` (array of strings): bounds such as `1 <= n <= 100000`, value ranges, and what fits in 64-bit integers.
- `examples` (1–2, identical to the first public test inputs/outputs).
- `edgeCases` (3–5 strings): what can go wrong, e.g. negative numbers, n = 1, all-equal elements, empty result.
- `starterCode`: compiles; contains `#include`s, `int main()`, input reading where helpful, and a `// TODO`.
- `solution`: must pass all tests; clean, idiomatic C++20; comment only non-obvious lines.
- `solutionExplanation`: markdown: intuition, approach step by step, why it is correct, why the complexity is what it is,
  common mistakes, and (where relevant) a note on an alternative approach and when it would be better.
- `complexity`: `{ time: "O(n)", space: "O(1)" }` accurate Big-O in terms of the input sizes you defined.
- `hints`: 4 progressive hints (concept → approach → algorithm → pseudocode).
- `tests`: 4–7 tests: 2 public, 2–5 hidden. Include edge cases. Keep any single input small enough that a correct
  O(n log n) solution finishes in well under 2 seconds, and large enough that hidden tests catch hard-coded outputs.
- `topics`: 1–3 canonical topic ids from `src/data/topics.ts`.
- `techniques`: e.g. `["hash map", "single pass"]`.
- `xp`: beginner 10–20, easy 20–30, intermediate 35–50, advanced 60–80, expert 90–120.

Do not duplicate problems. Each problem must have a distinct core idea.

## Quality bar

- Reader is a competent programmer who is new to C++: do not explain what a variable is at length, but do explain
  C++-specific semantics precisely.
- Prefer concrete examples and small numbers.
- In explanations of mistakes, say what happened, why, the correct reasoning, and how to recognise the pattern next time.
- No filler, no marketing tone inside lessons. Be direct and warm.
