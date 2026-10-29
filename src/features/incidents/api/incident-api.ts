import { apiClient } from "@/lib/api-client";
import type { Incident, IncidentContainment, IncidentFilters, IncidentHistory, IncidentPage, IncidentSeverity, IncidentStatus, IncidentSummary } from "@/features/incidents/types/incident";
export async function listIncidents(filters:IncidentFilters){return (await apiClient.get<IncidentPage>("/incidents",{params:{page:filters.page,size:filters.size,sort:filters.sort,...(filters.search.trim()&&{search:filters.search.trim()}),...(filters.status!=="ALL"&&{status:filters.status}),...(filters.severity!=="ALL"&&{severity:filters.severity})}})).data;}
export async function getIncident(id:string){return (await apiClient.get<Incident>(`/incidents/${id}`)).data;}
export async function getContainment(id:string){return (await apiClient.get<IncidentContainment>(`/incidents/${id}/containment`)).data;}
export async function generateContainment(id:string){return (await apiClient.post<IncidentContainment>(`/incidents/${id}/containment/recommendations`)).data;}
export async function getSummary(){return (await apiClient.get<IncidentSummary>("/incidents/summary")).data;}
export async function getHistory(id:string){return (await apiClient.get<IncidentHistory[]>(`/incidents/${id}/history`)).data;}
export async function getTicketIncidents(ticketId:string){return (await apiClient.get<Incident[]>(`/incidents/by-ticket/${ticketId}`)).data;}
export async function confirmIncident(id:string){return (await apiClient.post<Incident>(`/incidents/${id}/confirm`)).data;}
export async function rejectIncident(id:string){return (await apiClient.post<Incident>(`/incidents/${id}/reject`)).data;}
export async function changeStatus(id:string,status:IncidentStatus){return (await apiClient.patch<Incident>(`/incidents/${id}/status`,{status})).data;}
export async function changeSeverity(id:string,severity:IncidentSeverity){return (await apiClient.patch<Incident>(`/incidents/${id}/severity`,{severity})).data;}
export async function addTicket(id:string,ticketId:string){return (await apiClient.post<Incident>(`/incidents/${id}/tickets`,{ticketId})).data;}
export async function removeTicket(id:string,ticketId:string){return (await apiClient.delete<Incident>(`/incidents/${id}/tickets/${ticketId}`)).data;}
