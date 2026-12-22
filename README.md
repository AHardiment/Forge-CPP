# FORGE: Build the mind behind the code

FORGE is a C++ learning app. It has a twelve-module course, 60 lessons, 96 practice
problems, real C++ compilation and execution, a Monaco editor, visual labs, flashcards,
timed mock tests and progress tracking.

It runs fully on your own machine. There is no account and no FORGE server. Progress is
saved in local storage, and a local C++ compiler builds and runs your code.

## Download (Beta 0.2.0)

FORGE is in early beta. Features and saved progress formats may change before version 1.0. Back up your progress before you update.

Grab the latest app from the [Releases](../../releases) page:

- **macOS (Apple silicon)**: `FORGE-macOS-arm64.dmg`. Open the disk image, then drag FORGE into the Applications folder.
- **Windows (x64)**: `FORGE-Setup-win64.exe`. Run the installer. It installs FORGE for your user (no admin rights needed) and adds Desktop and Start Menu shortcuts.

The builds are not code-signed, so macOS Gatekeeper or Windows SmartScreen shows a
warning on first open. On macOS, right-click FORGE in Applications and choose Open (only
the first time). On Windows, choose More info then Run anyway.

FORGE checks GitHub for a newer release on startup and from Settings → About. If one exists, it shows a notice with the download link for your platform. The check sends no personal data.

The app needs a C++ compiler on your machine to run code:

- **macOS**: `clang++` from Xcode Command Line Tools (`xcode-select --install`).
- **Windows**: `g++` (MSYS2 MinGW-w64) or `clang++` (LLVM) on your `PATH`.
- **Linux**: `g++` or `clang++`.

The AI explainer is optional and off until you add your own free API key. Voice read-out
uses the system voice and needs no key.

## Screenshots

Screens shown with sample progress data.

| Dashboard | Learning path |
| --- | --- |
| ![Dashboard](docs/screenshots/dashboard.png) | ![Learning path](docs/screenshots/learning-path.png) |

| Lesson | Challenge workspace |
| --- | --- |
| ![Lesson](docs/screenshots/lesson.png) | ![Challenge](docs/screenshots/challenge.png) |

| Visual lab | Flashcards |
| --- | --- |
| ![Sorting lab](docs/screenshots/lab.png) | ![Flashcards](docs/screenshots/flashcards.png) |

| Progress and analytics |
| --- |
| ![Progress](docs/screenshots/progress.png) |

---

## Run from source

Requirements: **Node.js 22.12 or newer** (Node 24 recommended) and npm, plus a compiler
as listed above.

```bash
npm install
npm run dev
```

Open the URL Vite prints (default <http://127.0.0.1:5173>). On first launch you create a
local profile, then the whole app is available.

To open FORGE as a desktop app, run `npm run desktop` on macOS or
`npm run build && npm run package:win` on Windows (or run
`npm run build && npx electron .` on any platform). The packages are written to
`release/`. The app starts its own local server (C++ runner and AI explainer included)
and stores progress locally. To use the AI explainer in a packaged app, put your
`.env.local` in the app's `resources/app` folder (macOS:
`FORGE.app/Contents/Resources/app/.env.local`). `.env.local` is never committed or
packaged by the release workflow. For quick development without packaging, use
`npm run desktop:dev`.

> The project pins `vite@6` / `vitest@2` / `typescript@5.8` for stability. The desktop app
> uses Electron 45, which needs Node 22.12 or newer to install.

### Scripts

