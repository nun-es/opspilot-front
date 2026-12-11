import type { TicketFilters, TicketSort } from "@/features/tickets/lib/ticket-utils";
import { ticketPriorities, ticketStatuses } from "@/features/tickets/types/ticket";

const sorts: TicketSort[] = ["created-desc", "created-asc", "priority-desc", "priority-asc"];
export const defaultTicketFilters: TicketFilters = { search: "", status: "ALL", priority: "ALL", teamId: "", sort: "created-desc" };

function oneOf<T extends string>(value: string | null, allowed: readonly T[], fallback: T): T {
  return value && (allowed as readonly string[]).includes(value) ? (value as T) : fallback;
}

/** Reads the ticket list state from the URL; invalid values fall back to the defaults. Pages are 1-based in the URL. */
export function ticketListFromSearch(params: URLSearchParams): { filters: TicketFilters; page: number } {
  const page = Number.parseInt(params.get("page") || "", 10);
  return {
    filters: {
      search: params.get("q") || "",
      status: oneOf(params.get("status"), ticketStatuses, "ALL"),
      priority: oneOf(params.get("priority"), ticketPriorities, "ALL"),
      teamId: params.get("team") || "",
      sort: oneOf(params.get("sort"), sorts, defaultTicketFilters.sort),
    },
    page: Number.isFinite(page) && page > 1 ? page - 1 : 0,
  };
}

export function ticketListToSearch(filters: TicketFilters, page: number) {
  const params = new URLSearchParams();
  if (filters.search) params.set("q", filters.search);
  if (filters.status !== "ALL") params.set("status", filters.status);
  if (filters.priority !== "ALL") params.set("priority", filters.priority);
  if (filters.teamId) params.set("team", filters.teamId);
  if (filters.sort !== defaultTicketFilters.sort) params.set("sort", filters.sort);
  if (page > 0) params.set("page", String(page + 1));
  return params;
}

