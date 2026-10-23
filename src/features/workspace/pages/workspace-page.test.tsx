import { render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";

import { WorkspacePage } from "@/features/workspace/pages/workspace-page";
import { makeUser } from "@/test/factories";
import { makeTicket } from "@/features/tickets/test/ticket-factories";

const state = vi.hoisted(() => ({ tickets: vi.fn(), summary: vi.fn() }));

vi.mock("@/features/auth/auth-context", () => ({
  useAuth: () => ({ user: makeUser(["ADMIN"]), hasAnyRole: (...roles: string[]) => roles.includes("ADMIN") }),
}));
vi.mock("@/features/tickets/hooks/use-ticket-queries", () => ({ useTickets: state.tickets, useTicketSummary: state.summary }));

describe("WorkspacePage", () => {
  it("shows aggregate ticket totals independently of recent tickets", () => {
    state.tickets.mockReturnValue({
      data: { content: [
        makeTicket({ id: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa", status: "OPEN", priority: "HIGH" }),
        makeTicket({ id: "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb", status: "IN_PROGRESS", priority: "CRITICAL" }),
        makeTicket({ id: "cccccccc-cccc-4ccc-8ccc-cccccccccccc", status: "RESOLVED", priority: "LOW" }),
      ] },
      isPending: false,
      isError: false,
    });
    state.summary.mockReturnValue({ data: { total: 125, active: 80, urgent: 19 }, isPending: false, isError: false });

    render(<MemoryRouter><WorkspacePage /></MemoryRouter>);
    const summary = screen.getByRole("region", { name: "Resumo dos tickets" });
    expect(within(summary).getByText("Tickets visíveis").parentElement).toHaveTextContent("125");
    expect(within(summary).getByText("Em atendimento").parentElement).toHaveTextContent("80");
    expect(within(summary).getByText("Prioridade alta").parentElement).toHaveTextContent("19");
    expect(state.tickets).toHaveBeenCalledWith(expect.objectContaining({ page: 0, size: 5, sort: "created-desc" }));
    expect(screen.getByRole("link", { name: /Ver indicadores/i })).toHaveAttribute("href", "/dashboard");
    expect(screen.getAllByRole("link", { name: /Novo ticket|Abrir um ticket/i })[0]).toHaveAttribute("href", "/tickets/new");
  });
});
