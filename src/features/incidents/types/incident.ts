import type { TicketPriority, TicketStatus } from "@/features/tickets/types/ticket";

export const incidentStatuses = ["SUGGESTED", "CONFIRMED", "INVESTIGATING", "RESOLVED", "REJECTED"] as const;
export const incidentSeverities = ["LOW", "MEDIUM", "HIGH", "CRITICAL"] as const;
export type IncidentStatus = (typeof incidentStatuses)[number];
export type IncidentSeverity = (typeof incidentSeverities)[number];
export interface IncidentTicket { ticketId:string; title:string; priority:TicketPriority; status:TicketStatus; serviceId:string|null; serviceName:string|null; associationSource:"AUTOMATIC"|"MANUAL"; similarityScore:number|null; createdAt:string; associatedAt:string }
export interface Incident { id:string; code:string; title:string; description:string; status:IncidentStatus; severity:IncidentSeverity; serviceId:string|null; serviceName:string|null; correlationExplanation:string|null; ticketCount:number; tickets:IncidentTicket[]; createdAt:string; updatedAt:string; confirmedAt:string|null; resolvedAt:string|null; confirmedById:string|null; confirmedByName:string|null }
export interface IncidentPage { content:Incident[]; number:number; size:number; totalElements:number; totalPages:number; first:boolean; last:boolean }
export interface IncidentSummary { suggested:number; active:number; resolved:number }
export interface IncidentHistory { id:string; action:string; fieldName:string|null; oldValue:string|null; newValue:string|null; userId:string|null; createdAt:string }
export interface IncidentFilters { search:string; status:IncidentStatus|"ALL"; severity:IncidentSeverity|"ALL"; sort:"created-desc"|"created-asc"|"severity-desc"; page:number; size:number }
export interface IncidentContainment {
 calculatedAt:string;
 summary:{relatedTickets:number;slaAtRisk:number;slaBreached:number;unassigned:number;critical:number;nextDueAt:string|null};
 priorities:{ticketId:string;title:string;ticketPriority:TicketPriority;urgency:"HIGH"|"MEDIUM"|"LOW";slaState:"BREACHED"|"RISK"|"ON_TRACK"|"NONE";dueAt:string|null;minutesRemaining:number|null;unassigned:boolean;reason:string}[];
 hypothesis:{status:"UNCONFIRMED";description:string};
 analysisStatus:"NOT_REQUESTED"|"READY"|"STALE"|"UNAVAILABLE";
 analyzedAt:string|null;
 recommendations:{title:string;description:string;reason:string;uncertainty:string;evidence:{ticketId:string;title:string;kind:"INCIDENT_TICKET"|"HISTORICAL_SOLUTION";similarity:number|null}[]}[];
 historicalEvidenceStatus:"UNKNOWN"|"NONE"|"FOUND";
}
