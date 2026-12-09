import type {
  ColumnInferredType,
  ColumnProfile,
  ColumnStatPoint,
  DatasetTimePoint,
  DemoDataset,
} from "@/types/dataset";
import { analyzeDataset, parseNumericCell } from "@/lib/analytics";

export const MAX_CSV_FILE_SIZE_BYTES = 50 * 1024 * 1024; // 50 MB
export const MAX_PREVIEW_ROWS = 100;

export class CsvValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "CsvValidationError";
  }
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${kb.toFixed(kb >= 100 ? 0 : 1)} KB`;
  return `${(kb / 1024).toFixed(2)} MB`;
}

function detectDelimiter(sampleText: string): string {
  const candidates = [",", ";", "\t", "|"];
  const firstLines = sampleText.split(/\r\n|\n|\r/).slice(0, 5).filter((l) => l.trim().length > 0);
  if (firstLines.length === 0) return ",";

  let bestDelimiter = ",";
  let bestScore = -1;

  for (const delim of candidates) {
    const counts = firstLines.map((line) => {
      let inQuotes = false;
      let count = 0;
      for (let i = 0; i < line.length; i++) {
        const ch = line[i];
        if (ch === '"') {
          if (inQuotes && line[i + 1] === '"') {
            i++;
          } else {
            inQuotes = !inQuotes;
          }
        } else if (ch === delim && !inQuotes) {
          count++;
        }
      }
      return count;
    });

    const minCount = Math.min(...counts);
    const maxCount = Math.max(...counts);
    if (minCount > 0 && minCount === maxCount) {
      return delim;
    }
    const avg = counts.reduce((a, b) => a + b, 0) / counts.length;
    if (avg > bestScore) {
      bestScore = avg;
      bestDelimiter = delim;
    }
  }

  return bestScore > 0 ? bestDelimiter : ",";
}

function parseCsvRows(rawText: string, delimiter: string): string[][] {
  const rows: string[][] = [];
  let currentRow: string[] = [];
  let currentField = "";
  let inQuotes = false;

  for (let i = 0; i < rawText.length; i++) {
    const char = rawText[i];

    if (inQuotes) {
      if (char === '"') {
        if (rawText[i + 1] === '"') {
          currentField += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        currentField += char;
      }
      continue;
    }

    if (char === '"') {
      if (currentField.length === 0) {
        inQuotes = true;
      } else {
        currentField += char;
      }
    } else if (char === delimiter) {
      currentRow.push(currentField.trim());
      currentField = "";
    } else if (char === "\r" || char === "\n") {
      if (char === "\r" && rawText[i + 1] === "\n") {
        i++;
      }
      currentRow.push(currentField.trim());
      currentField = "";
      if (currentRow.some((cell) => cell !== "")) {
        rows.push(currentRow);
      }
      currentRow = [];
    } else {
      currentField += char;
    }
  }

  if (inQuotes) {
    throw new CsvValidationError(
      "Malformed CSV: found an unclosed quoted field before the end of the file."
    );
  }

  currentRow.push(currentField.trim());
  if (currentRow.some((cell) => cell !== "")) {
    rows.push(currentRow);
  }

  return rows;
}

const BOOLEAN_SET = new Set(["true", "false", "yes", "no"]);
const DATE_PATTERN =
  /^(\d{4}-\d{2}-\d{2}([ T]\d{2}:\d{2}(:\d{2}(\.\d+)?)?(Z|[+-]\d{2}:?\d{2})?)?|\d{1,2}[/-]\d{1,2}[/-]\d{2,4})$/;

function isDateValue(val: string): boolean {
  if (!DATE_PATTERN.test(val)) return false;
  return !Number.isNaN(Date.parse(val));
}

function inferColumnType(values: string[]): ColumnInferredType {
  if (values.length === 0) return "text";

  const sample = values.length > 1000 ? values.slice(0, 1000) : values;
  let numericHits = 0;
  let booleanHits = 0;
  let dateHits = 0;

  for (const raw of sample) {
    const lower = raw.toLowerCase();
    if (BOOLEAN_SET.has(lower)) {
      booleanHits++;
    } else if (parseNumericCell(raw) !== null) {
      numericHits++;
    } else if (isDateValue(raw)) {
      dateHits++;
    }
  }

  const threshold = sample.length * 0.85;
  if (booleanHits >= threshold) return "boolean";
  if (numericHits >= threshold) return "numeric";
  if (dateHits >= threshold) return "datetime";

  const uniqueCount = new Set(sample).size;
  const uniqueRatio = uniqueCount / sample.length;
  const avgLength = sample.reduce((sum, s) => sum + s.length, 0) / sample.length;
  if ((uniqueCount <= 25 || uniqueRatio <= 0.35) && avgLength <= 40) {
    return "categorical";
  }

  return "text";
}

function sanitizeHeaders(rawHeaderRow: string[]): string[] {
  const seen = new Map<string, number>();
  return rawHeaderRow.map((header, index) => {
    const base = header.trim() || `column_${index + 1}`;
    const count = seen.get(base) ?? 0;
    seen.set(base, count + 1);
    return count === 0 ? base : `${base}_${count + 1}`;
  });
}

function buildTrendSeries(totalRows: number, rowNullCounts: number[]): DatasetTimePoint[] {
  const bucketCount = Math.min(7, Math.max(1, totalRows));
  const bucketSize = Math.ceil(totalRows / bucketCount);
  const avgPerBucket = Math.max(1, Math.round(totalRows / bucketCount));

  const series: DatasetTimePoint[] = [];
  for (let b = 0; b < bucketCount; b++) {
    const start = b * bucketSize;
    const end = Math.min(totalRows, start + bucketSize);
    if (start >= totalRows) break;

    let sliceNulls = 0;
    for (let r = start; r < end; r++) {
      sliceNulls += rowNullCounts[r] ?? 0;
    }

    series.push({
      period: `Slice ${b + 1}`,
      records: end - start,
      anomalies: sliceNulls,
      baseline: avgPerBucket,
    });
  }
  return series;
}

export async function parseCsvFileToDataset(file: File): Promise<DemoDataset> {
  const lowerName = file.name.toLowerCase();
  const isCsvName = lowerName.endsWith(".csv");
  const validMime =
    file.type === "" ||
    file.type === "text/csv" ||
    file.type === "application/vnd.ms-excel" ||
    file.type === "text/plain";

  if (!isCsvName) {
    const ext = file.name.includes(".") ? `.${file.name.split(".").pop()}` : "unknown";
    throw new CsvValidationError(
      `Unsupported file "${file.name}" (${ext}). Please upload a valid .csv file.`
    );
  }

  if (!validMime) {
    throw new CsvValidationError(
      `Unsupported MIME type "${file.type}" for "${file.name}". Please upload a plain-text CSV file.`
    );
  }

  if (file.size === 0) {
    throw new CsvValidationError(`"${file.name}" is empty (0 bytes).`);
  }

  if (file.size > MAX_CSV_FILE_SIZE_BYTES) {
    throw new CsvValidationError(
      `"${file.name}" (${formatFileSize(file.size)}) exceeds the 50 MB browser preview limit.`
    );
  }

  const rawBufferText = await file.text();
  if (rawBufferText.includes("\u0000")) {
    throw new CsvValidationError(
      `"${file.name}" appears to contain binary data rather than UTF-8 CSV text.`
    );
  }

  const cleanedText = rawBufferText.replace(/^\uFEFF/, "");
  if (cleanedText.trim().length === 0) {
    throw new CsvValidationError(`"${file.name}" contains no readable CSV rows.`);
  }

  const delimiter = detectDelimiter(cleanedText);
  const parsedRows = parseCsvRows(cleanedText, delimiter);

  if (parsedRows.length === 0) {
    throw new CsvValidationError(`No valid CSV rows could be parsed from "${file.name}".`);
  }

  const headers = sanitizeHeaders(parsedRows[0]);
  if (headers.length === 0) {
    throw new CsvValidationError(`No column headers were found in "${file.name}".`);
  }

  const rawDataRows = parsedRows.slice(1);
  if (rawDataRows.length === 0) {
    throw new CsvValidationError(
      `"${file.name}" contains ${headers.length} column headers but 0 data rows.`
    );
  }

  const colCount = headers.length;
  const rowCount = rawDataRows.length;
  let raggedRows = 0;

  const normalizedRows: string[][] = new Array(rowCount);
  const rowNullCounts: number[] = new Array(rowCount);

  for (let r = 0; r < rowCount; r++) {
    const src = rawDataRows[r];
    if (src.length !== colCount) raggedRows++;
    const normalized = new Array<string>(colCount);
    let nulls = 0;
    for (let c = 0; c < colCount; c++) {
      const val = src[c] ?? "";
      normalized[c] = val;
      if (val === "") nulls++;
    }
    normalizedRows[r] = normalized;
    rowNullCounts[r] = nulls;
  }

  const schema: ColumnProfile[] = headers.map((name, c) => {
    const nonEmptyValues: string[] = [];
    let nullCount = 0;
    for (let r = 0; r < rowCount; r++) {
      const val = normalizedRows[r][c];
      if (val === "") {
        nullCount++;
      } else {
        nonEmptyValues.push(val);
      }
    }
    const nonNullCount = rowCount - nullCount;
    const uniqueCount = new Set(nonEmptyValues).size;
    const completeness = Number(((nonNullCount / rowCount) * 100).toFixed(1));
    const uniqueness =
      nonNullCount > 0 ? Number(((uniqueCount / nonNullCount) * 100).toFixed(1)) : 0;

    return {
      name,
      inferredType: inferColumnType(nonEmptyValues),
      nonNullCount,
      nullCount,
      uniqueCount,
      completeness,
      uniqueness,
    };
  });

  const analysis = analyzeDataset(headers, normalizedRows, schema, raggedRows, file.name);

  const columnStats: ColumnStatPoint[] = schema.slice(0, 8).map((col) => ({
    column: col.name.length > 14 ? `${col.name.slice(0, 13)}…` : col.name,
    completeness: col.completeness,
    uniqueness: col.uniqueness,
  }));

  return {
    id: `ds-upload-${Date.now()}`,
    name: file.name,
    domain: `Uploaded CSV (${delimiter === "\t" ? "TSV" : delimiter})`,
    source: "upload",
    fileSizeLabel: formatFileSize(file.size),
    rows: rowCount,
    columns: colCount,
    qualityScore: analysis.qualityScore,
    status: analysis.status,
    updatedAt: "Just now",
    qualityDimensions: analysis.qualityDimensions,
    trendSeries: buildTrendSeries(rowCount, rowNullCounts),
    columnStats,
    insights: analysis.insights,
    anomalies: analysis.anomalies,
    schema,
    previewRows: normalizedRows.slice(0, MAX_PREVIEW_ROWS),
    intelligence: analysis.intelligence,
  };
}
