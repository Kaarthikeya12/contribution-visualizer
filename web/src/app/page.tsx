"use client";

import { useState, useRef, useCallback } from "react";
import Header from "@/components/Header";
import AnalysisForm from "@/components/AnalysisForm";
import StatsCards from "@/components/StatsCards";
import ContributionCalendar from "@/components/ContributionCalendar";
import RepositoryList from "@/components/RepositoryList";
import ActivityChart from "@/components/ActivityChart";
import Filters from "@/components/Filters";
import type { FilteredData } from "@/components/Filters";
import type { AnalysisResponse } from "@/types/api";
import { analyzeContributions, ApiError } from "@/lib/api";

export default function Home() {
  const [data, setData] = useState<AnalysisResponse | null>(null);
  const [filtered, setFiltered] = useState<FilteredData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const formRef = useRef<HTMLDivElement>(null);

  const handleCtaClick = useCallback(() => {
    formRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
    // Focus the directory input after scrolling
    setTimeout(() => {
      const input = document.getElementById("directory-input");
      if (input) input.focus();
    }, 500);
  }, []);

  async function handleAnalyze(directory: string, email: string) {
    setLoading(true);
    setError(null);
    setFiltered(null);

    try {
      const result = await analyzeContributions(directory, email);
      setData(result);
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.details);
      } else {
        setError("An unexpected error occurred. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  }

  function handleFilter(filteredData: FilteredData) {
    setFiltered(filteredData);
  }

  // Use filtered data if available, otherwise raw data
  const displayContributions = filtered?.contributions ?? data?.contributions ?? {};
  const displayRepos = filtered?.repositories ?? data?.repoList ?? [];
  const displayStats = filtered?.statistics ?? data?.statistics;
  const displayDayDetails = filtered?.dayDetails ?? data?.dayDetails ?? {};
  const displayRepoCount = filtered?.repoCount ?? data?.repositories ?? 0;

  return (
    <main className="min-h-screen">
      <div className="mx-auto max-w-7xl px-4 pb-20 sm:px-6 lg:px-8">
        <Header onCtaClick={handleCtaClick} hasData={!!data} />

        <div className="space-y-6">
          <div ref={formRef}>
            <AnalysisForm
              onAnalyze={handleAnalyze}
              loading={loading}
              error={error}
            />
          </div>

          {data && displayStats && (
            <>
              <StatsCards
                repositories={displayRepoCount}
                statistics={displayStats}
              />

              <Filters data={data} onFilter={handleFilter} />

              <ContributionCalendar
                contributions={displayContributions}
                dayDetails={displayDayDetails}
              />

              <div className="grid gap-6 lg:grid-cols-2">
                <ActivityChart contributions={displayContributions} />
                <RepositoryList repositories={displayRepos} />
              </div>
            </>
          )}
        </div>

        {/* Footer */}
        <footer className="mt-16 border-t border-zinc-800/50 pt-8 text-center">
          <p className="text-xs text-zinc-600">
            Git Contribution Visualizer · Analyzing local repositories via go-git
          </p>
        </footer>
      </div>
    </main>
  );
}