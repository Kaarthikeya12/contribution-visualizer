"use client";

import { useState, useMemo } from "react";
import { Filter, Calendar, X } from "lucide-react";
import type { AnalysisResponse, RepositoryInfo } from "@/types/api";

interface FiltersProps {
  data: AnalysisResponse;
  onFilter: (filtered: FilteredData) => void;
}

export interface FilteredData {
  contributions: Record<string, number>;
  repositories: RepositoryInfo[];
  statistics: AnalysisResponse["statistics"];
  dayDetails: AnalysisResponse["dayDetails"];
  repoCount: number;
}

export default function Filters({ data, onFilter }: FiltersProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [selectedRepo, setSelectedRepo] = useState("");

  const repoNames = useMemo(() => data.repoList.map((r) => r.name), [data]);

  function applyFilters() {
    let filteredContributions = { ...data.contributions };
    let filteredDayDetails = { ...data.dayDetails };
    let filteredRepos = [...data.repoList];

    // Date range filter
    if (dateFrom || dateTo) {
      const newContributions: Record<string, number> = {};
      const newDayDetails: Record<string, typeof data.dayDetails[string]> = {};

      for (const [date, count] of Object.entries(filteredContributions)) {
        if (dateFrom && date < dateFrom) continue;
        if (dateTo && date > dateTo) continue;
        newContributions[date] = count;
        if (filteredDayDetails[date]) {
          newDayDetails[date] = filteredDayDetails[date];
        }
      }

      filteredContributions = newContributions;
      filteredDayDetails = newDayDetails;
    }

    // Repo filter
    if (selectedRepo) {
      filteredRepos = filteredRepos.filter((r) => r.name === selectedRepo);

      // Filter contributions to only include days where the selected repo contributed
      const newContributions: Record<string, number> = {};
      const newDayDetails: Record<string, typeof data.dayDetails[string]> = {};

      for (const [date, detail] of Object.entries(filteredDayDetails)) {
        if (detail.repositories.includes(selectedRepo)) {
          newContributions[date] = filteredContributions[date] || 0;
          newDayDetails[date] = detail;
        }
      }

      filteredContributions = newContributions;
      filteredDayDetails = newDayDetails;
    }

    // Recalculate stats from filtered data
    const totalCommits = Object.values(filteredContributions).reduce((s, c) => s + c, 0);
    const activeDays = Object.keys(filteredContributions).length;

    onFilter({
      contributions: filteredContributions,
      repositories: filteredRepos,
      statistics: {
        ...data.statistics,
        totalCommits,
        activeDays,
      },
      dayDetails: filteredDayDetails,
      repoCount: filteredRepos.length,
    });
  }

  function clearFilters() {
    setDateFrom("");
    setDateTo("");
    setSelectedRepo("");

    onFilter({
      contributions: data.contributions,
      repositories: data.repoList,
      statistics: data.statistics,
      dayDetails: data.dayDetails,
      repoCount: data.repositories,
    });
  }

  const hasActiveFilters = dateFrom || dateTo || selectedRepo;

  return (
    <div className="rounded-2xl border border-zinc-800/80 bg-zinc-950/50 backdrop-blur-sm">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex w-full items-center justify-between p-4 text-left"
      >
        <div className="flex items-center gap-2">
          <Filter className="h-4 w-4 text-zinc-400" />
          <span className="text-sm font-medium text-zinc-300">Filters</span>
          {hasActiveFilters && (
            <span className="rounded-full bg-emerald-500/20 px-2 py-0.5 text-[10px] font-medium text-emerald-400">
              Active
            </span>
          )}
        </div>
        <div className={`text-zinc-500 transition-transform ${isOpen ? "rotate-180" : ""}`}>
          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
          </svg>
        </div>
      </button>

      {isOpen && (
        <div className="border-t border-zinc-800/50 p-4">
          <div className="grid gap-4 sm:grid-cols-3">
            {/* Date from */}
            <div>
              <label className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-zinc-500">
                <Calendar className="h-3 w-3" />
                From
              </label>
              <input
                type="date"
                value={dateFrom}
                onChange={(e) => setDateFrom(e.target.value)}
                className="w-full rounded-lg border border-zinc-800 bg-zinc-900/80 px-3 py-2 text-xs text-zinc-300 outline-none focus:border-emerald-500/50"
              />
            </div>

            {/* Date to */}
            <div>
              <label className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-zinc-500">
                <Calendar className="h-3 w-3" />
                To
              </label>
              <input
                type="date"
                value={dateTo}
                onChange={(e) => setDateTo(e.target.value)}
                className="w-full rounded-lg border border-zinc-800 bg-zinc-900/80 px-3 py-2 text-xs text-zinc-300 outline-none focus:border-emerald-500/50"
              />
            </div>

            {/* Repository */}
            <div>
              <label className="mb-1.5 text-xs font-medium text-zinc-500">Repository</label>
              <select
                value={selectedRepo}
                onChange={(e) => setSelectedRepo(e.target.value)}
                className="w-full rounded-lg border border-zinc-800 bg-zinc-900/80 px-3 py-2 text-xs text-zinc-300 outline-none focus:border-emerald-500/50"
              >
                <option value="">All repositories</option>
                {repoNames.map((name) => (
                  <option key={name} value={name}>
                    {name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="mt-4 flex gap-2">
            <button
              onClick={applyFilters}
              className="rounded-lg bg-emerald-500 px-4 py-2 text-xs font-semibold text-black transition-colors hover:bg-emerald-400"
            >
              Apply Filters
            </button>
            {hasActiveFilters && (
              <button
                onClick={clearFilters}
                className="flex items-center gap-1 rounded-lg border border-zinc-800 px-4 py-2 text-xs font-medium text-zinc-400 transition-colors hover:bg-zinc-800 hover:text-zinc-300"
              >
                <X className="h-3 w-3" />
                Clear
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