| Script | What it does |
| --- | --- |
| `npm run dev` | Start the app with the local C++ execution endpoints (`/api/health`, `/api/execute`). |
| `npm run desktop` | Build, package for macOS (`release/FORGE-darwin-arm64/FORGE.app`), and open it. |
| `npm run package:mac` | Package for macOS without opening the app, and build `release/FORGE-macOS-arm64.dmg` (needs macOS; run `npm run build` first). |
| `npm run package:win` | Package for Windows x64 (`release/FORGE-win32-x64/FORGE.exe`). The CI job also builds the NSIS installer from `scripts/installer.nsi`. |
| `npm run desktop:dev` | Quick desktop launch with Electron straight from the project folder (no packaging). |
| `npm run build` | Type-check (`tsc --noEmit`) and build the production bundle into `dist/`. |
| `npm run preview` | Serve the built app (the execution plugin is active here too). |
| `npm run typecheck` | TypeScript strict check. |
| `npm run lint` | ESLint check (TypeScript, React hooks, general JS rules). |
| `npm test` | Unit tests for core logic and content integrity (`tests/logic.test.ts`). |
| `npm run verify:content` | Slow but real: compiles and runs **every** authored solution (all 96 library problems, all guided exercises, all independent challenges) with the local runner against every public and hidden test. Takes about 17 minutes on a laptop. |

---

## What is in the product

**Primary navigation (12 sections):**

- **Dashboard**: continue-learning hero, level and daily goal, streak, XP, accuracy,
  12-node skill map, daily challenge, weak spots, weekly activity, achievements preview.
- **Learning Path**: the full twelve-module curriculum, interactive skill tree with
  prerequisites, module progress and assessments.
- **Lessons**: filterable lesson library and the lesson player built on a nine-step
  teaching loop: hook → concept → interactive demo → predict → guided practice →
  independent challenge → explained mistakes → knowledge check → spaced revision.
- **Challenges**: problem library with difficulty, topic and status filters; problem
  workspace with statement, examples, constraints, edge cases, progressive hints, locked
  explained solution, submission history, and real test execution.
- **DSA**: data structure and algorithm hub with operations, complexities, pitfalls,
  animations and linked practice problems.
- **Visual Lab**: seven interactive laboratories: Memory Explorer, Sorting Laboratory,
  Searching & Window Lab, Data Structure Explorer, Graph Traversal Lab, Recursion & DP
  Lab, Complexity Playground.
- **Practice Arena**: quick practice, problem of the day, topic drills, weakness
  training, mixed practice and boss challenges.
- **Flashcards & Revision**: 60 seeded cards of six kinds (concept, predict-output,
  spot-the-bug, complete-code, complexity, pattern), custom cards, SM-2 spaced repetition,
  confidence ratings and session tracking (Space/Enter reveal, 1–4 rate).
- **Mock Assessments**: 15, 30, 45 and 60-minute mocks plus module assessments: countdown
  timer, no hints/solutions, per-question code, hidden tests evaluated at the end, and a
  written report with score, feedback, suggested revision and attempt history.
- **Progress & Analytics**: split into four short views (Overview, Skills, Activity,
  Achievements) so the page stays readable: rank and weak areas, skill radar and mastery
  matrix across every topic, activity heatmap and assessment history, and the achievement
  gallery.
- **Reference**: searchable C++ cheat sheet (syntax, types, operators, control flow,
  functions, classes, pointers, memory, STL, algorithms, complexity, patterns) with
  examples, common mistakes and use cases.

**Learning tools:** select any code in the editor and press **Explain** (or `⇧⌘E`) to ask
what it does, what could be wrong, or how to improve it (optional, needs an AI key; see
below); the challenge editor has C++ completions, snippets, hover docs and
signature help (with a light editor theme that follows the app theme); failed public tests
show a line-by-line diff of expected versus actual output; every lesson and challenge has
a private note box; the Progress page links each weak topic straight to a topic drill; a
shortcut sheet (`?` or the keyboard button in the top bar) lists every shortcut; Settings →
Backup exports progress to a JSON file and imports it back on any device.

**Gamification & focus:** XP with seven levels (Apprentice → Systems Engineer), 20
achievements, daily streaks and goal, tab-title timer, 15/25/45-minute focus sessions with
break reminders, distraction-free focus mode, reduced-motion support, keyboard shortcuts
and auto-saved drafts.

**Appearance:** dark (default) and light themes. Toggle with the sun/moon button in the top bar or Settings → Appearance. The choice is saved with progress and applied before first paint, so light mode never flashes dark. The code editor has four themes (Forge Dark, Forge Light, Midnight, Graphite); Forge Dark switches to Forge Light automatically when the app is in light mode, and Forge Light can also be selected directly.

