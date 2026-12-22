import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

/* ------------------------------------------------------------------ */
/* Shared dark tooltip                                                 */
/* ------------------------------------------------------------------ */

interface TooltipItem {
  name?: string | number;
  value?: number | string | ReadonlyArray<number | string>;
  color?: string;
  payload?: Record<string, unknown>;
}

export interface ForgeTooltipProps {
  active?: boolean;
  payload?: ReadonlyArray<TooltipItem>;
  label?: string | number;
  /** Suffix appended to the value, e.g. "%" or " XP". */
  unit?: string;
  /** Optional map from axis label to a longer display name. */
  labels?: Record<string, string>;
  /** Extra line read from the raw datum, e.g. minutes studied. */
  detail?: { key: string; label: string; suffix?: string };
}

function formatTooltipValue(value: TooltipItem['value']): string {
  if (typeof value === 'number') {
    return Number.isInteger(value) ? value.toLocaleString() : value.toFixed(1);
  }
  if (typeof value === 'string') return value;
  if (Array.isArray(value)) return value.join(' – ');
  return '';
}

/** Dark tooltip passed to Recharts `<Tooltip content={<ForgeTooltip … />} />`. */
export function ForgeTooltip({ active, payload, label, unit = '', labels, detail }: ForgeTooltipProps) {
  if (!active || !payload || payload.length === 0) return null;
  const raw = payload[0]?.payload;
  const detailValue = detail && raw ? raw[detail.key] : undefined;
  const heading = label !== undefined ? (labels?.[String(label)] ?? String(label)) : '';

  return (
    <div className="rounded-xl border border-white/10 bg-ink-800 px-3 py-2 text-xs shadow-lift">
      {heading ? <p className="font-semibold text-mist-100">{heading}</p> : null}
      {payload.map((item, index) => (
        <p key={index} className="mt-1 flex items-center gap-1.5 text-mist-300">
          <span
            className="inline-block h-2 w-2 shrink-0 rounded-full"
            style={{ background: item.color ?? '#22d3ee' }}
            aria-hidden="true"
          />
          <span>{item.name}:</span>
          <span className="font-mono text-mist-50">
            {formatTooltipValue(item.value)}
            {unit}
          </span>
        </p>
      ))}
      {detail && detailValue !== undefined && detailValue !== '' && detailValue !== null ? (
        <p className="mt-1 text-mist-400">
          {detail.label}:{' '}
          <span className="font-mono text-mist-200">
            {typeof detailValue === 'number' && !Number.isInteger(detailValue)
              ? detailValue.toFixed(1)
              : String(detailValue)}
            {detail.suffix ?? ''}
          </span>
        </p>
      ) : null}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Skill radar                                                         */
/* ------------------------------------------------------------------ */

export interface RadarDatum {
  /** Short axis label, e.g. "M1". */
  subject: string;
  score: number;
}

export function SkillRadarChart({ data, labels }: { data: RadarDatum[]; labels?: Record<string, string> }) {
  return (
    <div className="h-72 w-full sm:h-80">
      <ResponsiveContainer width="100%" height="100%">
        <RadarChart data={data} cx="50%" cy="50%" outerRadius="72%">
          <PolarGrid stroke="rgb(var(--mist-500) / 0.25)" />
          <PolarAngleAxis dataKey="subject" tick={{ fill: 'rgb(var(--mist-400))', fontSize: 11 }} />
          <PolarRadiusAxis domain={[0, 100]} tick={false} axisLine={false} />
          <Radar
            name="Mastery"
            dataKey="score"
            stroke="#22d3ee"
            fill="#22d3ee"
            fillOpacity={0.22}
            strokeWidth={2}
            isAnimationActive={false}
          />
          <Tooltip content={<ForgeTooltip unit="%" labels={labels} />} />
        </RadarChart>
      </ResponsiveContainer>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Weekly rhythm                                                       */
/* ------------------------------------------------------------------ */

export interface WeeklyDatum {
  label: string;
  xp: number;
  minutes: number;
}

export function WeeklyXpChart({ data }: { data: WeeklyDatum[] }) {
  return (
    <div className="h-56 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 8, right: 4, left: -22, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="rgb(var(--mist-500) / 0.22)" vertical={false} />
          <XAxis dataKey="label" tick={{ fill: 'rgb(var(--mist-500))', fontSize: 11 }} axisLine={false} tickLine={false} />
          <YAxis allowDecimals={false} tick={{ fill: 'rgb(var(--mist-500))', fontSize: 11 }} axisLine={false} tickLine={false} />
          <Tooltip
            cursor={{ fill: 'rgb(var(--mist-500) / 0.1)' }}
            content={
              <ForgeTooltip
                unit=" XP"
                detail={{ key: 'minutes', label: 'Minutes studied', suffix: ' min' }}
              />
            }
          />
          <Bar dataKey="xp" name="XP" fill="#a3e635" radius={[5, 5, 0, 0]} maxBarSize={34} isAnimationActive={false} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Assessment history                                                  */
/* ------------------------------------------------------------------ */

export interface AssessmentPoint {
  label: string;
  score: number;
  title: string;
}

export function AssessmentScoreChart({ data, passScore = 60 }: { data: AssessmentPoint[]; passScore?: number }) {
  return (
    <div className="h-60 w-full sm:h-64">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 12, right: 12, left: -22, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="rgb(var(--mist-500) / 0.22)" vertical={false} />
          <XAxis dataKey="label" tick={{ fill: 'rgb(var(--mist-500))', fontSize: 11 }} axisLine={false} tickLine={false} />
          <YAxis
            domain={[0, 100]}
            ticks={[0, 25, 50, 75, 100]}
            tick={{ fill: 'rgb(var(--mist-500))', fontSize: 11 }}
            axisLine={false}
            tickLine={false}
          />
          <ReferenceLine y={passScore} stroke="#fbbf24" strokeDasharray="4 4" />
          <Tooltip
            content={
              <ForgeTooltip unit="%" detail={{ key: 'title', label: 'Assessment' }} />
            }
          />
          <Line
            type="monotone"
            dataKey="score"
            name="Score"
            stroke="#a3e635"
            strokeWidth={2.5}
            dot={{ r: 4, fill: 'rgb(var(--ink-900))', stroke: '#a3e635', strokeWidth: 2 }}
            activeDot={{ r: 6 }}
            isAnimationActive={false}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
