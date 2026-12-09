"use client";

import { AlertOctagon, AlertTriangle, Eye, Lightbulb, Sparkles } from "lucide-react";
import type { AnomalySignal, DemoDataset } from "@/types/dataset";
import { cn } from "@/lib/utils/cn";

interface InsightsAndAnomaliesPanelProps {
  dataset: DemoDataset | null;
}

const SEVERITY_STYLES: Record<
  AnomalySignal["severity"],
  { badge: string; border: string; icon: typeof AlertOctagon }
> = {
  critical: {
    badge: "border-rose-500/35 bg-rose-500/12 text-rose-300",
    border: "hover:border-rose-500/40",
    icon: AlertOctagon,
  },
  warning: {
    badge: "border-amber-500/35 bg-amber-500/12 text-amber-300",
    border: "hover:border-amber-500/40",
    icon: AlertTriangle,
  },
  watch: {
    badge: "border-cyan-500/35 bg-cyan-500/12 text-cyan-300",
    border: "hover:border-cyan-500/40",
    icon: Eye,
  },
};

export function InsightsAndAnomaliesPanel({ dataset }: InsightsAndAnomaliesPanelProps) {
  if (!dataset) {
    return (
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="flex flex-col items-center justify-center rounded-2xl border border-slate-800/90 bg-navy-900/80 p-8 text-center">
          <Lightbulb className="h-7 w-7 text-slate-500" />
          <h2 className="mt-3 text-sm font-semibold text-slate-200">Insight Summary Empty</h2>
          <p className="mt-1 max-w-xs text-xs text-slate-400">
            Select a dataset to view deterministic trends, correlations, and concentration findings.
          </p>
        </div>
        <div className="flex flex-col items-center justify-center rounded-2xl border border-slate-800/90 bg-navy-900/80 p-8 text-center">
          <AlertTriangle className="h-7 w-7 text-slate-500" />
          <h2 className="mt-3 text-sm font-semibold text-slate-200">No Anomaly Signals</h2>
          <p className="mt-1 max-w-xs text-xs text-slate-400">
            Rule-based Z-score, IQR fence, and completeness alerts appear here when a dataset is active.
          </p>
        </div>
      </section>
    );
  }

  return (
    <section
      aria-label="Insights and Anomaly Summary"
      className="grid grid-cols-1 gap-6 lg:grid-cols-2"
    >
      {/* Autonomous Insight Summary */}
      <article className="rounded-2xl border border-slate-800/90 bg-navy-900/80 p-5 sm:p-6 transition-colors hover:border-cyan-500/30">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-cyan-500/30 bg-cyan-500/10 text-cyan-300">
              <Sparkles className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-slate-100">Insight Summary</h2>
              <p className="text-xs text-slate-400">Deterministic discoveries for {dataset.name}</p>
            </div>
          </div>
          <span className="rounded-full border border-slate-700 bg-navy-950 px-2.5 py-0.5 font-mono text-[11px] text-slate-300">
            {dataset.insights.length} signals
          </span>
        </div>

        <div className="mt-4 space-y-3">
          {dataset.insights.map((insight) => (
            <div
              key={insight.id}
              className="rounded-xl border border-slate-800/90 bg-navy-950/70 p-4 transition-all hover:border-cyan-500/35 hover:bg-navy-950"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  <span className="rounded-md border border-cyan-500/25 bg-cyan-500/10 px-2 py-0.5 font-mono text-[10px] font-medium text-cyan-300 uppercase">
                    {insight.category}
                  </span>
                  {insight.severity && (
                    <span
                      className={cn(
                        "rounded-md border px-2 py-0.5 font-mono text-[10px] uppercase",
                        insight.severity === "critical" &&
                          "border-rose-500/35 bg-rose-500/12 text-rose-300",
                        insight.severity === "warning" &&
                          "border-amber-500/35 bg-amber-500/12 text-amber-300",
                        insight.severity === "info" &&
                          "border-slate-700 bg-navy-900 text-slate-300"
                      )}
                    >
                      {insight.severity}
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-2 font-mono text-[11px] text-slate-400">
                  <span>Confidence {insight.confidence}%</span>
                  <span className="text-slate-600">•</span>
                  <span
                    className={cn(
                      insight.impact === "High" ? "text-cyan-300" : "text-slate-300"
                    )}
                  >
                    {insight.impact} Impact
                  </span>
                </div>
              </div>
              <h3 className="mt-2 text-sm font-semibold text-slate-100">{insight.title}</h3>
              <p className="mt-1 text-xs leading-relaxed text-slate-400">{insight.summary}</p>
              {insight.evidence && (
                <p className="mt-2 font-mono text-[11px] text-slate-500">
                  Evidence: {insight.evidence}
                </p>
              )}
            </div>
          ))}
        </div>
      </article>

      {/* Anomaly Summary Panel */}
      <article className="rounded-2xl border border-slate-800/90 bg-navy-900/80 p-5 sm:p-6 transition-colors hover:border-cyan-500/30">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-amber-500/30 bg-amber-500/10 text-amber-300">
              <AlertTriangle className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-slate-100">Anomaly Summary</h2>
              <p className="text-xs text-slate-400">Rule-based outlier &amp; hygiene alerts</p>
            </div>
          </div>
          <span className="rounded-full border border-slate-700 bg-navy-950 px-2.5 py-0.5 font-mono text-[11px] text-slate-300">
            {dataset.anomalies.length} flagged
          </span>
        </div>

        <div className="mt-4 space-y-3">
          {dataset.anomalies.map((anomaly) => {
            const style = SEVERITY_STYLES[anomaly.severity];
            const Icon = style.icon;
            return (
              <div
                key={anomaly.id}
                className={cn(
                  "rounded-xl border border-slate-800/90 bg-navy-950/70 p-4 transition-all",
                  style.border
                )}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span
                    className={cn(
                      "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase",
                      style.badge
                    )}
                  >
                    <Icon className="h-3 w-3" />
                    {anomaly.severity}
                  </span>
                  <span className="font-mono text-[11px] text-slate-500">
                    {anomaly.detectedAt}
                  </span>
                </div>

                <h3 className="mt-2 text-sm font-semibold text-slate-100">{anomaly.title}</h3>
                <div className="mt-2 flex flex-wrap items-center gap-2 text-[11px]">
                  <code className="rounded bg-navy-900 px-2 py-0.5 font-mono text-cyan-300">
                    col: {anomaly.column}
                  </code>
                  <span className="rounded bg-navy-900 px-2 py-0.5 font-mono text-slate-300">
                    {anomaly.delta}
                  </span>
                  <span className="text-slate-500">Rule: {anomaly.rule}</span>
                </div>
                {anomaly.evidence && (
                  <p className="mt-2 font-mono text-[11px] text-slate-500">
                    Evidence: {anomaly.evidence}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </article>
    </section>
  );
}
