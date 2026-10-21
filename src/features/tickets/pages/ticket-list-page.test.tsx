import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { TicketListPage } from "@/features/tickets/pages/ticket-list-page";
import { makeTicket, member, service, team } from "@/features/tickets/test/ticket-factories";

const hookState = vi.hoisted(() => ({ tickets: vi.fn(), services: vi.fn(), teams: vi.fn(), members: vi.fn() }));

vi.mock("@/features/auth/auth-context", () => ({
  useAuth: () => ({ hasAnyRole: (...roles: string[]) => roles.includes("MANAGER") }),
}));
vi.mock("@/features/tickets/hooks/use-ticket-queries", () => ({
  useTickets: hookState.tickets,
  useManagedServices: hookState.services,
  useTeams: hookState.teams,
  useAllTeamMembers: hookState.members,
}));

function renderPage() { return render(<MemoryRouter><TicketListPage /></MemoryRouter>); }

describe("TicketListPage", () => {
  beforeEach(() => {
    hookState.tickets.mockReturnValue({ data: [makeTicket(), makeTicket({ id: "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb", title: "Acesso ao portal", priority: "LOW", status: "RESOLVED", teamId: null })], isLoading: false, isError: false });
    hookState.services.mockReturnValue({ data: [service], isLoading: false });
    hookState.teams.mockReturnValue({ data: [team], isLoading: false });
    hookState.members.mockReturnValue({ data: [member] });
  });

  it("lists real response fields and filters locally by search and status", async () => {
    const user = userEvent.setup();
    renderPage();
    expect(screen.getAllByText("Falha ao processar pagamento").length).toBeGreaterThan(0);
    expect(screen.getAllByText("Acesso ao portal").length).toBeGreaterThan(0);

    await user.type(screen.getByLabelText("Buscar tickets"), "checkout inexistente");
    expect(screen.getByText("Nenhum ticket encontrado")).toBeInTheDocument();
    await user.clear(screen.getByLabelText("Buscar tickets"));
    await user.selectOptions(screen.getByLabelText("Filtrar por status"), "RESOLVED");
    expect(screen.queryByText("Falha ao processar pagamento")).not.toBeInTheDocument();
    expect(screen.getAllByText("Acesso ao portal").length).toBeGreaterThan(0);
  });

  it("renders loading and retryable error states", () => {
    hookState.tickets.mockReturnValue({ data: undefined, isLoading: true, isError: false });
    const { unmount } = renderPage();
    expect(screen.getByLabelText("Carregando tickets")).toBeInTheDocument();
    unmount();

    hookState.tickets.mockReturnValue({ data: undefined, isLoading: false, isError: true, error: new Error("API indisponível"), refetch: vi.fn() });
    renderPage();
    expect(screen.getByText("Não foi possível concluir a solicitação.")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /tentar novamente/i })).toBeInTheDocument();
  });
});