**Seed content:** all 12 modules complete (60 lessons), 96 library problems + 6 assessment
problems, 96 flashcards, 63 reference entries, 7 visual labs, 4 mock assessments + 12
module assessments, 20 achievements.

---

## Architecture

```
src/
  app/                 App-level wiring (providers, scroll restoration)
  components/
    ui/                Buttons, panels, badges, progress, segmented controls, dialog, inputs, split pane, tooltip
    navigation/        App shell, nav rail, top bar, mobile nav, session control, settings dialog
    content/           Markdown renderer, syntax-highlighted code blocks, callouts
    feedback/          Achievement icons, notifications, celebration overlay, empty/loading states, error boundary
  features/
    dashboard/         Dashboard + skill map
    curriculum/        Learning path + skill tree
    lessons/           Lesson library, lesson player, step views, demo renderer and widgets
    challenges/        Challenge library + problem workspace page
    coding/            Monaco editor, code runner hook, test results, hints, shared workspace
    visualisations/    Seven labs, lab registry, hub and lab pages
    practice/          Practice Arena
    flashcards/        Deck management and review session
    assessments/       Assessment list, runner and report
    analytics/         Progress page, charts, heatmap, mastery matrix, achievements
    reference/         Reference library
    onboarding/        First-run profile creation
  services/
    execution/         ExecutionAdapter, local adapter, Judge0 adapter, test runner (normalisation, diagnostics)
    progress/          XP/levels, SM-2 + mastery, achievements, daily pick, recommendations
    assessment/        Assessment scoring and feedback
    persistence/       Storage adapter + ProgressRepository interface (Supabase seam)
  stores/              Zustand stores: persisted progress (`forgeStore`) and UI state (`uiStore`)
  data/                Typed educational content: curriculum, lessons, problems, assessments, flashcards, reference, DSA, topics
  types/               Domain contracts (content, execution, progress)
  lib/                 Utilities, date helpers, content metadata maps, Monaco setup and themes
  styles/              Tailwind layers and design tokens
server/                Local C++ executor and Vite dev/preview plugin
docs/CONTENT_GUIDE.md  Authoring rules for lessons, problems and tests
supabase/schema.sql    PostgreSQL schema + RLS for cloud mode
tests/                 Logic tests and slow real-solution verification
```

**Design system:** charcoal/navy surfaces (`ink`), warm off-white type (`mist`), cyan
for interaction, lime for success/mastery, amber for challenges/warnings, rose for
errors, violet for advanced material. Fonts: Space Grotesk (display), Inter (body),
JetBrains Mono (code), bundled locally via Fontsource. All animation respects
`prefers-reduced-motion` and the in-app motion setting.

---

## Code execution

All code execution goes through a single `ExecutionAdapter` interface
(`src/services/execution/`). The browser only talks to `/api/*` in local mode.

### Local mode (default)

`server/executor.ts` implements the runner and `server/vitePlugin.ts` exposes it in both
`vite dev` and `vite preview`:

- `GET /api/health` → `{ ok, compiler, detail }` (also shown in Settings → Runner status).
- `POST /api/execute` → compiles and runs one submission.

What the runner does for each request:

1. Writes the source to a fresh temporary directory and compiles with the detected compiler
   using `-std=c++20` or `-std=c++17`, `-O2`, `-Wall` (15 s compile timeout, 256 KB output cap).
2. Runs the binary in its own process group with the supplied standard input, a wall-clock
   time limit (default 5 s, per-exercise override supported), a 256 KB stdout/stderr cap,
   and a concurrency gate of 4 simultaneous executions.
3. On Linux it also applies `ulimit -v` for the memory limit. On macOS there is no
   address-space rlimit in this runner, so runaway allocations are stopped by the time
   limit instead of being reported as `memory_limit`.
