import { beforeEach, describe, expect, it, vi } from "vitest";

const http = vi.hoisted(() => ({ get: vi.fn() }));
vi.mock("@/lib/api-client", () => ({ apiClient: http }));

import * as api from "@/features/dashboard/api/dashboard-api";
import { makeDashboardOverview, makeDashboardSla, makeDashboardTeams, makeDashboardTrends } from "@/features/dashboard/test/dashboard-factories";

describe("dashboard API", () => {
  beforeEach(() => http.get.mockReset());

  it("integrates all four endpoints using the same real filter contract", async () => {
    const filters = { from: "2026-10-01", to: "2026-10-21", teamId: "team-id", priority: "HIGH" as const };
    http.get.mockResolvedValueOnce({ data: makeDashboardOverview() }).mockResolvedValueOnce({ data: makeDashboardSla() }).mockResolvedValueOnce({ data: makeDashboardTeams() }).mockResolvedValueOnce({ data: makeDashboardTrends() });
    await api.getDashboardOverview(filters);
    await api.getDashboardSla(filters);
    await api.getDashboardTeams(filters);
    await api.getDashboardTrends(filters);
    const options = { params: filters };
    expect(http.get.mock.calls).toEqual([
      ["/dashboard/overview", options],
      ["/dashboard/sla", options],
      ["/dashboard/teams", options],
      ["/dashboard/trends", options],
    ]);
  });

  it("does not send empty optional parameters", async () => {
    http.get.mockResolvedValue({ data: makeDashboardOverview() });
    await api.getDashboardOverview({ from: "2026-10-01", to: "2026-10-21" });
    expect(http.get).toHaveBeenCalledWith("/dashboard/overview", { params: { from: "2026-10-01", to: "2026-10-21" } });
  });
});
