import type {
  ColumnProfile,
  CorrelationPair,
  ExecutiveSummary,
  NumericColumnStats,
  OutlierSummary,
  PatternFinding,
  QualityAuditSummary,
  RecommendationItem,
  RecommendationReport,
  RecommendationSeverity,
} from "@/types/dataset";

interface BuildRecommendationInput {
  datasetName: string;
  rowCount: number;
  colCount: number;
  qualityScore: number;
  schema: ColumnProfile[];
  qualityAudit: QualityAuditSummary;
  numericStats: NumericColumnStats[];
  outliers: OutlierSummary[];
  correlations: CorrelationPair[];
  patterns: PatternFinding[];
}

const SEVERITY_WEIGHT: Record<RecommendationSeverity, number> = {
  critical: 45,
  high: 32,
  medium: 20,
  low: 10,
};

const IMPACT_WEIGHT: Record<"High" | "Medium" | "Low", number> = {
  High: 30,
  Medium: 18,
  Low: 8,
};

function computePriorityScore(
  severity: RecommendationSeverity,
  impact: "High" | "Medium" | "Low",
  confidence: number
): number {
  const confPart = Math.round((Math.min(100, Math.max(0, confidence)) / 100) * 25);
  return Math.min(100, SEVERITY_WEIGHT[severity] + IMPACT_WEIGHT[impact] + confPart);
}

