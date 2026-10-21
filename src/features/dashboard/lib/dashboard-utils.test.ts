import { describe, expect, it } from "vitest";

import { completedOutsideSla, dashboardFiltersFromSearch, dashboardFiltersToSearch, defaultDashboardFilters, formatDashboardDay, formatPercent, validateDashboardFilters } from "@/features/dashboard/lib/dashboard-utils";

describe("dashboard utilities", () => {
  it("creates the 30-day UTC default used by the backend", () => {
    expect(defaultDashboardFilters(new Date("2026-10-21T20:00:00Z"))).toEqual({ from: "2026-09-22", to: "2026-10-21" });
  });

  it("validates order and the inclusive 366-day maximum", () => {
    expect(validateDashboardFilters({ from: "2026-10-22", to: "2026-10-21" })).toContain("posterior");
    expect(validateDashboardFilters({ from: "2025-10-21", to: "2026-10-22" })).toContain("366 dias");
    expect(validateDashboardFilters({ from: "2025-10-22", to: "2026-10-22" })).toBeNull();
  });

  it("round-trips valid URL filters and ignores unknown priorities", () => {
    const parsed = dashboardFiltersFromSearch(new URLSearchParams("from=2026-10-01&to=2026-10-21&teamId=t1&priority=HIGH"));
    expect(parsed).toEqual({ from: "2026-10-01", to: "2026-10-21", teamId: "t1", priority: "HIGH" });
    expect(dashboardFiltersToSearch(parsed).toString()).toContain("priority=HIGH");
    expect(dashboardFiltersFromSearch(new URLSearchParams("from=2026-10-01&to=2026-10-21&priority=UNKNOWN"))).not.toHaveProperty("priority");
  });

  it("formats dates and nullable percentages without turning missing data into zero", () => {
    expect(formatDashboardDay("2026-10-21")).toContain("21");
    expect(formatPercent(91.67)).toBe("91,67%");
    expect(formatPercent(null)).toBe("Sem dados suficientes");
    expect(completedOutsideSla(10, 7)).toBe(3);
  });
});
