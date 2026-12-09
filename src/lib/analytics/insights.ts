import type {
  AnomalySignal,
  CleaningSuggestion,
  ColumnProfile,
  CorrelationPair,
  InsightItem,
  NumericColumnStats,
  OutlierSummary,
  PatternFinding,
  QualityAuditSummary,
} from "@/types/dataset";

interface BuildInsightsInput {
  rowCount: number;
  schema: ColumnProfile[];
  qualityAudit: QualityAuditSummary;
  numericStats: NumericColumnStats[];
  outliers: OutlierSummary[];
  correlations: CorrelationPair[];
  patterns: PatternFinding[];
}

export function generateInsightsAndSuggestions({
  rowCount,
  schema,
  qualityAudit,
  numericStats,
  outliers,
  correlations,
  patterns,
}: BuildInsightsInput): {
  insights: InsightItem[];
  anomalies: AnomalySignal[];
  cleaningSuggestions: CleaningSuggestion[];
} {
  const insights: InsightItem[] = [];
  const anomalies: AnomalySignal[] = [];
  const cleaningSuggestions: CleaningSuggestion[] = [];

  // 1. Quality / Completeness findings
  const lowCompleteCols = schema
    .filter((c) => c.nullCount > 0)
    .sort((a, b) => a.completeness - b.completeness);

  if (lowCompleteCols.length > 0) {
    const worst = lowCompleteCols[0];
    const missingPct = Number((100 - worst.completeness).toFixed(1));
    insights.push({
      id: `ins-missing-${worst.name}`,
      title: `Missing Data Concentrated in "${worst.name}"`,
      summary: `Column "${worst.name}" is missing ${worst.nullCount.toLocaleString()} of ${rowCount.toLocaleString()} entries (${missingPct}% null), reducing overall dataset completeness to ${qualityAudit.overallCompleteness}%.`,
      category: "Hygiene",
      confidence: 100,
      impact: missingPct >= 15 ? "High" : "Medium",
      severity: missingPct >= 20 ? "critical" : "warning",
      evidence: `Column "${worst.name}" completeness = ${worst.completeness}% (${worst.nullCount} nulls).`,
    });

    for (const col of lowCompleteCols.slice(0, 3)) {
      const colMissingPct = Number((100 - col.completeness).toFixed(1));
      const isNumeric = col.inferredType === "numeric";
      const stat = numericStats.find((s) => s.column === col.name);
      cleaningSuggestions.push({
        id: `clean-missing-${col.name}`,
        target: col.name,
        issue: `${col.nullCount.toLocaleString()} missing values (${colMissingPct}%)`,
        recommendation:
          colMissingPct > 40
            ? `Consider excluding "${col.name}" from predictive modeling or isolating records with valid values.`
            : isNumeric && stat
              ? `Impute missing values in "${col.name}" using median (${stat.median}) to stay robust against skew, or drop incomplete rows.`
              : `Fill missing "${col.name}" cells with an explicit "Unknown" category or filter incomplete rows prior to grouping.`,
        impact: colMissingPct >= 15 ? "High" : "Medium",
        affectedCount: col.nullCount,
        evidence: `Completeness ${col.completeness}% across ${rowCount.toLocaleString()} rows.`,
      });

      if (colMissingPct >= 5) {
        anomalies.push({
          id: `ano-missing-${col.name}`,
          title: `Missing Values in "${col.name}"`,
          column: col.name,
          severity: colMissingPct >= 20 ? "critical" : "warning",
          delta: `${colMissingPct}% missing (${col.nullCount.toLocaleString()} cells)`,
          rule: "Completeness < 95%",
          detectedAt: `${rowCount.toLocaleString()} rows scanned`,
          evidence: `Column "${col.name}" has ${col.nullCount} empty entries.`,
        });
      }
    }
  } else {
    insights.push({
      id: "ins-completeness-100",
      title: "100% Cell Completeness Across All Columns",
      summary: `Every cell across ${schema.length} column(s) and ${rowCount.toLocaleString()} row(s) is populated with zero missing entries.`,
      category: "Hygiene",
      confidence: 100,
      impact: "Medium",
      severity: "info",
      evidence: `0 missing cells out of ${qualityAudit.totalCells.toLocaleString()} total cells.`,
    });
  }

  // 2. Duplicate rows & duplicate columns
  if (qualityAudit.duplicateRowCount > 0) {
    insights.push({
      id: "ins-dup-rows",
      title: `${qualityAudit.duplicateRowCount.toLocaleString()} Duplicate Row(s) Detected`,
      summary: `${qualityAudit.duplicateRowPct}% of rows share an identical full-row signature, which can skew aggregate sums and frequency distributions.`,
      category: "Hygiene",
      confidence: 100,
      impact: qualityAudit.duplicateRowPct >= 5 ? "High" : "Medium",
      severity: qualityAudit.duplicateRowPct >= 5 ? "critical" : "warning",
      evidence: `${qualityAudit.duplicateRowCount} exact duplicate rows across ${rowCount.toLocaleString()} rows.`,
    });

    anomalies.push({
      id: "ano-dup-rows",
      title: "Exact Duplicate Rows Found",
      column: "all_columns",
      severity: qualityAudit.duplicateRowPct >= 5 ? "critical" : "warning",
      delta: `${qualityAudit.duplicateRowCount.toLocaleString()} rows (${qualityAudit.duplicateRowPct}%)`,
      rule: "Full-Row Signature Uniqueness",
      detectedAt: "Dataset-wide scan",
      evidence: `Duplicate row count = ${qualityAudit.duplicateRowCount}.`,
    });

    cleaningSuggestions.push({
      id: "clean-dup-rows",
      target: "Dataset Rows",
      issue: `${qualityAudit.duplicateRowCount.toLocaleString()} exact duplicate row(s) (${qualityAudit.duplicateRowPct}%)`,
      recommendation:
        "Review primary keys or timestamps and deduplicate repeated records before running totals or model training.",
      impact: qualityAudit.duplicateRowPct >= 5 ? "High" : "Medium",
      affectedCount: qualityAudit.duplicateRowCount,
      evidence: `Detected via normalized full-row hashing across ${rowCount.toLocaleString()} rows.`,
    });
  }

  for (const dupCol of qualityAudit.duplicateColumnPairs) {
    cleaningSuggestions.push({
      id: `clean-dupcol-${dupCol.colA}-${dupCol.colB}`,
      target: `${dupCol.colA} ↔ ${dupCol.colB}`,
      issue: dupCol.reason,
      recommendation: `Inspect "${dupCol.colA}" and "${dupCol.colB}" and drop the redundant column to avoid multicollinearity.`,
      impact: "Medium",
      affectedCount: rowCount,
      evidence: `${dupCol.reason} between "${dupCol.colA}" and "${dupCol.colB}".`,
    });
  }

  // 3. Inconsistent & invalid entries
  for (const issue of qualityAudit.inconsistentIssues) {
    anomalies.push({
      id: `ano-inc-${issue.column}-${issue.issueType}`,
      title: `Data Consistency Alert in "${issue.column}"`,
      column: issue.column,
      severity: issue.issueType === "invalid-entries" ? "warning" : "watch",
      delta: `${issue.count} affected value(s)`,
      rule: `Consistency Check (${issue.issueType})`,
      detectedAt: `Examples: ${issue.examples.join(", ")}`,
      evidence: issue.detail,
    });

    cleaningSuggestions.push({
      id: `clean-inc-${issue.column}-${issue.issueType}`,
      target: issue.column,
      issue: issue.detail,
      recommendation:
        issue.issueType === "casing-variants"
          ? `Normalize "${issue.column}" to consistent casing (e.g., Title Case or lowercase) before grouping.`
          : issue.issueType === "invalid-entries"
            ? `Validate or coerce malformed entries in "${issue.column}" (e.g., ${issue.examples.join(", ")}) to null or expected format.`
            : `Separate numeric and text tokens in "${issue.column}" or standardize into a single type.`,
      impact: "Medium",
      affectedCount: issue.count,
      evidence: issue.detail,
    });
  }

  // 4. Numeric outlier insights (IQR & Z-score)
  for (const out of outliers) {
    const stat = numericStats.find((s) => s.column === out.column);
    insights.push({
      id: `ins-outlier-${out.column}`,
      title: `Outliers Detected in "${out.column}"`,
      summary: `Found ${out.iqrOutlierCount} IQR outlier(s) outside [${out.lowerFence}, ${out.upperFence}] and ${out.zScoreOutlierCount} Z-score outlier(s)${stat ? ` (mean ${stat.mean}, stdDev ${stat.stdDev})` : ""}. Sample extreme(s): ${out.sampleValues.join(", ")}.`,
      category: "Outlier",
      confidence: 95,
      impact: out.severity === "critical" ? "High" : "Medium",
      severity: out.severity === "watch" ? "info" : out.severity,
      evidence: `Column "${out.column}": IQR fences [${out.lowerFence}, ${out.upperFence}], Z-outliers=${out.zScoreOutlierCount}.`,
    });

    anomalies.push({
      id: `ano-outlier-${out.column}`,
      title: `Numeric Outliers in "${out.column}"`,
      column: out.column,
      severity: out.severity,
      delta: `${out.iqrOutlierCount} IQR · ${out.zScoreOutlierCount} Z-score`,
      rule: `IQR [Q1-1.5·IQR, Q3+1.5·IQR] & |Z| > ${stat && stat.count >= 30 ? "3.0" : "2.5"}`,
      detectedAt: `Samples: ${out.sampleValues.join(", ")}`,
      evidence: `Values fall outside [${out.lowerFence}, ${out.upperFence}].`,
    });

    cleaningSuggestions.push({
      id: `clean-outlier-${out.column}`,
      target: out.column,
      issue: `${Math.max(out.iqrOutlierCount, out.zScoreOutlierCount)} statistical outlier(s)`,
      recommendation: `Inspect extreme values (${out.sampleValues.join(", ")}) in "${out.column}" to verify whether they are valid peaks or entry errors; consider capping/winsorizing at [${out.lowerFence}, ${out.upperFence}] for linear models.`,
      impact: out.severity === "critical" ? "High" : "Medium",
      affectedCount: Math.max(out.iqrOutlierCount, out.zScoreOutlierCount),
      evidence: `IQR bounds [${out.lowerFence}, ${out.upperFence}] on ${stat?.count ?? rowCount} numeric values.`,
    });
  }

  // 5. Correlation findings
  const significantCorrs = correlations.filter((c) => Math.abs(c.pearsonR) >= 0.45);
  for (const corr of significantCorrs.slice(0, 3)) {
    insights.push({
      id: `ins-corr-${corr.columnA}-${corr.columnB}`,
      title: `${corr.strength} ${corr.direction} Correlation: "${corr.columnA}" & "${corr.columnB}"`,
      summary: `Pearson r = ${corr.pearsonR} across ${corr.pairedCount.toLocaleString()} paired records, indicating "${corr.columnA}" and "${corr.columnB}" move ${corr.direction === "Positive" ? "together" : "in opposite directions"}.`,
      category: "Correlation",
      confidence: Math.min(99, Math.round(70 + Math.abs(corr.pearsonR) * 28)),
      impact: Math.abs(corr.pearsonR) >= 0.7 ? "High" : "Medium",
      severity: "info",
      evidence: `Pearson r = ${corr.pearsonR} (n = ${corr.pairedCount}) between "${corr.columnA}" and "${corr.columnB}".`,
    });
  }

  // 6. Pattern & trend findings
  const activeTrends = patterns.filter(
    (p) => p.trend !== "stable" || p.unusualStepChanges > 0
  );
  for (const pat of activeTrends.slice(0, 3)) {
    insights.push({
      id: `ins-pattern-${pat.column}`,
      title:
        pat.trend !== "stable"
          ? `${pat.trend === "increasing" ? "Increasing" : "Decreasing"} Trend in "${pat.column}"`
          : `Step-Change Volatility in "${pat.column}"`,
      summary: pat.explanation,
      category: pat.trend !== "stable" ? "Trend" : "Pattern",
      confidence: Math.min(98, Math.max(65, Math.round(pat.rSquared * 100))),
      impact: pat.rSquared >= 0.5 || pat.unusualStepChanges >= 2 ? "High" : "Medium",
      severity: pat.unusualStepChanges >= 3 ? "warning" : "info",
      evidence: `Column "${pat.column}": slope=${pat.slopePerRow}/row, R²=${pat.rSquared}, stepShifts=${pat.unusualStepChanges}.`,
    });

    if (pat.unusualStepChanges > 0) {
      anomalies.push({
        id: `ano-step-${pat.column}`,
        title: `Abrupt Step Shifts in "${pat.column}"`,
        column: pat.column,
        severity: "watch",
        delta: `${pat.unusualStepChanges} spike(s), max Δ ${pat.maxStepDelta}`,
        rule: "Row-to-Row Delta > 3.5× Median Step",
        detectedAt: "Sequence Pattern Scan",
        evidence: pat.explanation,
      });
    }
  }

  // Fallback informational insight if dataset is tiny / purely non-numeric and clean
  if (insights.length === 0) {
    insights.push({
      id: "ins-schema-overview",
      title: `Profiled ${schema.length} Column(s) Across ${rowCount.toLocaleString()} Row(s)`,
      summary:
        numericStats.length === 0
          ? "No numeric columns were detected; structural completeness and categorical consistency checks passed cleanly."
          : "All numeric and categorical columns passed baseline statistical, outlier, and consistency checks.",
      category: "Hygiene",
      confidence: 95,
      impact: "Low",
      severity: "info",
      evidence: `${schema.length} columns, ${numericStats.length} numeric columns analyzed.`,
    });
  }

  if (anomalies.length === 0) {
    anomalies.push({
      id: "ano-none",
      title: "No Statistical Outliers or Hygiene Alerts",
      column: "all_columns",
      severity: "watch",
      delta: "Within IQR, Z-score & completeness thresholds",
      rule: "All Deterministic Rules Passed",
      detectedAt: `${rowCount.toLocaleString()} rows scanned`,
      evidence: "Zero missing, duplicate, or outlier thresholds breached.",
    });
  }

  return { insights, anomalies, cleaningSuggestions };
}
