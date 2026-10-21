import type { Role } from "@/types/auth";
import type { TicketPriority } from "@/features/tickets/types/ticket";

export interface TeamPayload { name: string; description?: string }
export interface ServicePayload { name: string; description?: string }
export type ServiceStatus = "ACTIVE" | "INACTIVE" | "MAINTENANCE";

export interface SlaPolicy {
  id: string;
  managedServiceId: string;
  name: string;
  priority: TicketPriority;
  firstResponseMinutes: number;
  resolutionMinutes: number;
  active: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface SlaPolicyPayload {
  managedServiceId: string;
  name: string;
  priority: TicketPriority;
  firstResponseMinutes: number;
  resolutionMinutes: number;
}

export interface OrganizationUser {
  id: string;
  name: string;
  email: string;
  status: "ACTIVE" | "INACTIVE" | "BLOCKED" | "INVITED";
  createdAt: string;
  updatedAt: string;
}

export interface InviteUserPayload { name: string; email: string; roleName: Role }
