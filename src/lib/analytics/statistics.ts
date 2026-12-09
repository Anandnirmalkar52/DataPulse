import type {
  ColumnProfile,
  DistributionBin,
  NumericColumnStats,
  NumericSeriesPoint,
} from "@/types/dataset";

/**
 * Parses clean numeric strings (supports optional currency symbols, thousands commas, and %).
 * Returns null for non-numeric or empty values.
 */
export function parseNumericCell(raw: string): number | null {
  const trimmed = raw.trim();
  if (trimmed === "") return null;

  const cleaned = trimmed
    .replace(/^[$€£¥]/, "")
    .replace(/%$/, "")
    .replace(/,/g, "");

  if (!/^[+-]?(\d+(\.\d+)?|\.\d+)([eE][+-]?\d+)?$/.test(cleaned)) {
    return null;
  }

  const num = Number(cleaned);
  return Number.isFinite(num) ? num : null;
}

export function computeMedian(sorted: number[]): number {
  const n = sorted.length;
  if (n === 0) return 0;
  const mid = Math.floor(n / 2);
  return n % 2 === 1 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
}

function computeQuartile(sorted: number[], q: 0.25 | 0.75): number {
  const n = sorted.length;
  if (n === 0) return 0;
  if (n === 1) return sorted[0];
  const pos = (n - 1) * q;
  const base = Math.floor(pos);
  const rest = pos - base;
  const next = sorted[base + 1] ?? sorted[base];
  return sorted[base] + rest * (next - sorted[base]);
}

function computeMode(values: number[]): number | null {
  if (values.length === 0) return null;
  const freq = new Map<number, number>();
  let topValue = values[0];
  let topCount = 0;

  for (const v of values) {
    const next = (freq.get(v) ?? 0) + 1;
    freq.set(v, next);
    if (next > topCount) {
      topCount = next;
      topValue = v;
    }
  }

  if (values.length > 1 && topCount <= 1) return null;
  return topValue;
}

function formatBinEdge(val: number): string {
  if (Math.abs(val) >= 1000) return val.toFixed(0);
  if (Number.isInteger(val)) return String(val);
  return val.toFixed(2);
}

function buildDistribution(sorted: number[], min: number, max: number): DistributionBin[] {
  if (sorted.length === 0) return [];
  if (min === max) {
    return [{ range: formatBinEdge(min), count: sorted.length }];
  }

  const binCount = Math.min(8, Math.max(4, Math.ceil(Math.sqrt(sorted.length))));
  const width = (max - min) / binCount;
  const counts = new Array<number>(binCount).fill(0);

  for (const val of sorted) {
    let idx = Math.floor((val - min) / width);
    if (idx >= binCount) idx = binCount - 1;
    if (idx < 0) idx = 0;
    counts[idx]++;
  }

  return counts.map((count, idx) => {
    const start = min + idx * width;
    const end = start + width;
    return {
      range: `${formatBinEdge(start)}–${formatBinEdge(end)}`,
      count,
    };
  });
}

