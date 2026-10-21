import type { SlaAlertKind, SlaAlertStatus } from "@/features/sla/types/sla-alert";

export const slaAlertKindLabels: Record<SlaAlertKind, string> = {
  FIRST_RESPONSE_WARNING: "Primeira resposta próxima do vencimento",
  FIRST_RESPONSE_BREACH: "Primeira resposta fora do prazo",
  RESOLUTION_WARNING: "Resolução próxima do vencimento",
  RESOLUTION_BREACH: "Resolução fora do prazo",
};

export const slaAlertStatusLabels: Record<SlaAlertStatus, string> = {
  PENDING: "Aguardando processamento",
  DELIVERED: "Envio processado",
  SKIPPED: "Alerta ignorado",
  FAILED: "Falha definitiva",
};

export function isSlaBreach(kind: SlaAlertKind) { return kind.endsWith("_BREACH"); }
