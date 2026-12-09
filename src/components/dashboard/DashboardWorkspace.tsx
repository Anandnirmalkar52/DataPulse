"use client";

import { useState } from "react";
import { RotateCcw, Sparkles, Zap } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { KpiOverview } from "@/components/dashboard/KpiOverview";
import { DatasetUploadSection } from "@/components/dashboard/DatasetUploadSection";
import { CsvPreviewTable } from "@/components/dashboard/CsvPreviewTable";
import { DataQualityCard } from "@/components/dashboard/DataQualityCard";
import { DatasetChartsGrid } from "@/components/dashboard/DatasetChartsGrid";
import { RecentDatasetsTable } from "@/components/dashboard/RecentDatasetsTable";
import { InsightsAndAnomaliesPanel } from "@/components/dashboard/InsightsAndAnomaliesPanel";
import { IntelligenceEnginePanel } from "@/components/dashboard/IntelligenceEnginePanel";
import { AdvancedAnalyticsView } from "@/components/dashboard/AdvancedAnalyticsView";
import { DecisionRecommendationsPanel } from "@/components/dashboard/DecisionRecommendationsPanel";
import { BRAND } from "@/lib/constants/brand";
import { DEMO_DATASETS } from "@/lib/mock/dashboardData";
import type { DashboardTab, DemoDataset } from "@/types/dataset";

