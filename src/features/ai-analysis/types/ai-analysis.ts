import type { TicketPriority, TicketType } from "@/features/tickets/types/ticket";

export type AiAnalysisStatus = "PENDING" | "PROCESSING" | "COMPLETED" | "FAILED";
export type AiReviewStatus = "PENDING" | "ACCEPTED" | "REJECTED";

export interface TicketAiAnalysis {
  id: string;
  ticketId: string;
  suggestedPriority: TicketPriority | null;
  suggestedType: TicketType | null;
  suggestedTeamId: string | null;
  summary: string | null;
  reason: string | null;
  suggestedActions: string[] | null;
  status: AiAnalysisStatus;
  reviewStatus: AiReviewStatus;
  modelName: string;
  createdAt: string;
  updatedAt: string;
  referencedTicketIds: string[];
}
