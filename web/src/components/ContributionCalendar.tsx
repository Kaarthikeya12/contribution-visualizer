"use client";

import { useMemo, useState } from "react";
import type { DayDetail } from "@/types/api";
import DayDetailPanel from "./DayDetail";

interface ContributionCalendarProps {
  contributions: Record<string, number>;
  dayDetails: Record<string, DayDetail>;
}

interface CellData {
  date: string;
  count: number;
  dayOfWeek: number;
  weekIndex: number;
}

const WEEKDAY_LABELS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const MONTH_NAMES = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function getIntensityClass(count: number): string {
  if (count === 0) return "bg-zinc-800/60";
  if (count <= 2) return "bg-emerald-900/80";
  if (count <= 5) return "bg-emerald-700/90";
  if (count <= 10) return "bg-emerald-500";
  return "bg-emerald-300";
}

function getIntensityLabel(count: number): string {
  if (count === 0) return "No contributions";
  if (count <= 2) return "Low";
  if (count <= 5) return "Medium";
  if (count <= 10) return "High";
  return "Very high";
}

export default function ContributionCalendar({ contributions, dayDetails }: ContributionCalendarProps) {
  const [selectedDay, setSelectedDay] = useState<string | null>(null);

  const { cells, monthLabels, totalWeeks } = useMemo(() => {
    // Build a 52-week calendar ending today
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // Start from 52 weeks ago, aligned to Sunday
    const start = new Date(today);
    start.setDate(start.getDate() - (52 * 7) - today.getDay());

    const cells: CellData[] = [];
    const monthLabels: { label: string; weekIndex: number }[] = [];
    let lastMonth = -1;
    let weekIndex = 0;

    const current = new Date(start);

    while (current <= today) {
      const dateStr = current.toISOString().split("T")[0];
      const dayOfWeek = current.getDay();

      if (dayOfWeek === 0 && current > start) {
        weekIndex++;
      }

      // Track month labels
      const month = current.getMonth();
      if (month !== lastMonth) {
        monthLabels.push({
          label: MONTH_NAMES[month],
          weekIndex,
        });
        lastMonth = month;
      }

      cells.push({
        date: dateStr,
        count: contributions[dateStr] || 0,
        dayOfWeek,
        weekIndex,
      });

      current.setDate(current.getDate() + 1);
    }

    return { cells, monthLabels, totalWeeks: weekIndex + 1 };
  }, [contributions]);

  // Group cells by week
  const weeks = useMemo(() => {
    const weekMap: Map<number, CellData[]> = new Map();
    for (const cell of cells) {
      if (!weekMap.has(cell.weekIndex)) {
        weekMap.set(cell.weekIndex, []);
      }
      weekMap.get(cell.weekIndex)!.push(cell);
    }
    return weekMap;
  }, [cells]);

  const selectedDetail = selectedDay ? dayDetails[selectedDay] : null;

  return (
    <section className="rounded-2xl border border-zinc-800/80 bg-zinc-950/50 p-5 md:p-6 backdrop-blur-sm">
      <div className="mb-5 flex items-center justify-between">
        <h2 className="text-lg font-semibold text-zinc-100">Contribution Activity</h2>
        <div className="flex items-center gap-1.5 text-xs text-zinc-500">
          <span>Less</span>
          <div className="h-3 w-3 rounded-sm bg-zinc-800/60" />
          <div className="h-3 w-3 rounded-sm bg-emerald-900/80" />
          <div className="h-3 w-3 rounded-sm bg-emerald-700/90" />
          <div className="h-3 w-3 rounded-sm bg-emerald-500" />
          <div className="h-3 w-3 rounded-sm bg-emerald-300" />
          <span>More</span>
        </div>
      </div>

      <div className="overflow-x-auto">
        <div className="min-w-[720px]">
          {/* Month labels */}
          <div className="mb-1.5 flex" style={{ paddingLeft: "36px" }}>
            {monthLabels.map((m, i) => {
              // Calculate position based on week index
              const nextWeek = i < monthLabels.length - 1 ? monthLabels[i + 1].weekIndex : totalWeeks;
              const span = nextWeek - m.weekIndex;
              if (span <= 0) return null;
              return (
                <div
                  key={`${m.label}-${m.weekIndex}`}
                  className="text-xs text-zinc-500"
                  style={{ width: `${(span / totalWeeks) * 100}%` }}
                >
                  {span >= 3 ? m.label : ""}
                </div>
              );
            })}
          </div>

          {/* Grid */}
          <div className="flex gap-0">
            {/* Weekday labels */}
            <div className="flex flex-col justify-between pr-2 pt-0" style={{ width: "36px" }}>
              {WEEKDAY_LABELS.map((label, i) => (
                <div
                  key={label}
                  className="flex h-[13px] items-center text-[10px] text-zinc-500"
                  style={{ visibility: i % 2 === 1 ? "visible" : "hidden" }}
                >
                  {label}
                </div>
              ))}
            </div>

            {/* Calendar cells */}
            <div className="flex flex-1 gap-[3px]">
              {Array.from({ length: totalWeeks }, (_, weekIdx) => {
                const weekCells = weeks.get(weekIdx) || [];
                return (
                  <div key={weekIdx} className="flex flex-1 flex-col gap-[3px]">
                    {Array.from({ length: 7 }, (_, dayIdx) => {
                      const cell = weekCells.find((c) => c.dayOfWeek === dayIdx);
                      if (!cell) {
                        return <div key={dayIdx} className="aspect-square w-full rounded-sm" />;
                      }

                      const isSelected = selectedDay === cell.date;

                      return (
                        <div
                          key={dayIdx}
                          onClick={() => setSelectedDay(isSelected ? null : cell.date)}
                          title={`${cell.date}: ${cell.count} commit${cell.count !== 1 ? "s" : ""} (${getIntensityLabel(cell.count)})`}
                          className={`aspect-square w-full cursor-pointer rounded-sm transition-all ${getIntensityClass(cell.count)} ${isSelected ? "ring-2 ring-emerald-400 ring-offset-1 ring-offset-zinc-950" : "hover:ring-1 hover:ring-zinc-600"}`}
                        />
                      );
                    })}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Day detail panel */}
      {selectedDay && (
        <DayDetailPanel
          date={selectedDay}
          detail={selectedDetail || { date: selectedDay, count: contributions[selectedDay] || 0, repositories: [] }}
          onClose={() => setSelectedDay(null)}
        />
      )}
    </section>
  );
}
