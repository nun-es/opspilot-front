import type { TicketPriority } from "@/features/tickets/types/ticket";

export interface DashboardFilters {
  from: string;
  to: string;
  teamId?: string;
  priority?: TicketPriority;
}

interface DashboardResponseBase {
  from: string;
  to: string;
  teamId: string | null;
  priority: TicketPriority | null;
}

export interface DashboardOverview extends DashboardResponseBase {
  totalTickets: number;
  activeTickets: number;
  atRiskTickets: number;
  breachedTickets: number;
  resolvedWithSla: number;
  resolvedWithinSla: number;
  resolutionSlaCompliancePercent: number | null;
}

export interface DashboardSla extends DashboardResponseBase {
  firstResponseCompleted: number;
  firstResponseWithinSla: number;
  firstResponseCompliancePercent: number | null;
  resolutionCompleted: number;
  resolutionWithinSla: number;
  resolutionCompliancePercent: number | null;
  firstResponseOverdue: number;
  resolutionOverdue: number;
}

export interface DashboardTeamMetrics {
  teamId: string | null;
  teamName: string;
  totalTickets: number;
  activeTickets: number;
  atRiskTickets: number;
  breachedTickets: number;
  resolutionCompleted: number;
  resolutionWithinSla: number;
  resolutionCompliancePercent: number | null;
}

export interface DashboardTeams extends DashboardResponseBase {
  teams: DashboardTeamMetrics[];
}

export interface DashboardDailyTrend {
  day: string;
  createdTickets: number;
  resolvedTickets: number;
}

export interface DashboardTrends extends DashboardResponseBase {
  days: DashboardDailyTrend[];
}
