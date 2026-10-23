export const ticketStatuses = ["OPEN", "ASSIGNED", "IN_PROGRESS", "WAITING_FOR_CUSTOMER", "RESOLVED", "CLOSED", "CANCELLED"] as const;
export const ticketPriorities = ["LOW", "MEDIUM", "HIGH", "CRITICAL"] as const;
export const ticketTypes = ["REQUEST", "QUESTION", "PROBLEM", "INCIDENT"] as const;

export type TicketStatus = (typeof ticketStatuses)[number];
export type TicketPriority = (typeof ticketPriorities)[number];
export type TicketType = (typeof ticketTypes)[number];

export interface Ticket {
  id: string;
  title: string;
  description: string;
  type: TicketType;
  priority: TicketPriority;
  status: TicketStatus;
  managedServiceId: string;
  requesterId: string;
  assignedUserId: string | null;
  teamId: string | null;
  slaPolicyId: string | null;
  firstResponseDueAt: string | null;
  firstResponseWarningAt: string | null;
  firstResponseAt: string | null;
  resolutionDueAt: string | null;
  resolutionWarningAt: string | null;
  resolvedAt: string | null;
  resolutionDescription: string | null;
  closedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface TicketPage {
  content: Ticket[];
  number: number;
  size: number;
  totalElements: number;
  totalPages: number;
  first: boolean;
  last: boolean;
}

export interface TicketSummary { total: number; active: number; urgent: number }

export interface CreateTicketPayload {
  title: string;
  description: string;
  type: TicketType;
  priority: TicketPriority;
  managedServiceId: string;
  teamId?: string;
}

export interface UpdateTicketPayload {
  title: string;
  description: string;
  type: TicketType;
}

export interface TicketComment {
  id: string;
  authorId: string;
  authorName: string;
  content: string;
  internal: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface TicketHistoryItem {
  id: string;
  action: string;
  fieldName: string | null;
  oldValue: string | null;
  newValue: string | null;
  userId: string;
  userName: string;
  createdAt: string;
}

export interface ManagedService {
  id: string;
  name: string;
  description: string | null;
  status: "ACTIVE" | "INACTIVE" | "MAINTENANCE";
  createdAt: string;
  updatedAt: string;
}

export interface Team {
  id: string;
  name: string;
  description: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface TeamMember {
  id: string;
  userId: string;
  userName: string;
  userEmail: string;
  createdAt: string;
}
