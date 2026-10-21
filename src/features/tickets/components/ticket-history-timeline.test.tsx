import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { TicketHistoryTimeline } from "@/features/tickets/components/ticket-history-timeline";
import { historyItem } from "@/features/tickets/test/ticket-factories";

const { useHistory } = vi.hoisted(() => ({ useHistory: vi.fn() }));

vi.mock("@/features/tickets/hooks/use-ticket-queries", () => ({
  useTicketHistory: useHistory,
}));

describe("TicketHistoryTimeline", () => {
  it("translates audit actions into a readable timeline", () => {
    useHistory.mockReturnValue({ data: [historyItem], isLoading: false, isError: false });
    render(<TicketHistoryTimeline ticketId="ticket-1" />);
    expect(screen.getByText("Prioridade alterada de Média para Alta.")).toBeInTheDocument();
    expect(screen.getByText(/Bruno Lima/)).toBeInTheDocument();
  });

  it("keeps unknown audit actions visible", () => {
    useHistory.mockReturnValue({ data: [{ ...historyItem, id: "h2", action: "EXTERNAL_SYNC", fieldName: null }], isLoading: false, isError: false });
    render(<TicketHistoryTimeline ticketId="ticket-1" />);
    expect(screen.getByText("external sync")).toBeInTheDocument();
  });
});
