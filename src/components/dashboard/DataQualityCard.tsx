"use client";

import { useSyncExternalStore } from "react";
import { PolarAngleAxis, RadialBar, RadialBarChart, ResponsiveContainer } from "recharts";
import { ShieldCheck } from "lucide-react";
import type { DemoDataset } from "@/types/dataset";
import { cn } from "@/lib/utils/cn";

const subscribe = () => () => {};
const useIsClient = () => useSyncExternalStore(subscribe, () => true, () => false);

interface DataQualityCardProps {
  dataset: DemoDataset | null;
}

export function DataQualityCard({ dataset }: DataQualityCardProps) {
  const isClient = useIsClient();

  if (!dataset) {
    return (
      <section className="flex h-full flex-col items-center justify-center rounded-2xl border border-slate-800/90 bg-navy-900/80 p-6 text-center">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-slate-800 bg-navy-950 text-slate-500">
          <ShieldCheck className="h-6 w-6" />
        </div>
        <h2 className="mt-4 text-sm font-semibold text-slate-200">Quality Score Unavailable</h2>
        <p className="mt-1 max-w-xs text-xs text-slate-400">
          Select a dataset or load the demo pack to inspect completeness, consistency, and schema
          validity scores.
        </p>
      </section>
    );
  }

  const gaugeData = [{ name: "Quality", value: dataset.qualityScore, fill: "#22D3EE" }];

  return (
    <section
      aria-label="Data Quality Score"
      className="flex h-full flex-col justify-between rounded-2xl border border-slate-800/90 bg-navy-900/80 p-5 sm:p-6 transition-colors hover:border-cyan-500/30"
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold text-slate-100">Data Quality Score</h2>
          <p className="mt-0.5 truncate font-mono text-xs text-cyan-300/90">{dataset.name}</p>
        </div>
        <span
          className={cn(
            "rounded-full px-2.5 py-1 font-mono text-[11px] font-medium",
            dataset.qualityScore >= 92
              ? "border border-cyan-500/30 bg-cyan-500/10 text-cyan-300"
              : "border border-amber-500/30 bg-amber-500/10 text-amber-300"
          )}
        >
          {dataset.qualityScore >= 92 ? "Healthy" : "Needs Review"}
        </span>
      </div>

      {/* Radial Gauge */}
      <div className="relative mx-auto my-2 h-44 w-full max-w-[220px]">
        {isClient ? (
          <ResponsiveContainer width="100%" height="100%">
            <RadialBarChart
              cx="50%"
              cy="54%"
              innerRadius="72%"
              outerRadius="96%"
              barSize={14}
              data={gaugeData}
              startAngle={215}
              endAngle={-35}
            >
              <PolarAngleAxis type="number" domain={[0, 100]} angleAxisId={0} tick={false} />
              <RadialBar
                background={{ fill: "#111E38" }}
                dataKey="value"
                cornerRadius={10}
              />
            </RadialBarChart>
          </ResponsiveContainer>
        ) : (
          <div className="h-full w-full rounded-full border-8 border-navy-800/80" />
        )}

        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center pt-2">
          <span className="font-mono text-3xl font-bold tracking-tight text-slate-50">
            {dataset.qualityScore.toFixed(1)}%
          </span>
          <span className="text-[11px] font-medium tracking-wider text-slate-400 uppercase">
            Composite Index
          </span>
        </div>
      </div>

      {/* Quality Dimension Breakdown */}
      <div className="space-y-3 border-t border-slate-800/80 pt-4">
        {dataset.qualityDimensions.map((dim) => (
          <div key={dim.label} className="space-y-1">
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium text-slate-200">{dim.label}</span>
              <span className="font-mono text-cyan-300">{dim.score.toFixed(1)}%</span>
            </div>
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-navy-950">
              <div
                className="h-full rounded-full bg-gradient-to-r from-cyan-500 to-sky-400 transition-all duration-500"
                style={{ width: `${Math.min(100, Math.max(0, dim.score))}%` }}
              />
            </div>
            <p className="text-[11px] text-slate-500">{dim.detail}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
