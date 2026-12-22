import { Suspense, useEffect, useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { useUiStore } from '@/stores/uiStore';
import { cn } from '@/lib/utils';
import { ErrorBoundary } from '@/components/feedback/ErrorBoundary';
import { PageLoader } from '@/components/feedback/EmptyState';
import { NotificationStack } from '@/components/feedback/NotificationStack';
import { CompilerBanner } from '@/components/feedback/CompilerReadiness';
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
      {!focusMode ? <NavRail /> : null}
      {!focusMode ? <TopBar onOpenShortcuts={() => setShortcutsOpen(true)} /> : null}
      {IS_DESKTOP && focusMode ? (
        <div className="forge-focus-drag fixed inset-x-0 top-0 z-50 h-9" aria-hidden="true" />
      ) : null}

      <main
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

      {!focusMode ? <MobileNav /> : null}
      <NotificationStack />
      <ShortcutSheet open={shortcutsOpen} onClose={() => setShortcutsOpen(false)} />
    </div>
  );
}
