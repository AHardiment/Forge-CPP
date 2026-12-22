import { useMemo } from 'react';
import type { DayActivity } from '@/types';
import { formatMinutes, lastNDays, parseDateKey, shortDate, weekdayLabel } from '@/lib/date';
import { cn } from '@/lib/utils';

interface HeatCell {
  date: string | null;
  day?: DayActivity;
}

function heatClass(xp: number): string {
  if (xp <= 0) return 'bg-white/[0.04]';
  if (xp < 20) return 'bg-cyan-400/25';
  if (xp < 60) return 'bg-cyan-400/55';
  return 'bg-lime-400/80';
}

const DAY_LABELS = ['Mon', '', 'Wed', '', 'Fri', '', 'Sun'];
const CELL_SIZE = 'h-3.5 w-3.5 rounded-[3px] sm:h-4 sm:w-4';

function buildWeeks(activity: Record<string, DayActivity>, weeks: number): { cells: HeatCell[]; days: string[] } {
  const days = lastNDays(weeks * 7);
  const cells: HeatCell[] = [];

  // Pad the start so every column begins on a Monday (row order: Mon → Sun).
  const first = days[0];
  const leadingBlanks = first ? (parseDateKey(first).getDay() + 6) % 7 : 0;
  for (let i = 0; i < leadingBlanks; i++) cells.push({ date: null });

  for (const key of days) {
    cells.push({ date: key, day: activity[key] });
  }
  while (cells.length % 7 !== 0) cells.push({ date: null });

  return { cells, days };
}

/**
 * Contribution-style activity heatmap for the last 12 weeks.
 * Columns are weeks; rows are Monday → Sunday. Colour intensity follows XP.
 */
export function ActivityHeatmap({ activity, weeks = 12 }: { activity: Record<string, DayActivity>; weeks?: number }) {
  const { cells, days } = useMemo(() => buildWeeks(activity, weeks), [activity, weeks]);

  let activeDays = 0;
  let totalMinutes = 0;
  for (const key of days) {
    const day = activity[key];
    if (day && day.xp > 0) activeDays += 1;
    if (day) totalMinutes += day.minutes;
  }

  const firstDay = days[0] ?? '';
  const lastDay = days[days.length - 1] ?? '';

  return (
    <div>
      <div className="flex items-start gap-2">
        <div
          className="grid shrink-0 grid-rows-[repeat(7,14px)] gap-[3px] pt-px text-[10px] leading-none text-mist-600 sm:grid-rows-[repeat(7,16px)]"
          aria-hidden="true"
        >
          {DAY_LABELS.map((label, index) => (
            <span key={index} className="flex h-3.5 items-center sm:h-4">
              {label}
            </span>
          ))}
        </div>

        <div className="no-scrollbar min-w-0 overflow-x-auto pb-1">
          <div
            className="grid grid-flow-col grid-rows-[repeat(7,14px)] gap-[3px] sm:grid-rows-[repeat(7,16px)]"
            role="img"
            aria-label={`Activity heatmap for the last ${weeks} weeks: ${activeDays} active ${activeDays === 1 ? 'day' : 'days'} and ${formatMinutes(totalMinutes)} studied.`}
          >
            {cells.map((cell, index) => {
              if (!cell.date) {
                return <div key={`blank-${index}`} className={CELL_SIZE} aria-hidden="true" />;
              }
              const xp = cell.day?.xp ?? 0;
              const minutes = cell.day?.minutes ?? 0;
              return (
                <div
                  key={cell.date}
                  title={`${shortDate(cell.date)} (${weekdayLabel(cell.date)}): ${xp} XP${minutes > 0 ? ` · ${formatMinutes(minutes)}` : ''}`}
                  className={cn(CELL_SIZE, heatClass(xp))}
                />
              );
            })}
          </div>
        </div>
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-x-3 gap-y-1.5 text-[11px] text-mist-500">
        <span>
          {firstDay ? `${shortDate(firstDay)} – ${shortDate(lastDay)}` : ''} · {activeDays} active{' '}
          {activeDays === 1 ? 'day' : 'days'} · {formatMinutes(totalMinutes)} studied
        </span>
        <span className="inline-flex items-center gap-1.5" aria-hidden="true">
          Less
          <span className="h-3 w-3 rounded-[3px] bg-white/[0.04]" />
          <span className="h-3 w-3 rounded-[3px] bg-cyan-400/25" />
          <span className="h-3 w-3 rounded-[3px] bg-cyan-400/55" />
          <span className="h-3 w-3 rounded-[3px] bg-lime-400/80" />
          More
        </span>
      </div>
    </div>
  );
}
