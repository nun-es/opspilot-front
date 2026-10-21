import type { SlaAlert, SpringPage } from "@/features/sla/types/sla-alert";
import { apiClient } from "@/lib/api-client";

export interface SlaAlertPageParams { page: number; size: number }

export async function listSlaAlerts({ page, size }: SlaAlertPageParams) {
  return (await apiClient.get<SpringPage<SlaAlert>>("/sla-alerts", { params: { page, size, sort: "createdAt,desc" } })).data;
}

export async function getSlaAlert(alertId: string) {
  return (await apiClient.get<SlaAlert>(`/sla-alerts/${alertId}`)).data;
}

export async function listTicketSlaAlerts(ticketId: string, { page, size }: SlaAlertPageParams) {
  return (await apiClient.get<SpringPage<SlaAlert>>(`/tickets/${ticketId}/sla-alerts`, { params: { page, size, sort: "createdAt,desc" } })).data;
}