4. Kills the whole process group on timeout or cancellation and deletes the temp directory.
5. Returns `{ status, stdout, stderr, compilerOutput, exitCode, timeMs, memoryKb?, message? }`
   with status `success | compile_error | runtime_error | timeout | memory_limit | internal_error`.

Compiler errors are parsed into line/column diagnostics and underlined in Monaco. Tests
compare stdout after normalising trailing whitespace per line, CRLF and trailing blank
lines. "Run" executes public sample tests; "Submit" executes all tests including hidden
ones; hidden inputs and expected outputs are never sent to the client.

**Security note.** The local runner is made for one learner on their own machine. It
limits time, output, concurrency and working directory, and it never runs submitted code
inside the app server process, but it is **not** a hardened multi-tenant sandbox (no
container, namespaces or seccomp). The local API also rejects cross-site requests, so a
web page cannot call it from your browser. See [SECURITY.md](SECURITY.md). For a public
deployment, use Judge0 or a containerised execution service.

### Judge0 mode

Set these variables (see `.env.example`) and rebuild/restart:

```bash
VITE_EXECUTION_MODE=judge0
VITE_JUDGE0_URL=https://judge0-ce.p.rapidapi.com   # or your self-hosted Judge0 base URL
VITE_JUDGE0_KEY=your-api-key                        # omit for self-hosted without auth
VITE_JUDGE0_HOST=judge0-ce.p.rapidapi.com           # only needed for RapidAPI
```

The adapter maps `cpp20` → language id 89 and `cpp17` → language id 54, waits for the
submission to finish, and maps Judge0 statuses onto the same `ExecutionResult` shape the UI
already understands.

---

## AI code explainer (optional)

In any code editor, highlight part of your program and choose **Explain** in the editor
toolbar (or press `Shift+Cmd+E`, `Ctrl+Shift+E` on Windows and Linux). A panel opens
with the selected lines and three questions: **What does this do?**, **What could be
wrong?** and **How can I improve it?**. After the first answer, type in the box at the
bottom to ask follow-up questions in your own words. You can also open **Explain** with no
selection and ask a question about the whole program. The answer includes the task title,
the program, the last compiler errors and the last test result as context. The feature is
disabled inside timed assessments, where hints are not allowed.

**Read aloud.** Lesson steps and lab pages have a **Listen** button. It reads the text
with the system voice (`speechSynthesis`), so it is free, needs no key and works offline
on macOS. Choose **Stop** to end it early. Moving to another step stops the reading.

The browser sends the request to `POST /api/explain` on the local Vite dev/preview server.
That server calls an OpenAI-compatible chat completions API. The key stays on the server
and never reaches the browser. Set it in `.env.local` (copy `.env.example`) and restart
`npm run dev`:

**Free options (no card needed).** Add one of these lines to `.env.local` and restart the
dev server. The base URL and model are filled in for you:

```bash
GROQ_API_KEY=your-key         # https://console.groq.com/keys      -> openai/gpt-oss-20b
# GEMINI_API_KEY=your-key     # https://aistudio.google.com/apikey -> gemini-3.5-flash-lite
# OPENROUTER_API_KEY=your-key # https://openrouter.ai/keys         -> openrouter/free
```

Groq's free plan allows a limited number of requests per minute and per day; Gemini and
OpenRouter also have free daily limits. If one runs out, wait or switch to another key.

**Custom or paid provider.** Any OpenAI-compatible endpoint works:

```bash
FORGE_AI_API_KEY=your-key         # wins over the provider keys above
FORGE_AI_PROVIDER=groq            # groq | gemini | openrouter | openai (optional)
FORGE_AI_MODEL=your-model         # any chat model your provider offers (optional)
FORGE_AI_BASE_URL=https://api.openai.com/v1   # any OpenAI-compatible endpoint (optional)
```

Without a key the Explain panel still opens and shows these setup steps after you ask a
question. Nothing is sent to a provider until you ask a question.

## Persistence and accounts

### Local mode (default)

