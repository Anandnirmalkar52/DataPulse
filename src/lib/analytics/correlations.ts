import type { ColumnProfile, CorrelationPair } from "@/types/dataset";
import { parseNumericCell } from "./statistics";

export function computeNumericCorrelations(
  rows: string[][],
  schema: ColumnProfile[]
): CorrelationPair[] {
  const numericIndices: number[] = [];
  for (let c = 0; c < schema.length; c++) {
    if (schema[c].inferredType === "numeric") {
      numericIndices.push(c);
    }
  }

  if (numericIndices.length < 2 || rows.length < 3) return [];

  // Pre-parse numeric columns once (at most first 15 numeric columns to keep O(k^2 * n) snappy)
  const capped = numericIndices.slice(0, 15);
  const parsedCols = capped.map((colIdx) =>
    rows.map((r) => parseNumericCell(r[colIdx] ?? ""))
  );

  const pairs: CorrelationPair[] = [];

  for (let i = 0; i < capped.length; i++) {
    for (let j = i + 1; j < capped.length; j++) {
      const xs = parsedCols[i];
      const ys = parsedCols[j];

      let n = 0;
      let sumX = 0;
      let sumY = 0;

      for (let r = 0; r < rows.length; r++) {
        const x = xs[r];
        const y = ys[r];
        if (x !== null && y !== null) {
          n++;
          sumX += x;
          sumY += y;
        }
      }

      if (n < 3) continue;

      const meanX = sumX / n;
      const meanY = sumY / n;

      let num = 0;
      let denX = 0;
      let denY = 0;

      for (let r = 0; r < rows.length; r++) {
        const x = xs[r];
        const y = ys[r];
        if (x !== null && y !== null) {
          const dx = x - meanX;
          const dy = y - meanY;
          num += dx * dy;
          denX += dx * dx;
          denY += dy * dy;
        }
      }

      if (denX === 0 || denY === 0) continue;

      const rVal = Math.max(-1, Math.min(1, num / Math.sqrt(denX * denY)));
      const absR = Math.abs(rVal);
      const strength: CorrelationPair["strength"] =
        absR >= 0.7 ? "Strong" : absR >= 0.4 ? "Moderate" : "Weak";
      const direction: CorrelationPair["direction"] =
        rVal > 0.1 ? "Positive" : rVal < -0.1 ? "Negative" : "Neutral";

      pairs.push({
        columnA: schema[capped[i]].name,
        columnB: schema[capped[j]].name,
        pearsonR: Number(rVal.toFixed(3)),
        pairedCount: n,
        strength,
        direction,
      });
    }
  }

  return pairs.sort((a, b) => Math.abs(b.pearsonR) - Math.abs(a.pearsonR));
}
