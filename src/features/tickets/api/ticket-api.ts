import { apiClient } from "@/lib/api-client";
import type { CreateTicketPayload, ManagedService, Team, TeamMember, Ticket, TicketComment, TicketHistoryItem, TicketPage, TicketPriority, TicketStatus, TicketSummary, UpdateTicketPayload } from "@/features/tickets/types/ticket";
import type { TicketFilters } from "@/features/tickets/lib/ticket-utils";

export interface TicketPageParams extends TicketFilters { page: number; size: number }
export async function listTickets({ page, size, search, status, priority, teamId, sort }: TicketPageParams) {
  return (await apiClient.get<TicketPage>("/tickets", { params: { page, size, sort, ...(search.trim() && { search: search.trim() }), ...(status !== "ALL" && { status }), ...(priority !== "ALL" && { priority }), ...(teamId && { teamId }) } })).data;
}
export async function getTicketSummary() { return (await apiClient.get<TicketSummary>("/tickets/summary")).data; }
export async function getTicket(ticketId: string) { return (await apiClient.get<Ticket>(`/tickets/${ticketId}`)).data; }
export async function createTicket(payload: CreateTicketPayload) { return (await apiClient.post<Ticket>("/tickets", payload)).data; }
export async function updateTicket(ticketId: string, payload: UpdateTicketPayload) { return (await apiClient.put<Ticket>(`/tickets/${ticketId}`, payload)).data; }
export async function changeTicketPriority(ticketId: string, priority: TicketPriority) { return (await apiClient.patch<Ticket>(`/tickets/${ticketId}/priority`, { priority })).data; }
export async function changeTicketStatus(ticketId: string, status: TicketStatus) { return (await apiClient.patch<Ticket>(`/tickets/${ticketId}/status`, { status })).data; }
export async function assignTicketUser(ticketId: string, userId: string) { return (await apiClient.patch<Ticket>(`/tickets/${ticketId}/assignee`, { userId })).data; }
export async function assignTicketTeam(ticketId: string, teamId: string) { return (await apiClient.patch<Ticket>(`/tickets/${ticketId}/team`, { teamId })).data; }
export async function resolveTicket(ticketId: string, resolutionDescription: string) { return (await apiClient.post<Ticket>(`/tickets/${ticketId}/resolve`, { resolutionDescription })).data; }
export async function listTicketComments(ticketId: string) { return (await apiClient.get<TicketComment[]>(`/tickets/${ticketId}/comments`)).data; }
export async function addTicketComment(ticketId: string, content: string, internal: boolean) { return (await apiClient.post<TicketComment>(`/tickets/${ticketId}/comments`, { content, internal })).data; }
export async function listTicketHistory(ticketId: string) { return (await apiClient.get<TicketHistoryItem[]>(`/tickets/${ticketId}/history`)).data; }
export async function listManagedServices() { return (await apiClient.get<ManagedService[]>("/services")).data; }
export async function listTeams() { return (await apiClient.get<Team[]>("/teams")).data; }
export async function listTeamMembers(teamId: string) { return (await apiClient.get<TeamMember[]>(`/teams/${teamId}/members`)).data; }
