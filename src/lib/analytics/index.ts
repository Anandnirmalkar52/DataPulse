/**
 * Deterministic Data Intelligence & Recommendation Engine.
 * All statistical, quality, correlation, anomaly, pattern, and decision modules execute
 * 100% locally in the browser with zero external AI APIs or backend calls.
 */

export { analyzeDataset, type AnalyzedDatasetResult } from "./engine";
export { analyzeDataQuality } from "./quality";
export { analyzeNumericColumns, parseNumericCell } from "./statistics";
export { detectNumericAnomalies } from "./anomalies";
export { computeNumericCorrelations } from "./correlations";
export { detectNumericPatterns } from "./patterns";
export { generateInsightsAndSuggestions } from "./insights";
export { buildRecommendationReport } from "./recommendations";

export const ANALYTICS_ENGINE_METADATA = {
  mode: "deterministic-local",
  externalApisUsed: false,
  implementedInStage: 6,
  analyticsStatus: "active",
} as const;
