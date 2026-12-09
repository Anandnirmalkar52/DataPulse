import type { ColumnProfile, PatternFinding } from "@/types/dataset";
import { computeMedian, extractNumericValues } from "./statistics";

export function detectNumericPatterns(
  rows: string[][],
  schema: ColumnProfile[]
): PatternFinding[] {
  const findings: PatternFinding[] = [];

  for (let c = 0; c < schema.length; c++) {
    if (schema[c].inferredType !== "numeric") continue;
    const values = extractNumericValues(rows, c);
    const n = values.length;
    if (n < 4) continue;

    // Ordinary least squares linear regression across row sequence x = 0..n-1
    const meanX = (n - 1) / 2;
    const meanY = values.reduce((a, b) => a + b, 0) / n;

    let sxx = 0;
    let sxy = 0;
    let syy = 0;
    for (let i = 0; i < n; i++) {
      const dx = i - meanX;
      const dy = values[i] - meanY;
      sxx += dx * dx;
      sxy += dx * dy;
      syy += dy * dy;
    }

    if (sxx === 0 || syy === 0) {
      findings.push({
        column: schema[c].name,
        trend: "stable",
        slopePerRow: 0,
        rSquared: 0,
        unusualStepChanges: 0,
        maxStepDelta: 0,
        explanation: `Constant value across ${n} numeric records (zero variance).`,
      });
      continue;
    }

    const slope = sxy / sxx;
    const rSquared = Math.min(1, Math.max(0, (sxy * sxy) / (sxx * syy)));

    // Step-to-step change detection
    const absDiffs: number[] = [];
    let maxStepDelta = 0;
    for (let i = 1; i < n; i++) {
      const delta = Math.abs(values[i] - values[i - 1]);
      absDiffs.push(delta);
      if (delta > maxStepDelta) maxStepDelta = delta;
    }

    const sortedDiffs = [...absDiffs].sort((a, b) => a - b);
    const medianStep = computeMedian(sortedDiffs);
    const spikeThreshold = medianStep > 0 ? medianStep * 3.5 : 0;
    const unusualStepChanges =
      spikeThreshold > 0 ? absDiffs.filter((d) => d > spikeThreshold).length : 0;

    const totalDelta = slope * (n - 1);
    const stdY = Math.sqrt(syy / (n - 1));
    const meaningfulTrend = rSquared >= 0.25 && Math.abs(totalDelta) >= stdY * 0.5;

    const trend: PatternFinding["trend"] = meaningfulTrend
      ? slope > 0
        ? "increasing"
        : "decreasing"
      : "stable";

    const explanation =
      trend !== "stable"
        ? `${trend === "increasing" ? "Upward" : "Downward"} linear trend (slope ${slope >= 0 ? "+" : ""}${slope.toFixed(3)}/row, R² = ${rSquared.toFixed(2)})${unusualStepChanges > 0 ? ` with ${unusualStepChanges} abrupt step shift(s)` : ""}.`
        : unusualStepChanges > 0
          ? `No global trend (R² = ${rSquared.toFixed(2)}), but ${unusualStepChanges} unusual step jump(s) up to ${maxStepDelta.toFixed(2)} detected.`
          : `Stable sequence around mean ${meanY.toFixed(2)} (R² = ${rSquared.toFixed(2)}).`;

    findings.push({
      column: schema[c].name,
      trend,
      slopePerRow: Number(slope.toFixed(4)),
      rSquared: Number(rSquared.toFixed(3)),
      unusualStepChanges,
      maxStepDelta: Number(maxStepDelta.toFixed(3)),
      explanation,
    });
  }

  return findings;
}