function buildVisualSeries(
  values: number[],
  mean: number,
  stdDev: number,
  lowerFence: number,
  upperFence: number,
  iqr: number
): { slope: number; intercept: number; series: NumericSeriesPoint[] } {
  const n = values.length;
  if (n === 0) return { slope: 0, intercept: 0, series: [] };

  const meanX = (n - 1) / 2;
  let sxx = 0;
  let sxy = 0;
  for (let i = 0; i < n; i++) {
    const dx = i - meanX;
    sxx += dx * dx;
    sxy += dx * (values[i] - mean);
  }
  const slope = sxx > 0 ? sxy / sxx : 0;
  const intercept = mean - slope * meanX;
  const zThreshold = n >= 30 ? 3.0 : 2.5;

  const fullPoints: NumericSeriesPoint[] = values.map((val, i) => {
    const delta = i === 0 ? 0 : val - values[i - 1];
    const isIqrOut = n >= 4 && iqr > 0 && (val < lowerFence || val > upperFence);
    const zVal = stdDev > 0 ? Math.abs((val - mean) / stdDev) : 0;
    const isZOut = n >= 4 && stdDev > 0 && zVal > zThreshold;
    const isOutlier = isIqrOut || isZOut;

    let outlierReason: string | undefined;
    if (isIqrOut && isZOut) {
      outlierReason = `Outside IQR fence & |Z|=${zVal.toFixed(2)}`;
    } else if (isIqrOut) {
      outlierReason =
        val > upperFence
          ? `Above upper IQR fence (${upperFence.toFixed(2)})`
          : `Below lower IQR fence (${lowerFence.toFixed(2)})`;
    } else if (isZOut) {
      outlierReason = `Z-score outlier (|Z|=${zVal.toFixed(2)} > ${zThreshold})`;
    }

    return {
      rowIndex: i + 1,
      value: Number(val.toFixed(4)),
      delta: Number(delta.toFixed(4)),
      trendY: Number((intercept + slope * i).toFixed(4)),
      isOutlier,
      outlierReason,
    };
  });

  // Cap plotted points to ~120 while preserving every outlier point for clear visualization
  const maxPlotPoints = 120;
  if (fullPoints.length <= maxPlotPoints) {
    return {
      slope: Number(slope.toFixed(4)),
      intercept: Number(intercept.toFixed(4)),
      series: fullPoints,
    };
  }

  const stride = Math.ceil(fullPoints.length / maxPlotPoints);
  const sampled = fullPoints.filter(
    (pt, idx) => pt.isOutlier || idx === 0 || idx === fullPoints.length - 1 || idx % stride === 0
  );

  return {
    slope: Number(slope.toFixed(4)),
    intercept: Number(intercept.toFixed(4)),
    series: sampled.slice(0, 160),
  };
}

export function extractNumericValues(rows: string[][], colIndex: number): number[] {
  const vals: number[] = [];
  for (let r = 0; r < rows.length; r++) {
    const parsed = parseNumericCell(rows[r][colIndex] ?? "");
    if (parsed !== null) vals.push(parsed);
  }
  return vals;
}

export function analyzeNumericColumns(
  rows: string[][],
  schema: ColumnProfile[]
): NumericColumnStats[] {
  const results: NumericColumnStats[] = [];

  for (let c = 0; c < schema.length; c++) {
    if (schema[c].inferredType !== "numeric") continue;
    const values = extractNumericValues(rows, c);
    const n = values.length;
    if (n === 0) continue;

    const sorted = [...values].sort((a, b) => a - b);
    const sum = values.reduce((acc, v) => acc + v, 0);
    const mean = sum / n;
    const min = sorted[0];
    const max = sorted[n - 1];
    const range = max - min;
    const median = computeMedian(sorted);
    const mode = computeMode(values);
    const q1 = computeQuartile(sorted, 0.25);
    const q3 = computeQuartile(sorted, 0.75);
    const iqr = q3 - q1;
    const lowerFence = q1 - 1.5 * iqr;
    const upperFence = q3 + 1.5 * iqr;

    let varianceSum = 0;
    for (let i = 0; i < n; i++) {
      const diff = values[i] - mean;
      varianceSum += diff * diff;
    }
    const stdDev = n > 1 ? Math.sqrt(varianceSum / (n - 1)) : 0;
    const { slope, intercept, series } = buildVisualSeries(
      values,
      mean,
      stdDev,
      lowerFence,
      upperFence,
      iqr
    );

    results.push({
      column: schema[c].name,
      count: n,
      mean: Number(mean.toFixed(4)),
      median: Number(median.toFixed(4)),
      mode: mode !== null ? Number(mode.toFixed(4)) : null,
      min: Number(min.toFixed(4)),
      max: Number(max.toFixed(4)),
      range: Number(range.toFixed(4)),
      stdDev: Number(stdDev.toFixed(4)),
      q1: Number(q1.toFixed(4)),
      q3: Number(q3.toFixed(4)),
      iqr: Number(iqr.toFixed(4)),
      lowerFence: Number(lowerFence.toFixed(4)),
      upperFence: Number(upperFence.toFixed(4)),
      slope,
      intercept,
      distribution: buildDistribution(sorted, min, max),
      series,
    });
  }

  return results;
}