export function DashboardWorkspace() {
  const [activeTab, setActiveTab] = useState<DashboardTab>("overview");
  const [datasets, setDatasets] = useState<DemoDataset[]>(DEMO_DATASETS);
  const [activeDatasetId, setActiveDatasetId] = useState<string | null>(
    DEMO_DATASETS[0]?.id ?? null
  );
  const [searchQuery, setSearchQuery] = useState("");

  const activeDataset =
    datasets.find((ds) => ds.id === activeDatasetId) ?? datasets[0] ?? null;
  const activeUploadedDataset =
    datasets.find((ds) => ds.source === "upload") ?? null;

  const handleUploadComplete = (uploaded: DemoDataset) => {
    setDatasets((prev) => [uploaded, ...prev.filter((ds) => ds.source !== "upload")]);
    setActiveDatasetId(uploaded.id);
  };

  const handleRemoveDataset = (id: string) => {
    setDatasets((prev) => {
      const next = prev.filter((ds) => ds.id !== id);
      if (activeDatasetId === id) {
        setActiveDatasetId(next[0]?.id ?? null);
      }
      return next;
    });
  };

  const handleClearAll = () => {
    setDatasets([]);
    setActiveDatasetId(null);
  };

  const handleRestoreDemo = () => {
    setDatasets((prev) => {
      const uploaded = prev.find((ds) => ds.source === "upload");
      return uploaded ? [uploaded, ...DEMO_DATASETS] : DEMO_DATASETS;
    });
    setActiveDatasetId(DEMO_DATASETS[0]?.id ?? null);
    setSearchQuery("");
  };

  return (
    <AppShell
      activeTab={activeTab}
      onSelectTab={setActiveTab}
      activeDatasetName={activeDataset?.name ?? null}
      onQuickUploadClick={() => setActiveTab("upload")}
    >
      <div className="space-y-6">
        {/* Top Workspace Banner */}
        <section className="relative overflow-hidden rounded-2xl border border-slate-800/90 bg-gradient-to-br from-navy-900 via-navy-900 to-navy-850 p-5 sm:p-7 shadow-[0_20px_50px_rgba(2,6,23,0.6)]">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 -right-24 h-64 w-64 rounded-full bg-cyan-500/10 blur-3xl"
          />
          <div className="relative flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="space-y-2">
              <div className="inline-flex items-center gap-2 rounded-full border border-cyan-500/30 bg-cyan-500/10 px-3 py-1 text-xs font-medium text-cyan-300">
                <Zap className="h-3.5 w-3.5" />
                <span>{BRAND.track}</span>
              </div>
              <h1 className="text-xl font-semibold tracking-tight text-slate-50 sm:text-3xl">
                {BRAND.name}{" "}
                <span className="bg-gradient-to-r from-cyan-300 via-cyan-400 to-sky-400 bg-clip-text text-transparent">
                  Autonomous Intelligence
                </span>
              </h1>
              <p className="text-xs sm:text-sm text-slate-300">
                <span className="font-medium text-cyan-300">{BRAND.tagline}</span> — Browser-native
                statistical profiling, anomaly visualization, and prioritized decision briefs.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              {datasets.length > 0 ? (
                <button
                  type="button"
                  onClick={handleClearAll}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700/80 bg-navy-950/80 px-3.5 py-2 text-xs font-medium text-slate-300 transition-colors hover:border-cyan-500/40 hover:text-cyan-200"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>Preview Empty State</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleRestoreDemo}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-cyan-400/50 bg-cyan-500/15 px-4 py-2 text-xs font-medium text-cyan-200 transition-all hover:bg-cyan-500/25"
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>Restore Demo Data</span>
                </button>
              )}
            </div>
          </div>
        </section>

        {/* KPI Cards on Overview & Quality */}
        {(activeTab === "overview" || activeTab === "quality") && (
          <KpiOverview datasets={datasets} activeDataset={activeDataset} />
        )}

        {/* Overview Tab */}
        {activeTab === "overview" && (
          <>
            <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
              <div className="xl:col-span-7">
                <DatasetUploadSection
                  activeUploadedDataset={activeUploadedDataset}
                  onUploadComplete={handleUploadComplete}
                  onRestoreDemo={handleRestoreDemo}
                />
              </div>
              <div className="xl:col-span-5">
                <DataQualityCard dataset={activeDataset} />
              </div>
            </div>

            <DecisionRecommendationsPanel
              dataset={activeDataset}
              onUploadTabClick={() => setActiveTab("upload")}
            />

            <CsvPreviewTable
              dataset={activeDataset}
              onReplaceClick={() => setActiveTab("upload")}
            />

            <AdvancedAnalyticsView
              dataset={activeDataset}
              onUploadTabClick={() => setActiveTab("upload")}
            />

            {!activeDataset?.intelligence && (
              <DatasetChartsGrid dataset={activeDataset} />
            )}

            <RecentDatasetsTable
              datasets={datasets}
              activeDatasetId={activeDataset?.id ?? null}
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
              onSelectDataset={setActiveDatasetId}
              onRemoveDataset={handleRemoveDataset}
              onClearAll={handleClearAll}
              onRestoreDemo={handleRestoreDemo}
            />

            <InsightsAndAnomaliesPanel dataset={activeDataset} />

            {activeDataset?.intelligence && (
              <IntelligenceEnginePanel
                dataset={activeDataset}
                onUploadTabClick={() => setActiveTab("upload")}
              />
            )}
          </>
        )}

        {/* Upload & Datasets Tab */}
        {activeTab === "upload" && (
          <div className="space-y-6">
            <DatasetUploadSection
              activeUploadedDataset={activeUploadedDataset}
              onUploadComplete={handleUploadComplete}
              onRestoreDemo={handleRestoreDemo}
            />
            <CsvPreviewTable dataset={activeDataset} />
            <RecentDatasetsTable
              datasets={datasets}
              activeDatasetId={activeDataset?.id ?? null}
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
              onSelectDataset={setActiveDatasetId}
              onRemoveDataset={handleRemoveDataset}
              onClearAll={handleClearAll}
              onRestoreDemo={handleRestoreDemo}
            />
          </div>
        )}

        {/* Quality & Analytics Tab */}
        {activeTab === "quality" && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
              <div className="xl:col-span-4">
                <DataQualityCard dataset={activeDataset} />
              </div>
              <div className="xl:col-span-8">
                <DatasetChartsGrid dataset={activeDataset} />
              </div>
            </div>
            <AdvancedAnalyticsView
              dataset={activeDataset}
              onUploadTabClick={() => setActiveTab("upload")}
            />
          </div>
        )}

        {/* Insights & Decisions Tab */}
        {activeTab === "insights" && (
          <div className="space-y-6">
            <DecisionRecommendationsPanel
              dataset={activeDataset}
              onUploadTabClick={() => setActiveTab("upload")}
            />
            <InsightsAndAnomaliesPanel dataset={activeDataset} />
            <IntelligenceEnginePanel
              dataset={activeDataset}
              onUploadTabClick={() => setActiveTab("upload")}
            />
            <RecentDatasetsTable
              datasets={datasets}
              activeDatasetId={activeDataset?.id ?? null}
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
              onSelectDataset={setActiveDatasetId}
              onRemoveDataset={handleRemoveDataset}
              onClearAll={handleClearAll}
              onRestoreDemo={handleRestoreDemo}
            />
          </div>
        )}
      </div>
    </AppShell>
  );
}
