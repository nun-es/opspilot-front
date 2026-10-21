import type { SlaAlert, SpringPage } from "@/features/sla/types/sla-alert";
import { makeTicket } from "@/features/tickets/test/ticket-factories";

export function makeSlaAlert(overrides: Partial<SlaAlert> = {}): SlaAlert {
  return {
    id: "88888888-8888-4888-8888-888888888888",
    ticketId: makeTicket().id,
    recipientUserId: "99999999-9999-4999-8999-999999999999",
    recipientName: "Marina Costa",
    kind: "RESOLUTION_WARNING",
    status: "PENDING",
    dueAt: "2026-10-21T16:00:00Z",
    createdAt: "2026-10-21T14:00:00Z",
    deliveredAt: null,
    failedAt: null,
    ...overrides,
  };
}

export function makeSlaAlertPage(content: SlaAlert[], overrides: Partial<SpringPage<SlaAlert>> = {}): SpringPage<SlaAlert> {
  return { content, number: 0, size: 12, totalElements: content.length, totalPages: 1, first: true, last: true, numberOfElements: content.length, empty: content.length === 0, ...overrides };
}
