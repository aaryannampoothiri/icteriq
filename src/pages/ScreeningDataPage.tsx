import { Info } from 'lucide-react';
import { useMemo, useState } from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { EmptyState } from '../components/ui/StateFeedback';
import type { Village } from '../types/village';

interface ScreeningDataPageProps {
  villages: Village[];
  village?: Village;
  onSelectVillage: (villageId: string) => void;
}

type TimeframeWeeks = 8 | 12;

export function ScreeningDataPage({
  villages,
  village,
  onSelectVillage,
}: ScreeningDataPageProps) {
  const [timeframe, setTimeframe] = useState<TimeframeWeeks>(12);

  const history = useMemo(() => {
    if (!village) return [];
    const data = village.screeningHistory;
    return timeframe === 8 ? data.slice(-8) : data;
  }, [village, timeframe]);

  const highEyeWeeks = useMemo(
    () => history.filter((w) => w.eyeYellowingPct > 25).length,
    [history]
  );

  const peakEye = useMemo(() => {
    if (history.length === 0) return { eyeYellowingPct: 0, week: '—' };
    return history.reduce(
      (max, cur) => (cur.eyeYellowingPct > max.eyeYellowingPct ? cur : max),
      history[0]
    );
  }, [history]);

  const latest = history[history.length - 1];

  if (!village) {
    return (
      <EmptyState
        title="No location selected"
        description="Select a location to inspect weekly eye-yellowing, dark-urine bilirubin, and screening trends."
      />
    );
  }

  return (
    <div className="space-y-6">
      {/* Header + Timeframe */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-slate-900 sm:text-2xl">
            Screening data
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Eye-yellowing and dark-urine bilirubin trends in {village.name}, week by week.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="md:hidden">
            <label htmlFor="scr-village-select" className="sr-only">
              Select location
            </label>
            <select
              id="scr-village-select"
              value={village.id}
              onChange={(e) => onSelectVillage(e.target.value)}
              className="h-9 rounded-md border border-slate-200 bg-white px-2.5 text-sm text-slate-700"
            >
              {villages.map((v) => (
                <option key={v.id} value={v.id}>
                  {v.name}
                </option>
              ))}
            </select>
          </div>

          <div
            className="inline-flex rounded-md border border-slate-200 bg-white p-0.5"
            role="group"
            aria-label="Timeframe"
          >
            {([8, 12] as TimeframeWeeks[]).map((weeks) => {
              const active = timeframe === weeks;
              return (
                <button
                  key={weeks}
                  type="button"
                  onClick={() => setTimeframe(weeks)}
                  className={`rounded px-3 py-1.5 text-xs font-medium transition-colors ${
                    active
                      ? 'bg-teal-700 text-white'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Last {weeks} weeks
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Contextual summary banner */}
      <div className="flex items-start gap-3 rounded-lg border border-sky-200 bg-sky-50/70 px-4 py-3">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-teal-700" aria-hidden="true" />
        <div className="text-sm">
          <p className="font-semibold text-slate-900">
            {highEyeWeeks === 0
              ? `${village.name} stayed below the 25% eye-yellowing threshold in this period`
              : `${village.name} exceeded 25% eye yellowing in ${highEyeWeeks} ${highEyeWeeks === 1 ? 'week' : 'weeks'}`}
          </p>
          <p className="mt-0.5 text-xs text-slate-600 sm:text-sm">
            {highEyeWeeks > 0
              ? 'Elevated scleral icterus and bilirubinuria signals indicate active jaundice transmission. '
              : 'Eye and urine screening positivity remains within routine baseline. '}
            {latest
              ? `Latest week: ${latest.eyeYellowingPct}% eye yellowing, ${latest.urineBilirubinPct}% dark urine.`
              : ''}
          </p>
        </div>
      </div>

      {/* Eye Yellowing Rate */}
      <section className="rounded-lg border border-slate-200 bg-white p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base font-semibold text-slate-900">
            Eye yellowing rate per week (%)
          </h2>
          <span className="text-xs text-slate-600">
            Peak{' '}
            <strong className="font-semibold text-slate-900 tabular-nums">
              {peakEye.eyeYellowingPct}%
            </strong>{' '}
            in {peakEye.week}
          </span>
        </div>

        <div className="mt-4 h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={history} margin={{ top: 10, right: 12, left: -12, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
              <XAxis
                dataKey="week"
                tick={{ fontSize: 12, fill: '#64748b' }}
                axisLine={{ stroke: '#cbd5e1' }}
                tickLine={false}
              />
              <YAxis
                tick={{ fontSize: 12, fill: '#64748b' }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip
                formatter={(value) => [`${value}%`, 'Eye yellowing']}
                contentStyle={{
                  borderRadius: '6px',
                  border: '1px solid #cbd5e1',
                  fontSize: '12px',
                  boxShadow: '0 2px 6px rgba(15,23,42,0.06)',
                }}
              />
              <Bar dataKey="eyeYellowingPct" name="Eye yellowing (%)" radius={[4, 4, 0, 0]} maxBarSize={38}>
                {history.map((entry) => (
                  <Cell
                    key={entry.week}
                    fill={entry.eyeYellowingPct > 25 ? '#0f766e' : '#5eead4'}
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        <p className="mt-3 text-xs text-slate-500">
          Darker teal bars mark weeks above 25% scleral icterus positivity in eye-image screening.
        </p>
      </section>

      {/* Dark Urine & Fever/Fatigue */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-lg border border-slate-200 bg-white p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-base font-semibold text-slate-900">
              Dark urine / bilirubin rate (%)
            </h2>
            <span className="text-xs text-slate-500">Dashed line: 25% alert threshold</span>
          </div>

          <div className="mt-4 h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={history}
                margin={{ top: 10, right: 12, left: -12, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                <XAxis
                  dataKey="week"
                  tick={{ fontSize: 12, fill: '#64748b' }}
                  axisLine={{ stroke: '#cbd5e1' }}
                  tickLine={false}
                />
                <YAxis
                  domain={[0, 60]}
                  tick={{ fontSize: 12, fill: '#64748b' }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  formatter={(value) => [`${value}%`, 'Dark urine']}
                  contentStyle={{
                    borderRadius: '6px',
                    border: '1px solid #cbd5e1',
                    fontSize: '12px',
                    boxShadow: '0 2px 6px rgba(15,23,42,0.06)',
                  }}
                />
                <ReferenceLine
                  y={25}
                  stroke="#334155"
                  strokeDasharray="4 4"
                  label={{
                    value: '25%',
                    position: 'insideTopRight',
                    fill: '#475569',
                    fontSize: 11,
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="urineBilirubinPct"
                  name="Dark urine (%)"
                  stroke="#d97706"
                  strokeWidth={2}
                  fill="#fef3c7"
                  fillOpacity={0.55}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-lg border border-slate-200 bg-white p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-base font-semibold text-slate-900">
              Fever &amp; fatigue symptoms (%)
            </h2>
            <span className="text-xs text-slate-500">Early clinical indicators</span>
          </div>

          <div className="mt-4 h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart
                data={history}
                margin={{ top: 10, right: 12, left: -12, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                <XAxis
                  dataKey="week"
                  tick={{ fontSize: 12, fill: '#64748b' }}
                  axisLine={{ stroke: '#cbd5e1' }}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fontSize: 12, fill: '#64748b' }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  contentStyle={{
                    borderRadius: '6px',
                    border: '1px solid #cbd5e1',
                    fontSize: '12px',
                    boxShadow: '0 2px 6px rgba(15,23,42,0.06)',
                  }}
                />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Line
                  type="monotone"
                  dataKey="feverPct"
                  name="Fever (%)"
                  stroke="#0d9488"
                  strokeWidth={2}
                  dot={{ r: 2.5 }}
                />
                <Line
                  type="monotone"
                  dataKey="fatiguePct"
                  name="Fatigue & nausea (%)"
                  stroke="#0284c7"
                  strokeWidth={2}
                  dot={{ r: 2.5 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </section>

      {/* Eye vs Urine Comparison */}
      <section className="rounded-lg border border-slate-200 bg-white p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base font-semibold text-slate-900">
            Eye yellowing vs. dark urine
          </h2>
          <span className="text-xs text-slate-500">
            Compares scleral icterus (%) and urine bilirubin (%) side by side
          </span>
        </div>

        <div className="mt-4 h-60 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart
              data={history}
              margin={{ top: 10, right: 12, left: -12, bottom: 0 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
              <XAxis
                dataKey="week"
                tick={{ fontSize: 12, fill: '#64748b' }}
                axisLine={{ stroke: '#cbd5e1' }}
                tickLine={false}
              />
              <YAxis
                tick={{ fontSize: 12, fill: '#64748b' }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip
                contentStyle={{
                  borderRadius: '6px',
                  border: '1px solid #cbd5e1',
                  fontSize: '12px',
                  boxShadow: '0 2px 6px rgba(15,23,42,0.06)',
                }}
              />
              <Legend wrapperStyle={{ fontSize: '12px' }} />
              <Line
                type="monotone"
                dataKey="eyeYellowingPct"
                name="Eye yellowing (%)"
                stroke="#0d9488"
                strokeWidth={2}
                dot={{ r: 2.5 }}
              />
              <Line
                type="monotone"
                dataKey="urineBilirubinPct"
                name="Dark urine (%)"
                stroke="#dc2626"
                strokeWidth={2}
                dot={{ r: 2.5 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </section>
    </div>
  );
}
