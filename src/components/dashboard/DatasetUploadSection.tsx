"use client";

import { useRef, useState, type ChangeEvent, type DragEvent } from "react";
import {
  AlertCircle,
  CheckCircle2,
  FileSpreadsheet,
  Loader2,
  Replace,
  Sparkles,
  UploadCloud,
  X,
} from "lucide-react";
import type { DemoDataset } from "@/types/dataset";
import { CsvValidationError, parseCsvFileToDataset } from "@/lib/csv";
import { cn } from "@/lib/utils/cn";

interface DatasetUploadSectionProps {
  activeUploadedDataset: DemoDataset | null;
  onUploadComplete: (dataset: DemoDataset) => void;
  onRestoreDemo: () => void;
  compact?: boolean;
}

export function DatasetUploadSection({
  activeUploadedDataset,
  onUploadComplete,
  onRestoreDemo,
  compact = false,
}: DatasetUploadSectionProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isParsing, setIsParsing] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const handleFile = async (file: File | undefined) => {
    if (!file) return;
    setErrorMessage(null);
    setSuccessMessage(null);
    setIsParsing(true);

    try {
      const parsedDataset = await parseCsvFileToDataset(file);
      onUploadComplete(parsedDataset);
      setSuccessMessage(
        `${activeUploadedDataset ? "Replaced with" : "Loaded"} "${parsedDataset.name}" (${parsedDataset.fileSizeLabel} · ${parsedDataset.rows.toLocaleString()} rows × ${parsedDataset.columns} columns).`
      );
    } catch (err) {
      if (err instanceof CsvValidationError) {
        setErrorMessage(err.message);
      } else {
        setErrorMessage(
          `Failed to parse "${file.name}". Ensure it is a valid UTF-8 CSV file.`
        );
      }
    } finally {
      setIsParsing(false);
    }
  };

  const onDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    void handleFile(e.dataTransfer.files?.[0]);
  };

  const onFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files?.[0];
    e.target.value = "";
    void handleFile(selected);
  };

  return (
    <section
      aria-label="Dataset Upload"
      className="rounded-2xl border border-slate-800/90 bg-navy-900/80 p-5 sm:p-6 transition-colors hover:border-slate-700"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-base font-semibold text-slate-100">Browser CSV Ingestion</h2>
          <p className="mt-0.5 text-xs text-slate-400">
            Zero-upload local parsing · Files are processed strictly inside your browser
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {activeUploadedDataset && (
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              disabled={isParsing}
              className="inline-flex items-center gap-1.5 rounded-xl border border-cyan-400/40 bg-cyan-500/15 px-3 py-1.5 text-xs font-medium text-cyan-200 transition-all hover:border-cyan-300 hover:bg-cyan-500/25 disabled:opacity-50"
            >
              <Replace className="h-3.5 w-3.5" />
              <span>Replace CSV</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              setErrorMessage(null);
              setSuccessMessage(null);
              onRestoreDemo();
            }}
            className="inline-flex items-center gap-1.5 rounded-xl border border-cyan-500/30 bg-cyan-500/10 px-3 py-1.5 text-xs font-medium text-cyan-300 transition-all hover:border-cyan-400/60 hover:bg-cyan-500/20"
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span>Load Demo Pack</span>
          </button>
        </div>
      </div>

      <div
        role="button"
        tabIndex={0}
        onClick={() => {
          if (!isParsing) inputRef.current?.click();
        }}
        onKeyDown={(e) => {
          if ((e.key === "Enter" || e.key === " ") && !isParsing) {
            e.preventDefault();
            inputRef.current?.click();
          }
        }}
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={onDrop}
        className={cn(
          "mt-4 flex cursor-pointer flex-col items-center justify-center rounded-2xl border border-dashed text-center transition-all duration-200",
          compact ? "px-4 py-6" : "px-6 py-8",
          isDragging
            ? "border-cyan-400 bg-cyan-500/12 shadow-[0_0_28px_rgba(34,211,238,0.18)]"
            : "border-slate-700/90 bg-navy-950/60 hover:border-cyan-500/50 hover:bg-navy-950/90"
        )}
      >
        <input
          ref={inputRef}
          type="file"
          accept=".csv,text/csv"
          onChange={onFileChange}
          className="hidden"
          aria-label="Choose CSV file"
        />

        <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-cyan-500/30 bg-cyan-500/10 text-cyan-300">
          {isParsing ? (
            <Loader2 className="h-6 w-6 animate-spin" />
          ) : (
            <UploadCloud className="h-6 w-6" />
          )}
        </div>

        <p className="mt-3 text-sm font-medium text-slate-100">
          {isParsing ? (
            "Parsing CSV and inferring column types..."
          ) : (
            <>
              Drop your <span className="text-cyan-300">.csv</span> file here, or{" "}
              <span className="text-cyan-400 underline decoration-cyan-500/40 underline-offset-4">
                browse local files
              </span>
            </>
          )}
        </p>
        <p className="mt-1 text-xs text-slate-400">
          {activeUploadedDataset
            ? `Active upload: ${activeUploadedDataset.name} — uploading another file replaces it`
            : "Comma, semicolon, tab, or pipe-delimited CSV up to 50 MB"}
        </p>

        <div className="mt-4 flex flex-wrap items-center justify-center gap-2 text-[11px] font-mono text-slate-400">
          <span className="inline-flex items-center gap-1 rounded-lg border border-slate-800 bg-navy-900 px-2.5 py-1">
            <FileSpreadsheet className="h-3 w-3 text-cyan-400" />
            Type Auto-Inference
          </span>
          <span className="inline-flex items-center gap-1 rounded-lg border border-slate-800 bg-navy-900 px-2.5 py-1">
            100-Row Preview
          </span>
          <span className="inline-flex items-center gap-1 rounded-lg border border-slate-800 bg-navy-900 px-2.5 py-1">
            100% Client-Side
          </span>
        </div>
      </div>

      {errorMessage && (
        <div
          role="alert"
          className="mt-3 flex items-start justify-between gap-2 rounded-xl border border-rose-500/40 bg-rose-500/12 px-3.5 py-2.5 text-xs text-rose-200"
        >
          <div className="flex items-start gap-2">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
            <span>{errorMessage}</span>
          </div>
          <button
            type="button"
            onClick={() => setErrorMessage(null)}
            aria-label="Dismiss error"
            className="rounded p-0.5 text-rose-300 hover:bg-rose-500/20"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {successMessage && !errorMessage && (
        <div className="mt-3 flex items-start justify-between gap-2 rounded-xl border border-cyan-500/35 bg-cyan-500/10 px-3.5 py-2.5 text-xs text-cyan-200">
          <div className="flex items-start gap-2">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-cyan-400" />
            <span>{successMessage}</span>
          </div>
          <button
            type="button"
            onClick={() => setSuccessMessage(null)}
            aria-label="Dismiss notice"
            className="rounded p-0.5 text-cyan-300 hover:bg-cyan-500/20"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}
    </section>
  );
}
