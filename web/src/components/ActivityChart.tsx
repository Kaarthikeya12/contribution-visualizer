"use client";

import { useMemo, useState } from "react";
import { Activity } from "lucide-react";
import type { TimePeriod } from "@/types/api";

interface ActivityChartProps {
  contributions: Record<string, number>;
}

const PERIODS: { key: TimePeriod; label: string; days: number }[] = [
  { key: "7D", label: "7D", days: 7 },
  { key: "30D", label: "30D", days: 30 },
  { key: "3M", label: "3M", days: 90 },
  { key: "6M", label: "6M", days: 180 },
  { key: "1Y", label: "1Y", days: 365 },
  { key: "ALL", label: "All", days: 0 },
];

function getDataForPeriod(
  contributions: Record<string, number>,
  days: number
): { date: string; count: number }[] {
  const sorted = Object.keys(contributions).sort();
  if (sorted.length === 0) return [];

  let filtered: string[];

  if (days === 0) {
    // ALL
    filtered = sorted;
  } else {
    const cutoff = new Date();
    cutoff.setDate(cutoff.getDate() - days);
    const cutoffStr = cutoff.toISOString().split("T")[0];
    filtered = sorted.filter((d) => d >= cutoffStr);
  }

  // Fill gaps for a continuous chart
  if (filtered.length === 0) return [];

  const result: { date: string; count: number }[] = [];
  const startDate = new Date(filtered[0] + "T00:00:00");
  const endDate = new Date(filtered[filtered.length - 1] + "T00:00:00");
  const current = new Date(startDate);

  while (current <= endDate) {
    const dateStr = current.toISOString().split("T")[0];
    result.push({
      date: dateStr,
      count: contributions[dateStr] || 0,
    });
    current.setDate(current.getDate() + 1);
  }

  return result;
}

// Aggregate data into bins when there are too many points
function aggregateData(data: { date: string; count: number }[], maxBins: number): { date: string; count: number }[] {
  if (data.length <= maxBins) return data;

  const binSize = Math.ceil(data.length / maxBins);
  const result: { date: string; count: number }[] = [];

  for (let i = 0; i < data.length; i += binSize) {
    const chunk = data.slice(i, i + binSize);
    const totalCount = chunk.reduce((sum, d) => sum + d.count, 0);
    result.push({
      date: chunk[0].date,
      count: totalCount,
    });
  }

  return result;
}

export default function ActivityChart({ contributions }: ActivityChartProps) {
  const [period, setPeriod] = useState<TimePeriod>("3M");

  const data = useMemo(() => {
    const periodConfig = PERIODS.find((p) => p.key === period)!;
    const raw = getDataForPeriod(contributions, periodConfig.days);
    return aggregateData(raw, 90);
  }, [contributions, period]);

  const maxCount = useMemo(() => Math.max(1, ...data.map((d) => d.count)), [data]);

  if (data.length === 0) {
    return null;
  }

  const chartHeight = 160;
  const barWidth = Math.max(2, Math.min(12, 600 / data.length));
  const gap = Math.max(1, Math.min(3, barWidth * 0.25));

  return (
    <section className="rounded-2xl border border-zinc-800/80 bg-zinc-950/50 p-5 md:p-6 backdrop-blur-sm">
      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2">
          <Activity className="h-4 w-4 text-emerald-400" />
          <h2 className="text-lg font-semibold text-zinc-100">Activity</h2>
        </div>

        <div className="flex gap-1 rounded-lg border border-zinc-800 bg-zinc-900/50 p-0.5">
          {PERIODS.map((p) => (
            <button
              key={p.key}
              onClick={() => setPeriod(p.key)}
              className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                period === p.key
                  ? "bg-zinc-700/80 text-zinc-100"
                  : "text-zinc-500 hover:text-zinc-300"
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>

      {/* SVG Chart */}
      <div className="overflow-x-auto">
        <svg
          width={data.length * (barWidth + gap) + 40}
          height={chartHeight + 32}
          className="min-w-full"
        >
          {/* Y-axis grid lines */}
          {[0, 0.25, 0.5, 0.75, 1].map((frac) => {
            const y = chartHeight - frac * chartHeight + 8;
            return (
              <g key={frac}>
                <line
                  x1={32}
                  y1={y}
                  x2={data.length * (barWidth + gap) + 32}
                  y2={y}
                  stroke="#27272a"
                  strokeWidth={1}
                />
                <text
                  x={28}
                  y={y + 3}
                  textAnchor="end"
                  className="fill-zinc-600 text-[9px]"
                >
                  {Math.round(maxCount * frac)}
                </text>
              </g>
            );
          })}

          {/* Bars */}
          {data.map((d, i) => {
            const height = (d.count / maxCount) * chartHeight;
            const x = i * (barWidth + gap) + 36;
            const y = chartHeight - height + 8;

            return (
              <g key={d.date}>
                <rect
                  x={x}
                  y={y}
                  width={barWidth}
                  height={Math.max(height, d.count > 0 ? 2 : 0)}
                  rx={Math.min(2, barWidth / 2)}
                  className="fill-emerald-500/80 transition-colors hover:fill-emerald-400"
                />
                <title>{`${d.date}: ${d.count} commits`}</title>
              </g>
            );
          })}
        </svg>
      </div>
    </section>
  );
}
