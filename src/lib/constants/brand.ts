import type { DashboardTab, PipelineStage } from "@/types/dataset";

export const BRAND = {
  name: "DataPulse",
  tagline: "Upload. Analyze. Discover. Decide.",
  track: "Intelligence & Prediction — Make Data Think.",
  stageLabel: "Local Engine · Interactive Preview",
  description:
    "Autonomous browser-native data intelligence platform powered by deterministic statistical algorithms and rule-based reasoning — zero external AI APIs, zero backend dependencies.",
} as const;

export interface NavItem {
  id: DashboardTab;
  label: string;
  badge?: string;
}

export const WORKSPACE_NAV_ITEMS: NavItem[] = [
  { id: "overview", label: "Dashboard Overview" },
  { id: "upload", label: "Upload & Datasets", badge: "CSV" },
  { id: "quality", label: "Quality & Analytics" },
  { id: "insights", label: "Insights & Decisions" },
];

export const PIPELINE_STAGES: PipelineStage[] = [
  {
    id: "upload",
    step: "01",
    label: "Upload",
    summary: "Browser-local CSV streaming & schema detection",
    status: "active",
  },
  {
    id: "analyze",
    step: "02",
    label: "Analyze",
    summary: "Deterministic profiling, distributions & data hygiene",
    status: "active",
  },
  {
    id: "discover",
    step: "03",
    label: "Discover",
    summary: "Correlation heatmaps, outliers & trend decomposition",
    status: "active",
  },
  {
    id: "decide",
    step: "04",
    label: "Decide",
    summary: "Prioritized recommendations & executive decision briefs",
    status: "active",
  },
];
