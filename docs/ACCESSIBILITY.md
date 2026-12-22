# Accessibility guide for developers

FORGE targets **WCAG 2.2 Level AA**. This guide explains the patterns and checks every new feature must follow. It is an internal engineering document. The public statement users read is the Accessibility page in the app (`/accessibility`), which must stay honest and match what has really been tested.

Do not claim compliance because axe passes. Automated checks catch only part of WCAG.

## Standards

- WCAG 2.2 AA: https://www.w3.org/TR/WCAG22/
- WAI-ARIA 1.2: https://www.w3.org/TR/wai-aria-1.2/
- WAI-ARIA Authoring Practices: https://www.w3.org/WAI/ARIA/apg/

## Design system rules

- **Colour tokens:** text uses the `mist-*` and accent tokens in `src/styles/index.css`. Those values are chosen to meet 4.5:1 on their surfaces in dark and light themes. If you change a token, re-check contrast in both themes (axe checks this).
- **Focus:** all focusable controls need a visible focus ring. Layouts use `focus-visible:outline-none` only together with a ring, for example `focus-visible:ring-2 focus-visible:ring-cyan-400/70 focus-visible:ring-offset-2`. Never remove the global `:focus-visible` rule.
- **Target size:** controls must be at least 24 × 24 CSS px, with spacing if smaller is unavoidable. Prefer 32 px or more for icon buttons.
- **Colour is never the only signal.** Pair colour with text, an icon or a label (for example, correct or wrong answers also show text and icons).
- **Motion:** use `useReducedMotion()` from Framer Motion, or CSS `motion-safe`, for any non-essential animation. The CSS also cuts animation under `prefers-reduced-motion`. Never flash more than three times per second.
- **Typography:** do not use fixed heights that clip text. Use `min-h-*` and allow wrapping. Check 200% text size and 400% zoom when you add a dense layout.

## Semantic HTML and landmarks

- Use `<main>`, `<nav>`, `<header>`, `<footer>`, `<section>` with `aria-labelledby`, `<article>`, `<ul>` and real `<button>` / `<a>` elements.
- One `<h1>` per page (use `PageHeader`). Headings must not skip levels.
- Use `<button type="button">` for actions and `<Link>` from React Router for navigation. Never put `onClick` on a `<div>` or `<span>`.
- Decorative icons get `aria-hidden="true"`. Icon-only buttons get an accessible label that includes the visible text if there is any. An `aria-label` must contain the visible text (WCAG 2.5.3).
- Forms: every input has a `<label htmlFor>` or `aria-label`, a visible error message linked with `aria-describedby`, and `aria-invalid` on the input. Use native validation attributes where they help.

## Shared components

- `Button` (`src/components/ui/button.tsx`): use variants; do not hand-roll button styles. Sizes `xs` (28px) and `icon-xs` (28px) meet the 24px minimum.
- `Modal` (`src/components/ui/dialog.tsx`): opens with focus inside, traps Tab and Shift+Tab, closes on Escape, and restores focus to the trigger. It sets `aria-modal`, `aria-labelledby` and scroll lock. Do not build another modal; extend this one.
- `Segmented` (`src/components/ui/segmented.tsx`): filter buttons use `aria-pressed`. For real tabs, use `role="tablist"`, roving `tabIndex`, arrow keys, and a `role="tabpanel"` labelled by the tab.
- `SplitPane`: the divider is a focusable `role="separator"` with `aria-valuenow`, arrow keys, Home and End. Do not make drag the only way to do something.
- `Tooltip`: shows on hover and keyboard focus. Tooltip text must also be available without it when it carries information needed for a task (for example in `title` or helper text).
- `Switch`: `role="switch"`, `aria-checked` and a label. Clicking or pressing Space/Enter toggles it.

## Charts, diagrams and labs

- Wrap charts in a `<figure>` or give the wrapper `role="img"` with a clear `aria-label` summarising the data.
- Provide a data table alternative for chart data (`ChartDataTable` in `src/features/analytics/charts.tsx`).
- Animation playback must be pausable with a button, and step controls must be reachable by keyboard.
- Do not rely on hovering to read values.

## AI-generated or dynamic content

- Use `role="status"` / `aria-live="polite"` for non-urgent updates (notifications, copy confirmations, run results). Do not announce every keystroke or add many live regions.
- Move focus after a route change or major state change only when the user expects it. Dialogs restore focus; new pages start at the top.

## Keyboard reference (must stay in sync with ShortcutSheet)

- `?` opens shortcuts, `Esc` closes dialogs and sheets.
- `/` focuses the Reference search.
- `ArrowLeft` / `ArrowRight` move the split-pane divider (focus it first).
- Flashcard review: Space/Enter reveal, 1–4 rate.
- Code editor: Run and Submit shortcuts. Tab behaviour inside Monaco uses Monaco's accessibility mode; do not trap focus outside it.

## Testing before you finish a feature

1. `npm run lint` (includes `eslint-plugin-jsx-a11y`).
2. `npm test` (logic and content tests).
3. `npm run build`.
4. `npm run test:a11y` (axe-core scan of main routes, Settings dialog and onboarding in Electron). It starts the built desktop server. It needs a display session; run it locally and in CI where possible.
5. Manual keyboard check: Tab through the feature, confirm focus is visible, Escape closes overlays, focus returns correctly, and no control is reachable only by mouse or drag.
6. Check both dark and light themes if you touched colours.
7. If the feature adds media, charts, drag interactions, timers or new dialogs, write down what you tested and what you did not.

## Known limitations (keep the public statement in sync)

- No screen reader testing with NVDA, JAWS, VoiceOver or TalkBack has been done yet.
- Visual labs: animated SVG/canvas diagrams have step controls and text, but not every diagram has a full text alternative.
- Monaco editor: accessibility depends on Monaco's own accessibility mode and the screen reader.
- 400% zoom and 200% text reflow have not been checked on every page.
- No independent WCAG audit has been carried out.

## Changing the Accessibility Statement

Update `src/features/accessibility/AccessibilityPage.tsx` when a limitation is fixed, a new one is found, or testing is done. Never invent test results, dates or contact details. The only real contact route is GitHub Issues: https://github.com/AHardiment/Forge-CPP/issues.
