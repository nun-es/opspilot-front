import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it } from "vitest";

import { TicketTable } from "@/features/tickets/components/ticket-table";
import { makeTicket, member, service, team } from "@/features/tickets/test/ticket-factories";

describe("TicketTable", () => {
  it("renders tickets with related names and navigation", () => {
    render(<MemoryRouter><TicketTable tickets={[makeTicket()]} serviceNames={new Map([[service.id, service.name]])} teamNames={new Map([[team.id, team.name]])} assigneeNames={new Map([[member.userId, member.userName]])} /></MemoryRouter>);
    expect(screen.getAllByText("Falha ao processar pagamento").length).toBeGreaterThan(0);
    expect(screen.getAllByText("API de Pagamentos").length).toBeGreaterThan(0);
    expect(screen.getByRole("link", { name: /Abrir #AAAAAAAA/i })).toHaveAttribute("href", `/tickets/${makeTicket().id}`);
  });

  it("renders a useful filtered empty state", () => {
    render(<MemoryRouter><TicketTable tickets={[]} serviceNames={new Map()} teamNames={new Map()} hasFilters /></MemoryRouter>);
    expect(screen.getByText("Nenhum ticket encontrado")).toBeInTheDocument();
  });
});
