import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { renderHook, waitFor } from "@testing-library/react";
import type { PropsWithChildren } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const api = vi.hoisted(() => ({ overview: vi.fn(), sla: vi.fn(), teams: vi.fn(), trends: vi.fn() }));
vi.mock("@/features/dashboard/api/dashboard-api", () => ({ getDashboardOverview: api.overview, getDashboardSla: api.sla, getDashboardTeams: api.teams, getDashboardTrends: api.trends }));

import { dashboardKeys, useDashboardQueries } from "@/features/dashboard/hooks/use-dashboard-queries";
import { makeDashboardOverview, makeDashboardSla, makeDashboardTeams, makeDashboardTrends } from "@/features/dashboard/test/dashboard-factories";

describe("dashboard queries", () => {
  let client: QueryClient;
  let wrapper: ({ children }: PropsWithChildren) => JSX.Element;

  beforeEach(() => {
    client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    wrapper = ({ children }) => <QueryClientProvider client={client}>{children}</QueryClientProvider>;
    api.overview.mockReset().mockResolvedValue(makeDashboardOverview());
    api.sla.mockReset().mockResolvedValue(makeDashboardSla());
    api.teams.mockReset().mockResolvedValue(makeDashboardTeams());
    api.trends.mockReset().mockResolvedValue(makeDashboardTrends());
  });
  afterEach(() => client.clear());

  it("loads all modules with coordinated filters and independent cache keys", async () => {
    const filters = { from: "2026-10-01", to: "2026-10-21", priority: "CRITICAL" as const };
    const { result } = renderHook(() => useDashboardQueries(filters), { wrapper });
    await waitFor(() => expect(result.current.overview.isSuccess && result.current.sla.isSuccess && result.current.teams.isSuccess && result.current.trends.isSuccess).toBe(true));
    expect(api.overview).toHaveBeenCalledWith(filters);
    expect(api.sla).toHaveBeenCalledWith(filters);
    expect(api.teams).toHaveBeenCalledWith(filters);
    expect(api.trends).toHaveBeenCalledWith(filters);
    expect(dashboardKeys.overview(filters)).toEqual(["dashboard", "overview", filters]);
    expect(dashboardKeys.trends(filters)).toEqual(["dashboard", "trends", filters]);
  });

  it("does not request protected data when disabled", () => {
    renderHook(() => useDashboardQueries({ from: "2026-10-01", to: "2026-10-21" }, false), { wrapper });
    expect(api.overview).not.toHaveBeenCalled();
    expect(api.sla).not.toHaveBeenCalled();
    expect(api.teams).not.toHaveBeenCalled();
    expect(api.trends).not.toHaveBeenCalled();
  });
});
