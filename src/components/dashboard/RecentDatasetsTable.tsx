"use client";

import { Database, FileSpreadsheet, Search, Sparkles, Trash2 } from "lucide-react";
import type { DemoDataset } from "@/types/dataset";
import { cn } from "@/lib/utils/cn";

interface RecentDatasetsTableProps {
  datasets: DemoDataset[];
  activeDatasetId: string | null;
  searchQuery: string;
  onSearchChange: (value: string) => void;
  onSelectDataset: (id: string) => void;
  onRemoveDataset: (id: string) => void;
  onClearAll: () => void;
  onRestoreDemo: () => void;
}

export function RecentDatasetsTable({
  datasets,
  activeDatasetId,
  searchQuery,
  onSearchChange,
  onSelectDataset,
  onRemoveDataset,
  onClearAll,
  onRestoreDemo,
}: RecentDatasetsTableProps) {
  const normalizedQuery = searchQuery.trim().toLowerCase();
  const filtered = datasets.filter(
    (ds) =>
      ds.name.toLowerCase().includes(normalizedQuery) ||
      ds.domain.toLowerCase().includes(normalizedQuery)
  );

  return (
    <section
      aria-label="Recent Datasets"
      className="rounded-2xl border border-slate-800/90 bg-navy-900/80 p-5 sm:p-6 transition-colors hover:border-slate-700"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-base font-semibold text-slate-100">Recent Datasets</h2>
          <p className="mt-0.5 text-xs text-slate-400">
            Click any dataset row to switch active telemetry, quality scores, and anomaly signals
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative flex-1 sm:w-56 sm:flex-initial">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Filter datasets..."
              aria-label="Filter recent datasets"
              className="w-full rounded-xl border border-slate-800 bg-navy-950/90 py-1.5 pr-3 pl-8 text-xs text-slate-100 placeholder:text-slate-500 focus:border-cyan-500/60 focus:outline-none"
            />
          </div>

          {datasets.length > 0 && (
            <button
              type="button"
              onClick={onClearAll}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-800 bg-navy-950/80 px-3 py-1.5 text-xs text-slate-400 transition-colors hover:border-rose-500/40 hover:text-rose-300"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>Clear</span>
            </button>
          )}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="mt-5 flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-800 bg-navy-950/50 px-6 py-10 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-cyan-500/25 bg-cyan-500/10 text-cyan-400">
            <Database className="h-6 w-6" />
          </div>
          <h3 className="mt-3 text-sm font-semibold text-slate-100">
            {datasets.length === 0 ? "No Datasets Loaded Yet" : "No Matching Datasets"}
          </h3>
          <p className="mt-1 max-w-md text-xs leading-relaxed text-slate-400">
            {datasets.length === 0
              ? "Drop a CSV file in the ingestion card above or restore the curated demo pack to explore DataPulse quality scoring and anomaly summaries."
              : `No datasets match "${searchQuery}". Clear the search filter or restore demo datasets.`}
          </p>
          <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
            {datasets.length > 0 ? (
              <button
                type="button"
                onClick={() => onSearchChange("")}
                className="rounded-xl border border-cyan-500/35 bg-cyan-500/10 px-3.5 py-1.5 text-xs font-medium text-cyan-300 transition-colors hover:bg-cyan-500/20"
              >
                Reset Filter
              </button>
            ) : (
              <button
                type="button"
                onClick={onRestoreDemo}
                className="inline-flex items-center gap-1.5 rounded-xl border border-cyan-500/35 bg-cyan-500/15 px-4 py-2 text-xs font-medium text-cyan-200 transition-all hover:border-cyan-400/60 hover:bg-cyan-500/25"
              >
                <Sparkles className="h-3.5 w-3.5" />
                <span>Restore Demo Datasets</span>
              </button>
            )}
          </div>
        </div>
      ) : (
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[680px] border-collapse text-left">
            <thead>
              <tr className="border-b border-slate-800/80 text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
                <th className="py-3 pr-4">Dataset</th>
                <th className="px-3 py-3">Domain</th>
                <th className="px-3 py-3 text-right">Rows × Cols</th>
                <th className="px-3 py-3">Quality Score</th>
                <th className="px-3 py-3">Status</th>
                <th className="px-3 py-3">Updated</th>
                <th className="py-3 pl-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 text-xs">
              {filtered.map((ds) => {
                const isActive = ds.id === activeDatasetId;
                return (
                  <tr
                    key={ds.id}
                    onClick={() => onSelectDataset(ds.id)}
                    className={cn(
                      "group cursor-pointer transition-colors",
                      isActive
                        ? "bg-cyan-500/10"
                        : "hover:bg-navy-850/70"
                    )}
                  >
                    <td className="py-3.5 pr-4">
                      <div className="flex items-center gap-3">
                        <div
                          className={cn(
                            "flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border transition-colors",
                            isActive
                              ? "border-cyan-400/50 bg-cyan-500/15 text-cyan-300"
                              : "border-slate-800 bg-navy-950 text-slate-400 group-hover:border-cyan-500/30 group-hover:text-cyan-300"
                          )}
                        >
                          <FileSpreadsheet className="h-4 w-4" />
                        </div>
                        <div>
                          <p className="font-mono font-medium text-slate-100">{ds.name}</p>
                          <p className="text-[11px] text-slate-500">{ds.fileSizeLabel}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-3 py-3.5 text-slate-300">{ds.domain}</td>
                    <td className="px-3 py-3.5 text-right font-mono text-slate-300">
                      {ds.rows.toLocaleString()} × {ds.columns}
                    </td>
                    <td className="px-3 py-3.5">
                      <div className="flex items-center gap-2.5">
                        <div className="h-1.5 w-20 overflow-hidden rounded-full bg-navy-950">
                          <div
                            className={cn(
                              "h-full rounded-full",
                              ds.qualityScore >= 92
                                ? "bg-gradient-to-r from-cyan-500 to-sky-400"
                                : "bg-amber-400"
                            )}
                            style={{ width: `${ds.qualityScore}%` }}
                          />
                        </div>
                        <span className="font-mono text-slate-200">
                          {ds.qualityScore.toFixed(1)}%
                        </span>
                      </div>
                    </td>
                    <td className="px-3 py-3.5">
                      <span
                        className={cn(
                          "inline-flex rounded-full px-2.5 py-0.5 font-mono text-[11px] font-medium",
                          ds.status === "Verified" &&
                            "border border-cyan-500/30 bg-cyan-500/10 text-cyan-300",
                          ds.status === "Attention" &&
                            "border border-amber-500/30 bg-amber-500/10 text-amber-300",
                          ds.status === "Ready" &&
                            "border border-sky-500/30 bg-sky-500/10 text-sky-300"
                        )}
                      >
                        {ds.status}
                      </span>
                    </td>
                    <td className="px-3 py-3.5 text-slate-400">{ds.updatedAt}</td>
                    <td className="py-3.5 pl-3 text-right">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onRemoveDataset(ds.id);
                        }}
                        aria-label={`Remove ${ds.name}`}
                        className="rounded-lg p-1.5 text-slate-500 transition-colors hover:bg-rose-500/10 hover:text-rose-300"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
