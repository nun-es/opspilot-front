import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { CreateTicketForm } from "@/features/tickets/components/create-ticket-form";
import { service, team } from "@/features/tickets/test/ticket-factories";

describe("CreateTicketForm", () => {
  it("validates required title, description and service", async () => {
    const user = userEvent.setup();
    const submit = vi.fn();
    render(<CreateTicketForm services={[service]} canSelectTeam={false} isSubmitting={false} onSubmit={submit} onCancel={vi.fn()} />);
    await user.click(screen.getByRole("button", { name: /Criar ticket/i }));
    expect(await screen.findByText("Informe o título.")).toBeInTheDocument();
    expect(screen.getByText("Informe a descrição.")).toBeInTheDocument();
    expect(screen.getByText("Selecione um serviço.")).toBeInTheDocument();
    expect(submit).not.toHaveBeenCalled();
  });

  it("submits values compatible with CreateTicketRequest", async () => {
    const user = userEvent.setup();
    const submit = vi.fn().mockResolvedValue(undefined);
    render(<CreateTicketForm services={[service]} teams={[team]} canSelectTeam isSubmitting={false} onSubmit={submit} onCancel={vi.fn()} />);
    await user.type(screen.getByLabelText("Título"), "Erro no checkout");
    await user.type(screen.getByLabelText("Descrição"), "Pagamento não conclui");
    await user.selectOptions(screen.getByLabelText("Serviço gerenciado"), service.id);
    await user.selectOptions(screen.getByLabelText(/Equipe responsável/), team.id);
    await user.click(screen.getByRole("button", { name: /Criar ticket/i }));
    expect(submit).toHaveBeenCalledWith(expect.objectContaining({ title: "Erro no checkout", description: "Pagamento não conclui", type: "INCIDENT", priority: "MEDIUM", managedServiceId: service.id, teamId: team.id }), expect.anything());
  });

  it("does not allow creation with only inactive services", () => {
    render(<CreateTicketForm services={[{ ...service, status: "INACTIVE" }]} canSelectTeam={false} isSubmitting={false} onSubmit={vi.fn()} onCancel={vi.fn()} />);
    expect(screen.getByRole("button", { name: /Criar ticket/i })).toBeDisabled();
    expect(screen.getByText(/não há serviços ativos/i)).toBeInTheDocument();
  });
});
