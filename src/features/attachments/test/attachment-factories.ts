import type { TicketAttachment } from "@/features/attachments/types/attachment";

export function makeAttachment(overrides: Partial<TicketAttachment> = {}): TicketAttachment {
  return { id: "att-1", originalFilename: "relatorio.pdf", contentType: "application/pdf", sizeBytes: 102_400, status: "UPLOADED", createdAt: "2026-10-21T12:00:00Z", ...overrides };
}
