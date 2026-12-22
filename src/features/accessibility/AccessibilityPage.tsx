import { Link } from 'react-router-dom';
import { ArrowLeft, ExternalLink, ShieldCheck } from 'lucide-react';
import { APP_REPO_URL, APP_STAGE, APP_VERSION } from '@/lib/appInfo';

const ISSUES_URL = `${APP_REPO_URL}/issues`;

/**
 * Public Accessibility Statement.
 *
 * This page must describe the real, tested state of the app. Update it when
 * features change, issues are fixed, or a new assessment is completed.
 * Do not add compliance or testing claims that have not been checked.
 */
export function AccessibilityPage() {
  return (
    <div className="min-h-screen px-5 py-10 sm:px-8">
      <div className="mx-auto max-w-3xl">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 rounded-lg py-1 text-sm font-medium text-cyan-300 underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/70"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to FORGE
        </Link>

        <header className="mt-6">
          <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-cyan-300">
            <ShieldCheck className="h-4 w-4" aria-hidden="true" />
            {APP_STAGE} {APP_VERSION}
          </p>
          <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight text-mist-50 sm:text-4xl">
            Accessibility Statement
          </h1>
          <p className="mt-2 text-sm text-mist-400">FORGE: Build the mind behind the code</p>
        </header>

        <div className="mt-8 space-y-8 text-sm leading-6 text-mist-300">
          <section aria-labelledby="a11y-commitment">
            <h2 id="a11y-commitment" className="font-display text-xl font-semibold text-mist-50">
              Our commitment
            </h2>
            <p className="mt-2">
              FORGE is a learning app for C++ problem solving. We want it to work for as many people as possible,
              including people who use keyboards only, screen readers, screen magnifiers, voice control, or who need
              reduced motion or larger text. Accessibility is treated as part of normal development, not an extra
              feature added at the end.
            </p>
          </section>

          <section aria-labelledby="a11y-standards">
            <h2 id="a11y-standards" className="font-display text-xl font-semibold text-mist-50">
              Standards and compliance
            </h2>
            <p className="mt-2">
              FORGE aims to conform to the{' '}
              <a
                href="https://www.w3.org/TR/WCAG22/"
                target="_blank"
                rel="noreferrer"
                className="text-cyan-300 underline underline-offset-2"
              >
                Web Content Accessibility Guidelines (WCAG) 2.2, Level AA
                <ExternalLink className="ml-1 inline h-3 w-3" aria-hidden="true" />
              </a>
              , and follows the WAI-ARIA 1.2 Authoring Practices where custom controls are needed. This is a target,
              not a claim of full compliance.
            </p>
          </section>

          <section aria-labelledby="a11y-status">
            <h2 id="a11y-status" className="font-display text-xl font-semibold text-mist-50">
              Current accessibility status
            </h2>
            <div className="mt-2 rounded-xl border border-amber-400/25 bg-amber-400/[0.06] p-4">
              <p className="font-medium text-amber-200">Partially compliant.</p>
              <p className="mt-1">
                Many accessibility features are in place and automated checks pass, but a full manual audit, including
                screen reader testing, has not been completed. Some known limitations remain below.
              </p>
            </div>
          </section>

          <section aria-labelledby="a11y-features">
            <h2 id="a11y-features" className="font-display text-xl font-semibold text-mist-50">
              What is in place
            </h2>
            <ul className="mt-2 list-disc space-y-1.5 pl-5">
              <li>Semantic landmarks, headings, buttons and links, plus a skip link to the main content.</li>
              <li>Keyboard focus is visible, dialogs trap focus and return it when closed, and Escape closes dialogs.</li>
              <li>Text and background colours are checked for WCAG AA contrast in both the dark and light themes.</li>
              <li>Reduced-motion settings are respected, and the app has its own motion toggle.</li>
              <li>Progress charts include text summaries and data tables, so values do not need a mouse hover.</li>
              <li>Resizable panels work with arrow keys, and do not require dragging.</li>
              <li>Forms have labels, error text linked to inputs and accessible error messages.</li>
            </ul>
          </section>

          <section aria-labelledby="a11y-known">
            <h2 id="a11y-known" className="font-display text-xl font-semibold text-mist-50">
              Known accessibility issues
            </h2>
            <ul className="mt-2 list-disc space-y-1.5 pl-5">
              <li>
                <strong className="text-mist-100">Screen reader testing is incomplete.</strong> We have not yet tested
                all screens with NVDA, JAWS, VoiceOver or TalkBack. Some live updates, visual labs and the code editor
                may be harder to use with a screen reader. Plan: complete a screen reader pass of every route before
                version 1.0.
              </li>
              <li>
                <strong className="text-mist-100">Interactive visual labs.</strong> Several labs show animated diagrams
                on SVG or canvas. They include step buttons and text explanations, but not every diagram has a full
                text alternative. Plan: add a text description and data view to each lab.
              </li>
              <li>
                <strong className="text-mist-100">Code editor (Monaco).</strong> The editor depends on Monaco&apos;s own
                accessibility mode. Keyboard use and screen reader output vary between assistive technologies. Plan:
                document the best settings and test the main editing tasks with screen readers.
              </li>
              <li>
                <strong className="text-mist-100">Zoom and reflow.</strong> The layout is responsive, but 400% zoom and
                200% text size have not been checked on every page. Plan: test all main routes at high zoom.
              </li>
              <li>
                <strong className="text-mist-100">Installer and operating system dialogs.</strong> The macOS and
                Windows installers are not code-signed, so the operating system shows its own security warning on first
                open. Those system dialogs are outside our control.
              </li>
            </ul>
          </section>

          <section aria-labelledby="a11y-testing">
            <h2 id="a11y-testing" className="font-display text-xl font-semibold text-mist-50">
              Testing and compatibility
            </h2>
            <p className="mt-2">
              Automated axe-core scans run against the built app for the main routes, dialogs and onboarding. The app is
              linted with accessibility rules and has unit checks. Manual keyboard checks have been done in the
              desktop app (Electron 45, Chromium) on macOS. Other browsers, phones, tablets and mobile screen readers
              have not been tested yet. No independent accessibility audit has been carried out.
            </p>
          </section>

          <section aria-labelledby="a11y-feedback">
            <h2 id="a11y-feedback" className="font-display text-xl font-semibold text-mist-50">
              Feedback and contact
            </h2>
            <p className="mt-2">
              If you find an accessibility problem, need this information or the app&apos;s content in another format,
              or want help using FORGE, please open an issue on GitHub:
            </p>
            <p className="mt-2">
              <a
                href={ISSUES_URL}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 font-medium text-cyan-300 underline underline-offset-2"
              >
                {ISSUES_URL}
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            </p>
            <p className="mt-2 text-mist-400">
              No email address or phone number is published for this beta. Please do not put personal or sensitive
              information in a public GitHub issue. We aim to reply to accessibility reports, but no guaranteed
              response time is set yet.
            </p>
          </section>

          <section aria-labelledby="a11y-enforcement">
            <h2 id="a11y-enforcement" className="font-display text-xl font-semibold text-mist-50">
              Enforcement and further help
            </h2>
            <p className="mt-2">
              FORGE is a free, open-source personal project. It is not a UK public-sector service, so there is no
              statutory accessibility enforcement procedure for this app. If you use FORGE through an organisation
              that has its own accessibility policy or legal duties, that organisation&apos;s complaints route
              applies. If you are not happy with our reply on GitHub, you can add more detail to the issue.
            </p>
          </section>

          <section aria-labelledby="a11y-meta">
            <h2 id="a11y-meta" className="font-display text-xl font-semibold text-mist-50">
              About this statement
            </h2>
            <dl className="mt-2 grid gap-1 text-sm sm:grid-cols-[220px_1fr]">
              <dt className="text-mist-400">First published</dt>
              <dd className="text-mist-200">22 December 2026</dd>
              <dt className="text-mist-400">Last reviewed</dt>
              <dd className="text-mist-200">22 December 2026</dd>
              <dt className="text-mist-400">Most recent assessment</dt>
              <dd className="text-mist-200">
                22 December 2026: developer self-assessment (automated axe-core scans and manual keyboard checks).
                No external audit yet.
              </dd>
            </dl>
            <p className="mt-3 text-mist-400">
              We will update this statement when known issues are fixed, when new features change accessibility, or
              when a new assessment is done. The latest version is available on this page in the app and in the
              repository at{' '}
              <a
                href={`${APP_REPO_URL}/blob/main/docs/ACCESSIBILITY.md`}
                target="_blank"
                rel="noreferrer"
                className="text-cyan-300 underline underline-offset-2"
              >
                docs/ACCESSIBILITY.md
                <ExternalLink className="ml-1 inline h-3 w-3" aria-hidden="true" />
              </a>
              .
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
