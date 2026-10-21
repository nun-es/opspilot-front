import type { DashboardOverview, DashboardSla, DashboardTeams, DashboardTrends } from "@/features/dashboard/types/dashboard";

const base = { from: "2026-09-22", to: "2026-10-21", teamId: null, priority: null } as const;

export function makeDashboardOverview(overrides: Partial<DashboardOverview> = {}): DashboardOverview {
  return { ...base, totalTickets: 42, activeTickets: 18, atRiskTickets: 4, breachedTickets: 3, resolvedWithSla: 20, resolvedWithinSla: 17, resolutionSlaCompliancePercent: 85, ...overrides };
}

export function makeDashboardSla(overrides: Partial<DashboardSla> = {}): DashboardSla {
  return { ...base, firstResponseCompleted: 30, firstResponseWithinSla: 27, firstResponseCompliancePercent: 90, resolutionCompleted: 20, resolutionWithinSla: 17, resolutionCompliancePercent: 85, firstResponseOverdue: 2, resolutionOverdue: 3, ...overrides };
}

export function makeDashboardTeams(overrides: Partial<DashboardTeams> = {}): DashboardTeams {
  return { ...base, teams: [{ teamId: "22222222-2222-4222-8222-222222222222", teamName: "Plataforma", totalTickets: 25, activeTickets: 10, atRiskTickets: 2, breachedTickets: 1, resolutionCompleted: 12, resolutionWithinSla: 11, resolutionCompliancePercent: 91.67 }, { teamId: "33333333-3333-4333-8333-333333333333", teamName: "Equipe sem tickets", totalTickets: 0, activeTickets: 0, atRiskTickets: 0, breachedTickets: 0, resolutionCompleted: 0, resolutionWithinSla: 0, resolutionCompliancePercent: null }, { teamId: null, teamName: "Sem equipe", totalTickets: 2, activeTickets: 2, atRiskTickets: 1, breachedTickets: 0, resolutionCompleted: 0, resolutionWithinSla: 0, resolutionCompliancePercent: null }], ...overrides };
}

export function makeDashboardTrends(overrides: Partial<DashboardTrends> = {}): DashboardTrends {
  return { ...base, days: [{ day: "2026-10-19", createdTickets: 4, resolvedTickets: 2 }, { day: "2026-10-20", createdTickets: 3, resolvedTickets: 5 }, { day: "2026-10-21", createdTickets: 2, resolvedTickets: 1 }], ...overrides };
}
