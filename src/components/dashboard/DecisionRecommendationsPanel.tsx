"use client";

import { useState } from "react";
import {
  AlertOctagon,
  AlertTriangle,
  Award,
  Check,
  CheckCircle2,
  ClipboardCopy,
  Filter,
  ListChecks,
  RotateCcw,
  ShieldAlert,
  Sparkles,
  UploadCloud,
  XCircle,
} from "lucide-react";
import type {
  DemoDataset,
  RecommendationCategory,
  RecommendationSeverity,
  RecommendationStatus,
} from "@/types/dataset";
import { cn } from "@/lib/utils/cn";

interface DecisionRecommendationsPanelProps {
  dataset: DemoDataset | null;
  onUploadTabClick?: () => void;
}

const SEVERITY_BADGE: Record<RecommendationSeverity, string> = {
  critical: "border-rose-500/45 bg-rose-500/15 text-rose-200",
  high: "border-amber-500/45 bg-amber-500/15 text-amber-200",
  medium: "border-sky-500/35 bg-sky-500/12 text-sky-200",
  low: "border-cyan-500/35 bg-cyan-500/12 text-cyan-200",
};

const ALL_CATEGORIES: Array<"all" | RecommendationCategory> = [
  "all",
  "Missing Data",
  "Duplicates",
  "Outliers",
  "Consistency",
  "Trends",
  "Correlations",
  "Governance",
];

