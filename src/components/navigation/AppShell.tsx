import { Suspense, useEffect, useRef, useState } from 'react';
import { Link, Outlet, useLocation } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { useUiStore } from '@/stores/uiStore';
import { cn } from '@/lib/utils';
import { APP_STAGE, APP_VERSION } from '@/lib/appInfo';
import { ErrorBoundary } from '@/components/feedback/ErrorBoundary';
import { PageLoader } from '@/components/feedback/EmptyState';
import { NotificationStack } from '@/components/feedback/NotificationStack';
import { CompilerBanner } from '@/components/feedback/CompilerReadiness';
import { UpdateNotice } from '@/components/feedback/UpdateNotice';
import { MobileNav } from './MobileNav';
import { NavRail } from './NavRail';
import { ShortcutSheet } from './ShortcutSheet';
import { TopBar } from './TopBar';

const IS_DESKTOP =
  typeof document !== 'undefined' && document.documentElement.classList.contains('is-desktop');

/** True when the key event comes from a field where the learner is typing. */
function isTypingTarget(target: EventTarget | null): boolean {
  const el = target as HTMLElement | null;
  if (!el) return false;
  const tag = el.tagName?.toLowerCase();
  if (tag === 'input' || tag === 'textarea' || tag === 'select') return true;
  if (el.isContentEditable) return true;
  // Monaco renders its textarea inside .monaco-editor; keep `?` as a typed character there.
  return typeof el.closest === 'function' && el.closest('.monaco-editor') !== null;
}

/** The application frame: navigation rail, top bar, page outlet and global layers. */
export function AppShell() {
  const focusMode = useUiStore((s) => s.focusMode);
  const location = useLocation();
  const reduce = useReducedMotion();
  const [shortcutsOpen, setShortcutsOpen] = useState(false);
  const mainRef = useRef<HTMLElement | null>(null);

  // Press `?` outside a text field to open the shortcut sheet.
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== '?' || event.metaKey || event.ctrlKey || event.altKey) return;
      if (isTypingTarget(event.target)) return;
      if (document.querySelector('[role="dialog"]')) return;
      event.preventDefault();
      setShortcutsOpen(true);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  return (
    <div className="relative min-h-screen">
      <a
        href="#main-content"
        onClick={(event) => {
          event.preventDefault();
          mainRef.current?.focus();
        }}
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-xl focus:bg-cyan-400 focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-ink-950"
      >
        Skip to main content
      </a>
      {!focusMode ? <NavRail /> : null}
      {!focusMode ? <TopBar onOpenShortcuts={() => setShortcutsOpen(true)} /> : null}
      {IS_DESKTOP && focusMode ? (
        <div className="forge-focus-drag fixed inset-x-0 top-0 z-50 h-9" aria-hidden="true" />
      ) : null}

      <main
        id="main-content"
        ref={mainRef}
        tabIndex={-1}
        className={cn(
          'min-h-screen transition-[padding] duration-200',
          !focusMode && 'lg:pl-[78px]',
          IS_DESKTOP && focusMode && 'pt-9',
        )}
      >
        {!focusMode ? <div className="h-14" aria-hidden="true" /> : null}
        <div
          className={cn(
            'mx-auto w-full max-w-[1200px] px-5 pt-8 sm:px-8 sm:pt-10 lg:px-12',
            !focusMode && 'pb-28 lg:pb-20',
          )}
        >
          <UpdateNotice />
          <CompilerBanner />
          <ErrorBoundary>
            <Suspense fallback={<PageLoader />}>
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={location.pathname}
                  initial={reduce ? false : { opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.22, ease: [0.2, 0.8, 0.2, 1] }}
                >
                  <Outlet />
                </motion.div>
              </AnimatePresence>
            </Suspense>
          </ErrorBoundary>
        </div>
      </main>

      {!focusMode ? (
        <footer className="border-t border-white/[0.06] px-5 py-5 text-center text-xs text-mist-400 lg:pl-[78px]">
          <p>
            {APP_STAGE} {APP_VERSION} · MIT License ·{' '}
            <Link
              to="/accessibility"
              className="underline underline-offset-2 hover:text-mist-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/70"
            >
              Accessibility statement
            </Link>
          </p>
        </footer>
      ) : null}
      {!focusMode ? <MobileNav /> : null}
      <NotificationStack />
      <ShortcutSheet open={shortcutsOpen} onClose={() => setShortcutsOpen(false)} />
    </div>
  );
}
