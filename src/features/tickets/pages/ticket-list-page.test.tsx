import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes, useLocation } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { listBackTo } from "@/lib/list-back-to";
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

function LocationProbe() { const location = useLocation(); return <output data-testid="location">{location.pathname + location.search}</output>; }
function DetailProbe() { return <output data-testid="back-to">{listBackTo(useLocation().state, "/tickets")}</output>; }
function renderPage(path = "/tickets") {
  return render(<MemoryRouter initialEntries={[path]}><Routes><Route path="/tickets" element={<><TicketListPage /><LocationProbe /></>} /><Route path="/tickets/:ticketId" element={<DetailProbe />} /></Routes></MemoryRouter>);
}

describe("TicketListPage", () => {
  beforeEach(() => {
    hookState.tickets.mockImplementation(({ page }: { page: number }) => ({ data: { content: [makeTicket(), makeTicket({ id: "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb", title: "Acesso ao portal", priority: "LOW", status: "RESOLVED", teamId: null })], number: page, size: 10, totalElements: 22, totalPages: 3, first: page === 0, last: page === 2 }, isLoading: false, isError: false }));
    hookState.services.mockReturnValue({ data: [service], isLoading: false });
    hookState.teams.mockReturnValue({ data: [team], isLoading: false });
    hookState.members.mockReturnValue({ data: [member] });
  });

  it("uses server metadata and sends page and filters", async () => {
    const user = userEvent.setup();
    renderPage();
    expect(screen.getAllByText("Falha ao processar pagamento").length).toBeGreaterThan(0);
    expect(screen.getAllByText("Acesso ao portal").length).toBeGreaterThan(0);

    expect(screen.getByText("Exibindo 1–2 de 22 tickets")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Próxima" }));
    expect(hookState.tickets).toHaveBeenLastCalledWith(expect.objectContaining({ page: 1, size: 10 }));
    await user.selectOptions(screen.getByLabelText("Filtrar por status"), "RESOLVED");
    expect(hookState.tickets).toHaveBeenLastCalledWith(expect.objectContaining({ page: 0, status: "RESOLVED" }));
  });

  it("restores filters and page from the URL", () => {
    renderPage("/tickets?status=RESOLVED&priority=LOW&page=2");
    expect(hookState.tickets).toHaveBeenLastCalledWith(expect.objectContaining({ page: 1, status: "RESOLVED", priority: "LOW" }));
    expect(screen.getByLabelText("Filtrar por status")).toHaveValue("RESOLVED");
  });

  it("keeps filters and page in the URL so they survive leaving the list", async () => {
    const user = userEvent.setup();
    renderPage();
    await user.selectOptions(screen.getByLabelText("Filtrar por prioridade"), "HIGH");
    await user.click(screen.getByRole("button", { name: "Próxima" }));
    expect(screen.getByTestId("location")).toHaveTextContent("/tickets?priority=HIGH&page=2");

    await user.type(screen.getByLabelText("Buscar tickets"), "pix");
    await waitFor(() => expect(screen.getByTestId("location")).toHaveTextContent("/tickets?q=pix&priority=HIGH"));
  });

  it("opens a ticket remembering the filtered list to return to", async () => {
    const user = userEvent.setup();
    renderPage("/tickets?status=RESOLVED");
    await user.click(screen.getAllByRole("link", { name: /Acesso ao portal/ })[0]);
    expect(screen.getByTestId("back-to")).toHaveTextContent("/tickets?status=RESOLVED");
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

  it("debounces search before requesting a new page", async () => {
    const user = userEvent.setup();
    renderPage();
    await user.type(screen.getByLabelText("Buscar tickets"), "erro");
    expect(hookState.tickets).toHaveBeenLastCalledWith(expect.objectContaining({ search: "", page: 0 }));
    await waitFor(() => expect(hookState.tickets).toHaveBeenLastCalledWith(expect.objectContaining({ search: "erro", page: 0 })), { timeout: 1000 });
  });
});
