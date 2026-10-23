import { keepPreviousData, useMutation, useQueries, useQuery, useQueryClient } from "@tanstack/react-query";

import * as ticketApi from "@/features/tickets/api/ticket-api";
import type { TicketPageParams } from "@/features/tickets/api/ticket-api";
import type { CreateTicketPayload, Team, Ticket, TicketPriority, TicketStatus, UpdateTicketPayload } from "@/features/tickets/types/ticket";

export const ticketKeys = {
  all: ["tickets"] as const,
  pages: ["tickets", "pages"] as const,
  page: (params: TicketPageParams) => [...ticketKeys.pages, params] as const,
  summary: ["tickets", "summary"] as const,
  detail: (id: string) => ["tickets", id] as const,
  comments: (id: string) => ["tickets", id, "comments"] as const,
  history: (id: string) => ["tickets", id, "history"] as const,
  services: ["managed-services"] as const,
  teams: ["teams"] as const,
  members: (teamId: string) => ["teams", teamId, "members"] as const,
  allMembers: (teamIds: string[]) => ["teams", "all-members", ...teamIds] as const,
};

export function useTickets(params: TicketPageParams) {
  return useQuery({ queryKey: ticketKeys.page(params), queryFn: () => ticketApi.listTickets(params),
    placeholderData: (previous, query) => {
      const old = query?.queryKey[2] as TicketPageParams | undefined;
      return old && old.search === params.search && old.status === params.status && old.priority === params.priority && old.teamId === params.teamId && old.sort === params.sort
        ? keepPreviousData(previous) : undefined;
    },
  });
}
export function useTicketSummary() { return useQuery({ queryKey: ticketKeys.summary, queryFn: ticketApi.getTicketSummary }); }
export function useTicket(ticketId: string) { return useQuery({ queryKey: ticketKeys.detail(ticketId), queryFn: () => ticketApi.getTicket(ticketId), enabled: Boolean(ticketId) }); }
export function useTicketDetails(ticketIds: string[]) { return useQueries({ queries: ticketIds.map((ticketId) => ({ queryKey: ticketKeys.detail(ticketId), queryFn: () => ticketApi.getTicket(ticketId), staleTime: 60_000, retry: false })) }); }
export function useManagedServices() { return useQuery({ queryKey: ticketKeys.services, queryFn: ticketApi.listManagedServices }); }
export function useTeams(enabled = true) { return useQuery({ queryKey: ticketKeys.teams, queryFn: ticketApi.listTeams, enabled }); }
export function useTeamMembers(teamId?: string | null, enabled = true) { return useQuery({ queryKey: ticketKeys.members(teamId || "none"), queryFn: () => ticketApi.listTeamMembers(teamId!), enabled: enabled && Boolean(teamId) }); }
export function useAllTeamMembers(teams: Team[], enabled = true) {
  const teamIds = teams.map((team) => team.id).sort();
  return useQuery({
    queryKey: ticketKeys.allMembers(teamIds),
    queryFn: async () => {
      const lists = await Promise.all(teamIds.map(ticketApi.listTeamMembers));
      return Array.from(new Map(lists.flat().map((member) => [member.userId, member])).values());
    },
    enabled: enabled && teamIds.length > 0,
  });
}
export function useTicketComments(ticketId: string) { return useQuery({ queryKey: ticketKeys.comments(ticketId), queryFn: () => ticketApi.listTicketComments(ticketId), enabled: Boolean(ticketId) }); }
export function useTicketHistory(ticketId: string) { return useQuery({ queryKey: ticketKeys.history(ticketId), queryFn: () => ticketApi.listTicketHistory(ticketId), enabled: Boolean(ticketId) }); }

function useTicketMutation<TVariables>(ticketId: string, mutationFn: (variables: TVariables) => Promise<Ticket>, includeHistory = true) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn,
    onSuccess: (ticket) => {
      queryClient.setQueryData(ticketKeys.detail(ticketId), ticket);
      void queryClient.invalidateQueries({ queryKey: ticketKeys.all });
      if (includeHistory) void queryClient.invalidateQueries({ queryKey: ticketKeys.history(ticketId) });
    },
  });
}

export function useCreateTicket() {
  const queryClient = useQueryClient();
  return useMutation({ mutationFn: (payload: CreateTicketPayload) => ticketApi.createTicket(payload), onSuccess: () => void queryClient.invalidateQueries({ queryKey: ticketKeys.all }) });
}
export function useUpdateTicket(ticketId: string) { return useTicketMutation(ticketId, (payload: UpdateTicketPayload) => ticketApi.updateTicket(ticketId, payload)); }
export function useChangeTicketPriority(ticketId: string) { return useTicketMutation(ticketId, (priority: TicketPriority) => ticketApi.changeTicketPriority(ticketId, priority)); }
export function useChangeTicketStatus(ticketId: string) { return useTicketMutation(ticketId, (status: TicketStatus) => ticketApi.changeTicketStatus(ticketId, status)); }
export function useAssignTicketTeam(ticketId: string) { return useTicketMutation(ticketId, (teamId: string) => ticketApi.assignTicketTeam(ticketId, teamId)); }
export function useAssignTicketUser(ticketId: string) { return useTicketMutation(ticketId, (userId: string) => ticketApi.assignTicketUser(ticketId, userId)); }
export function useResolveTicket(ticketId: string) { return useTicketMutation(ticketId, (description: string) => ticketApi.resolveTicket(ticketId, description)); }

export function useAddTicketComment(ticketId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ content, internal }: { content: string; internal: boolean }) => ticketApi.addTicketComment(ticketId, content, internal),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ticketKeys.comments(ticketId) });
      void queryClient.invalidateQueries({ queryKey: ticketKeys.detail(ticketId) });
      void queryClient.invalidateQueries({ queryKey: ticketKeys.all });
    },
  });
}
