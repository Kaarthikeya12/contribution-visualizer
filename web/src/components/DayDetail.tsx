"use client";

import { X, GitCommitHorizontal, FolderGit2 } from "lucide-react";
import type { DayDetail } from "@/types/api";

interface DayDetailPanelProps {
  date: string;
  detail: DayDetail;
  onClose: () => void;
}

function formatDate(dateStr: string): string {
  const date = new Date(dateStr + "T00:00:00");
  return date.toLocaleDateString("en-US", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

export default function DayDetailPanel({ date, detail, onClose }: DayDetailPanelProps) {
  return (
    <div className="mt-5 rounded-xl border border-zinc-800/80 bg-zinc-900/80 p-5 backdrop-blur-sm">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-semibold text-zinc-100">{formatDate(date)}</h3>
        <button
          onClick={onClose}
          className="rounded-lg p-1.5 text-zinc-500 transition-colors hover:bg-zinc-800 hover:text-zinc-300"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <div className="flex items-center gap-2 mb-4">
        <GitCommitHorizontal className="h-4 w-4 text-emerald-400" />
        <span className="text-sm text-zinc-300">
          <span className="font-semibold text-zinc-100">{detail.count}</span>{" "}
          commit{detail.count !== 1 ? "s" : ""}
        </span>
      </div>

      {detail.repositories.length > 0 && (
        <div>
          <p className="mb-2 flex items-center gap-2 text-xs font-medium text-zinc-500 uppercase tracking-wider">
            <FolderGit2 className="h-3.5 w-3.5" />
            Repository activity
          </p>
          <div className="flex flex-wrap gap-2">
            {detail.repositories.map((repo) => (
              <span
                key={repo}
                className="rounded-lg border border-zinc-800 bg-zinc-800/50 px-3 py-1.5 text-xs font-medium text-zinc-300"
              >
                {repo}
              </span>
            ))}
          </div>
        </div>
      )}

      {detail.count === 0 && (
        <p className="text-sm text-zinc-500">No contributions on this day.</p>
      )}
    </div>
  );
}
