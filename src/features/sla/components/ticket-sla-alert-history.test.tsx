import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { TicketSlaAlertHistory } from "@/features/sla/components/ticket-sla-alert-history";
import { makeSlaAlert, makeSlaAlertPage } from "@/features/sla/test/sla-alert-factories";

const { alerts } = vi.hoisted(() => ({ alerts: vi.fn() }));
vi.mock("@/features/sla/hooks/use-sla-alerts", () => ({ useTicketSlaAlerts: alerts }));

describe("TicketSlaAlertHistory", () => {
  beforeEach(() => alerts.mockReturnValue({ data: makeSlaAlertPage([makeSlaAlert({ status: "DELIVERED", deliveredAt: "2026-10-21T14:05:00Z" })]), isLoading: false, isError: false }));

  it("keeps persisted notification history separate from the current SLA", () => {
    render(<TicketSlaAlertHistory ticketId="ticket-id" enabled />);
    expect(screen.getByText("Histórico de alertas de SLA")).toBeInTheDocument();
    expect(screen.getByText("Resolução próxima do vencimento")).toBeInTheDocument();
    expect(screen.getAllByText("Envio processado")).toHaveLength(2);
    expect(screen.getByText(/separadas da situação atual/i)).toBeInTheDocument();
  });

  it("shows an empty state and does not query for unauthorized roles", () => {
    alerts.mockReturnValue({ data: makeSlaAlertPage([]), isLoading: false, isError: false });
    const { rerender } = render(<TicketSlaAlertHistory ticketId="ticket-id" enabled />);
    expect(screen.getByText("Nenhum alerta registrado")).toBeInTheDocument();
    rerender(<TicketSlaAlertHistory ticketId="ticket-id" enabled={false} />);
    expect(screen.queryByText("Histórico de alertas de SLA")).not.toBeInTheDocument();
  });
});
