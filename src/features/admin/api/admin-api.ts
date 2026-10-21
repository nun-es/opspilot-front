import { apiClient } from "@/lib/api-client";
import type { ManagedService, Team, TeamMember } from "@/features/tickets/types/ticket";
import type { InviteUserPayload, OrganizationUser, ServicePayload, ServiceStatus, SlaPolicy, SlaPolicyPayload, TeamPayload } from "@/features/admin/types/admin";

export async function listTeams() { return (await apiClient.get<Team[]>("/teams")).data; }
export async function getTeam(teamId: string) { return (await apiClient.get<Team>(`/teams/${teamId}`)).data; }
export async function createTeam(payload: TeamPayload) { return (await apiClient.post<Team>("/teams", payload)).data; }
export async function updateTeam(teamId: string, payload: TeamPayload) { return (await apiClient.put<Team>(`/teams/${teamId}`, payload)).data; }
export async function deleteTeam(teamId: string) { await apiClient.delete(`/teams/${teamId}`); }
export async function listTeamMembers(teamId: string) { return (await apiClient.get<TeamMember[]>(`/teams/${teamId}/members`)).data; }
export async function addTeamMember(teamId: string, userId: string) { return (await apiClient.post<TeamMember>(`/teams/${teamId}/members`, { userId })).data; }
export async function removeTeamMember(teamId: string, userId: string) { await apiClient.delete(`/teams/${teamId}/members/${userId}`); }

export async function listServices() { return (await apiClient.get<ManagedService[]>("/services")).data; }
export async function createService(payload: ServicePayload) { return (await apiClient.post<ManagedService>("/services", payload)).data; }
export async function updateService(serviceId: string, payload: ServicePayload) { return (await apiClient.put<ManagedService>(`/services/${serviceId}`, payload)).data; }
export async function updateServiceStatus(serviceId: string, status: ServiceStatus) { return (await apiClient.patch<ManagedService>(`/services/${serviceId}/status`, { status })).data; }
export async function deleteService(serviceId: string) { await apiClient.delete(`/services/${serviceId}`); }

export async function listSlaPolicies() { return (await apiClient.get<SlaPolicy[]>("/sla-policies")).data; }
export async function createSlaPolicy(payload: SlaPolicyPayload) { return (await apiClient.post<SlaPolicy>("/sla-policies", payload)).data; }
export async function updateSlaPolicy(policyId: string, payload: SlaPolicyPayload) { return (await apiClient.put<SlaPolicy>(`/sla-policies/${policyId}`, payload)).data; }
export async function deleteSlaPolicy(policyId: string) { await apiClient.delete(`/sla-policies/${policyId}`); }

export async function listUsers() { return (await apiClient.get<OrganizationUser[]>("/users")).data; }
export async function inviteUser(payload: InviteUserPayload) { return (await apiClient.post<OrganizationUser>("/users", payload)).data; }
