/* eslint-disable jsx-a11y/no-noninteractive-element-interactions, jsx-a11y/no-noninteractive-tabindex --
   The divider is a focusable WAI-ARIA window splitter (role="separator") and needs pointer and key handlers. */
import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { cn } from '@/lib/utils';

/**
 * Two-pane layout with a draggable divider on desktop. Below 1024px the panes
 * stack vertically and the divider is hidden.
 */
export function SplitPane({
  left,
  right,
  initialRatio = 0.42,
  minRatio = 0.26,
  maxRatio = 0.68,
  className,
  leftClassName,
  rightClassName,
}: {
  left: ReactNode;
  right: ReactNode;
  initialRatio?: number;
  minRatio?: number;
  maxRatio?: number;
  className?: string;
  leftClassName?: string;
  rightClassName?: string;
}) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [ratio, setRatio] = useState(initialRatio);
  const [isDesktop, setIsDesktop] = useState(false);
  const [dragging, setDragging] = useState(false);

  useEffect(() => {
    const element = containerRef.current;
    if (!element || typeof ResizeObserver === 'undefined') return;
    const update = () => setIsDesktop(element.getBoundingClientRect().width >= 1024);
    update();
    const observer = new ResizeObserver(update);
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  const onPointerDown = useCallback((event: React.PointerEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.currentTarget.setPointerCapture(event.pointerId);
    setDragging(true);
  }, []);

  const onPointerMove = useCallback(
    (event: React.PointerEvent<HTMLDivElement>) => {
      if (!dragging) return;
      const rect = containerRef.current?.getBoundingClientRect();
      if (!rect || rect.width === 0) return;
      const next = (event.clientX - rect.left) / rect.width;
      setRatio(Math.min(maxRatio, Math.max(minRatio, next)));
    },
    [dragging, maxRatio, minRatio],
  );

  const onPointerUp = useCallback((event: React.PointerEvent<HTMLDivElement>) => {
    setDragging(false);
    try {
      event.currentTarget.releasePointerCapture(event.pointerId);
    } catch {
      // pointer capture was already released
    }
  }, []);

  return (
    <div ref={containerRef} className={cn('flex min-h-0 flex-col lg:flex-row', className)}>
      <div
        className={cn('min-h-0 min-w-0 lg:flex-none', leftClassName)}
        style={isDesktop ? { width: `${ratio * 100}%` } : undefined}
      >
        {left}
      </div>

      <div
        role="separator"
        aria-orientation="vertical"
        aria-label="Resize problem and editor panels. Use left and right arrow keys."
        aria-valuemin={Math.round(minRatio * 100)}
        aria-valuemax={Math.round(maxRatio * 100)}
        aria-valuenow={Math.round(ratio * 100)}
        tabIndex={0}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        onKeyDown={(event) => {
          if (event.key === 'ArrowLeft') {
            event.preventDefault();
            setRatio((r) => Math.max(minRatio, r - 0.03));
          }
          if (event.key === 'ArrowRight') {
            event.preventDefault();
            setRatio((r) => Math.min(maxRatio, r + 0.03));
          }
          if (event.key === 'Home') {
            event.preventDefault();
            setRatio(minRatio);
          }
          if (event.key === 'End') {
            event.preventDefault();
            setRatio(maxRatio);
          }
        }}
        className={cn(
          'group hidden w-4 shrink-0 cursor-col-resize items-center justify-center rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/70 lg:flex',
          dragging && 'select-none',
        )}
      >
        <span
          className={cn(
            'h-10 w-1 rounded-full transition-colors',
            dragging ? 'bg-cyan-400' : 'bg-white/10 group-hover:bg-cyan-400/60 group-focus-visible:bg-cyan-400',
          )}
        />
      </div>

      <div className={cn('min-h-0 min-w-0 flex-1', rightClassName)}>{right}</div>
    </div>
  );
}
