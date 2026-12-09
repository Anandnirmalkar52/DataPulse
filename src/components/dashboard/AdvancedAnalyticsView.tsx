"use client";

import { useState, useSyncExternalStore } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ComposedChart,
  Line,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  Activity,
  AlertTriangle,
  BarChart3,
  Cpu,
  Filter,
  Grid3X3,
  ShieldCheck,
  TrendingUp,
  UploadCloud,
} from "lucide-react";
import type { DemoDataset, NumericSeriesPoint } from "@/types/dataset";
import { CHART_THEME } from "@/components/charts";
import { cn } from "@/lib/utils/cn";

const subscribe = () => () => {};
const useIsClient = () => useSyncExternalStore(subscribe, () => true, () => false);

type ChartViewFilter = "all" | "distribution" | "trends" | "correlations" | "quality";
type SequenceMode = "regression" | "deltas";
type QualityChartMode = "audit" | "columns";

interface AdvancedAnalyticsViewProps {
  dataset: DemoDataset | null;
  onUploadTabClick?: () => void;
}

function getHeatmapCellStyle(r: number, isDiagonal: boolean): string {
  if (isDiagonal) {
    return "border-cyan-400/40 bg-cyan-500/25 text-cyan-200";
  }
  if (r >= 0.7) return "border-cyan-400/50 bg-cyan-500/35 text-cyan-100";
  if (r >= 0.4) return "border-cyan-500/30 bg-cyan-500/18 text-cyan-200";
  if (r > 0.1) return "border-sky-500/20 bg-sky-500/10 text-slate-200";
  if (r <= -0.7) return "border-rose-400/50 bg-rose-500/30 text-rose-100";
  if (r <= -0.4) return "border-amber-400/40 bg-amber-500/20 text-amber-100";
  if (r < -0.1) return "border-amber-500/20 bg-amber-500/10 text-slate-200";
  return "border-slate-800 bg-navy-950/80 text-slate-400";
}

interface SequenceTooltipProps {
  active?: boolean;
  payload?: Array<{ payload?: NumericSeriesPoint }>;
}

function SequenceTooltip({ active, payload }: SequenceTooltipProps) {
  if (!active || !payload || payload.length === 0) return null;
  const pt = payload[0]?.payload;
  if (!pt) return null;

  return (
    <div className="rounded-xl border border-cyan-500/35 bg-navy-950/95 p-3 text-xs shadow-xl">
      <p className="font-mono font-semibold text-slate-100">Row #{pt.rowIndex}</p>
      <div className="mt-1.5 space-y-1 font-mono">
        <p className="text-cyan-300">Value: {pt.value}</p>
        <p className="text-sky-300">Trend Fit: {pt.trendY}</p>
        <p className="text-slate-400">
          Step Δ: {pt.delta >= 0 ? `+${pt.delta}` : pt.delta}
        </p>
      </div>
      {pt.isOutlier && (
        <div className="mt-2 rounded-lg border border-rose-500/40 bg-rose-500/15 px-2 py-1 text-[11px] text-rose-200">
          Outlier: {pt.outlierReason ?? "Outside statistical threshold"}
        </div>
      )}
    </div>
  );
}

interface OutlierDotProps {
  cx?: number;
  cy?: number;
  payload?: NumericSeriesPoint;
  showOutliers: boolean;
}

function renderSequenceDot({ cx, cy, payload, showOutliers }: OutlierDotProps) {
  if (cx === undefined || cy === undefined || !payload) return <g />;
  if (showOutliers && payload.isOutlier) {
    return (
      <circle
        key={`out-${payload.rowIndex}`}
        cx={cx}
        cy={cy}
        r={5}
        fill="#FB7185"
        stroke="#050914"
        strokeWidth={1.5}
      />
    );
  }
  return <g key={`pt-${payload.rowIndex}`} />;
}

