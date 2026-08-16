"use client";

import { GitBranch, ArrowDown } from "lucide-react";

interface HeaderProps {
  onCtaClick: () => void;
  hasData: boolean;
}

export default function Header({ onCtaClick, hasData }: HeaderProps) {
  return (
    <header className="relative pb-8 pt-16 text-center md:pb-12 md:pt-24">
      <div className="mx-auto flex items-center justify-center gap-3 mb-6">
        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-500/10 border border-emerald-500/20">
          <GitBranch className="h-6 w-6 text-emerald-400" />
        </div>
      </div>

      <h1 className="text-4xl font-bold tracking-tight text-zinc-100 sm:text-5xl md:text-6xl">
        Git Contribution
        <span className="text-emerald-400"> Visualizer</span>
      </h1>

      <p className="mx-auto mt-5 max-w-xl text-base text-zinc-400 md:text-lg">
        Analyze your Git history. Visualize your coding consistency across every local repository.
      </p>

      {!hasData && (
        <button
          onClick={onCtaClick}
          className="mt-8 inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-6 py-3 text-sm font-semibold text-black transition-all hover:bg-emerald-400 hover:shadow-lg hover:shadow-emerald-500/20 active:scale-[0.98]"
        >
          Analyze My Contributions
          <ArrowDown className="h-4 w-4" />
        </button>
      )}
    </header>
  );
}
