/**
 * Shared Recharts visual theme configuration aligned with DataPulse's
 * deep navy surfaces and cyan telemetry accents.
 */

export const CHART_THEME = {
  background: "#0A1120",
  surface: "#0F172A",
  gridStroke: "rgba(148, 163, 184, 0.14)",
  axisStroke: "#64748B",
  textPrimary: "#E2E8F0",
  textMuted: "#94A3B8",
  accents: ["#06B6D4", "#38BDF8", "#22D3EE", "#818CF8", "#34D399"] as const,
} as const;