export function AdvancedAnalyticsView({
  dataset,
  onUploadTabClick,
}: AdvancedAnalyticsViewProps) {
  const isClient = useIsClient();
  const [selectedColumn, setSelectedColumn] = useState<string>("");
  const [viewFilter, setViewFilter] = useState<ChartViewFilter>("all");
  const [sequenceMode, setSequenceMode] = useState<SequenceMode>("regression");
  const [qualityMode, setQualityMode] = useState<QualityChartMode>("audit");
  const [showOutliers, setShowOutliers] = useState(true);
  const [showTrendLine, setShowTrendLine] = useState(true);
  const [selectedPairKey, setSelectedPairKey] = useState<string | null>(null);

  if (!dataset) {
    return (
      <section className="rounded-2xl border border-dashed border-slate-800 bg-navy-900/75 p-10 text-center">
        <BarChart3 className="mx-auto h-8 w-8 text-slate-500" />
        <h2 className="mt-3 text-base font-semibold text-slate-200">
          Visual Explorer Awaiting Dataset
        </h2>
        <p className="mx-auto mt-1 max-w-md text-xs text-slate-400">
          Upload a CSV file or restore the demo datasets to inspect interactive distributions,
          correlation heatmaps, regression trend lines, and anomaly charts.
        </p>
      </section>
    );
  }

  const intel = dataset.intelligence;
  if (!intel) {
    return (
      <section className="rounded-2xl border border-slate-800/90 bg-navy-900/80 p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3.5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-cyan-500/30 bg-cyan-500/10 text-cyan-300">
              <Cpu className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-slate-100">
                Advanced Analytics Explorer Ready
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-slate-400">
                Demo dataset <span className="font-mono text-cyan-300">{dataset.name}</span> is
                active. Upload a real <span className="font-mono text-cyan-300">.csv</span> file to
                unlock dynamic column distributions, correlation heatmaps, outlier plots, and OLS
                regression trend lines from your actual data.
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
              <span>Upload CSV to Explore</span>
            </button>
          )}
        </div>
      </section>
    );
  }

  const { numericStats, correlations, outliers, patterns, qualityAudit } = intel;
  const activeStat =
    numericStats.find((s) => s.column === selectedColumn) ?? numericStats[0] ?? null;
  const activeOutlier = activeStat
    ? outliers.find((o) => o.column === activeStat.column) ?? null
    : null;
  const activePattern = activeStat
    ? patterns.find((p) => p.column === activeStat.column) ?? null
    : null;

  // Build lookup map for symmetric N x N correlation matrix
  const corrMap = new Map<string, { r: number; pairedCount: number }>();
  for (const pair of correlations) {
    corrMap.set(`${pair.columnA}::${pair.columnB}`, {
      r: pair.pearsonR,
      pairedCount: pair.pairedCount,
    });
    corrMap.set(`${pair.columnB}::${pair.columnA}`, {
      r: pair.pearsonR,
      pairedCount: pair.pairedCount,
    });
  }

  const heatmapCols = numericStats.slice(0, 8).map((s) => s.column);
  const validCells = Math.max(
    0,
    qualityAudit.totalCells - qualityAudit.missingCells - qualityAudit.invalidCellCount
  );
  const qualityAuditChartData = [
    { metric: "Valid Cells", count: validCells, fill: "#22D3EE" },
    { metric: "Missing Cells", count: qualityAudit.missingCells, fill: "#F59E0B" },
    { metric: "Dup. Rows", count: qualityAudit.duplicateRowCount, fill: "#38BDF8" },
    { metric: "Invalid Cells", count: qualityAudit.invalidCellCount, fill: "#FB7185" },
  ];

  const showSection = (target: Exclude<ChartViewFilter, "all">) =>
    viewFilter === "all" || viewFilter === target;

  return (
    <section aria-label="Advanced Analytics Visualization" className="space-y-6">
      {/* Interactive Filter & Explorer Control Bar */}
      <div className="rounded-2xl border border-cyan-500/30 bg-navy-900/85 p-5 shadow-[0_14px_40px_rgba(6,182,212,0.08)]">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <div className="flex items-center gap-2">
              <Filter className="h-4 w-4 text-cyan-400" />
              <h2 className="text-base font-semibold text-slate-100">
                Interactive Analytics Explorer
              </h2>
            </div>
            <p className="mt-0.5 text-xs text-slate-400">
              Explore distributions, outliers, regression trends, correlations, and quality on{" "}
              <span className="font-mono text-cyan-300">{dataset.name}</span>
            </p>
          </div>

          {/* Chart View Filters */}
          <div className="flex flex-wrap items-center gap-1.5">
            {(
              [
                ["all", "All Views"],
                ["distribution", "Stats & Distribution"],
                ["trends", "Anomalies & Trends"],
                ["correlations", "Heatmap"],
                ["quality", "Data Quality"],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setViewFilter(key)}
                className={cn(
                  "rounded-xl border px-3 py-1.5 text-xs font-medium transition-all",
                  viewFilter === key
                    ? "border-cyan-400/50 bg-cyan-500/15 text-cyan-200"
                    : "border-slate-800 bg-navy-950/80 text-slate-400 hover:border-slate-700 hover:text-slate-200"
                )}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {/* Numeric Column Selector + Chart Toggles */}
        {numericStats.length > 0 && (
          <div className="mt-4 flex flex-col gap-3 border-t border-slate-800/80 pt-4 md:flex-row md:items-center md:justify-between">
            <div className="flex flex-wrap items-center gap-2">
              <label
                htmlFor="dp-column-select"
                className="text-xs font-medium text-slate-400"
              >
                Numeric Column:
              </label>
              <select
                id="dp-column-select"
                value={activeStat?.column ?? ""}
                onChange={(e) => setSelectedColumn(e.target.value)}
                className="rounded-xl border border-slate-700 bg-navy-950 px-3 py-1.5 font-mono text-xs text-cyan-200 focus:border-cyan-400 focus:outline-none"
              >
                {numericStats.map((s) => (
                  <option key={s.column} value={s.column}>
                    {s.column} ({s.count.toLocaleString()} vals)
                  </option>
                ))}
              </select>

              <div className="hidden xl:flex flex-wrap gap-1.5">
                {numericStats.slice(0, 5).map((s) => (
                  <button
                    key={s.column}
                    type="button"
                    onClick={() => setSelectedColumn(s.column)}
                    className={cn(
                      "rounded-lg border px-2.5 py-1 font-mono text-[11px] transition-colors",
                      activeStat?.column === s.column
                        ? "border-cyan-400/50 bg-cyan-500/15 text-cyan-200"
                        : "border-slate-800 bg-navy-950 text-slate-400 hover:text-slate-200"
                    )}
                  >
                    {s.column}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setShowOutliers((prev) => !prev)}
                className={cn(
                  "rounded-xl border px-3 py-1.5 text-xs font-medium transition-colors",
                  showOutliers
                    ? "border-rose-500/45 bg-rose-500/12 text-rose-200"
                    : "border-slate-800 bg-navy-950 text-slate-400"
                )}
              >
                {showOutliers ? "Outliers Highlighted" : "Outliers Hidden"}
              </button>
              <button
                type="button"
                onClick={() => setShowTrendLine((prev) => !prev)}
                className={cn(
                  "rounded-xl border px-3 py-1.5 text-xs font-medium transition-colors",
                  showTrendLine
                    ? "border-sky-400/45 bg-sky-500/12 text-sky-200"
                    : "border-slate-800 bg-navy-950 text-slate-400"
                )}
              >
                {showTrendLine ? "Regression Line On" : "Regression Line Off"}
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Empty Numeric State */}
      {numericStats.length === 0 && (
        <div className="rounded-2xl border border-dashed border-slate-800 bg-navy-900/70 p-8 text-center">
          <Activity className="mx-auto h-7 w-7 text-slate-500" />
          <h3 className="mt-3 text-sm font-semibold text-slate-200">
            No Numeric Columns Detected
          </h3>
          <p className="mx-auto mt-1 max-w-md text-xs text-slate-400">
            Distribution histograms, outlier scatter overlays, regression trends, and correlation
            heatmaps require numeric columns. Review the Data Quality visualization below for
            completeness and consistency metrics.
          </p>
        </div>
      )}

      {/* 1 & 6. Statistics Dashboard + Dynamic Column Distribution */}
      {activeStat && showSection("distribution") && (
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-6">
            {[
              { label: "Mean", value: String(activeStat.mean), sub: `n = ${activeStat.count}` },
              { label: "Median", value: String(activeStat.median), sub: "50th percentile" },
              { label: "Std Dev", value: String(activeStat.stdDev), sub: "Sample σ" },
              {
                label: "Min / Max",
                value: `${activeStat.min} / ${activeStat.max}`,
                sub: `Range ${activeStat.range}`,
              },
              {
                label: "Q1 / Q3",
                value: `${activeStat.q1} / ${activeStat.q3}`,
                sub: `IQR ${activeStat.iqr}`,
              },
              {
                label: "Mode",
                value: activeStat.mode !== null ? String(activeStat.mode) : "Unique",
                sub: "Most frequent",
              },
            ].map((card) => (
              <div
                key={card.label}
                className="rounded-xl border border-slate-800/90 bg-navy-900/80 p-4 transition-colors hover:border-cyan-500/35"
              >
                <p className="text-[11px] font-medium text-slate-400 uppercase">{card.label}</p>
                <p className="mt-1 truncate font-mono text-base font-semibold text-slate-50">
                  {card.value}
                </p>
                <p className="mt-1 font-mono text-[11px] text-cyan-300/80">{card.sub}</p>
              </div>
            ))}
          </div>

          <article className="rounded-2xl border border-slate-800/90 bg-navy-900/80 p-5 sm:p-6">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h3 className="text-base font-semibold text-slate-100">
                  Dynamic Column Distribution —{" "}
                  <span className="font-mono text-cyan-300">{activeStat.column}</span>
                </h3>
                <p className="text-xs text-slate-400">
                  Frequency histogram across binned numeric intervals (Q1: {activeStat.q1} ·
                  Median: {activeStat.median} · Q3: {activeStat.q3})
                </p>
              </div>
              <span className="self-start rounded-full border border-slate-700 bg-navy-950 px-2.5 py-0.5 font-mono text-[11px] text-slate-300">
                {activeStat.distribution.length} bins
              </span>
            </div>

            <div className="mt-4 h-64 w-full min-w-0">
              {isClient ? (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={activeStat.distribution}
                    margin={{ top: 10, right: 12, left: -14, bottom: 0 }}
                  >
                    <CartesianGrid
                      stroke={CHART_THEME.gridStroke}
                      strokeDasharray="3 3"
                      vertical={false}
                    />
                    <XAxis
                      dataKey="range"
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
                      cursor={{ fill: "rgba(34, 211, 238, 0.08)" }}
                      contentStyle={{
                        backgroundColor: "#081021",
                        borderColor: "rgba(34, 211, 238, 0.35)",
                        borderRadius: "12px",
                        color: "#E2E8F0",
                        fontSize: "12px",
                      }}
                    />
                    <Bar dataKey="count" name="Row Count" fill="#06B6D4" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-full w-full rounded-xl bg-navy-950/60 animate-pulse" />
              )}
            </div>
          </article>
        </div>
      )}

      {/* 3 & 4. Anomaly Visualization & Trend Analysis */}
      {activeStat && showSection("trends") && (
        <article className="rounded-2xl border border-slate-800/90 bg-navy-900/80 p-5 sm:p-6">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <div className="flex items-center gap-2">
                <TrendingUp className="h-4 w-4 text-cyan-400" />
                <h3 className="text-base font-semibold text-slate-100">
                  Anomaly &amp; Regression Trend Explorer —{" "}
                  <span className="font-mono text-cyan-300">{activeStat.column}</span>
                </h3>
              </div>
              <p className="mt-0.5 text-xs text-slate-400">
                {activePattern
                  ? activePattern.explanation
                  : `OLS slope ${activeStat.slope}/row · IQR fences [${activeStat.lowerFence}, ${activeStat.upperFence}]`}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => setSequenceMode("regression")}
                className={cn(
                  "rounded-xl border px-3 py-1.5 text-xs font-medium transition-colors",
                  sequenceMode === "regression"
                    ? "border-cyan-400/50 bg-cyan-500/15 text-cyan-200"
                    : "border-slate-800 bg-navy-950 text-slate-400"
                )}
              >
                Regression &amp; Outliers
              </button>
              <button
                type="button"
                onClick={() => setSequenceMode("deltas")}
                className={cn(
                  "rounded-xl border px-3 py-1.5 text-xs font-medium transition-colors",
                  sequenceMode === "deltas"
                    ? "border-cyan-400/50 bg-cyan-500/15 text-cyan-200"
                    : "border-slate-800 bg-navy-950 text-slate-400"
                )}
              >
                Sequential Changes (Δ)
              </button>
            </div>
          </div>

          {activeOutlier && showOutliers && (
            <div className="mt-3 flex flex-wrap items-center gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2 text-xs text-rose-200">
              <AlertTriangle className="h-4 w-4 shrink-0 text-rose-400" />
              <span>
                Detected <strong>{activeOutlier.iqrOutlierCount}</strong> IQR outlier(s) and{" "}
                <strong>{activeOutlier.zScoreOutlierCount}</strong> Z-score outlier(s) outside
                fence [{activeOutlier.lowerFence}, {activeOutlier.upperFence}]. Red markers show
                flagged records on the chart.
              </span>
            </div>
          )}

          <div className="mt-4 h-72 w-full min-w-0">
            {isClient ? (
              sequenceMode === "regression" ? (
                <ResponsiveContainer width="100%" height="100%">
                  <ComposedChart
                    data={activeStat.series}
                    margin={{ top: 12, right: 16, left: -10, bottom: 0 }}
                  >
                    <CartesianGrid
                      stroke={CHART_THEME.gridStroke}
                      strokeDasharray="3 3"
                      vertical={false}
                    />
                    <XAxis
                      dataKey="rowIndex"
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
                      domain={["auto", "auto"]}
                    />
                    <Tooltip content={<SequenceTooltip />} />
                    {showOutliers && activeStat.iqr > 0 && (
                      <>
                        <ReferenceLine
                          y={activeStat.upperFence}
                          stroke="#FB7185"
                          strokeDasharray="4 4"
                          strokeOpacity={0.65}
                        />
                        <ReferenceLine
                          y={activeStat.lowerFence}
                          stroke="#FB7185"
                          strokeDasharray="4 4"
                          strokeOpacity={0.65}
                        />
                      </>
                    )}
                    {showTrendLine && (
                      <Line
                        type="linear"
                        dataKey="trendY"
                        name="Regression Trend"
                        stroke="#38BDF8"
                        strokeDasharray="6 4"
                        strokeWidth={2}
                        dot={false}
                        activeDot={false}
                      />
                    )}
                    <Line
                      type="monotone"
                      dataKey="value"
                      name={activeStat.column}
                      stroke="#22D3EE"
                      strokeWidth={2}
                      dot={(dotProps) =>
                        renderSequenceDot({
                          cx: dotProps.cx,
                          cy: dotProps.cy,
                          payload: dotProps.payload,
                          showOutliers,
                        })
                      }
                      activeDot={{ r: 5, fill: "#22D3EE" }}
                    />
                  </ComposedChart>
                </ResponsiveContainer>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={activeStat.series}
                    margin={{ top: 12, right: 16, left: -10, bottom: 0 }}
                  >
                    <CartesianGrid
                      stroke={CHART_THEME.gridStroke}
                      strokeDasharray="3 3"
                      vertical={false}
                    />
                    <XAxis
                      dataKey="rowIndex"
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
                    <ReferenceLine y={0} stroke="#475569" />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "#081021",
                        borderColor: "rgba(34, 211, 238, 0.35)",
                        borderRadius: "12px",
                        color: "#E2E8F0",
                        fontSize: "12px",
                      }}
                    />
                    <Bar dataKey="delta" name="Row-to-Row Δ" radius={[4, 4, 0, 0]}>
                      {activeStat.series.map((entry) => (
                        <Cell
                          key={`delta-${entry.rowIndex}`}
                          fill={entry.delta >= 0 ? "#22D3EE" : "#F59E0B"}
                        />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              )
            ) : (
              <div className="h-full w-full rounded-xl bg-navy-950/60 animate-pulse" />
            )}
          </div>
        </article>
      )}

      {/* 2 & 5. Correlation Heatmap + Data Quality Visualization */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* Correlation Heatmap */}
        {showSection("correlations") && (
          <article
            className={cn(
              "rounded-2xl border border-slate-800/90 bg-navy-900/80 p-5 sm:p-6",
              viewFilter === "correlations" ? "xl:col-span-12" : "xl:col-span-7"
            )}
          >
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-2">
                <Grid3X3 className="h-4 w-4 text-cyan-400" />
                <div>
                  <h3 className="text-base font-semibold text-slate-100">
                    Correlation Heatmap
                  </h3>
                  <p className="text-xs text-slate-400">
                    Pearson r matrix across numeric columns (click a cell to inspect)
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2 font-mono text-[10px]">
                <span className="rounded border border-rose-500/40 bg-rose-500/20 px-2 py-0.5 text-rose-200">
                  -1.0 Neg
                </span>
                <span className="rounded border border-slate-700 bg-navy-950 px-2 py-0.5 text-slate-400">
                  0.0
                </span>
                <span className="rounded border border-cyan-400/50 bg-cyan-500/30 px-2 py-0.5 text-cyan-100">
                  +1.0 Pos
                </span>
              </div>
            </div>

            {heatmapCols.length < 2 ? (
              <div className="mt-4 rounded-xl border border-dashed border-slate-800 bg-navy-950/60 p-8 text-center text-xs text-slate-400">
                At least 2 numeric columns with variance are required to render a correlation
                heatmap.
              </div>
            ) : (
              <>
                <div className="mt-4 overflow-x-auto">
                  <table className="w-full border-separate border-spacing-1.5 text-center font-mono text-[11px]">
                    <thead>
                      <tr>
                        <th className="p-1.5 text-left text-slate-500">Column</th>
                        {heatmapCols.map((col) => (
                          <th
                            key={`hdr-${col}`}
                            className="max-w-[92px] truncate p-1.5 font-medium text-slate-300"
                            title={col}
                          >
                            {col}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {heatmapCols.map((rowCol) => (
                        <tr key={`row-${rowCol}`}>
                          <td
                            className="max-w-[110px] truncate pr-2 text-left font-medium text-slate-300"
                            title={rowCol}
                          >
                            {rowCol}
                          </td>
                          {heatmapCols.map((colCol) => {
                            const isDiag = rowCol === colCol;
                            const pair = corrMap.get(`${rowCol}::${colCol}`);
                            const rVal = isDiag ? 1 : (pair?.r ?? 0);
                            const cellKey = `${rowCol}::${colCol}`;
                            return (
                              <td key={cellKey}>
                                <button
                                  type="button"
                                  onClick={() => setSelectedPairKey(cellKey)}
                                  title={`${rowCol} vs ${colCol}: r = ${rVal}`}
                                  className={cn(
                                    "w-full min-w-[54px] rounded-lg border py-2 font-semibold transition-transform hover:scale-105",
                                    getHeatmapCellStyle(rVal, isDiag),
                                    selectedPairKey === cellKey && "ring-2 ring-cyan-300"
                                  )}
                                >
                                  {rVal.toFixed(2)}
                                </button>
                              </td>
                            );
                          })}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {selectedPairKey && (
                  <div className="mt-3 rounded-xl border border-slate-800 bg-navy-950/80 px-3.5 py-2 font-mono text-xs text-slate-300">
                    {(() => {
                      const [a, b] = selectedPairKey.split("::");
                      if (a === b) return `${a} self-correlation: r = 1.00`;
                      const info = corrMap.get(selectedPairKey);
                      return info
                        ? `Selected pair: ${a} ↔ ${b} · Pearson r = ${info.r} (${info.pairedCount.toLocaleString()} paired rows)`
                        : `${a} ↔ ${b}: insufficient variance or paired records`;
                    })()}
                  </div>
                )}
              </>
            )}
          </article>
        )}

        {/* Interactive Data Quality Visualization */}
        {showSection("quality") && (
          <article
            className={cn(
              "rounded-2xl border border-slate-800/90 bg-navy-900/80 p-5 sm:p-6",
              viewFilter === "quality" ? "xl:col-span-12" : "xl:col-span-5"
            )}
          >
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-cyan-400" />
                <div>
                  <h3 className="text-base font-semibold text-slate-100">
                    Quality Breakdown
                  </h3>
                  <p className="text-xs text-slate-400">
                    Completeness, duplicates, invalid &amp; consistency view
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setQualityMode("audit")}
                  className={cn(
                    "rounded-lg border px-2.5 py-1 text-[11px] font-medium transition-colors",
                    qualityMode === "audit"
                      ? "border-cyan-400/50 bg-cyan-500/15 text-cyan-200"
                      : "border-slate-800 bg-navy-950 text-slate-400"
                  )}
                >
                  Audit Counts
                </button>
                <button
                  type="button"
                  onClick={() => setQualityMode("columns")}
                  className={cn(
                    "rounded-lg border px-2.5 py-1 text-[11px] font-medium transition-colors",
                    qualityMode === "columns"
                      ? "border-cyan-400/50 bg-cyan-500/15 text-cyan-200"
                      : "border-slate-800 bg-navy-950 text-slate-400"
                  )}
                >
                  Per Column %
                </button>
              </div>
            </div>

            <div className="mt-4 h-60 w-full min-w-0">
              {isClient ? (
                qualityMode === "audit" ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={qualityAuditChartData}
                      margin={{ top: 8, right: 12, left: -12, bottom: 0 }}
                    >
                      <CartesianGrid
                        stroke={CHART_THEME.gridStroke}
                        strokeDasharray="3 3"
                        vertical={false}
                      />
                      <XAxis
                        dataKey="metric"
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
                        cursor={{ fill: "rgba(34, 211, 238, 0.08)" }}
                        contentStyle={{
                          backgroundColor: "#081021",
                          borderColor: "rgba(34, 211, 238, 0.35)",
                          borderRadius: "12px",
                          color: "#E2E8F0",
                          fontSize: "12px",
                        }}
                      />
                      <Bar dataKey="count" name="Count" radius={[6, 6, 0, 0]}>
                        {qualityAuditChartData.map((item) => (
                          <Cell key={item.metric} fill={item.fill} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                ) : (
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={dataset.columnStats}
                      margin={{ top: 8, right: 12, left: -16, bottom: 0 }}
                    >
                      <CartesianGrid
                        stroke={CHART_THEME.gridStroke}
                        strokeDasharray="3 3"
                        vertical={false}
                      />
                      <XAxis
                        dataKey="column"
                        stroke={CHART_THEME.axisStroke}
                        tick={{ fill: "#94A3B8", fontSize: 10 }}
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
                        cursor={{ fill: "rgba(34, 211, 238, 0.08)" }}
                        contentStyle={{
                          backgroundColor: "#081021",
                          borderColor: "rgba(34, 211, 238, 0.35)",
                          borderRadius: "12px",
                          color: "#E2E8F0",
                          fontSize: "12px",
                        }}
                      />
                      <Bar
                        dataKey="completeness"
                        name="Completeness %"
                        fill="#22D3EE"
                        radius={[6, 6, 0, 0]}
                      />
                      <Bar
                        dataKey="uniqueness"
                        name="Uniqueness %"
                        fill="#818CF8"
                        radius={[6, 6, 0, 0]}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                )
              ) : (
                <div className="h-full w-full rounded-xl bg-navy-950/60 animate-pulse" />
              )}
            </div>

            <div className="mt-3 grid grid-cols-2 gap-2 text-xs">
              {dataset.qualityDimensions.map((dim) => (
                <div
                  key={dim.label}
                  className="rounded-lg border border-slate-800 bg-navy-950/75 px-3 py-2"
                >
                  <div className="flex items-center justify-between font-mono">
                    <span className="text-slate-400">{dim.label}</span>
                    <span className="font-semibold text-cyan-300">{dim.score}%</span>
                  </div>
                </div>
              ))}
            </div>
          </article>
        )}
      </div>
    </section>
  );
}
