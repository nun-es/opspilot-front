import type { TicketAiAnalysis } from "@/features/ai-analysis/types/ai-analysis";
import type { Ticket } from "@/features/tickets/types/ticket";
import { apiClient } from "@/lib/api-client";

export async function getTicketAiAnalysis(ticketId: string) {
  return (await apiClient.get<TicketAiAnalysis>(`/tickets/${ticketId}/ai-analysis`)).data;
}

export async function acceptTicketAiAnalysis(ticketId: string) {
  return (await apiClient.post<Ticket>(`/tickets/${ticketId}/ai-analysis/accept`)).data;
}

export async function rejectTicketAiAnalysis(ticketId: string) {
  return (await apiClient.post<TicketAiAnalysis>(`/tickets/${ticketId}/ai-analysis/reject`)).data;
}
export async function retryTicketAiAnalysis(ticketId:string){return(await apiClient.post<TicketAiAnalysis>(`/tickets/${ticketId}/ai-analysis/retry`)).data;}
