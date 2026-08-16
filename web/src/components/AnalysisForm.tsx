"use client";

import { useState } from "react";
import { FolderOpen, Mail, Search, AlertCircle, Loader2 } from "lucide-react";

interface AnalysisFormProps {
  onAnalyze: (directory: string, email: string) => Promise<void>;
  loading: boolean;
  error: string | null;
}

export default function AnalysisForm({ onAnalyze, loading, error }: AnalysisFormProps) {
  const [directory, setDirectory] = useState("");
  const [email, setEmail] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!directory) return;
    await onAnalyze(directory, email);
  }

  return (
    <section id="analysis-form" className="rounded-2xl border border-zinc-800/80 bg-zinc-950/50 p-6 md:p-8 backdrop-blur-sm">
      <div className="mb-5">
        <h2 className="text-lg font-semibold text-zinc-100">Analyze Repositories</h2>
        <p className="mt-1 text-sm text-zinc-500">
          Enter the path to a directory containing Git repositories on this machine.
        </p>
      </div>

      <form onSubmit={handleSubmit}>
        <div className="grid gap-4 md:grid-cols-2">
          <div className="relative">
            <FolderOpen className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
            <input
              id="directory-input"
              type="text"
              value={directory}
              onChange={(e) => setDirectory(e.target.value)}
              placeholder="/home/kaarthikeya/Desktop/PROJECTS"
              className="w-full rounded-xl border border-zinc-800 bg-zinc-900/80 py-3 pl-10 pr-4 text-sm text-zinc-200 outline-none placeholder:text-zinc-600 transition-colors focus:border-emerald-500/50 focus:bg-zinc-900"
              required
            />
          </div>

          <div className="relative">
            <Mail className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
            <input
              id="email-input"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="your-email@example.com"
              className="w-full rounded-xl border border-zinc-800 bg-zinc-900/80 py-3 pl-10 pr-4 text-sm text-zinc-200 outline-none placeholder:text-zinc-600 transition-colors focus:border-emerald-500/50 focus:bg-zinc-900"
            />
          </div>
        </div>

        {error && (
          <div className="mt-4 flex items-start gap-2 rounded-lg border border-red-900/50 bg-red-950/30 px-4 py-3 text-sm text-red-400">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <button
          id="analyze-button"
          type="submit"
          disabled={loading || !directory}
          className="mt-5 inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-6 py-3 text-sm font-semibold text-black transition-all hover:bg-emerald-400 disabled:opacity-40 disabled:cursor-not-allowed active:scale-[0.98]"
        >
          {loading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Analyzing…
            </>
          ) : (
            <>
              <Search className="h-4 w-4" />
              Analyze Contributions
            </>
          )}
        </button>
      </form>
    </section>
  );
}
