import { keepPreviousData, useQuery } from "@tanstack/react-query";

import * as slaApi from "@/features/sla/api/sla-alert-api";

export const slaAlertKeys = {
  all: ["sla-alerts"] as const,
  page: (page: number, size: number) => ["sla-alerts", "page", page, size] as const,
  detail: (alertId: string) => ["sla-alerts", alertId] as const,
  ticket: (ticketId: string, page: number, size: number) => ["sla-alerts", "ticket", ticketId, page, size] as const,
};

export function useSlaAlerts(page: number, size: number, enabled = true) {
  return useQuery({ queryKey: slaAlertKeys.page(page, size), queryFn: () => slaApi.listSlaAlerts({ page, size }), placeholderData: keepPreviousData, enabled });
}

export function useSlaAlert(alertId: string) {
  return useQuery({ queryKey: slaAlertKeys.detail(alertId), queryFn: () => slaApi.getSlaAlert(alertId), enabled: Boolean(alertId) });
}

export function useTicketSlaAlerts(ticketId: string, page = 0, size = 20, enabled = true) {
  return useQuery({ queryKey: slaAlertKeys.ticket(ticketId, page, size), queryFn: () => slaApi.listTicketSlaAlerts(ticketId, { page, size }), enabled: enabled && Boolean(ticketId) });
}
