import { render, screen, within } from "@testing-library/react";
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
    await user.click(screen.getByRole("combobox", { name: "Serviço gerenciado" }));
    await user.click(screen.getByRole("option", { name: service.name }));
    await user.click(screen.getByRole("combobox", { name: "Equipe responsável" }));
    await user.click(screen.getByRole("option", { name: team.name }));
    await user.click(screen.getByRole("button", { name: /Criar ticket/i }));
    expect(submit).toHaveBeenCalledWith(expect.objectContaining({ title: "Erro no checkout", description: "Pagamento não conclui", type: "INCIDENT", priority: "MEDIUM", managedServiceId: service.id, teamId: team.id }), expect.anything());
  });

  it("does not allow creation with only inactive services", () => {
    render(<CreateTicketForm services={[{ ...service, status: "INACTIVE" }]} canSelectTeam={false} isSubmitting={false} onSubmit={vi.fn()} onCancel={vi.fn()} />);
    expect(screen.getByRole("button", { name: /Criar ticket/i })).toBeDisabled();
    expect(screen.getByText(/não há serviços ativos/i)).toBeInTheDocument();
  });

  it("filters services without accents and supports keyboard selection", async () => {
    const user = userEvent.setup();
    const otherService = { ...service, id: "33333333-3333-4333-8333-333333333333", name: "Autenticação" };
    render(<CreateTicketForm services={[service, otherService]} canSelectTeam={false} isSubmitting={false} onSubmit={vi.fn()} onCancel={vi.fn()} />);

    await user.click(screen.getByRole("combobox", { name: "Serviço gerenciado" }));
    const search = screen.getByRole("searchbox", { name: "Buscar serviço" });
    expect(search).toHaveFocus();
    await user.type(search, "AUTENTICACAO");
    expect(screen.getByRole("option", { name: "Autenticação" })).toBeInTheDocument();
    expect(screen.queryByRole("option", { name: service.name })).not.toBeInTheDocument();
    await user.keyboard("{ArrowDown}{Enter}");
    expect(screen.getByRole("combobox", { name: "Serviço gerenciado" })).toHaveTextContent("Autenticação");
    expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
    await user.click(screen.getByRole("combobox", { name: "Serviço gerenciado" }));
    await user.keyboard("{ArrowUp}{Enter}");
    expect(screen.getByRole("combobox", { name: "Serviço gerenciado" })).toHaveTextContent(service.name);
  });

  it("shows empty results, closes with Escape and lets the user clear a team", async () => {
    const user = userEvent.setup();
    render(<CreateTicketForm services={[service]} teams={[team]} canSelectTeam isSubmitting={false} onSubmit={vi.fn()} onCancel={vi.fn()} />);
    await user.click(screen.getByRole("combobox", { name: "Serviço gerenciado" }));
    await user.type(screen.getByRole("searchbox", { name: "Buscar serviço" }), "inexistente");
    expect(screen.getByText("Nenhum serviço encontrado")).toBeInTheDocument();
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("listbox")).not.toBeInTheDocument();

    await user.click(screen.getByRole("combobox", { name: "Equipe responsável" }));
    await user.click(screen.getByRole("option", { name: team.name }));
    expect(screen.getByRole("combobox", { name: "Equipe responsável" })).toHaveTextContent(team.name);
    await user.click(screen.getByRole("combobox", { name: "Equipe responsável" }));
    await user.click(screen.getByRole("option", { name: "Definir depois" }));
    expect(screen.getByRole("combobox", { name: "Equipe responsável" })).toHaveTextContent("Definir depois");
    await user.click(screen.getByRole("combobox", { name: "Equipe responsável" }));
    await user.click(screen.getByLabelText("Título"));
    expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
  });

  it("keeps a selected service visible when the catalog is long", async () => {
    const user = userEvent.setup();
    const services = Array.from({ length: 60 }, (_, index) => ({
      ...service,
      id: `00000000-0000-4000-8000-${String(index + 1).padStart(12, "0")}`,
      name: `Serviço ${String(index + 1).padStart(2, "0")}`,
    }));
    render(<CreateTicketForm services={services} canSelectTeam={false} isSubmitting={false} onSubmit={vi.fn()} onCancel={vi.fn()} />);

    await user.click(screen.getByRole("combobox", { name: "Serviço gerenciado" }));
    expect(within(screen.getByRole("listbox", { name: "Serviço gerenciado" })).getAllByRole("option")).toHaveLength(50);
    await user.type(screen.getByRole("searchbox", { name: "Buscar serviço" }), "Serviço 60");
    await user.click(screen.getByRole("option", { name: "Serviço 60" }));
    await user.click(screen.getByRole("combobox", { name: "Serviço gerenciado" }));
    expect(screen.getByRole("option", { name: "Serviço 60" })).toHaveAttribute("aria-selected", "true");
  });
});
