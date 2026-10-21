import type { ServiceStatus } from "@/features/admin/types/admin";
import type { Role } from "@/types/auth";

export const serviceStatusLabels: Record<ServiceStatus, string> = { ACTIVE: "Ativo", INACTIVE: "Inativo", MAINTENANCE: "Em manutenção" };
export const userStatusLabels = { ACTIVE: "Ativo", INACTIVE: "Inativo", BLOCKED: "Bloqueado", INVITED: "Convite pendente" } as const;
export const inviteRoleLabels: Record<Role, string> = { ADMIN: "Administrador", MANAGER: "Gestor", AGENT: "Agente", CUSTOMER: "Cliente" };

export function formatDuration(minutes: number) {
  const hours = Math.floor(minutes / 60);
  const remaining = minutes % 60;
  if (!hours) return `${remaining} min`;
  if (!remaining) return `${hours}h`;
  return `${hours}h ${remaining}min`;
}
