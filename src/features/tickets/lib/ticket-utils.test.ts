import { describe, expect, it } from "vitest";

import { allowedStatusTransitions, filterAndSortTickets, getSlaState, historyDescription } from "@/features/tickets/lib/ticket-utils";
import { historyItem, makeTicket, team } from "@/features/tickets/test/ticket-factories";

describe("ticket utilities", () => {
  it("filters by search, status, priority and team without API parameters", () => {
    const matching = makeTicket();
    const other = makeTicket({ id: "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb", title: "Dúvida de acesso", status: "CLOSED", priority: "LOW", teamId: null });
    const result = filterAndSortTickets([other, matching], { search: "pagamento", status: "OPEN", priority: "HIGH", teamId: team.id, sort: "created-desc" });
    expect(result).toEqual([matching]);
  });

  it("sorts tickets by priority", () => {
    const result = filterAndSortTickets([makeTicket({ priority: "LOW" }), makeTicket({ id: "b", priority: "CRITICAL" })], { search: "", status: "ALL", priority: "ALL", teamId: "", sort: "priority-desc" });
    expect(result[0]?.priority).toBe("CRITICAL");
  });

  it("calculates pending, near, overdue, met and non-applicable SLA states", () => {
    const now = new Date("2026-10-21T12:00:00Z");
    expect(getSlaState("2026-10-22T12:00:00Z", "2026-10-22T06:00:00Z", null, "OPEN", now)).toBe("on-track");
    expect(getSlaState("2026-10-21T14:00:00Z", "2026-10-21T11:00:00Z", null, "OPEN", now)).toBe("near");
    expect(getSlaState("2026-10-21T11:00:00Z", "2026-10-21T10:00:00Z", null, "OPEN", now)).toBe("overdue");
    expect(getSlaState("2026-10-21T13:00:00Z", "2026-10-21T12:00:00Z", "2026-10-21T12:30:00Z", "RESOLVED", now)).toBe("met");
    expect(getSlaState(null, null, null, "OPEN", now)).toBe("not-applicable");
  });

  it("reflects backend transition rules and formats history", () => {
    expect(allowedStatusTransitions("RESOLVED")).toEqual(["OPEN", "CLOSED"]);
    expect(allowedStatusTransitions("CLOSED")).toEqual([]);
    expect(historyDescription(historyItem)).toBe("Prioridade alterada de Média para Alta.");
  });
});
