"use client";

import { FolderGit2, GitCommitHorizontal, CalendarDays, Clock } from "lucide-react";
import type { RepositoryInfo } from "@/types/api";

interface RepositoryListProps {
  repositories: RepositoryInfo[];
}

function formatDate(dateStr: string): string {
  if (!dateStr) return "Unknown";
  const date = new Date(dateStr + "T00:00:00");
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export default function RepositoryList({ repositories }: RepositoryListProps) {
  if (repositories.length === 0) return null;

  return (
    <section className="rounded-2xl border border-zinc-800/80 bg-zinc-950/50 p-5 md:p-6 backdrop-blur-sm">
      <div className="mb-5 flex items-center justify-between">
        <h2 className="text-lg font-semibold text-zinc-100">Repositories</h2>
        <span className="rounded-full bg-zinc-800/80 px-3 py-1 text-xs font-medium text-zinc-400">
          {repositories.length} repos
        </span>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {repositories.map((repo) => (
          <div
            key={repo.path}
            className="group rounded-xl border border-zinc-800/60 bg-zinc-900/40 p-4 transition-colors hover:border-zinc-700/80 hover:bg-zinc-900/60"
          >
            <div className="mb-3 flex items-center gap-2">
              <FolderGit2 className="h-4 w-4 text-emerald-400" />
              <h3 className="text-sm font-semibold text-zinc-200 truncate">{repo.name}</h3>
            </div>

            <div className="grid grid-cols-3 gap-2 text-xs">
              <div className="flex items-center gap-1.5 text-zinc-400">
                <GitCommitHorizontal className="h-3 w-3 text-zinc-500" />
                <span><span className="font-medium text-zinc-300">{repo.commits}</span> commits</span>
              </div>

              <div className="flex items-center gap-1.5 text-zinc-400">
                <CalendarDays className="h-3 w-3 text-zinc-500" />
                <span><span className="font-medium text-zinc-300">{repo.activeDays}</span> days</span>
              </div>

              <div className="flex items-center gap-1.5 text-zinc-400">
                <Clock className="h-3 w-3 text-zinc-500" />
                <span className="truncate">{formatDate(repo.lastActivity)}</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
