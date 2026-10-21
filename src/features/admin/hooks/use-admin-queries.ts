import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import * as api from "@/features/admin/api/admin-api";
import type { InviteUserPayload, ServicePayload, ServiceStatus, SlaPolicyPayload, TeamPayload } from "@/features/admin/types/admin";
import { ticketKeys } from "@/features/tickets/hooks/use-ticket-queries";

export const adminKeys = {
  team: (id: string) => ["admin", "teams", id] as const,
  policies: ["admin", "sla-policies"] as const,
  users: ["admin", "users"] as const,
};

export function useAdminTeams(enabled = true) { return useQuery({ queryKey: ticketKeys.teams, queryFn: api.listTeams, enabled }); }
export function useAdminTeam(id: string, enabled = true) { return useQuery({ queryKey: adminKeys.team(id), queryFn: () => api.getTeam(id), enabled: enabled && Boolean(id) }); }
export function useAdminTeamMembers(id: string, enabled = true) { return useQuery({ queryKey: ticketKeys.members(id), queryFn: () => api.listTeamMembers(id), enabled: enabled && Boolean(id) }); }
export function useAdminServices(enabled = true) { return useQuery({ queryKey: ticketKeys.services, queryFn: api.listServices, enabled }); }
export function useSlaPolicies(enabled = true) { return useQuery({ queryKey: adminKeys.policies, queryFn: api.listSlaPolicies, enabled }); }
export function useOrganizationUsers(enabled = true) { return useQuery({ queryKey: adminKeys.users, queryFn: api.listUsers, enabled }); }

function invalidate(queryClient: ReturnType<typeof useQueryClient>, key: readonly unknown[]) { return queryClient.invalidateQueries({ queryKey: key }); }

export function useCreateTeam() { const qc = useQueryClient(); return useMutation({ mutationFn: api.createTeam, onSuccess: () => void invalidate(qc, ticketKeys.teams) }); }
export function useUpdateTeam(id: string) { const qc = useQueryClient(); return useMutation({ mutationFn: (payload: TeamPayload) => api.updateTeam(id, payload), onSuccess: (team) => { qc.setQueryData(adminKeys.team(id), team); void invalidate(qc, ticketKeys.teams); } }); }
export function useDeleteTeam() { const qc = useQueryClient(); return useMutation({ mutationFn: api.deleteTeam, onSuccess: () => void invalidate(qc, ticketKeys.teams) }); }
export function useAddTeamMember(id: string) { const qc = useQueryClient(); return useMutation({ mutationFn: (userId: string) => api.addTeamMember(id, userId), onSuccess: () => void invalidate(qc, ticketKeys.members(id)) }); }
export function useRemoveTeamMember(id: string) { const qc = useQueryClient(); return useMutation({ mutationFn: (userId: string) => api.removeTeamMember(id, userId), onSuccess: () => void invalidate(qc, ticketKeys.members(id)) }); }

export function useCreateService() { const qc = useQueryClient(); return useMutation({ mutationFn: api.createService, onSuccess: () => void invalidate(qc, ticketKeys.services) }); }
export function useUpdateService(id: string) { const qc = useQueryClient(); return useMutation({ mutationFn: (payload: ServicePayload) => api.updateService(id, payload), onSuccess: () => void invalidate(qc, ticketKeys.services) }); }
export function useUpdateServiceStatus(id: string) { const qc = useQueryClient(); return useMutation({ mutationFn: (status: ServiceStatus) => api.updateServiceStatus(id, status), onSuccess: () => void invalidate(qc, ticketKeys.services) }); }
export function useDeleteService() { const qc = useQueryClient(); return useMutation({ mutationFn: api.deleteService, onSuccess: () => void invalidate(qc, ticketKeys.services) }); }

export function useCreateSlaPolicy() { const qc = useQueryClient(); return useMutation({ mutationFn: api.createSlaPolicy, onSuccess: () => void invalidate(qc, adminKeys.policies) }); }
export function useUpdateSlaPolicy(id: string) { const qc = useQueryClient(); return useMutation({ mutationFn: (payload: SlaPolicyPayload) => api.updateSlaPolicy(id, payload), onSuccess: () => void invalidate(qc, adminKeys.policies) }); }
export function useDeleteSlaPolicy() { const qc = useQueryClient(); return useMutation({ mutationFn: api.deleteSlaPolicy, onSuccess: () => void invalidate(qc, adminKeys.policies) }); }

export function useInviteUser() { const qc = useQueryClient(); return useMutation({ mutationFn: (payload: InviteUserPayload) => api.inviteUser(payload), onSuccess: () => void invalidate(qc, adminKeys.users) }); }
