import type { DashboardFilters } from "@/features/dashboard/types/dashboard";
import { ticketPriorities, type TicketPriority } from "@/features/tickets/types/ticket";

const DAY_MS = 86_400_000;
export const MAX_DASHBOARD_RANGE_DAYS = 366;

export function utcDateString(date = new Date()) {
  return date.toISOString().slice(0, 10);
}

export function defaultDashboardFilters(today = new Date()): DashboardFilters {
  const end = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate()));
  const start = new Date(end.getTime() - 29 * DAY_MS);
  return { from: utcDateString(start), to: utcDateString(end) };
}

export function dashboardFiltersFromSearch(search: URLSearchParams, today = new Date()): DashboardFilters {
  const defaults = defaultDashboardFilters(today);
  const priority = search.get("priority");
  const filters: DashboardFilters = {
    from: search.get("from") || defaults.from,
    to: search.get("to") || defaults.to,
    ...(search.get("teamId") ? { teamId: search.get("teamId")! } : {}),
    ...(priority && ticketPriorities.includes(priority as TicketPriority)
      ? { priority: priority as TicketPriority }
      : {}),
  };
  return validateDashboardFilters(filters) ? defaults : filters;
}

export function dashboardFiltersToSearch(filters: DashboardFilters) {
  const search = new URLSearchParams({ from: filters.from, to: filters.to });
  if (filters.teamId) search.set("teamId", filters.teamId);
  if (filters.priority) search.set("priority", filters.priority);
  return search;
}

export function validateDashboardFilters(filters: DashboardFilters): string | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(filters.from) || !/^\d{4}-\d{2}-\d{2}$/.test(filters.to)) {
    return "Informe as datas inicial e final.";
  }
  const from = Date.parse(`${filters.from}T00:00:00Z`);
  const to = Date.parse(`${filters.to}T00:00:00Z`);
  if (Number.isNaN(from) || Number.isNaN(to)) return "Informe um período válido.";
  if (from > to) return "A data inicial não pode ser posterior à data final.";
  if (Math.round((to - from) / DAY_MS) >= MAX_DASHBOARD_RANGE_DAYS) {
    return "O período máximo permitido é de 366 dias inclusivos.";
  }
  return null;
}

export function formatDashboardDay(day: string, style: "short" | "long" = "short") {
  const date = new Date(`${day}T00:00:00Z`);
  if (Number.isNaN(date.getTime())) return day;
  return new Intl.DateTimeFormat("pt-BR", style === "long"
    ? { day: "2-digit", month: "long", year: "numeric", timeZone: "UTC" }
    : { day: "2-digit", month: "short", timeZone: "UTC" }).format(date);
}

export function formatPercent(value: number | null) {
  if (value === null) return "Sem dados suficientes";
  return new Intl.NumberFormat("pt-BR", { minimumFractionDigits: 1, maximumFractionDigits: 2 }).format(value) + "%";
}

export function completedOutsideSla(completed: number, withinSla: number) {
  return Math.max(completed - withinSla, 0);
}
