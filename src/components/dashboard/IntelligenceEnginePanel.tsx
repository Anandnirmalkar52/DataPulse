"use client";

import { useState, useSyncExternalStore } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  Activity,
  CheckCircle2,
  Cpu,
  GitCompare,
  Layers,
  Sparkles,
  TrendingDown,
  TrendingUp,
  UploadCloud,
  Wrench,
} from "lucide-react";
import type { DemoDataset } from "@/types/dataset";
import { CHART_THEME } from "@/components/charts";
import { cn } from "@/lib/utils/cn";

const subscribe = () => () => {};
const useIsClient = () => useSyncExternalStore(subscribe, () => true, () => false);

interface IntelligenceEnginePanelProps {
  dataset: DemoDataset | null;
  onUploadTabClick?: () => void;
}

export function IntelligenceEnginePanel({
  dataset,
  onUploadTabClick,
}: IntelligenceEnginePanelProps) {
  const isClient = useIsClient();
  const [selectedMetricCol, setSelectedMetricCol] = useState<string>("");

  if (!dataset) {
    return null;
  }

  const intel = dataset.intelligence;

  if (!intel) {
    return (
      <section
        aria-label="Data Intelligence Engine"
        className="rounded-2xl border border-slate-800/90 bg-navy-900/80 p-6"
      >
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3.5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-cyan-500/30 bg-cyan-500/10 text-cyan-300">
              <Cpu className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-slate-100">
                Deterministic Data Intelligence Engine
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-slate-400">
                You are currently viewing a curated demo dataset. Upload any{" "}
                <span className="font-mono text-cyan-300">.csv</span> file to run live client-side
                descriptive statistics, IQR &amp; Z-score outlier detection, Pearson correlations,
                trend analysis, and non-destructive cleaning recommendations.
              </p>
            </div>
          </div>

          {onUploadTabClick && (
            <button
              type="button"
              onClick={onUploadTabClick}
              className="inline-flex shrink-0 items-center gap-1.5 self-start rounded-xl border border-cyan-400/40 bg-cyan-500/15 px-4 py-2 text-xs font-medium text-cyan-200 transition-all hover:border-cyan-300 hover:bg-cyan-500/25"
            >
              <UploadCloud className="h-3.5 w-3.5" />
              <span>Analyze a Real CSV</span>
            </button>
          )}
        </div>
      </section>
    );
  }

  const { qualityAudit, numericStats, correlations, patterns, cleaningSuggestions } = intel;
  const activeStat =
    numericStats.find((s) => s.column === selectedMetricCol) ?? numericStats[0] ?? null;

  return (
    <section aria-label="Data Intelligence Engine Output" className="space-y-6">
      {/* Section Header & Quality Audit Strip */}
      <div className="rounded-2xl border border-cyan-500/30 bg-navy-900/85 p-5 sm:p-6 shadow-[0_14px_40px_rgba(6,182,212,0.08)]">
        <div className="flex flex-col gap-3 border-b border-slate-800/80 pb-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-cyan-500/35 bg-cyan-500/15 text-cyan-300">
              <Cpu className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-slate-100">
                Data Intelligence Engine Report
              </h2>
              <p className="text-xs text-slate-400">
                100% deterministic local analysis on{" "}
                <span className="font-mono text-cyan-300">{dataset.name}</span>
              </p>
            </div>
          </div>
          <span className="inline-flex items-center gap-1.5 self-start rounded-full border border-cyan-500/30 bg-cyan-500/10 px-3 py-1 font-mono text-[11px] text-cyan-300">
            <Sparkles className="h-3 w-3" />
            <span>Advisory Only · Source Preserved</span>
          </span>
        </div>

        {/* Deep Quality Audit Metrics */}
        <div className="mt-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
          <div className="rounded-xl border border-slate-800 bg-navy-950/75 p-3.5">
            <p className="text-[11px] text-slate-400">Missing Cells</p>
            <p className="mt-1 font-mono text-lg font-semibold text-slate-100">
              {qualityAudit.missingCells.toLocaleString()}
              <span className="ml-1.5 text-xs font-normal text-slate-500">
                / {qualityAudit.totalCells.toLocaleString()}
              </span>
            </p>
            <p className="mt-1 text-[11px] text-cyan-300">
              {qualityAudit.overallCompleteness}% complete
            </p>
          </div>

          <div className="rounded-xl border border-slate-800 bg-navy-950/75 p-3.5">
            <p className="text-[11px] text-slate-400">Duplicate Rows</p>
            <p className="mt-1 font-mono text-lg font-semibold text-slate-100">
              {qualityAudit.duplicateRowCount.toLocaleString()}
            </p>
            <p className="mt-1 text-[11px] text-slate-400">
              {qualityAudit.duplicateRowPct}% of dataset
            </p>
          </div>

          <div className="rounded-xl border border-slate-800 bg-navy-950/75 p-3.5">
            <p className="text-[11px] text-slate-400">Duplicate Columns</p>
            <p className="mt-1 font-mono text-lg font-semibold text-slate-100">
              {qualityAudit.duplicateColumnPairs.length}
            </p>
            <p className="mt-1 truncate text-[11px] text-slate-400">
              {qualityAudit.duplicateColumnPairs.length === 0
                ? "All columns distinct"
                : `${qualityAudit.duplicateColumnPairs[0].colA} ↔ ${qualityAudit.duplicateColumnPairs[0].colB}`}
            </p>
          </div>

          <div className="rounded-xl border border-slate-800 bg-navy-950/75 p-3.5">
            <p className="text-[11px] text-slate-400">Inconsistent / Invalid</p>
            <p className="mt-1 font-mono text-lg font-semibold text-slate-100">
              {qualityAudit.invalidCellCount.toLocaleString()}
              <span className="ml-1.5 text-xs font-normal text-slate-500">cells</span>
            </p>
            <p className="mt-1 text-[11px] text-slate-400">
              {qualityAudit.inconsistentIssues.length} column issue(s)
            </p>
          </div>
        </div>
      </div>

      {/* Numeric Descriptive Statistics & Distribution */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        <article className="xl:col-span-7 rounded-2xl border border-slate-800/90 bg-navy-900/80 p-5 sm:p-6">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h3 className="text-base font-semibold text-slate-100">
                Numeric Statistical Profile
              </h3>
              <p className="text-xs text-slate-400">
                Mean, median, mode, min, max, range, standard deviation &amp; IQR
              </p>
            </div>
            <span className="rounded-full border border-slate-700 bg-navy-950 px-2.5 py-0.5 font-mono text-[11px] text-cyan-300">
              {numericStats.length} numeric col(s)
            </span>
          </div>

          {numericStats.length === 0 ? (
            <div className="mt-4 rounded-xl border border-dashed border-slate-800 bg-navy-950/60 p-6 text-center text-xs text-slate-400">
              No numeric columns were detected in this CSV. Statistical summaries, IQR outliers,
              and correlations appear automatically when numeric columns are present.
            </div>
          ) : (
            <div className="mt-4 overflow-x-auto">
              <table className="w-full min-w-[640px] border-collapse text-left font-mono text-xs">
                <thead>
                  <tr className="border-b border-slate-800 text-[11px] text-slate-400 uppercase">
                    <th className="py-2.5 pr-3">Column</th>
                    <th className="px-2 py-2.5 text-right">Mean</th>
                    <th className="px-2 py-2.5 text-right">Median</th>
                    <th className="px-2 py-2.5 text-right">Mode</th>
                    <th className="px-2 py-2.5 text-right">Min</th>
                    <th className="px-2 py-2.5 text-right">Max</th>
                    <th className="px-2 py-2.5 text-right">Range</th>
                    <th className="pl-2 py-2.5 text-right">Std Dev</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60">
                  {numericStats.map((stat) => {
                    const isSelected = activeStat?.column === stat.column;
                    return (
                      <tr
                        key={stat.column}
                        onClick={() => setSelectedMetricCol(stat.column)}
                        className={cn(
                          "cursor-pointer transition-colors",
                          isSelected ? "bg-cyan-500/10" : "hover:bg-navy-850/70"
                        )}
                      >
                        <td className="py-2.5 pr-3 font-semibold text-cyan-300">{stat.column}</td>
                        <td className="px-2 py-2.5 text-right text-slate-200">{stat.mean}</td>
                        <td className="px-2 py-2.5 text-right text-slate-200">{stat.median}</td>
                        <td className="px-2 py-2.5 text-right text-slate-400">
                          {stat.mode !== null ? stat.mode : "—"}
                        </td>
                        <td className="px-2 py-2.5 text-right text-slate-300">{stat.min}</td>
                        <td className="px-2 py-2.5 text-right text-slate-300">{stat.max}</td>
                        <td className="px-2 py-2.5 text-right text-slate-300">{stat.range}</td>
                        <td className="pl-2 py-2.5 text-right text-slate-200">{stat.stdDev}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </article>

        {/* Distribution Histogram */}
        <article className="xl:col-span-5 rounded-2xl border border-slate-800/90 bg-navy-900/80 p-5 sm:p-6">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h3 className="text-base font-semibold text-slate-100">Value Distribution</h3>
              <p className="text-xs text-slate-400">
                {activeStat
                  ? `Histogram bins for "${activeStat.column}" (IQR: ${activeStat.iqr})`
                  : "Select a numeric column to inspect distribution"}
              </p>
            </div>
            <Activity className="h-4 w-4 text-cyan-400" />
          </div>

          {numericStats.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-1.5">
              {numericStats.slice(0, 6).map((stat) => (
                <button
                  key={stat.column}
                  type="button"
                  onClick={() => setSelectedMetricCol(stat.column)}
                  className={cn(
                    "rounded-lg border px-2.5 py-1 font-mono text-[11px] transition-colors",
                    activeStat?.column === stat.column
                      ? "border-cyan-400/50 bg-cyan-500/15 text-cyan-200"
                      : "border-slate-800 bg-navy-950 text-slate-400 hover:border-slate-700 hover:text-slate-200"
                  )}
                >
                  {stat.column}
                </button>
              ))}
            </div>
          )}

          <div className="mt-4 h-52 w-full min-w-0">
            {activeStat && isClient ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={activeStat.distribution}
                  margin={{ top: 8, right: 8, left: -18, bottom: 0 }}
                >
                  <CartesianGrid
                    stroke={CHART_THEME.gridStroke}
                    strokeDasharray="3 3"
                    vertical={false}
                  />
                  <XAxis
                    dataKey="range"
                    stroke={CHART_THEME.axisStroke}
                    tick={{ fill: "#94A3B8", fontSize: 10 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    stroke={CHART_THEME.axisStroke}
                    tick={{ fill: "#94A3B8", fontSize: 10 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    cursor={{ fill: "rgba(34, 211, 238, 0.08)" }}
                    contentStyle={{
                      backgroundColor: "#081021",
                      borderColor: "rgba(34, 211, 238, 0.35)",
                      borderRadius: "12px",
                      color: "#E2E8F0",
                      fontSize: "12px",
                    }}
                  />
                  <Bar dataKey="count" name="Rows" fill="#22D3EE" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex h-full items-center justify-center rounded-xl border border-dashed border-slate-800 bg-navy-950/60 text-xs text-slate-500">
                No numeric distribution available
              </div>
            )}
          </div>
        </article>
      </div>

      {/* Correlations & Trend Patterns */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Correlations */}
        <article className="rounded-2xl border border-slate-800/90 bg-navy-900/80 p-5 sm:p-6">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <GitCompare className="h-4 w-4 text-cyan-400" />
              <h3 className="text-base font-semibold text-slate-100">Correlation Analysis</h3>
            </div>
            <span className="font-mono text-[11px] text-slate-400">Pearson r</span>
          </div>

          {correlations.length === 0 ? (
            <p className="mt-4 rounded-xl border border-dashed border-slate-800 bg-navy-950/60 p-5 text-xs text-slate-400">
              At least two numeric columns with variance and 3+ paired records are required to
              calculate Pearson correlations.
            </p>
          ) : (
            <div className="mt-4 space-y-2.5">
              {correlations.slice(0, 6).map((pair) => {
                const pct = Math.round(Math.abs(pair.pearsonR) * 100);
                return (
                  <div
                    key={`${pair.columnA}-${pair.columnB}`}
                    className="rounded-xl border border-slate-800/80 bg-navy-950/70 p-3.5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                      <span className="font-mono font-medium text-slate-100">
                        {pair.columnA} <span className="text-cyan-400">↔</span> {pair.columnB}
                      </span>
                      <div className="flex items-center gap-2 font-mono">
                        <span
                          className={cn(
                            "rounded px-1.5 py-0.5 text-[10px] uppercase",
                            pair.strength === "Strong"
                              ? "border border-cyan-500/35 bg-cyan-500/15 text-cyan-300"
                              : "border border-slate-700 bg-navy-900 text-slate-300"
                          )}
                        >
                          {pair.strength} {pair.direction}
                        </span>
                        <span className="font-semibold text-cyan-300">r = {pair.pearsonR}</span>
                      </div>
                    </div>
                    <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-navy-900">
                      <div
                        className={cn(
                          "h-full rounded-full",
                          pair.pearsonR >= 0 ? "bg-cyan-400" : "bg-amber-400"
                        )}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </article>

        {/* Pattern & Trend Detection */}
        <article className="rounded-2xl border border-slate-800/90 bg-navy-900/80 p-5 sm:p-6">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Layers className="h-4 w-4 text-cyan-400" />
              <h3 className="text-base font-semibold text-slate-100">Pattern Detection</h3>
            </div>
            <span className="font-mono text-[11px] text-slate-400">Trends &amp; Step Shifts</span>
          </div>

          {patterns.length === 0 ? (
            <p className="mt-4 rounded-xl border border-dashed border-slate-800 bg-navy-950/60 p-5 text-xs text-slate-400">
              At least 4 numeric observations in a column are required to compute linear trends
              and step-change volatility.
            </p>
          ) : (
            <div className="mt-4 space-y-2.5">
              {patterns.slice(0, 6).map((pat) => (
                <div
                  key={pat.column}
                  className="rounded-xl border border-slate-800/80 bg-navy-950/70 p-3.5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-mono text-xs font-semibold text-slate-100">
                      {pat.column}
                    </span>
                    <span
                      className={cn(
                        "inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 font-mono text-[10px] uppercase",
                        pat.trend === "increasing" &&
                          "border-cyan-500/35 bg-cyan-500/12 text-cyan-300",
                        pat.trend === "decreasing" &&
                          "border-amber-500/35 bg-amber-500/12 text-amber-300",
                        pat.trend === "stable" &&
                          "border-slate-700 bg-navy-900 text-slate-300"
                      )}
                    >
                      {pat.trend === "increasing" && <TrendingUp className="h-3 w-3" />}
                      {pat.trend === "decreasing" && <TrendingDown className="h-3 w-3" />}
                      {pat.trend}
                    </span>
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
                    {pat.explanation}
                  </p>
                </div>
              ))}
            </div>
          )}
        </article>
      </div>

      {/* Non-Destructive Cleaning Suggestions */}
      <article className="rounded-2xl border border-slate-800/90 bg-navy-900/80 p-5 sm:p-6">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-cyan-500/30 bg-cyan-500/10 text-cyan-300">
              <Wrench className="h-4 w-4" />
            </div>
            <div>
              <h3 className="text-base font-semibold text-slate-100">
                Data Cleaning Recommendations
              </h3>
              <p className="text-xs text-slate-400">
                Explainable suggestions generated from detected issues — original CSV data is
                never modified automatically
              </p>
            </div>
          </div>
          <span className="self-start rounded-full border border-slate-700 bg-navy-950 px-2.5 py-0.5 font-mono text-[11px] text-slate-300">
            {cleaningSuggestions.length} suggestion(s)
          </span>
        </div>

        {cleaningSuggestions.length === 0 ? (
          <div className="mt-4 flex items-center gap-2.5 rounded-xl border border-cyan-500/25 bg-cyan-500/8 p-4 text-xs text-cyan-200">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-cyan-400" />
            <span>
              No immediate cleaning actions required — completeness, uniqueness, consistency, and
              outlier checks look healthy.
            </span>
          </div>
        ) : (
          <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2">
            {cleaningSuggestions.map((item) => (
              <div
                key={item.id}
                className="rounded-xl border border-slate-800/90 bg-navy-950/75 p-4 transition-colors hover:border-cyan-500/35"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <code className="rounded bg-navy-900 px-2 py-0.5 font-mono text-[11px] font-semibold text-cyan-300">
                    {item.target}
                  </code>
                  <span
                    className={cn(
                      "rounded-full border px-2 py-0.5 font-mono text-[10px] uppercase",
                      item.impact === "High"
                        ? "border-amber-500/35 bg-amber-500/12 text-amber-300"
                        : "border-slate-700 bg-navy-900 text-slate-300"
                    )}
                  >
                    {item.impact} Impact · {item.affectedCount.toLocaleString()} affected
                  </span>
                </div>
                <p className="mt-2 text-xs font-medium text-slate-200">{item.issue}</p>
                <p className="mt-1 text-xs leading-relaxed text-slate-400">
                  {item.recommendation}
                </p>
                <p className="mt-2 font-mono text-[11px] text-slate-500">
                  Basis: {item.evidence}
                </p>
              </div>
            ))}
          </div>
        )}
      </article>
    </section>
  );
}