export function DecisionRecommendationsPanel({
  dataset,
  onUploadTabClick,
}: DecisionRecommendationsPanelProps) {
  const [statuses, setStatuses] = useState<Record<string, RecommendationStatus>>({});
  const [severityFilter, setSeverityFilter] = useState<"all" | RecommendationSeverity>("all");
  const [categoryFilter, setCategoryFilter] = useState<"all" | RecommendationCategory>("all");
  const [statusFilter, setStatusFilter] = useState<"all" | RecommendationStatus>("all");
  const [copiedSummary, setCopiedSummary] = useState(false);

  if (!dataset) {
    return null;
  }

  const report = dataset.intelligence?.recommendationReport;

  if (!report) {
    return (
      <section
        aria-label="Autonomous Decision Engine"
        className="rounded-2xl border border-slate-800/90 bg-navy-900/80 p-6"
      >
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3.5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-cyan-500/30 bg-cyan-500/10 text-cyan-300">
              <Sparkles className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-slate-100">
                Autonomous Recommendation &amp; Decision Engine
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-slate-400">
                Upload a real <span className="font-mono text-cyan-300">.csv</span> file to
                generate prioritized actions, business-impact explanations, and an executive
                briefing directly from Stage 4 &amp; Stage 5 analysis results.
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
              <span>Upload CSV for Decisions</span>
            </button>
          )}
        </div>
      </section>
    );
  }

  const { executiveSummary, recommendations } = report;

  const getStatus = (recId: string): RecommendationStatus =>
    statuses[`${dataset.id}::${recId}`] ?? "pending";

  const setStatus = (recId: string, nextStatus: RecommendationStatus) => {
    setStatuses((prev) => ({
      ...prev,
      [`${dataset.id}::${recId}`]: nextStatus,
    }));
  };

  const pendingItems = recommendations.filter((r) => getStatus(r.id) === "pending");
  const completedItems = recommendations.filter((r) => getStatus(r.id) === "completed");
  const dismissedItems = recommendations.filter((r) => getStatus(r.id) === "dismissed");
  const highPriorityPending = pendingItems.filter(
    (r) => r.severity === "critical" || r.severity === "high"
  );
  const resolvedCount = completedItems.length + dismissedItems.length;
  const resolvedPct =
    recommendations.length > 0
      ? Math.round((resolvedCount / recommendations.length) * 100)
      : 100;

  const filteredRecommendations = recommendations.filter((rec) => {
    const st = getStatus(rec.id);
    if (severityFilter !== "all" && rec.severity !== severityFilter) return false;
    if (categoryFilter !== "all" && rec.category !== categoryFilter) return false;
    if (statusFilter !== "all" && st !== statusFilter) return false;
    return true;
  });

  const handleCopySummary = async () => {
    const text = [
      `DataPulse Executive Summary — ${executiveSummary.datasetName}`,
      `Health Grade: ${executiveSummary.healthGrade} (${executiveSummary.qualityScore}%)`,
      `Headline: ${executiveSummary.headline}`,
      "",
      executiveSummary.demoNarrative,
      "",
      "Major Risks:",
      ...executiveSummary.majorRisks.map((r) => `- ${r}`),
      "",
      "Positive Findings:",
      ...executiveSummary.positiveFindings.map((p) => `- ${p}`),
      "",
      "Recommended Priorities:",
      ...executiveSummary.recommendedPriorities.map((p) => `- ${p}`),
    ].join("\n");

    try {
      await navigator.clipboard.writeText(text);
      setCopiedSummary(true);
      setTimeout(() => setCopiedSummary(false), 2500);
    } catch {
      // Clipboard API unavailable in restricted contexts; fail quietly.
    }
  };

  const resetFilters = () => {
    setSeverityFilter("all");
    setCategoryFilter("all");
    setStatusFilter("all");
  };

  return (
    <section aria-label="Autonomous Decision Dashboard" className="space-y-6">
      {/* 1. Executive Summary Card (Hackathon Demo Ready) */}
      <article className="relative overflow-hidden rounded-2xl border border-cyan-500/35 bg-gradient-to-br from-navy-900 via-navy-900 to-navy-850 p-5 sm:p-6 shadow-[0_18px_45px_rgba(6,182,212,0.1)]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-20 -right-20 h-56 w-56 rounded-full bg-cyan-500/10 blur-3xl"
        />

        <div className="relative flex flex-col gap-4 border-b border-slate-800/80 pb-5 lg:flex-row lg:items-start lg:justify-between">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-cyan-500/35 bg-cyan-500/12 px-3 py-0.5 font-mono text-[11px] font-medium text-cyan-300">
                <Award className="h-3.5 w-3.5" />
                Executive Summary
              </span>
              <span
                className={cn(
                  "rounded-full border px-3 py-0.5 font-mono text-[11px] font-semibold",
                  executiveSummary.healthGrade === "Production-Ready" &&
                    "border-cyan-500/40 bg-cyan-500/15 text-cyan-200",
                  executiveSummary.healthGrade === "Review Recommended" &&
                    "border-amber-500/40 bg-amber-500/15 text-amber-200",
                  executiveSummary.healthGrade === "Remediation Required" &&
                    "border-rose-500/40 bg-rose-500/15 text-rose-200"
                )}
              >
                {executiveSummary.healthGrade} · {executiveSummary.qualityScore}%
              </span>
            </div>

            <h2 className="text-lg font-semibold text-slate-50 sm:text-xl">
              {executiveSummary.headline}
            </h2>
            <p className="max-w-4xl text-xs leading-relaxed text-slate-300 sm:text-sm">
              {executiveSummary.demoNarrative}
            </p>
          </div>

          <button
            type="button"
            onClick={() => void handleCopySummary()}
            className="inline-flex shrink-0 items-center gap-1.5 self-start rounded-xl border border-cyan-500/35 bg-navy-950/90 px-3.5 py-2 text-xs font-medium text-cyan-200 transition-all hover:border-cyan-400 hover:bg-cyan-500/15"
          >
            {copiedSummary ? (
              <>
                <Check className="h-3.5 w-3.5 text-cyan-400" />
                <span>Copied Brief</span>
              </>
            ) : (
              <>
                <ClipboardCopy className="h-3.5 w-3.5" />
                <span>Copy Demo Brief</span>
              </>
            )}
          </button>
        </div>

        {/* Risks, Positive Findings, Top Priorities */}
        <div className="relative mt-5 grid grid-cols-1 gap-4 lg:grid-cols-3">
          <div className="rounded-xl border border-slate-800/90 bg-navy-950/75 p-4">
            <div className="flex items-center gap-2 text-xs font-semibold text-rose-300 uppercase">
              <ShieldAlert className="h-4 w-4" />
              <span>Major Risks</span>
            </div>
            <ul className="mt-2.5 space-y-2 text-xs leading-relaxed text-slate-300">
              {executiveSummary.majorRisks.map((risk, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-rose-400" />
                  <span>{risk}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-xl border border-slate-800/90 bg-navy-950/75 p-4">
            <div className="flex items-center gap-2 text-xs font-semibold text-cyan-300 uppercase">
              <CheckCircle2 className="h-4 w-4" />
              <span>Positive Findings</span>
            </div>
            <ul className="mt-2.5 space-y-2 text-xs leading-relaxed text-slate-300">
              {executiveSummary.positiveFindings.map((pos, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-cyan-400" />
                  <span>{pos}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-xl border border-slate-800/90 bg-navy-950/75 p-4">
            <div className="flex items-center gap-2 text-xs font-semibold text-amber-300 uppercase">
              <ListChecks className="h-4 w-4" />
              <span>Top Priorities</span>
            </div>
            <ul className="mt-2.5 space-y-2 text-xs leading-relaxed text-slate-300">
              {executiveSummary.recommendedPriorities.map((prio, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-amber-400" />
                  <span>{prio}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </article>

      {/* 2. Decision Dashboard Metrics & Progress */}
      <div className="rounded-2xl border border-slate-800/90 bg-navy-900/80 p-5 sm:p-6 space-y-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-base font-semibold text-slate-100">
              Decision Action Queue
            </h2>
            <p className="text-xs text-slate-400">
              Ranked deterministically by severity, business impact, and statistical confidence
              — original CSV data remains untouched
            </p>
          </div>
          <div className="font-mono text-xs text-cyan-300">
            {resolvedPct}% Resolved ({resolvedCount}/{recommendations.length})
          </div>
        </div>

        {/* Decision Status Cards */}
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <div className="rounded-xl border border-rose-500/25 bg-navy-950/80 p-3.5">
            <p className="text-[11px] text-slate-400">High-Priority Pending</p>
            <p className="mt-1 font-mono text-xl font-semibold text-rose-300">
              {highPriorityPending.length}
            </p>
            <p className="mt-0.5 text-[11px] text-slate-500">Critical &amp; High severity</p>
          </div>

          <div className="rounded-xl border border-slate-800 bg-navy-950/80 p-3.5">
            <p className="text-[11px] text-slate-400">Remaining Tasks</p>
            <p className="mt-1 font-mono text-xl font-semibold text-cyan-300">
              {pendingItems.length}
            </p>
            <p className="mt-0.5 text-[11px] text-slate-500">Awaiting review</p>
          </div>

          <div className="rounded-xl border border-cyan-500/25 bg-navy-950/80 p-3.5">
            <p className="text-[11px] text-slate-400">Completed</p>
            <p className="mt-1 font-mono text-xl font-semibold text-emerald-300">
              {completedItems.length}
            </p>
            <p className="mt-0.5 text-[11px] text-slate-500">Marked resolved</p>
          </div>

          <div className="rounded-xl border border-slate-800 bg-navy-950/80 p-3.5">
            <p className="text-[11px] text-slate-400">Dismissed</p>
            <p className="mt-1 font-mono text-xl font-semibold text-slate-300">
              {dismissedItems.length}
            </p>
            <p className="mt-0.5 text-[11px] text-slate-500">Accepted / deferred</p>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="h-2 w-full overflow-hidden rounded-full bg-navy-950">
          <div
            className="h-full rounded-full bg-gradient-to-r from-cyan-500 to-emerald-400 transition-all duration-300"
            style={{ width: `${resolvedPct}%` }}
          />
        </div>

        {/* Filter Controls */}
        <div className="flex flex-col gap-3 rounded-xl border border-slate-800/80 bg-navy-950/70 p-3.5 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-400">
              <Filter className="h-3.5 w-3.5 text-cyan-400" />
              Filters:
            </span>

            <select
              aria-label="Filter recommendations by severity"
              value={severityFilter}
              onChange={(e) =>
                setSeverityFilter(e.target.value as "all" | RecommendationSeverity)
              }
              className="rounded-lg border border-slate-800 bg-navy-900 px-2.5 py-1.5 text-xs text-slate-200 focus:border-cyan-400 focus:outline-none"
            >
              <option value="all">All Severities</option>
              <option value="critical">Critical</option>
              <option value="high">High</option>
              <option value="medium">Medium</option>
              <option value="low">Low</option>
            </select>

            <select
              aria-label="Filter recommendations by category"
              value={categoryFilter}
              onChange={(e) =>
                setCategoryFilter(e.target.value as "all" | RecommendationCategory)
              }
              className="rounded-lg border border-slate-800 bg-navy-900 px-2.5 py-1.5 text-xs text-slate-200 focus:border-cyan-400 focus:outline-none"
            >
              {ALL_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat === "all" ? "All Categories" : cat}
                </option>
              ))}
            </select>

            <select
              aria-label="Filter recommendations by status"
              value={statusFilter}
              onChange={(e) =>
                setStatusFilter(e.target.value as "all" | RecommendationStatus)
              }
              className="rounded-lg border border-slate-800 bg-navy-900 px-2.5 py-1.5 text-xs text-slate-200 focus:border-cyan-400 focus:outline-none"
            >
              <option value="all">All Statuses</option>
              <option value="pending">Pending ({pendingItems.length})</option>
              <option value="completed">Completed ({completedItems.length})</option>
              <option value="dismissed">Dismissed ({dismissedItems.length})</option>
            </select>
          </div>

          {(severityFilter !== "all" || categoryFilter !== "all" || statusFilter !== "all") && (
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex items-center gap-1.5 self-start rounded-lg border border-slate-700 bg-navy-900 px-3 py-1.5 text-xs text-cyan-300 hover:border-cyan-400/50"
            >
              <RotateCcw className="h-3 w-3" />
              <span>Reset Filters</span>
            </button>
          )}
        </div>

        {/* Ranked Recommendation Cards */}
        {filteredRecommendations.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-800 bg-navy-950/60 p-8 text-center">
            <AlertTriangle className="mx-auto h-6 w-6 text-slate-500" />
            <p className="mt-2 text-sm font-medium text-slate-200">
              No recommendations match the active filters
            </p>
            <button
              type="button"
              onClick={resetFilters}
              className="mt-3 rounded-xl border border-cyan-500/35 bg-cyan-500/12 px-3.5 py-1.5 text-xs font-medium text-cyan-200 hover:bg-cyan-500/20"
            >
              Show All Recommendations
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredRecommendations.map((rec) => {
              const currentStatus = getStatus(rec.id);
              const isResolved = currentStatus !== "pending";

              return (
                <article
                  key={rec.id}
                  className={cn(
                    "rounded-2xl border p-5 transition-all",
                    isResolved
                      ? "border-slate-800/70 bg-navy-950/50 opacity-80"
                      : "border-slate-800 bg-navy-950/85 hover:border-cyan-500/40"
                  )}
                >
                  {/* Card Top Metadata */}
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                    <div className="space-y-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded-lg border border-cyan-500/35 bg-cyan-500/12 px-2 py-0.5 font-mono text-[11px] font-bold text-cyan-300">
                          P{rec.rank} · Score {rec.priorityScore}
                        </span>
                        <span
                          className={cn(
                            "rounded-full border px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase",
                            SEVERITY_BADGE[rec.severity]
                          )}
                        >
                          {rec.severity}
                        </span>
                        <span className="rounded-md border border-slate-700 bg-navy-900 px-2 py-0.5 font-mono text-[10px] text-slate-300 uppercase">
                          {rec.category}
                        </span>
                        <code className="rounded bg-navy-900 px-2 py-0.5 font-mono text-[11px] text-cyan-300">
                          target: {rec.target}
                        </code>
                        <span className="font-mono text-[11px] text-slate-400">
                          Confidence {rec.confidence}%
                        </span>
                      </div>

                      <h3 className="text-base font-semibold text-slate-100">{rec.title}</h3>
                      <p className="text-xs leading-relaxed text-slate-300">{rec.summary}</p>
                    </div>

                    {/* Action Controls */}
                    <div className="flex shrink-0 flex-wrap items-center gap-2">
                      {currentStatus === "pending" ? (
                        <>
                          <button
                            type="button"
                            onClick={() => setStatus(rec.id, "completed")}
                            className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-500/40 bg-emerald-500/12 px-3 py-1.5 text-xs font-medium text-emerald-200 transition-colors hover:bg-emerald-500/22"
                          >
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            <span>Complete</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => setStatus(rec.id, "dismissed")}
                            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-navy-900 px-3 py-1.5 text-xs font-medium text-slate-300 transition-colors hover:border-slate-600 hover:text-slate-100"
                          >
                            <XCircle className="h-3.5 w-3.5" />
                            <span>Dismiss</span>
                          </button>
                        </>
                      ) : (
                        <>
                          <span
                            className={cn(
                              "rounded-full border px-2.5 py-1 font-mono text-[10px] uppercase",
                              currentStatus === "completed"
                                ? "border-emerald-500/35 bg-emerald-500/12 text-emerald-300"
                                : "border-slate-700 bg-navy-900 text-slate-400"
                            )}
                          >
                            {currentStatus}
                          </span>
                          <button
                            type="button"
                            onClick={() => setStatus(rec.id, "pending")}
                            className="inline-flex items-center gap-1 rounded-xl border border-slate-700 bg-navy-900 px-2.5 py-1 text-xs text-slate-300 hover:border-cyan-500/40 hover:text-cyan-200"
                          >
                            <RotateCcw className="h-3 w-3" />
                            <span>Reopen</span>
                          </button>
                        </>
                      )}
                    </div>
                  </div>

                  {/* Business Impact & Step-by-Step Actions */}
                  <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-2">
                    <div className="rounded-xl border border-amber-500/20 bg-navy-900/75 p-3.5">
                      <p className="flex items-center gap-1.5 text-[11px] font-semibold text-amber-300 uppercase">
                        <AlertOctagon className="h-3.5 w-3.5" />
                        <span>Business Impact &amp; Risk If Ignored</span>
                      </p>
                      <p className="mt-1.5 text-xs leading-relaxed text-slate-300">
                        {rec.businessImpact}
                      </p>
                    </div>

                    <div className="rounded-xl border border-cyan-500/20 bg-navy-900/75 p-3.5">
                      <p className="flex items-center gap-1.5 text-[11px] font-semibold text-cyan-300 uppercase">
                        <ListChecks className="h-3.5 w-3.5" />
                        <span>Recommended Step-by-Step Actions</span>
                      </p>
                      <ol className="mt-1.5 space-y-1.5 text-xs leading-relaxed text-slate-300">
                        {rec.actionSteps.map((step, i) => (
                          <li key={i} className="flex items-start gap-2">
                            <span className="font-mono text-[11px] font-semibold text-cyan-400">
                              {i + 1}.
                            </span>
                            <span>{step}</span>
                          </li>
                        ))}
                      </ol>
                    </div>
                  </div>

                  {/* Supporting Metrics & Explainability Footer */}
                  <div className="mt-4 flex flex-col gap-2 border-t border-slate-800/80 pt-3 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex flex-wrap gap-2">
                      {rec.supportingMetrics.map((m) => (
                        <span
                          key={m.label}
                          className="rounded-lg border border-slate-800 bg-navy-900 px-2.5 py-1 font-mono text-[11px] text-slate-300"
                        >
                          <span className="text-slate-500">{m.label}: </span>
                          <span className="text-cyan-300">{m.value}</span>
                        </span>
                      ))}
                    </div>
                    <p className="font-mono text-[11px] text-slate-500">
                      Evidence: {rec.evidence}
                    </p>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
