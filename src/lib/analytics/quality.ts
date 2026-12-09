import type { ColumnProfile, InconsistentColumnIssue, QualityAuditSummary } from "@/types/dataset";
import { parseNumericCell } from "./statistics";

const VALID_DATE_PATTERN =
  /^(\d{4}-\d{2}-\d{2}([ T]\d{2}:\d{2}(:\d{2}(\.\d+)?)?(Z|[+-]\d{2}:?\d{2})?)?|\d{1,2}[/-]\d{1,2}[/-]\d{2,4})$/;

export function analyzeDataQuality(
  headers: string[],
  rows: string[][],
  schema: ColumnProfile[],
  raggedRowCount: number
): QualityAuditSummary {
  const rowCount = rows.length;
  const colCount = headers.length;
  const totalCells = rowCount * colCount;

  let missingCells = 0;
  let invalidCellCount = raggedRowCount;

  // Duplicate row detection (exact normalized row signature)
  const seenRows = new Set<string>();
  let duplicateRowCount = 0;
  for (let r = 0; r < rowCount; r++) {
    const row = rows[r];
    for (let c = 0; c < colCount; c++) {
      if ((row[c] ?? "") === "") missingCells++;
    }
    const signature = row.map((cell) => cell.trim()).join("\u001F");
    if (seenRows.has(signature)) {
      duplicateRowCount++;
    } else {
      seenRows.add(signature);
    }
  }

  // Duplicate column detection (identical normalized names or identical value vectors)
  const duplicateColumnPairs: Array<{ colA: string; colB: string; reason: string }> = [];
  const colSignatures = headers.map((_, c) =>
    rows.map((r) => (r[c] ?? "").trim()).join("\u001E")
  );

  for (let i = 0; i < colCount; i++) {
    for (let j = i + 1; j < colCount; j++) {
      const baseA = headers[i].replace(/_\d+$/, "").toLowerCase();
      const baseB = headers[j].replace(/_\d+$/, "").toLowerCase();
      if (baseA === baseB) {
        duplicateColumnPairs.push({
          colA: headers[i],
          colB: headers[j],
          reason: "Duplicate column header name",
        });
      } else if (rowCount >= 2 && colSignatures[i] === colSignatures[j]) {
        duplicateColumnPairs.push({
          colA: headers[i],
          colB: headers[j],
          reason: "Identical values across all rows",
        });
      }
    }
  }

  // Inconsistent values & invalid entries per column
  const inconsistentIssues: InconsistentColumnIssue[] = [];

  for (let c = 0; c < colCount; c++) {
    const col = schema[c];
    const nonEmpty: string[] = [];
    for (let r = 0; r < rowCount; r++) {
      const val = (rows[r][c] ?? "").trim();
      if (val !== "") nonEmpty.push(val);
    }
    if (nonEmpty.length === 0) continue;

    if (col.inferredType === "numeric") {
      const bad = nonEmpty.filter((v) => parseNumericCell(v) === null);
      if (bad.length > 0) {
        invalidCellCount += bad.length;
        inconsistentIssues.push({
          column: col.name,
          issueType: "invalid-entries",
          count: bad.length,
          examples: Array.from(new Set(bad)).slice(0, 3),
          detail: `${bad.length} non-numeric value(s) in numeric column`,
        });
      }
    } else if (col.inferredType === "datetime") {
      const bad = nonEmpty.filter(
        (v) => !VALID_DATE_PATTERN.test(v) || Number.isNaN(Date.parse(v))
      );
      if (bad.length > 0) {
        invalidCellCount += bad.length;
        inconsistentIssues.push({
          column: col.name,
          issueType: "invalid-entries",
          count: bad.length,
          examples: Array.from(new Set(bad)).slice(0, 3),
          detail: `${bad.length} unparseable date string(s) in datetime column`,
        });
      }
    } else if (col.inferredType === "categorical" || col.inferredType === "text") {
      // Check casing inconsistencies (e.g., "Active" vs "active")
      const lowerGroups = new Map<string, Set<string>>();
      let numericCount = 0;
      for (const v of nonEmpty) {
        const lower = v.toLowerCase();
        const set = lowerGroups.get(lower) ?? new Set<string>();
        set.add(v);
        lowerGroups.set(lower, set);
        if (parseNumericCell(v) !== null) numericCount++;
      }

      const casingConflicts: string[] = [];
      let casingAffected = 0;
      for (const variants of lowerGroups.values()) {
        if (variants.size > 1) {
          casingAffected += variants.size;
          for (const v of variants) {
            if (casingConflicts.length < 4) casingConflicts.push(v);
          }
        }
      }

      if (casingConflicts.length > 0) {
        inconsistentIssues.push({
          column: col.name,
          issueType: "casing-variants",
          count: casingAffected,
          examples: casingConflicts,
          detail: `Inconsistent letter casing detected (${casingConflicts.join(" / ")})`,
        });
      } else if (numericCount > 0 && numericCount < nonEmpty.length && nonEmpty.length >= 4) {
        const ratio = numericCount / nonEmpty.length;
        if (ratio >= 0.2 && ratio <= 0.8) {
          inconsistentIssues.push({
            column: col.name,
            issueType: "mixed-types",
            count: Math.min(numericCount, nonEmpty.length - numericCount),
            examples: nonEmpty.slice(0, 3),
            detail: `Mixed numeric (${numericCount}) and text (${nonEmpty.length - numericCount}) values`,
          });
        }
      }
    }
  }

  const overallCompleteness =
    totalCells > 0 ? Number((((totalCells - missingCells) / totalCells) * 100).toFixed(1)) : 0;
  const duplicateRowPct =
    rowCount > 0 ? Number(((duplicateRowCount / rowCount) * 100).toFixed(1)) : 0;

  return {
    totalCells,
    missingCells,
    overallCompleteness,
    duplicateRowCount,
    duplicateRowPct,
    duplicateColumnPairs,
    inconsistentIssues,
    invalidCellCount,
    raggedRowCount,
  };
}