export function buildRecommendationReport({
  datasetName,
  rowCount,
  colCount,
  qualityScore,
  schema,
  qualityAudit,
  numericStats,
  outliers,
  correlations,
  patterns,
}: BuildRecommendationInput): RecommendationReport {
  const items: Omit<RecommendationItem, "rank">[] = [];

  // 1. Missing Value Recommendations (per affected column)
  const missingCols = schema
    .filter((c) => c.nullCount > 0)
    .sort((a, b) => a.completeness - b.completeness);

  for (const col of missingCols.slice(0, 4)) {
    const missingPct = Number((100 - col.completeness).toFixed(1));
    const severity: RecommendationSeverity =
      missingPct >= 20 ? "critical" : missingPct >= 5 ? "high" : "medium";
    const impactLevel = missingPct >= 10 ? "High" : "Medium";
    const confidence = 100;
    const stat = numericStats.find((s) => s.column === col.name);

    items.push({
      id: `rec-missing-${col.name}`,
      priorityScore: computePriorityScore(severity, impactLevel, confidence),
      title: `Remediate ${missingPct}% Missing Values in "${col.name}"`,
      category: "Missing Data",
      severity,
      impactLevel,
      confidence,
      target: col.name,
      summary: `"${col.name}" has ${col.nullCount.toLocaleString()} empty cells out of ${rowCount.toLocaleString()} rows (${col.completeness}% complete).`,
      businessImpact:
        missingPct >= 15
          ? "High null rates distort downstream aggregations, silently drop records during joins or modeling, and bias cohort comparisons."
          : "Even moderate gaps in key fields can skew averages, cause unexpected nulls in exports, and weaken segmentation accuracy.",
      actionSteps: [
        `Filter or isolate the ${col.nullCount.toLocaleString()} rows where "${col.name}" is empty to verify whether nulls come from a specific source batch.`,
        stat
          ? `For numeric modeling, impute missing "${col.name}" cells with median (${stat.median}) rather than mean (${stat.mean}) to preserve robustness against skew.`
          : `For categorical or text reporting, assign an explicit placeholder (e.g., "Unknown") or exclude incomplete rows during KPI rollups.`,
        "Add an upstream non-null validation check before ingesting future CSV exports.",
      ],
      supportingMetrics: [
        { label: "Missing Cells", value: col.nullCount.toLocaleString() },
        { label: "Completeness", value: `${col.completeness}%` },
        { label: "Inferred Type", value: col.inferredType },
      ],
      evidence: `Column "${col.name}" recorded ${col.nullCount.toLocaleString()} null cells across ${rowCount.toLocaleString()} rows.`,
    });
  }

  // 2. Duplicate Rows & Duplicate Columns
  if (qualityAudit.duplicateRowCount > 0) {
    const severity: RecommendationSeverity =
      qualityAudit.duplicateRowPct >= 5 ? "critical" : qualityAudit.duplicateRowPct >= 1 ? "high" : "medium";
    const impactLevel = qualityAudit.duplicateRowPct >= 3 ? "High" : "Medium";
    const confidence = 100;

    items.push({
      id: "rec-duplicate-rows",
      priorityScore: computePriorityScore(severity, impactLevel, confidence),
      title: `Deduplicate ${qualityAudit.duplicateRowCount.toLocaleString()} Exact Repeated Row(s)`,
      category: "Duplicates",
      severity,
      impactLevel,
      confidence,
      target: "Dataset Rows",
      summary: `${qualityAudit.duplicateRowPct}% of records (${qualityAudit.duplicateRowCount.toLocaleString()} rows) share an identical full-row signature.`,
      businessImpact:
        "Duplicate rows double-count revenue, event volume, and user counts, producing inflated KPIs and overconfident trend/correlation signals.",
      actionSteps: [
        "Inspect the unique key or timestamp column to confirm whether repeated rows represent true duplicate exports or valid recurring events.",
        "Create a deduplicated working copy keeping the first or latest record per primary key before computing final totals.",
        "Do not overwrite the raw source file; retain it as an audit trail.",
      ],
      supportingMetrics: [
        { label: "Duplicate Rows", value: qualityAudit.duplicateRowCount.toLocaleString() },
        { label: "Share of Dataset", value: `${qualityAudit.duplicateRowPct}%` },
        { label: "Total Rows", value: rowCount.toLocaleString() },
      ],
      evidence: `Full-row normalized signature matching found ${qualityAudit.duplicateRowCount.toLocaleString()} repeated row(s).`,
    });
  }

  for (const dupCol of qualityAudit.duplicateColumnPairs.slice(0, 2)) {
    const severity: RecommendationSeverity = "medium";
    const impactLevel = "Medium";
    const confidence = 98;
    items.push({
      id: `rec-dupcol-${dupCol.colA}-${dupCol.colB}`,
      priorityScore: computePriorityScore(severity, impactLevel, confidence),
      title: `Consolidate Redundant Columns "${dupCol.colA}" and "${dupCol.colB}"`,
      category: "Duplicates",
      severity,
      impactLevel,
      confidence,
      target: `${dupCol.colA} ↔ ${dupCol.colB}`,
      summary: `${dupCol.reason} detected between "${dupCol.colA}" and "${dupCol.colB}".`,
      businessImpact:
        "Redundant columns add schema clutter, double-weight identical signals in predictive models, and cause multicollinearity.",
      actionSteps: [
        `Verify whether "${dupCol.colA}" and "${dupCol.colB}" serve distinct downstream consumers.`,
        `Retain the canonical column name and exclude the duplicate column in downstream transformations.`,
      ],
      supportingMetrics: [
        { label: "Column Pair", value: `${dupCol.colA} / ${dupCol.colB}` },
        { label: "Detection Basis", value: dupCol.reason },
      ],
      evidence: `${dupCol.reason} across ${rowCount.toLocaleString()} rows.`,
    });
  }

  // 3. Inconsistent Formats & Invalid Entries
  for (const issue of qualityAudit.inconsistentIssues.slice(0, 3)) {
    const severity: RecommendationSeverity =
      issue.issueType === "invalid-entries" ? "high" : "medium";
    const impactLevel = issue.count >= rowCount * 0.05 ? "High" : "Medium";
    const confidence = 96;

    items.push({
      id: `rec-consistency-${issue.column}-${issue.issueType}`,
      priorityScore: computePriorityScore(severity, impactLevel, confidence),
      title: `Standardize ${issue.issueType === "casing-variants" ? "Casing" : issue.issueType === "invalid-entries" ? "Invalid Values" : "Mixed Types"} in "${issue.column}"`,
      category: "Consistency",
      severity,
      impactLevel,
      confidence,
      target: issue.column,
      summary: issue.detail,
      businessImpact:
        issue.issueType === "casing-variants"
          ? "Inconsistent casing splits identical categories into separate groups during aggregation (e.g., inflating unique category counts and undercounting totals)."
          : "Invalid or mixed-type entries break numeric casts, corrupt date sorting, and silently drop rows in strict pipelines.",
      actionSteps: [
        `Audit sample affected values in "${issue.column}": ${issue.examples.join(", ")}.`,
        issue.issueType === "casing-variants"
          ? `Apply a deterministic normalization rule (trim whitespace + standardize to Title Case or lowercase) in your transform step.`
          : `Coerce valid formatted values or quarantine malformed cells (${issue.examples.join(", ")}) for manual review.`,
        "Re-run DataPulse profiling after cleaning to verify consistency reaches 100%.",
      ],
      supportingMetrics: [
        { label: "Affected Values", value: issue.count.toLocaleString() },
        { label: "Issue Type", value: issue.issueType },
        { label: "Examples", value: issue.examples.slice(0, 2).join(", ") },
      ],
      evidence: issue.detail,
    });
  }

  if (qualityAudit.raggedRowCount > 0) {
    items.push({
      id: "rec-ragged-rows",
      priorityScore: computePriorityScore("high", "High", 100),
      title: `Fix ${qualityAudit.raggedRowCount} Row(s) with Mismatched Column Width`,
      category: "Consistency",
      severity: "high",
      impactLevel: "High",
      confidence: 100,
      target: "CSV Row Structure",
      summary: `${qualityAudit.raggedRowCount} row(s) had fewer or more cells than the ${colCount}-column header.`,
      businessImpact:
        "Unescaped delimiters or trailing commas shift values into wrong columns, corrupting downstream metrics and schema types.",
      actionSteps: [
        "Inspect the mismatched rows for unquoted commas or embedded line breaks in text fields.",
        "Re-export the CSV with RFC-4180 double-quote escaping enabled.",
      ],
      supportingMetrics: [
        { label: "Mismatched Rows", value: qualityAudit.raggedRowCount.toLocaleString() },
        { label: "Expected Columns", value: String(colCount) },
      ],
      evidence: `${qualityAudit.raggedRowCount} row(s) differed from header length (${colCount}).`,
    });
  }

  // 4. Outliers (IQR & Z-Score)
  for (const out of outliers.slice(0, 3)) {
    const stat = numericStats.find((s) => s.column === out.column);
    const affected = Math.max(out.iqrOutlierCount, out.zScoreOutlierCount);
    const severity: RecommendationSeverity =
      out.severity === "critical" ? "high" : "medium";
    const impactLevel = affected >= Math.max(3, rowCount * 0.02) ? "High" : "Medium";
    const confidence = 94;

    items.push({
      id: `rec-outlier-${out.column}`,
      priorityScore: computePriorityScore(severity, impactLevel, confidence),
      title: `Investigate ${affected} Statistical Outlier(s) in "${out.column}"`,
      category: "Outliers",
      severity,
      impactLevel,
      confidence,
      target: out.column,
      summary: `Detected ${out.iqrOutlierCount} IQR outlier(s) outside [${out.lowerFence}, ${out.upperFence}] and ${out.zScoreOutlierCount} Z-score extreme(s).`,
      businessImpact:
        "Unchecked outliers pull arithmetic means and standard deviations away from typical behavior, triggering false forecasts or hiding true operational baselines.",
      actionSteps: [
        `Inspect the extreme values (${out.sampleValues.join(", ")}) in the Stage 5 Outlier Plot to distinguish genuine high-impact events from data entry errors.`,
        `Use median (${stat?.median ?? "N/A"}) and IQR (${stat?.iqr ?? "N/A"}) instead of mean when reporting typical performance.`,
        `If training linear/regression models, test capping/winsorizing "${out.column}" at [${out.lowerFence}, ${out.upperFence}] on a derived copy.`,
      ],
      supportingMetrics: [
        { label: "IQR Outliers", value: String(out.iqrOutlierCount) },
        { label: "Z-Score Outliers", value: String(out.zScoreOutlierCount) },
        { label: "IQR Fences", value: `[${out.lowerFence}, ${out.upperFence}]` },
      ],
      evidence: `Sample outliers: ${out.sampleValues.join(", ")} (Mean=${stat?.mean ?? "N/A"}, StdDev=${stat?.stdDev ?? "N/A"}).`,
    });
  }

  // 5. Unusual Trends & Step Shifts
  for (const pat of patterns.filter((p) => p.trend !== "stable" || p.unusualStepChanges > 0).slice(0, 2)) {
    const severity: RecommendationSeverity =
      pat.unusualStepChanges >= 3 ? "high" : "medium";
    const impactLevel = pat.rSquared >= 0.5 || pat.unusualStepChanges >= 2 ? "High" : "Medium";
    const confidence = Math.min(97, Math.max(68, Math.round(pat.rSquared * 100)));

    items.push({
      id: `rec-trend-${pat.column}`,
      priorityScore: computePriorityScore(severity, impactLevel, confidence),
      title:
        pat.trend !== "stable"
          ? `Validate ${pat.trend === "increasing" ? "Upward" : "Downward"} Trend in "${pat.column}"`
          : `Audit ${pat.unusualStepChanges} Abrupt Step Shift(s) in "${pat.column}"`,
      category: "Trends",
      severity,
      impactLevel,
      confidence,
      target: pat.column,
      summary: pat.explanation,
      businessImpact:
        pat.unusualStepChanges > 0
          ? "Sudden step jumps often indicate regime changes, unit-scale changes, or operational incidents that break stationary assumptions."
          : "Sustained directional drift affects capacity planning, SLA thresholds, and rolling baseline projections if left unmonitored.",
      actionSteps: [
        `Open "${pat.column}" in the Stage 5 Anomaly & Regression Trend Explorer and switch to Sequential Changes (Δ) to pinpoint exact transition rows.`,
        "Verify whether sequence order reflects chronological order or requires sorting by a timestamp column before forecasting.",
        "Set rolling threshold alerts around the regression slope to monitor whether the trend continues in future batches.",
      ],
      supportingMetrics: [
        { label: "Trend Direction", value: pat.trend },
        { label: "Slope / Row", value: `${pat.slopePerRow >= 0 ? "+" : ""}${pat.slopePerRow}` },
        { label: "Fit R²", value: String(pat.rSquared) },
      ],
      evidence: pat.explanation,
    });
  }

  // 6. Strong & Moderate Correlations
  for (const corr of correlations.filter((c) => Math.abs(c.pearsonR) >= 0.55).slice(0, 2)) {
    const absR = Math.abs(corr.pearsonR);
    const severity: RecommendationSeverity = absR >= 0.85 ? "medium" : "low";
    const impactLevel = absR >= 0.7 ? "High" : "Medium";
    const confidence = Math.min(98, Math.round(70 + absR * 28));

    items.push({
      id: `rec-corr-${corr.columnA}-${corr.columnB}`,
      priorityScore: computePriorityScore(severity, impactLevel, confidence),
      title: `Leverage ${corr.strength} ${corr.direction} Link: "${corr.columnA}" ↔ "${corr.columnB}"`,
      category: "Correlations",
      severity,
      impactLevel,
      confidence,
      target: `${corr.columnA} ↔ ${corr.columnB}`,
      summary: `Pearson correlation r = ${corr.pearsonR} across ${corr.pairedCount.toLocaleString()} paired records.`,
      businessImpact:
        absR >= 0.9
          ? "Near-collinear features (|r| >= 0.9) inflate variance in linear regression models and can mask true feature importance."
          : "Strong empirical coupling highlights a potential leading indicator or operational lever worth validating for causal impact.",
      actionSteps: [
        `Inspect "${corr.columnA}" and "${corr.columnB}" in the Correlation Heatmap to verify whether the relationship is expected domain behavior or collinearity.`,
        absR >= 0.9
          ? `If building regression models, consider keeping only one of "${corr.columnA}" or "${corr.columnB}" to avoid multicollinearity.`
          : `Test whether changes in "${corr.columnA}" precede changes in "${corr.columnB}" as a predictive feature.`,
      ],
      supportingMetrics: [
        { label: "Pearson r", value: String(corr.pearsonR) },
        { label: "Strength", value: `${corr.strength} ${corr.direction}` },
        { label: "Paired Rows", value: corr.pairedCount.toLocaleString() },
      ],
      evidence: `Pearson r = ${corr.pearsonR} computed over ${corr.pairedCount.toLocaleString()} paired observations.`,
    });
  }

  // Fallback governance recommendation if dataset passed every check with 0 issues
  if (items.length === 0) {
    items.push({
      id: "rec-governance-ready",
      priorityScore: computePriorityScore("low", "Low", 98),
      title: "Dataset Passed All Deterministic Hygiene & Outlier Gates",
      category: "Governance",
      severity: "low",
      impactLevel: "Low",
      confidence: 98,
      target: datasetName,
      summary: `${datasetName} achieved ${qualityScore}% composite quality across ${rowCount.toLocaleString()} rows and ${colCount} columns with zero missing, duplicate, or outlier alerts.`,
      businessImpact:
        "High baseline quality minimizes rework and makes this dataset safe for immediate reporting, segmentation, and downstream prediction.",
      actionSteps: [
        "Snapshot this schema profile as your baseline contract for future CSV uploads.",
        "Proceed to feature exploration or decision reporting using the Stage 5 interactive charts.",
      ],
      supportingMetrics: [
        { label: "Quality Score", value: `${qualityScore}%` },
        { label: "Completeness", value: `${qualityAudit.overallCompleteness}%` },
        { label: "Duplicates", value: "0" },
      ],
      evidence: `All ${qualityAudit.totalCells.toLocaleString()} cells verified with 0 anomalies.`,
    });
  }

  // Rank deterministically by priorityScore descending
  const ranked: RecommendationItem[] = items
    .sort((a, b) => b.priorityScore - a.priorityScore)
    .map((item, idx) => ({
      ...item,
      rank: idx + 1,
    }));

  // Build Executive Summary suitable for live hackathon demo
  const criticalOrHigh = ranked.filter(
    (r) => r.severity === "critical" || r.severity === "high"
  );
  const healthGrade: ExecutiveSummary["healthGrade"] =
    qualityScore >= 92 && criticalOrHigh.length === 0
      ? "Production-Ready"
      : qualityScore >= 78 && ranked.every((r) => r.severity !== "critical")
        ? "Review Recommended"
        : "Remediation Required";

  const majorRisks: string[] = [];
  for (const r of criticalOrHigh.slice(0, 3)) {
    majorRisks.push(`${r.title} (${r.evidence})`);
  }
  if (majorRisks.length === 0 && ranked.length > 0 && ranked[0].category !== "Governance") {
    majorRisks.push(`${ranked[0].title} (${ranked[0].evidence})`);
  }

  const positiveFindings: string[] = [];
  if (qualityAudit.overallCompleteness === 100) {
    positiveFindings.push(
      `100% cell completeness across all ${qualityAudit.totalCells.toLocaleString()} parsed cells.`
    );
  } else {
    const cleanCols = schema.filter((c) => c.nullCount === 0).length;
    if (cleanCols > 0) {
      positiveFindings.push(
        `${cleanCols} of ${colCount} column(s) have 100% non-null completeness.`
      );
    }
  }
  if (qualityAudit.duplicateRowCount === 0) {
    positiveFindings.push(
      `Zero exact duplicate rows detected across ${rowCount.toLocaleString()} records.`
    );
  }
  if (qualityAudit.duplicateColumnPairs.length === 0) {
    positiveFindings.push(`All ${colCount} column headers and value vectors are distinct.`);
  }
  if (correlations.some((c) => Math.abs(c.pearsonR) >= 0.6)) {
    const topCorr = correlations[0];
    positiveFindings.push(
      `Strong analytical signal between "${topCorr.columnA}" and "${topCorr.columnB}" (r = ${topCorr.pearsonR}).`
    );
  }
  if (positiveFindings.length === 0) {
    positiveFindings.push(
      `Successfully profiled ${rowCount.toLocaleString()} rows × ${colCount} columns locally in-browser.`
    );
  }

  const recommendedPriorities = ranked
    .slice(0, 3)
    .map((r) => `[P${r.rank} · ${r.severity.toUpperCase()}] ${r.title}`);

  const headline =
    healthGrade === "Production-Ready"
      ? `${datasetName} is ${qualityScore}% quality-verified and ready for decision workflows.`
      : healthGrade === "Review Recommended"
        ? `${datasetName} scored ${qualityScore}% with ${criticalOrHigh.length || ranked.length} targeted improvement area(s).`
        : `${datasetName} scored ${qualityScore}% — immediate cleanup advised before modeling.`;

  const demoNarrative = `DataPulse analyzed ${rowCount.toLocaleString()} records across ${colCount} columns (${numericStats.length} numeric) entirely in-browser. Composite data quality stands at ${qualityScore}% (${healthGrade}), with ${qualityAudit.overallCompleteness}% cell completeness, ${qualityAudit.duplicateRowCount.toLocaleString()} duplicate row(s), and ${outliers.length} column(s) exhibiting statistical outliers. ${ranked.length} prioritized recommendation(s) were generated deterministically with full metric traceability.`;

  return {
    recommendations: ranked,
    executiveSummary: {
      datasetName,
      healthGrade,
      qualityScore,
      headline,
      demoNarrative,
      majorRisks:
        majorRisks.length > 0
          ? majorRisks
          : ["No critical or high-severity data quality risks detected."],
      positiveFindings: positiveFindings.slice(0, 4),
      recommendedPriorities,
    },
  };
}
