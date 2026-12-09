"use client";

import { useSyncExternalStore } from "react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { BarChart3 } from "lucide-react";
import type { DemoDataset } from "@/types/dataset";
import { CHART_THEME } from "@/components/charts";

const subscribe = () => () => {};
const useIsClient = () => useSyncExternalStore(subscribe, () => true, () => false);

interface DatasetChartsGridProps {
  dataset: DemoDataset | null;
}

export function DatasetChartsGrid({ dataset }: DatasetChartsGridProps) {
  const isClient = useIsClient();

  if (!dataset) {
    return (
      <section className="rounded-2xl border border-slate-800/90 bg-navy-900/80 p-10 text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl border border-slate-800 bg-navy-950 text-slate-500">
          <BarChart3 className="h-6 w-6" />
        </div>
        <h2 className="mt-4 text-sm font-semibold text-slate-200">No Telemetry Charts Active</h2>
        <p className="mx-auto mt-1 max-w-md text-xs text-slate-400">
          Load a demo dataset or stage a CSV file to visualize volume trends, baseline comparisons,
          and column completeness distributions.
        </p>
      </section>
    );
  }

  return (
    <section aria-label="Dataset Statistics Charts" className="grid grid-cols-1 gap-6 xl:grid-cols-2">
      {/* Record Volume vs Baseline Trend */}
      <article className="rounded-2xl border border-slate-800/90 bg-navy-900/80 p-5 sm:p-6 transition-colors hover:border-cyan-500/30">
        <div className="mb-4 flex items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold text-slate-100">Record Volume &amp; Baseline</h2>
            <p className="mt-0.5 text-xs text-slate-400">
              Throughput cadence vs rolling baseline ({dataset.name})
            </p>
          </div>
          <div className="flex items-center gap-3 text-[11px] font-mono text-slate-400">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-cyan-400" />
              Records
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-sky-400/70" />
              Baseline
            </span>
          </div>
        </div>

        <div className="h-64 w-full min-w-0">
          {isClient ? (
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={dataset.trendSeries} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
                <defs>
                  <linearGradient id="dp-cyan-fill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#22D3EE" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#22D3EE" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid stroke={CHART_THEME.gridStroke} strokeDasharray="3 3" vertical={false} />
                <XAxis
                  dataKey="period"
                  stroke={CHART_THEME.axisStroke}
                  tick={{ fill: "#94A3B8", fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  stroke={CHART_THEME.axisStroke}
                  tick={{ fill: "#94A3B8", fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#081021",
                    borderColor: "rgba(34, 211, 238, 0.35)",
                    borderRadius: "12px",
                    color: "#E2E8F0",
                    fontSize: "12px",
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="baseline"
                  name="Baseline"
                  stroke="#38BDF8"
                  strokeOpacity={0.55}
                  strokeDasharray="4 4"
                  fill="transparent"
                  strokeWidth={2}
                />
                <Area
                  type="monotone"
                  dataKey="records"
                  name="Records"
                  stroke="#22D3EE"
                  fill="url(#dp-cyan-fill)"
                  strokeWidth={2.5}
                />
              </AreaChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-full w-full rounded-xl bg-navy-950/60 animate-pulse" />
          )}
        </div>
      </article>

      {/* Column Completeness & Uniqueness */}
      <article className="rounded-2xl border border-slate-800/90 bg-navy-900/80 p-5 sm:p-6 transition-colors hover:border-cyan-500/30">
        <div className="mb-4 flex items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold text-slate-100">Column Health Profile</h2>
            <p className="mt-0.5 text-xs text-slate-400">
              Completeness &amp; uniqueness % across key fields
            </p>
          </div>
          <div className="flex items-center gap-3 text-[11px] font-mono text-slate-400">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-cyan-400" />
              Complete
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-indigo-400" />
              Unique
            </span>
          </div>
        </div>

        <div className="h-64 w-full min-w-0">
          {isClient ? (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={dataset.columnStats} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
                <CartesianGrid stroke={CHART_THEME.gridStroke} strokeDasharray="3 3" vertical={false} />
                <XAxis
                  dataKey="column"
                  stroke={CHART_THEME.axisStroke}
                  tick={{ fill: "#94A3B8", fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  domain={[0, 100]}
                  stroke={CHART_THEME.axisStroke}
                  tick={{ fill: "#94A3B8", fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  cursor={{ fill: "rgba(34, 211, 238, 0.06)" }}
                  contentStyle={{
                    backgroundColor: "#081021",
                    borderColor: "rgba(34, 211, 238, 0.35)",
                    borderRadius: "12px",
                    color: "#E2E8F0",
                    fontSize: "12px",
                  }}
                />
                <Bar dataKey="completeness" name="Completeness %" fill="#06B6D4" radius={[6, 6, 0, 0]} />
                <Bar dataKey="uniqueness" name="Uniqueness %" fill="#818CF8" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-full w-full rounded-xl bg-navy-950/60 animate-pulse" />
          )}
        </div>
      </article>
    </section>
  );
}
