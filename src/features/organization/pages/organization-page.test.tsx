import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { OrganizationPage } from "@/features/organization/pages/organization-page";
import { organizationKey } from "@/features/organization/hooks/use-organization";
import { makeUser } from "@/test/factories";

const state = vi.hoisted(() => ({ role: "ADMIN", get: vi.fn(), update: vi.fn(), updateSession: vi.fn(), toast: vi.fn() }));
vi.mock("@/features/organization/api/organization-api", () => ({ getOrganization: state.get, updateOrganization: state.update }));
vi.mock("@/features/auth/auth-context", () => ({ useAuth: () => ({ hasAnyRole: (...roles: string[]) => roles.includes(state.role), updateOrganization: state.updateSession }) }));
vi.mock("@/components/ui/toast", () => ({ useToast: () => ({ toast: state.toast }) }));

function renderPage() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  render(<QueryClientProvider client={client}><MemoryRouter><OrganizationPage /></MemoryRouter></QueryClientProvider>);
  return client;
}

describe("OrganizationPage", () => {
  beforeEach(() => {
    state.role = "ADMIN";
    state.get.mockReset().mockResolvedValue(makeUser().tenant);
    state.update.mockReset();
    state.updateSession.mockReset();
    state.toast.mockReset();
  });

  it("shows a read-only organization to managers", async () => {
    state.role = "MANAGER";
    renderPage();
    expect(await screen.findByText("Acme Tecnologia")).toBeInTheDocument();
    expect(screen.getByText("acme")).toBeInTheDocument();
    expect(screen.getByText("Criada em")).toBeInTheDocument();
    expect(screen.getByText("Última atualização")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Editar empresa" })).not.toBeInTheDocument();
  });

  it("updates name, query cache and AuthContext immediately", async () => {
    const tenant = makeUser().tenant;
    const updated = { ...tenant, name: "Nova Empresa", updatedAt: "2026-10-22T12:00:00Z" };
    state.update.mockResolvedValue(updated);
    const client = renderPage();
    const user = userEvent.setup();
    await screen.findByText("Acme Tecnologia");
    await user.click(screen.getByRole("button", { name: "Editar empresa" }));
    const input = screen.getByLabelText("Nome da empresa");
    await user.clear(input);
    await user.type(input, "Nova Empresa");
    await user.click(screen.getByRole("button", { name: "Salvar alterações" }));
    await waitFor(() => expect(state.update.mock.calls[0]?.[0]).toBe("Nova Empresa"));
    expect(await screen.findByText("Nova Empresa")).toBeInTheDocument();
    expect(client.getQueryData(organizationKey)).toEqual(updated);
    expect(state.updateSession).toHaveBeenCalledWith(updated);
    expect(state.toast).toHaveBeenCalledWith(expect.objectContaining({ title: "Empresa atualizada" }));
  });

  it("validates blank names and displays save errors", async () => {
    state.update.mockRejectedValue(new Error("Falha ao salvar"));
    renderPage();
    const user = userEvent.setup();
    await screen.findByText("Acme Tecnologia");
    await user.click(screen.getByRole("button", { name: "Editar empresa" }));
    const input = screen.getByLabelText("Nome da empresa");
    await user.clear(input);
    await user.type(input, "   ");
    await user.click(screen.getByRole("button", { name: "Salvar alterações" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("Informe o nome da empresa");
    expect(state.update).not.toHaveBeenCalled();
    await user.clear(input);
    await user.type(input, "Novo nome");
    await user.click(screen.getByRole("button", { name: "Salvar alterações" }));
    await waitFor(() => expect(state.update.mock.calls[0]?.[0]).toBe("Novo nome"));
    expect(await screen.findByRole("alert")).toHaveTextContent("Não foi possível concluir a solicitação");
  });
});
