import type { ColumnProfile, NumericColumnStats, OutlierSummary } from "@/types/dataset";
import { extractNumericValues } from "./statistics";

export function detectNumericAnomalies(
  rows: string[][],
  schema: ColumnProfile[],
  numericStats: NumericColumnStats[]
): OutlierSummary[] {
  const summaries: OutlierSummary[] = [];

  for (const stat of numericStats) {
    if (stat.count < 4) continue;
    const colIdx = schema.findIndex((s) => s.name === stat.column);
    if (colIdx === -1) continue;

    const values = extractNumericValues(rows, colIdx);
    const lowerFence = stat.q1 - 1.5 * stat.iqr;
    const upperFence = stat.q3 + 1.5 * stat.iqr;

    const iqrOutliers: number[] = [];
    const zOutliers: number[] = [];
    const zThreshold = stat.count >= 30 ? 3.0 : 2.5;

    for (const v of values) {
      if (stat.iqr > 0 && (v < lowerFence || v > upperFence)) {
        iqrOutliers.push(v);
      }
      if (stat.stdDev > 0) {
        const z = Math.abs((v - stat.mean) / stat.stdDev);
        if (z > zThreshold) {
          zOutliers.push(v);
        }
      }
    }

    if (iqrOutliers.length === 0 && zOutliers.length === 0) continue;

    const combined = Array.from(new Set([...zOutliers, ...iqrOutliers])).slice(0, 4);
    const maxCount = Math.max(iqrOutliers.length, zOutliers.length);
    const outlierPct = (maxCount / stat.count) * 100;

    summaries.push({
      column: stat.column,
      iqrOutlierCount: iqrOutliers.length,
      zScoreOutlierCount: zOutliers.length,
      lowerFence: Number(lowerFence.toFixed(2)),
      upperFence: Number(upperFence.toFixed(2)),
      sampleValues: combined,
      severity:
        zOutliers.length > 0 && outlierPct >= 2
          ? "critical"
          : outlierPct >= 5
            ? "critical"
            : "warning",
    });
  }

  return summaries;
}
