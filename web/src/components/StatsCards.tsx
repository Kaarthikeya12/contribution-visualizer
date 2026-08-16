"use client";

import {
  GitBranch,
  GitCommitHorizontal,
  CalendarDays,
  Flame,
  Trophy,
} from "lucide-react";
import type { Statistics } from "@/types/api";

interface StatsCardsProps {
  repositories: number;
  statistics: Statistics;
}

interface CardData {
  label: string;
  value: string | number;
  subtitle: string;
  icon: React.ReactNode;
  color: string;
}

export default function StatsCards({ repositories, statistics }: StatsCardsProps) {
  const cards: CardData[] = [
    {
      label: "Repositories",
      value: repositories,
      subtitle: "Git repos found",
      icon: <GitBranch className="h-5 w-5" />,
      color: "text-violet-400",
    },
    {
      label: "Total Commits",
      value: statistics.totalCommits.toLocaleString(),
      subtitle: "All-time contributions",
      icon: <GitCommitHorizontal className="h-5 w-5" />,
      color: "text-emerald-400",
    },
    {
      label: "Active Days",
      value: statistics.activeDays,
      subtitle: "Days with commits",
      icon: <CalendarDays className="h-5 w-5" />,
      color: "text-sky-400",
    },
    {
      label: "Current Streak",
      value: `${statistics.currentStreak}d`,
      subtitle: "Consecutive active days",
      icon: <Flame className="h-5 w-5" />,
      color: "text-orange-400",
    },
    {
      label: "Longest Streak",
      value: `${statistics.longestStreak}d`,
      subtitle: "Personal best",
      icon: <Trophy className="h-5 w-5" />,
      color: "text-amber-400",
    },
  ];

  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
      {cards.map((card) => (
        <div
          key={card.label}
          className="rounded-2xl border border-zinc-800/80 bg-zinc-950/50 p-5 backdrop-blur-sm"
        >
          <div className={`mb-3 ${card.color}`}>{card.icon}</div>
          <p className="text-2xl font-bold text-zinc-100 md:text-3xl">{card.value}</p>
          <p className="mt-1 text-sm font-medium text-zinc-300">{card.label}</p>
          <p className="text-xs text-zinc-600">{card.subtitle}</p>
        </div>
      ))}
    </div>
  );
}
