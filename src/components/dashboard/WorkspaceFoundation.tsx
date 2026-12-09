import {
  ArrowRight,
  BarChart3,
  CheckCircle2,
  FileSpreadsheet,
  Layers,
  Lock,
  TerminalSquare,
  Zap,
} from "lucide-react";
import { BRAND, PIPELINE_STAGES } from "@/lib/constants/brand";
import { cn } from "@/lib/utils/cn";

const ARCHITECTURE_PILLARS = [
  {
    icon: FileSpreadsheet,
    title: "Browser-Native CSV Pipeline",
    description:
      "Structured client ingestion layer prepared for zero-upload local CSV parsing and schema detection.",
    meta: "src/lib/csv",
  },
  {
    icon: TerminalSquare,
    title: "Deterministic Statistical Core",
    description:
      "Engineered for reproducible math, rule-based diagnostics, and forecasting with zero external AI keys.",
    meta: "src/lib/analytics",
  },
  {
    icon: BarChart3,
    title: "Recharts Telemetry Layer",
    description:
      "Pre-configured dark navy and cyan visual theme tokens ready for responsive analytical charts.",
    meta: "src/components/charts",
  },
  {
    icon: Lock,
    title: "Zero-Budget Vercel Architecture",
    description:
      "Stateless Next.js App Router build with strict TypeScript, security headers, and zero paid services.",
    meta: "vercel.json",
  },
] as const;

export function WorkspaceFoundation() {
  return (
    <div className="space-y-6">
      {/* Hero Banner */}
      <section className="relative overflow-hidden rounded-2xl border border-slate-800/90 bg-gradient-to-br from-navy-900 via-navy-900 to-navy-850 p-6 sm:p-8 shadow-[0_20px_50px_rgba(2,6,23,0.65)]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -right-24 h-64 w-64 rounded-full bg-cyan-500/10 blur-3xl"
        />

        <div className="relative flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl space-y-3">
            <div className="inline-flex items-center gap-2 rounded-full border border-cyan-500/30 bg-cyan-500/10 px-3 py-1 text-xs font-medium text-cyan-300">
              <Zap className="h-3.5 w-3.5" />
              <span>{BRAND.track}</span>
            </div>

            <h1 className="text-2xl font-semibold tracking-tight text-slate-50 sm:text-4xl">
              {BRAND.name}{" "}
              <span className="bg-gradient-to-r from-cyan-300 via-cyan-400 to-sky-400 bg-clip-text text-transparent">
                Intelligence Workspace
              </span>
            </h1>

            <p className="text-sm font-medium tracking-wide text-cyan-300/90 sm:text-base">
              {BRAND.tagline}
            </p>

            <p className="text-sm leading-relaxed text-slate-300">
              {BRAND.description}
            </p>
          </div>

          <div className="flex shrink-0 flex-col gap-2 rounded-xl border border-slate-800 bg-navy-950/80 p-4 sm:min-w-60">
            <span className="font-mono text-[11px] tracking-wider text-slate-400 uppercase">
              Build Status
            </span>
            <div className="flex items-center gap-2 text-sm font-semibold text-slate-100">
              <CheckCircle2 className="h-4 w-4 text-cyan-400" />
              <span>{BRAND.stageLabel}</span>
            </div>
            <span className="text-xs text-slate-400">
              Foundation initialized · Ready for Stage 2 CSV ingestion
            </span>
          </div>
        </div>
      </section>

      {/* Autonomous Intelligence Pipeline Strip */}
      <section aria-labelledby="pipeline-heading" className="space-y-3">
        <div className="flex items-center justify-between">
          <h2
            id="pipeline-heading"
            className="flex items-center gap-2 text-sm font-semibold tracking-wide text-slate-200 uppercase"
          >
            <Layers className="h-4 w-4 text-cyan-400" />
            <span>Autonomous Data Pipeline</span>
          </h2>
          <span className="font-mono text-xs text-slate-400">4-Stage Architecture</span>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {PIPELINE_STAGES.map((stage) => {
            const isReady = stage.status === "ready";
            return (
              <div
                key={stage.id}
                className={cn(
                  "group relative flex flex-col justify-between rounded-xl border p-4 transition-all",
                  isReady
                    ? "border-cyan-500/40 bg-navy-900/95 shadow-[0_0_24px_rgba(6,182,212,0.08)]"
                    : "border-slate-800/80 bg-navy-900/60 hover:border-slate-700"
                )}
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs font-semibold text-cyan-400">
                      STEP {stage.step}
                    </span>
                    <span
                      className={cn(
                        "rounded-full px-2 py-0.5 font-mono text-[10px] uppercase",
                        isReady
                          ? "border border-cyan-500/30 bg-cyan-500/15 text-cyan-300"
                          : "border border-slate-700 bg-navy-950 text-slate-400"
                      )}
                    >
                      {isReady ? "Next Up" : "Planned"}
                    </span>
                  </div>
                  <h3 className="text-base font-semibold text-slate-100">{stage.label}</h3>
                  <p className="text-xs leading-relaxed text-slate-400">{stage.summary}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Stage 1 Workspace Dropzone Shell (No Advanced Analytics Yet) */}
      <section className="rounded-2xl border border-dashed border-cyan-500/35 bg-navy-900/55 p-6 sm:p-8">
        <div className="mx-auto flex max-w-xl flex-col items-center text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-cyan-400/30 bg-cyan-500/10 text-cyan-300">
            <FileSpreadsheet className="h-6 w-6" />
          </div>
          <h2 className="mt-4 text-lg font-semibold text-slate-100">
            Client-Side CSV Workspace Initialized
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-400">
            Stage 1 establishes the core Next.js App Router shell, design system, and modular
            directories. Interactive browser CSV parsing, profiling, and deterministic analytics
            will attach directly to this workspace in Stage 2+.
          </p>
          <div className="mt-5 inline-flex items-center gap-2 rounded-xl border border-slate-700/80 bg-navy-950/90 px-4 py-2 font-mono text-xs text-cyan-300">
            <span>Next Milestone: Browser CSV Ingestion &amp; Schema Profiling</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </div>
        </div>
      </section>

      {/* Architecture Pillars */}
      <section aria-labelledby="pillars-heading" className="space-y-3">
        <h2
          id="pillars-heading"
          className="text-sm font-semibold tracking-wide text-slate-200 uppercase"
        >
          Foundation Architecture
        </h2>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {ARCHITECTURE_PILLARS.map((pillar) => {
            const Icon = pillar.icon;
            return (
              <article
                key={pillar.title}
                className="flex items-start gap-4 rounded-xl border border-slate-800/80 bg-navy-900/75 p-5 transition-colors hover:border-cyan-500/30"
              >
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-cyan-500/25 bg-cyan-500/10 text-cyan-400">
                  <Icon className="h-5 w-5" />
                </div>
                <div className="min-w-0 space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-sm font-semibold text-slate-100">{pillar.title}</h3>
                    <code className="rounded bg-navy-950 px-1.5 py-0.5 font-mono text-[11px] text-cyan-300">
                      {pillar.meta}
                    </code>
                  </div>
                  <p className="text-xs leading-relaxed text-slate-400">{pillar.description}</p>
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
}
