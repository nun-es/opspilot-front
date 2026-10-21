import type { TicketAiAnalysis } from "@/features/ai-analysis/types/ai-analysis";
import { makeTicket, team } from "@/features/tickets/test/ticket-factories";

export function makeAiAnalysis(overrides: Partial<TicketAiAnalysis> = {}): TicketAiAnalysis {
  return {
    id: "66666666-6666-4666-8666-666666666666",
    ticketId: makeTicket().id,
    suggestedPriority: "CRITICAL",
    suggestedType: "PROBLEM",
    suggestedTeamId: team.id,
    summary: "Falha recorrente no processamento de pagamentos.",
    reason: "O impacto e a recorrência indicam prioridade crítica.",
    suggestedActions: ["Verificar filas do processamento", "Validar dependências externas"],
    status: "COMPLETED",
    reviewStatus: "PENDING",
    modelName: "llama3.2",
    createdAt: "2026-10-21T12:00:00Z",
    updatedAt: "2026-10-21T12:02:00Z",
    referencedTicketIds: ["77777777-7777-4777-8777-777777777777"],
    ...overrides,
  };
}
