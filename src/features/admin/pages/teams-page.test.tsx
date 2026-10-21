import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";

const state = vi.hoisted(() => ({ role: "ADMIN", create: vi.fn(), update: vi.fn(), remove: vi.fn(), toast: vi.fn() }));
vi.mock("@/features/auth/auth-context", () => ({ useAuth: () => ({ hasAnyRole: (...roles: string[]) => roles.includes(state.role) }) }));
vi.mock("@/components/ui/toast", () => ({ useToast: () => ({ toast: state.toast }) }));
vi.mock("@/features/admin/hooks/use-admin-queries", () => ({
  useAdminTeams: () => ({ data: [{ id: "t1", name: "Plataforma", description: "Operações", createdAt: "2026-01-01", updatedAt: "2026-01-01" }], isPending: false, error: null, refetch: vi.fn() }),
  useAdminTeamMembers: () => ({ data: [], isPending: false, isError: false }),
  useCreateTeam: () => ({ mutateAsync: state.create, isPending: false, error: null }),
  useUpdateTeam: () => ({ mutateAsync: state.update, isPending: false, error: null }),
  useDeleteTeam: () => ({ mutateAsync: state.remove, isPending: false, error: null }),
}));

import { TeamsPage } from "@/features/admin/pages/teams-page";

function renderPage() { return render(<MemoryRouter initialEntries={["/teams"]}><Routes><Route path="/teams" element={<TeamsPage />} /><Route path="/tickets" element={<div>Tickets</div>} /></Routes></MemoryRouter>); }

describe("TeamsPage", () => {
  beforeEach(() => { state.role = "ADMIN"; state.create.mockReset().mockResolvedValue({}); state.update.mockReset().mockResolvedValue({}); state.remove.mockReset().mockResolvedValue(undefined); state.toast.mockReset(); });

  it("lists teams and creates a validated team", async () => {
    const user = userEvent.setup(); renderPage(); expect(screen.getByText("Plataforma")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: /nova equipe/i })); await user.type(screen.getByLabelText("Nome"), "NOC"); await user.type(screen.getByLabelText("Descrição"), "Monitoramento"); await user.click(screen.getByRole("button", { name: "Criar equipe" }));
    expect(state.create).toHaveBeenCalledWith({ name: "NOC", description: "Monitoramento" });
  });

  it("edits and deletes a team only after confirmation", async () => {
    const user = userEvent.setup(); renderPage();
    await user.click(screen.getByRole("button", { name: "Editar Plataforma" })); const name = screen.getByLabelText("Nome"); await user.clear(name); await user.type(name, "Platform Ops"); await user.click(screen.getByRole("button", { name: /salvar alterações/i })); expect(state.update).toHaveBeenCalledWith({ name: "Platform Ops", description: "Operações" });
    await user.click(screen.getByRole("button", { name: "Excluir Plataforma" })); expect(state.remove).not.toHaveBeenCalled(); await user.click(screen.getByRole("button", { name: "Confirmar exclusão" })); expect(state.remove).toHaveBeenCalledWith("t1");
  });

  it("redirects users without management permission", () => { state.role = "AGENT"; renderPage(); expect(screen.getByText("Tickets")).toBeInTheDocument(); });
});
