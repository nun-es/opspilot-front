import type { Ticket, TicketHistoryItem, TicketPriority, TicketStatus, TicketType } from "@/features/tickets/types/ticket";

export const statusLabels: Record<TicketStatus, string> = { OPEN: "Aberto", ASSIGNED: "Atribuído", IN_PROGRESS: "Em andamento", WAITING_FOR_CUSTOMER: "Aguardando cliente", RESOLVED: "Resolvido", CLOSED: "Fechado", CANCELLED: "Cancelado" };
export const priorityLabels: Record<TicketPriority, string> = { LOW: "Baixa", MEDIUM: "Média", HIGH: "Alta", CRITICAL: "Crítica" };
export const typeLabels: Record<TicketType, string> = { REQUEST: "Solicitação", QUESTION: "Dúvida", PROBLEM: "Problema", INCIDENT: "Incidente" };
export const terminalStatuses: TicketStatus[] = ["CLOSED", "CANCELLED"];
export const nonEditableStatuses: TicketStatus[] = ["RESOLVED", "CLOSED", "CANCELLED"];

export function ticketCode(id: string) { return `#${id.replace(/-/g, "").slice(0, 8).toUpperCase()}`; }
export function formatDate(value?: string | null, options?: Intl.DateTimeFormatOptions) {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat("pt-BR", options || { dateStyle: "medium", timeStyle: "short" }).format(date);
}

export function allowedStatusTransitions(status: TicketStatus): TicketStatus[] {
  if (status === "CLOSED" || status === "CANCELLED") return [];
  if (status === "RESOLVED") return ["OPEN", "CLOSED"];
  return (["OPEN", "ASSIGNED", "IN_PROGRESS", "WAITING_FOR_CUSTOMER", "CLOSED", "CANCELLED"] as TicketStatus[]).filter((item) => item !== status);
}

const priorityWeight: Record<TicketPriority, number> = { LOW: 1, MEDIUM: 2, HIGH: 3, CRITICAL: 4 };
export type TicketSort = "created-desc" | "created-asc" | "priority-desc" | "priority-asc";
export interface TicketFilters { search: string; status: TicketStatus | "ALL"; priority: TicketPriority | "ALL"; teamId: string; sort: TicketSort }

export function filterAndSortTickets(tickets: Ticket[], filters: TicketFilters) {
  const search = filters.search.trim().toLocaleLowerCase("pt-BR");
  return tickets.filter((ticket) => {
    const matchesSearch = !search || ticket.title.toLocaleLowerCase("pt-BR").includes(search) || ticket.id.toLocaleLowerCase().includes(search.replace("#", ""));
    return matchesSearch && (filters.status === "ALL" || ticket.status === filters.status) && (filters.priority === "ALL" || ticket.priority === filters.priority) && (!filters.teamId || ticket.teamId === filters.teamId);
  }).sort((a, b) => {
    if (filters.sort === "priority-desc") return priorityWeight[b.priority] - priorityWeight[a.priority];
    if (filters.sort === "priority-asc") return priorityWeight[a.priority] - priorityWeight[b.priority];
    const diff = new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
    return filters.sort === "created-asc" ? diff : -diff;
  });
}

export type SlaState = "not-applicable" | "on-track" | "near" | "overdue" | "met" | "missed";
export function getSlaState(dueAt: string | null, warningAt: string | null, completedAt: string | null, ticketStatus: TicketStatus, now = new Date()): SlaState {
  if (!dueAt || ticketStatus === "CANCELLED") return "not-applicable";
  const due = new Date(dueAt).getTime();
  if (completedAt) return new Date(completedAt).getTime() <= due ? "met" : "missed";
  if (["RESOLVED", "CLOSED"].includes(ticketStatus)) return "not-applicable";
  if (due < now.getTime()) return "overdue";
  if (warningAt && new Date(warningAt).getTime() <= now.getTime()) return "near";
  return "on-track";
}

export function historyDescription(item: TicketHistoryItem) {
  const oldValue = translateHistoryValue(item.fieldName, item.oldValue);
  const newValue = translateHistoryValue(item.fieldName, item.newValue);
  switch (item.action) {
    case "TICKET_CREATED": return "Ticket criado.";
    case "TITLE_CHANGED": return `Título alterado de “${oldValue}” para “${newValue}”.`;
    case "DESCRIPTION_CHANGED": return "Descrição do ticket atualizada.";
    case "TYPE_CHANGED": return `Tipo alterado de ${oldValue} para ${newValue}.`;
    case "PRIORITY_CHANGED": return `Prioridade alterada de ${oldValue} para ${newValue}.`;
    case "STATUS_CHANGED": return `Status alterado de ${oldValue} para ${newValue}.`;
    case "ASSIGNEE_CHANGED": return `Responsável alterado de ${oldValue || "não atribuído"} para ${newValue}.`;
    case "TEAM_CHANGED": return `Equipe alterada de ${oldValue || "não atribuída"} para ${newValue}.`;
    case "TICKET_RESOLVED": return "Solução registrada e ticket resolvido.";
    default: return item.fieldName && (item.oldValue || item.newValue) ? `${item.action}: ${oldValue || "—"} → ${newValue || "—"}.` : item.action.replaceAll("_", " ").toLocaleLowerCase("pt-BR");
  }
}

function translateHistoryValue(field: string | null, value: string | null) {
  if (!value) return "";
  if (field === "status" && value in statusLabels) return statusLabels[value as TicketStatus];
  if (field === "priority" && value in priorityLabels) return priorityLabels[value as TicketPriority];
  if (field === "type" && value in typeLabels) return typeLabels[value as TicketType];
  return value;
}
