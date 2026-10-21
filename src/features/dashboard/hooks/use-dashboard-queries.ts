import { useQuery } from "@tanstack/react-query";

import * as dashboardApi from "@/features/dashboard/api/dashboard-api";
import type { DashboardFilters } from "@/features/dashboard/types/dashboard";

export const dashboardKeys = {
  all: ["dashboard"] as const,
  overview: (filters: DashboardFilters) => [...dashboardKeys.all, "overview", filters] as const,
  sla: (filters: DashboardFilters) => [...dashboardKeys.all, "sla", filters] as const,
  teams: (filters: DashboardFilters) => [...dashboardKeys.all, "teams", filters] as const,
  trends: (filters: DashboardFilters) => [...dashboardKeys.all, "trends", filters] as const,
};

export function useDashboardQueries(filters: DashboardFilters, enabled = true) {
  const overview = useQuery({
    queryKey: dashboardKeys.overview(filters),
    queryFn: () => dashboardApi.getDashboardOverview(filters),
    enabled,
  });
  const sla = useQuery({
    queryKey: dashboardKeys.sla(filters),
    queryFn: () => dashboardApi.getDashboardSla(filters),
    enabled,
  });
  const teams = useQuery({
    queryKey: dashboardKeys.teams(filters),
    queryFn: () => dashboardApi.getDashboardTeams(filters),
    enabled,
  });
  const trends = useQuery({
    queryKey: dashboardKeys.trends(filters),
    queryFn: () => dashboardApi.getDashboardTrends(filters),
    enabled,
  });
  return { overview, sla, teams, trends };
}
