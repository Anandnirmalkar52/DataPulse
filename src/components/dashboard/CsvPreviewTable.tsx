"use client";

import { FileSpreadsheet, Replace, Rows3, Columns3, HardDrive } from "lucide-react";
import type { ColumnInferredType, DemoDataset } from "@/types/dataset";
import { cn } from "@/lib/utils/cn";

interface CsvPreviewTableProps {
  dataset: DemoDataset | null;
  onReplaceClick?: () => void;
}

const TYPE_BADGE_STYLES: Record<ColumnInferredType, string> = {
  numeric: "border-cyan-500/35 bg-cyan-500/12 text-cyan-300",
  datetime: "border-sky-500/35 bg-sky-500/12 text-sky-300",
  categorical: "border-indigo-500/35 bg-indigo-500/12 text-indigo-300",
  boolean: "border-emerald-500/35 bg-emerald-500/12 text-emerald-300",
  text: "border-slate-700 bg-navy-950 text-slate-300",
};

export function CsvPreviewTable({ dataset, onReplaceClick }: CsvPreviewTableProps) {
  if (!dataset || !dataset.schema || !dataset.previewRows) {
    return null;
  }

  const shownCount = dataset.previewRows.length;

  return (
    <section
      aria-label="Uploaded CSV Data Preview"
      className="rounded-2xl border border-cyan-500/30 bg-navy-900/85 p-5 sm:p-6 shadow-[0_14px_40px_rgba(6,182,212,0.08)]"
    >
      {/* Metadata Header */}
      <div className="flex flex-col gap-4 border-b border-slate-800/80 pb-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <FileSpreadsheet className="h-4 w-4 text-cyan-400" />
            <h2 className="font-mono text-sm font-semibold text-slate-50 sm:text-base">
              {dataset.name}
            </h2>
            <span className="rounded-full border border-cyan-500/35 bg-cyan-500/10 px-2.5 py-0.5 font-mono text-[10px] font-medium text-cyan-300 uppercase">
              Client Parsed
            </span>
          </div>
          <p className="text-xs text-slate-400">
            Showing first {shownCount.toLocaleString()} of {dataset.rows.toLocaleString()} parsed
            rows across {dataset.columns} detected columns
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 text-xs">
          <span className="inline-flex items-center gap-1.5 rounded-xl border border-slate-800 bg-navy-950/90 px-3 py-1.5 font-mono text-slate-200">
            <HardDrive className="h-3.5 w-3.5 text-cyan-400" />
            {dataset.fileSizeLabel}
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-xl border border-slate-800 bg-navy-950/90 px-3 py-1.5 font-mono text-slate-200">
            <Rows3 className="h-3.5 w-3.5 text-cyan-400" />
            {dataset.rows.toLocaleString()} rows
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-xl border border-slate-800 bg-navy-950/90 px-3 py-1.5 font-mono text-slate-200">
            <Columns3 className="h-3.5 w-3.5 text-cyan-400" />
            {dataset.columns} cols
          </span>

          {onReplaceClick && (
            <button
              type="button"
              onClick={onReplaceClick}
              className="inline-flex items-center gap-1.5 rounded-xl border border-cyan-400/40 bg-cyan-500/15 px-3 py-1.5 font-medium text-cyan-200 transition-all hover:border-cyan-300 hover:bg-cyan-500/25"
            >
              <Replace className="h-3.5 w-3.5" />
              <span>Upload Another CSV</span>
            </button>
          )}
        </div>
      </div>

      {/* Detected Schema Badges */}
      <div className="mt-4 flex flex-wrap gap-2">
        {dataset.schema.map((col) => (
          <div
            key={col.name}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-800 bg-navy-950/80 px-2.5 py-1 text-xs"
          >
            <span className="font-mono font-medium text-slate-200">{col.name}</span>
            <span
              className={cn(
                "rounded border px-1.5 py-0.5 font-mono text-[10px] uppercase",
                TYPE_BADGE_STYLES[col.inferredType]
              )}
            >
              {col.inferredType}
            </span>
          </div>
        ))}
      </div>

      {/* Horizontally & Vertically Scrollable 100-Row Preview Table */}
      <div className="mt-4 max-h-[420px] overflow-auto rounded-xl border border-slate-800/90 bg-navy-950/80">
        <table className="w-full border-collapse text-left font-mono text-xs">
          <thead className="sticky top-0 z-10 border-b border-slate-800 bg-navy-900/95 backdrop-blur-sm">
            <tr>
              <th className="w-14 border-r border-slate-800/80 px-3 py-2.5 text-right text-[11px] font-semibold text-slate-500">
                #
              </th>
              {dataset.schema.map((col) => (
                <th
                  key={col.name}
                  className="min-w-[140px] border-r border-slate-800/60 px-3 py-2.5 whitespace-nowrap last:border-r-0"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-slate-100">{col.name}</span>
                    <span className="text-[10px] font-normal text-cyan-400">
                      {col.inferredType}
                    </span>
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/60">
            {dataset.previewRows.map((row, rowIndex) => (
              <tr
                key={rowIndex}
                className="transition-colors hover:bg-cyan-500/8"
              >
                <td className="border-r border-slate-800/80 px-3 py-2 text-right text-[11px] text-slate-500">
                  {rowIndex + 1}
                </td>
                {row.map((cell, cellIndex) => (
                  <td
                    key={cellIndex}
                    className="max-w-[260px] truncate border-r border-slate-800/40 px-3 py-2 text-slate-300 last:border-r-0"
                    title={cell || undefined}
                  >
                    {cell !== "" ? (
                      cell
                    ) : (
                      <span className="rounded bg-navy-900 px-1.5 py-0.5 text-[10px] text-slate-500 italic">
                        empty
                      </span>
                    )}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
