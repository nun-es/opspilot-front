import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { ToastProvider } from "@/components/ui/toast";
import { TicketActions } from "@/features/tickets/components/ticket-actions";
import { makeTicket, member, team } from "@/features/tickets/test/ticket-factories";

const mutations = vi.hoisted(() => ({
  update: vi.fn(), priority: vi.fn(), status: vi.fn(), team: vi.fn(), user: vi.fn(), resolve: vi.fn(),
}));

vi.mock("@/features/tickets/hooks/use-ticket-queries", () => ({
  useUpdateTicket: () => ({ mutateAsync: mutations.update, isPending: false }),
  useChangeTicketPriority: () => ({ mutateAsync: mutations.priority, isPending: false }),
  useChangeTicketStatus: () => ({ mutateAsync: mutations.status, isPending: false }),
  useAssignTicketTeam: () => ({ mutateAsync: mutations.team, isPending: false }),
  useAssignTicketUser: () => ({ mutateAsync: mutations.user, isPending: false }),
  useResolveTicket: () => ({ mutateAsync: mutations.resolve, isPending: false }),
}));

function renderActions(ticket = makeTicket({ teamId: null, assignedUserId: null })) {
  return render(<ToastProvider><TicketActions ticket={ticket} teams={[team]} members={[member]} canAssign /></ToastProvider>);
}

describe("TicketActions", () => {
  beforeEach(() => {
    Object.values(mutations).forEach((mutation) => mutation.mockReset().mockResolvedValue(makeTicket()));
  });

  it("changes priority, status and team with exact values", async () => {
    const user = userEvent.setup();
    renderActions();

    await user.selectOptions(screen.getByLabelText("Prioridade"), "CRITICAL");
    await user.click(screen.getByRole("button", { name: "Salvar prioridade" }));
    expect(mutations.priority).toHaveBeenCalledWith("CRITICAL");

    await user.selectOptions(screen.getByLabelText("Alterar status"), "IN_PROGRESS");
    await user.click(within(screen.getByLabelText("Alterar status").parentElement!.parentElement!).getByRole("button", { name: "Aplicar" }));
    expect(mutations.status).toHaveBeenCalledWith("IN_PROGRESS");

    await user.selectOptions(screen.getByLabelText("Equipe"), team.id);
    await user.click(screen.getByRole("button", { name: "Salvar equipe" }));
    expect(mutations.team).toHaveBeenCalledWith(team.id);
  });

  it("asks in a dialog before cancelling a ticket", async () => {
    const user = userEvent.setup();
    const nativeConfirm = vi.spyOn(window, "confirm");
    renderActions();
    const applyStatus = () => user.click(within(screen.getByLabelText("Alterar status").parentElement!.parentElement!).getByRole("button", { name: "Aplicar" }));

    await user.selectOptions(screen.getByLabelText("Alterar status"), "CANCELLED");
    await applyStatus();
    expect(mutations.status).not.toHaveBeenCalled();
    await user.click(within(screen.getByRole("dialog")).getByRole("button", { name: "Cancelar" }));
    expect(mutations.status).not.toHaveBeenCalled();

    await applyStatus();
    await user.click(within(screen.getByRole("dialog")).getByRole("button", { name: "Cancelar ticket" }));
    expect(mutations.status).toHaveBeenCalledWith("CANCELLED");
    expect(nativeConfirm).not.toHaveBeenCalled();
  });

  it("assigns an eligible member of the current team", async () => {
    const user = userEvent.setup();
    renderActions(makeTicket({ teamId: team.id, assignedUserId: null }));
    await user.selectOptions(screen.getByLabelText("Responsável"), member.userId);
    await user.click(screen.getByRole("button", { name: "Salvar responsável" }));
    expect(mutations.user).toHaveBeenCalledWith(member.userId);
  });

  it("edits only the fields accepted by UpdateTicketRequest", async () => {
    const user = userEvent.setup();
    renderActions();
    await user.click(screen.getByRole("button", { name: /editar informações/i }));
    const title = screen.getByLabelText("Título");
    await user.clear(title);
    await user.type(title, "Checkout indisponível");
    await user.selectOptions(screen.getByLabelText("Tipo"), "PROBLEM");
    await user.click(screen.getByRole("button", { name: /salvar alterações/i }));
    expect(mutations.update).toHaveBeenCalledWith({
      title: "Checkout indisponível",
      description: "A API retorna erro 500 durante o checkout.",
      type: "PROBLEM",
    });
  });

  it("requires confirmation to resolve and sends the solution", async () => {
    const user = userEvent.setup();
    renderActions();
    await user.click(screen.getByRole("button", { name: "Resolver ticket" }));
    await user.type(screen.getByLabelText("Descrição da solução"), "Reinício controlado do serviço.");
    await user.click(screen.getByRole("button", { name: "Confirmar resolução" }));
    expect(mutations.resolve).toHaveBeenCalledWith("Reinício controlado do serviço.");
  });

  it("blocks mutations for terminal tickets", () => {
    renderActions(makeTicket({ status: "CLOSED" }));
    expect(screen.getByText(/não aceita novas alterações/i)).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /resolver ticket/i })).not.toBeInTheDocument();
  });
});
