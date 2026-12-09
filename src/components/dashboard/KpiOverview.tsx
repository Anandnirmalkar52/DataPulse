"use client";

import { useSyncExternalStore } from "react";
import { Area, AreaChart, ResponsiveContainer } from "recharts";
import { Activity, AlertTriangle, Database, ShieldCheck, TrendingUp } from "lucide-react";
import type { DemoDataset } from "@/types/dataset";
import { cn } from "@/lib/utils/cn";

const subscribe = () => () => {};
const useIsClient = () => useSyncExternalStore(subscribe, () => true, () => false);
const formatNumber = (value: number) =>
  new Intl.NumberFormat("en-IN").format(value);

interface KpiOverviewProps {
  datasets: DemoDataset[];
  activeDataset: DemoDataset | null;
}

export function KpiOverview({ datasets, activeDataset }: KpiOverviewProps) {
  const isClient = useIsClient();
  const totalRows = datasets.reduce((sum, ds) => sum + ds.rows, 0);
  const avgQuality =
    datasets.length > 0
      ? datasets.reduce((sum, ds) => sum + ds.qualityScore, 0) / datasets.length
      : 0;
  const totalAnomalies = datasets.reduce((sum, ds) => sum + ds.anomalies.length, 0);

  const volumeSpark =
    activeDataset?.trendSeries.map((pt, idx) => ({ idx, v: pt.records })) ?? [
      { idx: 0, v: 10 },
      { idx: 1, v: 16 },
      { idx: 2, v: 14 },
      { idx: 3, v: 22 },
      { idx: 4, v: 28 },
    ];

  const qualitySpark =
    activeDataset?.qualityDimensions.map((d, idx) => ({ idx, v: d.score })) ?? [
      { idx: 0, v: 85 },
      { idx: 1, v: 88 },
      { idx: 2, v: 92 },
      { idx: 3, v: 95 },
    ];

  const colSpark =
    activeDataset?.columnStats.map((c, idx) => ({ idx, v: c.completeness })) ?? [
      { idx: 0, v: 90 },
      { idx: 1, v: 95 },
      { idx: 2, v: 92 },
      { idx: 3, v: 98 },
    ];

  const anomalySpark =
    activeDataset?.trendSeries.map((pt, idx) => ({ idx, v: pt.anomalies })) ?? [
      { idx: 0, v: 4 },
      { idx: 1, v: 7 },
      { idx: 2, v: 3 },
      { idx: 3, v: 5 },
      { idx: 4, v: 2 },
    ];

  const cards = [
    {
      id: "records",
      label: "Total Records Indexed",
      value: formatNumber(totalRows),
      delta: datasets.length > 0 ? "+14.2% throughput" : "Awaiting CSV input",
      positive: datasets.length > 0,
      icon: Activity,
      stroke: "#22D3EE",
      spark: volumeSpark,
      sub: activeDataset ? `Active: ${formatNumber(activeDataset.rows)}` : "No dataset",
    },
    {
      id: "datasets",
      label: "Workspace Datasets",
      value: String(datasets.length),
      delta:
        datasets.length > 0
          ? `${datasets.filter((d) => d.status === "Verified").length} verified`
          : "0 loaded",
      positive: datasets.length > 0,
      icon: Database,
      stroke: "#38BDF8",
      spark: colSpark,
      sub: activeDataset ? `${activeDataset.columns} columns profiled` : "Upload CSV",
    },
    {
      id: "quality",
      label: "Avg. Quality Score",
      value: datasets.length > 0 ? `${avgQuality.toFixed(1)}%` : "—",
      delta: datasets.length > 0 ? "Hygiene verified" : "No baseline",
      positive: avgQuality >= 90,
      icon: ShieldCheck,
      stroke: "#34D399",
      spark: qualitySpark,
      sub: activeDataset ? `Active: ${activeDataset.qualityScore.toFixed(1)}%` : "Deterministic",
    },
    {
      id: "anomalies",
      label: "Anomaly Signals",
      value: String(totalAnomalies),
      delta:
        totalAnomalies > 0
          ? `${datasets.reduce((c, d) => c + d.anomalies.filter((a) => a.severity === "critical").length, 0)} critical alerts`
          : "All signals clear",
      positive: totalAnomalies === 0,
      icon: AlertTriangle,
      stroke: "#F59E0B",
      spark: anomalySpark,
      sub: activeDataset ? `${activeDataset.anomalies.length} on active` : "Rule monitors",
    },
  ];

  return (
    <section
      aria-label="Key Performance Indicators"
      className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
    >
      {cards.map((card) => {
        const Icon = card.icon;
        const gradId = `kpi-spark-${card.id}`;
        return (
          <article
            key={card.id}
            className="dp-panel group relative overflow-hidden rounded-2xl border border-slate-800/90 p-5 transition-all duration-200 hover:-translate-y-0.5 hover:border-cyan-400/45 hover:shadow-[0_14px_34px_rgba(6,182,212,0.14)]"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="space-y-1">
                <p className="text-xs font-medium tracking-wide text-slate-400">{card.label}</p>
                <p className="font-mono text-2xl font-bold tracking-tight text-slate-50">
                  {card.value}
                </p>
              </div>
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-cyan-500/25 bg-cyan-500/10 text-cyan-300 transition-colors group-hover:border-cyan-400/50">
                <Icon className="h-4 w-4" />
              </div>
            </div>

            <div className="mt-2 flex items-center justify-between gap-2 text-[11px]">
              <span
                className={cn(
                  "inline-flex items-center gap-1 font-medium",
                  card.positive ? "text-emerald-300" : "text-amber-300"
                )}
              >
                <TrendingUp className="h-3 w-3" />
                {card.delta}
              </span>
              <span className="truncate font-mono text-slate-500">{card.sub}</span>
            </div>

            {/* Inline Glow Sparkline (inspired by high-density dark telemetry UI) */}
            <div className="mt-3 h-11 w-full min-w-0">
              {isClient ? (
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={card.spark} margin={{ top: 2, right: 0, left: 0, bottom: 0 }}>
                    <defs>
                      <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor={card.stroke} stopOpacity={0.35} />
                        <stop offset="100%" stopColor={card.stroke} stopOpacity={0.0} />
                      </linearGradient>
                    </defs>
                    <Area
                      type="monotone"
                      dataKey="v"
                      stroke={card.stroke}
                      strokeWidth={2}
                      fill={`url(#${gradId})`}
                      isAnimationActive={false}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-full w-full rounded bg-navy-950/60" />
              )}
            </div>
          </article>
        );
      })}
    </section>
  );
}
