/**
 * Core domain types for DataPulse dashboard UI, CSV ingestion,
 * deterministic Data Intelligence Engine, Stage 5 visualizations,
 * and Stage 6 Autonomous Recommendation Engine.
 */

export type DashboardTab = "overview" | "upload" | "quality" | "insights";

export type ColumnInferredType = "numeric" | "categorical" | "datetime" | "boolean" | "text";

export type PipelineStageStatus = "ready" | "active" | "upcoming";

export interface PipelineStage {
  id: "upload" | "analyze" | "discover" | "decide";
  step: string;
  label: string;
  summary: string;
  status: PipelineStageStatus;
}

export interface ColumnProfile {
  name: string;
  inferredType: ColumnInferredType;
  nonNullCount: number;
  nullCount: number;
  uniqueCount: number;
  completeness: number;
  uniqueness: number;
}

export interface QualityDimension {
  label: string;
  score: number;
  detail: string;
}

export interface DatasetTimePoint {
  period: string;
  records: number;
  anomalies: number;
  baseline: number;
}

export interface ColumnStatPoint {
  column: string;
  completeness: number;
  uniqueness: number;
}

export interface InsightItem {
  id: string;
  title: string;
  summary: string;
  category: "Trend" | "Correlation" | "Concentration" | "Hygiene" | "Outlier" | "Pattern";
  confidence: number;
  impact: "High" | "Medium" | "Low";
  severity?: "critical" | "warning" | "info";
  evidence?: string;
}

export interface AnomalySignal {
  id: string;
  title: string;
  column: string;
  severity: "critical" | "warning" | "watch";
  delta: string;
  rule: string;
  detectedAt: string;
  evidence?: string;
}

export interface DistributionBin {
  range: string;
  count: number;
}

export interface NumericSeriesPoint {
  rowIndex: number;
  value: number;
  delta: number;
  trendY: number;
  isOutlier: boolean;
  outlierReason?: string;
}

export interface NumericColumnStats {
  column: string;
  count: number;
  mean: number;
  median: number;
  mode: number | null;
  min: number;
  max: number;
  range: number;
  stdDev: number;
  q1: number;
  q3: number;
  iqr: number;
  lowerFence: number;
  upperFence: number;
  slope: number;
  intercept: number;
  distribution: DistributionBin[];
  series: NumericSeriesPoint[];
}

export interface OutlierSummary {
  column: string;
  iqrOutlierCount: number;
  zScoreOutlierCount: number;
  lowerFence: number;
  upperFence: number;
  sampleValues: number[];
  severity: "critical" | "warning" | "watch";
}

export interface CorrelationPair {
  columnA: string;
  columnB: string;
  pearsonR: number;
  pairedCount: number;
  strength: "Strong" | "Moderate" | "Weak";
  direction: "Positive" | "Negative" | "Neutral";
}

export interface PatternFinding {
  column: string;
  trend: "increasing" | "decreasing" | "stable";
  slopePerRow: number;
  rSquared: number;
  unusualStepChanges: number;
  maxStepDelta: number;
  explanation: string;
}

export interface InconsistentColumnIssue {
  column: string;
  issueType: "mixed-types" | "casing-variants" | "invalid-entries";
  count: number;
  examples: string[];
  detail: string;
}

export interface QualityAuditSummary {
  totalCells: number;
  missingCells: number;
  overallCompleteness: number;
  duplicateRowCount: number;
  duplicateRowPct: number;
  duplicateColumnPairs: Array<{ colA: string; colB: string; reason: string }>;
  inconsistentIssues: InconsistentColumnIssue[];
  invalidCellCount: number;
  raggedRowCount: number;
}

export interface CleaningSuggestion {
  id: string;
  target: string;
  issue: string;
  recommendation: string;
  impact: "High" | "Medium" | "Low";
  affectedCount: number;
  evidence: string;
}

export type RecommendationSeverity = "critical" | "high" | "medium" | "low";

export type RecommendationCategory =
  | "Missing Data"
  | "Duplicates"
  | "Outliers"
  | "Consistency"
  | "Trends"
  | "Correlations"
  | "Governance";

export type RecommendationStatus = "pending" | "completed" | "dismissed";

export interface SupportingMetric {
  label: string;
  value: string;
}

export interface RecommendationItem {
  id: string;
  rank: number;
  priorityScore: number;
  title: string;
  category: RecommendationCategory;
  severity: RecommendationSeverity;
  impactLevel: "High" | "Medium" | "Low";
  confidence: number;
  target: string;
  summary: string;
  businessImpact: string;
  actionSteps: string[];
  supportingMetrics: SupportingMetric[];
  evidence: string;
}

export interface ExecutiveSummary {
  datasetName: string;
  healthGrade: "Production-Ready" | "Review Recommended" | "Remediation Required";
  qualityScore: number;
  headline: string;
  demoNarrative: string;
  majorRisks: string[];
  positiveFindings: string[];
  recommendedPriorities: string[];
}

export interface RecommendationReport {
  recommendations: RecommendationItem[];
  executiveSummary: ExecutiveSummary;
}

export interface DatasetIntelligenceReport {
  qualityAudit: QualityAuditSummary;
  numericStats: NumericColumnStats[];
  outliers: OutlierSummary[];
  correlations: CorrelationPair[];
  patterns: PatternFinding[];
  cleaningSuggestions: CleaningSuggestion[];
  recommendationReport?: RecommendationReport;
}

export type DatasetStatus = "Verified" | "Attention" | "Ready";

export interface DemoDataset {
  id: string;
  name: string;
  domain: string;
  source?: "demo" | "upload";
  fileSizeLabel: string;
  rows: number;
  columns: number;
  qualityScore: number;
  status: DatasetStatus;
  updatedAt: string;
  qualityDimensions: QualityDimension[];
  trendSeries: DatasetTimePoint[];
  columnStats: ColumnStatPoint[];
  insights: InsightItem[];
  anomalies: AnomalySignal[];
  schema?: ColumnProfile[];
  previewRows?: string[][];
  intelligence?: DatasetIntelligenceReport;
}
