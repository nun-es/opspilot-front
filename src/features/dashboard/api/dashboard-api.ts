import { apiClient } from "@/lib/api-client";
import type {
  DashboardFilters,
  DashboardOverview,
  DashboardSla,
  DashboardTeams,
  DashboardTrends,
} from "@/features/dashboard/types/dashboard";

function params(filters: DashboardFilters) {
  return {
    from: filters.from,
    to: filters.to,
    ...(filters.teamId ? { teamId: filters.teamId } : {}),
    ...(filters.priority ? { priority: filters.priority } : {}),
  };
}

export async function getDashboardOverview(filters: DashboardFilters) {
  return (await apiClient.get<DashboardOverview>("/dashboard/overview", { params: params(filters) })).data;
}

export async function getDashboardSla(filters: DashboardFilters) {
  return (await apiClient.get<DashboardSla>("/dashboard/sla", { params: params(filters) })).data;
}

export async function getDashboardTeams(filters: DashboardFilters) {
  return (await apiClient.get<DashboardTeams>("/dashboard/teams", { params: params(filters) })).data;
}

export async function getDashboardTrends(filters: DashboardFilters) {
  return (await apiClient.get<DashboardTrends>("/dashboard/trends", { params: params(filters) })).data;
}
