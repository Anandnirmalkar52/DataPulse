import type {
  AnomalySignal,
  ColumnProfile,
  DatasetIntelligenceReport,
  DatasetStatus,
  InsightItem,
  QualityDimension,
} from "@/types/dataset";
import { analyzeDataQuality } from "./quality";
import { analyzeNumericColumns } from "./statistics";
import { detectNumericAnomalies } from "./anomalies";
import { computeNumericCorrelations } from "./correlations";
import { detectNumericPatterns } from "./patterns";
import { generateInsightsAndSuggestions } from "./insights";
import { buildRecommendationReport } from "./recommendations";

export interface AnalyzedDatasetResult {
  qualityScore: number;
  status: DatasetStatus;
  qualityDimensions: QualityDimension[];
  insights: InsightItem[];
  anomalies: AnomalySignal[];
  intelligence: DatasetIntelligenceReport;
}

export function analyzeDataset(
  headers: string[],
  rows: string[][],
  schema: ColumnProfile[],
  raggedRowCount: number,
  datasetName = "uploaded_dataset.csv"
): AnalyzedDatasetResult {
  const rowCount = rows.length;
  const colCount = headers.length;

  const qualityAudit = analyzeDataQuality(headers, rows, schema, raggedRowCount);
  const numericStats = analyzeNumericColumns(rows, schema);
  const outliers = detectNumericAnomalies(rows, schema, numericStats);
  const correlations = computeNumericCorrelations(rows, schema);
  const patterns = detectNumericPatterns(rows, schema);

  const { insights, anomalies, cleaningSuggestions } = generateInsightsAndSuggestions({
    rowCount,
    schema,
    qualityAudit,
    numericStats,
    outliers,
    correlations,
    patterns,
  });

  const completenessScore = qualityAudit.overallCompleteness;
  const consistencyPenalty =
    rowCount > 0
      ? ((raggedRowCount + qualityAudit.invalidCellCount) / Math.max(1, qualityAudit.totalCells)) *
        100
      : 0;
  const consistencyScore = Number(Math.max(0, 100 - consistencyPenalty * 4).toFixed(1));
  const typedCols = schema.filter((c) => c.inferredType !== "text").length;
  const schemaValidityScore = Number(
    (colCount > 0 ? 75 + (typedCols / colCount) * 25 : 0).toFixed(1)
  );
  const uniquenessScore = Number(
    Math.max(0, 100 - qualityAudit.duplicateRowPct).toFixed(1)
  );

  const qualityScore = Number(
    (
      completenessScore * 0.4 +
      consistencyScore * 0.25 +
      schemaValidityScore * 0.2 +
      uniquenessScore * 0.15
    ).toFixed(1)
  );

  const status: DatasetStatus =
    qualityScore >= 92 ? "Verified" : qualityScore >= 80 ? "Ready" : "Attention";

  const qualityDimensions: QualityDimension[] = [
    {
      label: "Completeness",
      score: completenessScore,
      detail: `${qualityAudit.missingCells.toLocaleString()} missing of ${qualityAudit.totalCells.toLocaleString()} cells`,
    },
    {
      label: "Consistency",
      score: consistencyScore,
      detail:
        qualityAudit.inconsistentIssues.length === 0 && raggedRowCount === 0
          ? "Uniform formatting and row width"
          : `${qualityAudit.inconsistentIssues.length} column issue(s), ${raggedRowCount} ragged row(s)`,
    },
    {
      label: "Schema Validity",
      score: schemaValidityScore,
      detail: `${typedCols}/${colCount} columns matched structured types`,
    },
    {
      label: "Row Uniqueness",
      score: uniquenessScore,
      detail:
        qualityAudit.duplicateRowCount === 0
          ? "Zero duplicate rows detected"
          : `${qualityAudit.duplicateRowCount.toLocaleString()} duplicate row(s) (${qualityAudit.duplicateRowPct}%)`,
    },
  ];

  const recommendationReport = buildRecommendationReport({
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
  });

  return {
    qualityScore,
    status,
    qualityDimensions,
    insights,
    anomalies,
    intelligence: {
      qualityAudit,
      numericStats,
      outliers,
      correlations,
      patterns,
      cleaningSuggestions,
      recommendationReport,
    },
  };
}