The entire progress snapshot is persisted by Zustand's `persist` middleware to
`localStorage` under the key `forge:progress:v1` (profile, XP, streak, lessons, problems,
submissions, assessments, flashcards, custom cards, achievements, activity, topic
evidence, settings, daily challenge, code drafts, saved code, notes). If storage is blocked
(private mode or full quota), an in-memory fallback keeps the session usable. Settings →
Reset progress clears everything.

### Cloud mode seam

`src/services/persistence/index.ts` defines `ProgressRepository` (`load`, `save`, `clear`
per user), the single seam a Supabase implementation plugs into. The snapshot maps to the
relational schema in [`supabase/schema.sql`](supabase/schema.sql):

- `profiles` (learner name, goal, settings, xp, streak, daily goal)
- `lesson_progress`, `problem_progress`, `submissions`
- `assessment_attempts` (score, status, per-question results, feedback and suggested topics as JSONB)
- `flashcard_reviews`, `custom_cards`
- `achievements`
- `activity_log` and `topic_evidence` (per-day XP and per-topic evidence counters)

The schema enables row-level security so every row is readable and writable only by its
owner. To go cloud: create a Supabase project, run `supabase/schema.sql` in the SQL editor,
enable an auth provider, add `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`, implement
`ProgressRepository` with the Supabase client, and replace the storage adapter in the
store. No Supabase client is installed in this build; local mode needs no account.

---

## Content and authoring

All educational content is typed data under `src/data/`, validated by
`tests/logic.test.ts` and executed for real by `npm run verify:content`:

- `src/data/curriculum/modules.ts`: all 12 modules, each complete with lessons and an assessment
- `src/data/lessons/module{1..12}.ts`: 60 lessons (5 per module), each with the full teaching loop
- `src/data/problems/setA.ts`–`setK.ts`: 96 library problems + 6 assessment-only problems
- `src/data/curriculum/assessments.ts`: 4 timed mocks and 12 module assessments
- `src/data/flashcards.ts`: 96 cards; `src/data/reference.ts`: 63 entries; `src/data/dsa.ts`: 9 structures, 19 algorithms, complexity table
- `src/data/topics.ts`: canonical topic taxonomy used by mastery and recommendations

Authoring rules (teaching loop, hint progression, test requirements, C++ style, example
consistency) are in [`docs/CONTENT_GUIDE.md`](docs/CONTENT_GUIDE.md).

---

## Testing

```bash
npm test                  # 98 fast tests: output comparison, diagnostics, XP/levels, SM-2, mastery, achievements,
                          # daily pick, recommendations, assessment evaluation, curriculum integrity,
                          # output diff, backup export/import, editor intellisense providers, AI explainer, local API guard
npm run verify:content    # compiles and runs every solution against every test with the real compiler
npm run typecheck
npm run build
npm run test:a11y        # axe-core scan of main routes in Electron (needs a display session)
```

---

## License

MIT. See [LICENSE](LICENSE).

## Accessibility and responsiveness

FORGE targets **WCAG 2.2 Level AA**. It is not yet fully audited and the in-app statement
says so. Read the [Accessibility Statement](src/features/accessibility/AccessibilityPage.tsx)
in the app at `/accessibility` (linked from the footer) and the developer guide in
[docs/ACCESSIBILITY.md](docs/ACCESSIBILITY.md).

- Landmarks, headings, a skip link, visible focus rings, keyboard dialogs with focus trap
  and focus return, and labelled icon-only controls.
- Contrast tokens meet AA in dark and light themes; automated axe-core scans cover the
  main routes, the Settings dialog and onboarding (`npm run test:a11y`).
- Charts have text summaries and data tables. The split-pane divider works with arrow,
  Home and End keys, not only dragging.
- Reduced motion: `prefers-reduced-motion` and the Settings → Motion toggle suppress
  animation; the app also respects the OS setting for the celebration overlay.
- Layouts are responsive: tablet and mobile reflow with a bottom tab bar on small screens.
- Known gaps are listed in the Accessibility Statement: screen reader testing is not
  complete, some visual labs lack full text alternatives, and 400% zoom has not been
  checked on every page.
