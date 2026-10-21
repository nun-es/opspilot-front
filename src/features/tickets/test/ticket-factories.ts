import type { ManagedService, Team, TeamMember, Ticket, TicketComment, TicketHistoryItem } from "@/features/tickets/types/ticket";

export const service: ManagedService = { id: "11111111-1111-4111-8111-111111111111", name: "API de Pagamentos", description: "Processamento", status: "ACTIVE", createdAt: "2026-01-01T00:00:00Z", updatedAt: "2026-01-01T00:00:00Z" };
export const team: Team = { id: "22222222-2222-4222-8222-222222222222", name: "Plataforma", description: "Operações", createdAt: "2026-01-01T00:00:00Z", updatedAt: "2026-01-01T00:00:00Z" };
export const member: TeamMember = { id: "33333333-3333-4333-8333-333333333333", userId: "44444444-4444-4444-8444-444444444444", userName: "Bruno Lima", userEmail: "bruno@acme.com", createdAt: "2026-01-01T00:00:00Z" };

export function makeTicket(overrides: Partial<Ticket> = {}): Ticket {
  return { id: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa", title: "Falha ao processar pagamento", description: "A API retorna erro 500 durante o checkout.", type: "INCIDENT", priority: "HIGH", status: "OPEN", managedServiceId: service.id, requesterId: "115e6213-5794-49cb-94f0-c39fba3f310e", assignedUserId: member.userId, teamId: team.id, slaPolicyId: "55555555-5555-4555-8555-555555555555", firstResponseDueAt: "2026-10-21T16:00:00Z", firstResponseWarningAt: "2026-10-21T14:00:00Z", firstResponseAt: null, resolutionDueAt: "2026-10-22T16:00:00Z", resolutionWarningAt: "2026-10-22T04:00:00Z", resolvedAt: null, resolutionDescription: null, closedAt: null, createdAt: "2026-10-21T12:00:00Z", updatedAt: "2026-10-21T12:00:00Z", ...overrides };
}

export const comments: TicketComment[] = [
  { id: "c1", authorId: member.userId, authorName: "Bruno Lima", content: "Resposta pública", internal: false, createdAt: "2026-10-21T12:00:00Z", updatedAt: "2026-10-21T12:00:00Z" },
  { id: "c2", authorId: member.userId, authorName: "Bruno Lima", content: "Nota confidencial", internal: true, createdAt: "2026-10-21T13:00:00Z", updatedAt: "2026-10-21T13:00:00Z" },
];

export const historyItem: TicketHistoryItem = { id: "h1", action: "PRIORITY_CHANGED", fieldName: "priority", oldValue: "MEDIUM", newValue: "HIGH", userId: member.userId, userName: member.userName, createdAt: "2026-10-21T13:00:00Z" };
