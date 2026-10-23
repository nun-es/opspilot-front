import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";

const state = vi.hoisted(() => ({
  add: vi.fn(),
  remove: vi.fn(),
  toast: vi.fn(),
  users: [] as { id: string; name: string; email: string }[],
}));
vi.mock("@/features/auth/auth-context", () => ({ useAuth: () => ({ hasAnyRole: (...roles: string[]) => roles.includes("ADMIN") }) }));
vi.mock("@/components/ui/toast", () => ({ useToast: () => ({ toast: state.toast }) }));
vi.mock("@/features/tickets/hooks/use-ticket-queries", () => ({ useAllTeamMembers: () => ({ data: [] }) }));
vi.mock("@/features/admin/hooks/use-admin-queries", () => ({
  useAdminTeam: () => ({ data: { id: "t1", name: "Plataforma", description: "Ops" }, isPending: false, error: null, refetch: vi.fn() }),
  useAdminTeamMembers: () => ({ data: [{ id: "m1", userId: "u1", userName: "Bruno", userEmail: "bruno@acme.com", createdAt: "2026-01-01" }], isPending: false, error: null, refetch: vi.fn() }),
  useAdminTeams: () => ({ data: [{ id: "t1" }] }),
  useOrganizationUsers: () => ({ data: state.users }),
  useAddTeamMember: () => ({ mutateAsync: state.add, isPending: false, error: null }),
  useRemoveTeamMember: () => ({ mutateAsync: state.remove, isPending: false, error: null }),
}));

import { TeamDetailPage } from "@/features/admin/pages/team-detail-page";

describe("TeamDetailPage", () => {
  beforeEach(() => {
    state.add.mockReset().mockResolvedValue({});
    state.remove.mockReset().mockResolvedValue(undefined);
    state.users = [{ id: "u1", name: "Bruno", email: "bruno@acme.com" }, { id: "u2", name: "Carla", email: "carla@acme.com" }];
  });
  it("keeps the direct selector when few users are available", async () => {
    const user = userEvent.setup();
    render(<MemoryRouter initialEntries={["/teams/t1"]}><Routes><Route path="/teams/:teamId" element={<TeamDetailPage />} /></Routes></MemoryRouter>);
    expect(screen.queryByRole("textbox", { name: "Buscar usuário por nome ou e-mail" })).not.toBeInTheDocument();
    await user.selectOptions(screen.getByLabelText("Usuário disponível"), "u2");
    await user.click(screen.getByRole("button", { name: /adicionar membro/i }));
    expect(state.add).toHaveBeenCalledWith("u2");
    await user.click(screen.getByRole("button", { name: "Remover Bruno" }));
    expect(state.remove).not.toHaveBeenCalled();
    await user.click(screen.getByRole("button", { name: "Remover membro" }));
    expect(state.remove).toHaveBeenCalledWith("u1");
  });

  it("finds users by name or email when the organization has many candidates", async () => {
    state.users = [
      { id: "u1", name: "Bruno", email: "bruno@acme.com" },
      ...Array.from({ length: 30 }, (_, index) => ({ id: `u${index + 2}`, name: `Pessoa ${String(index + 1).padStart(2, "0")}`, email: `pessoa${index + 1}@acme.com` })),
      { id: "u32", name: "José Silva", email: "jose@acme.com" },
    ];
    const user = userEvent.setup();
    render(<MemoryRouter initialEntries={["/teams/t1"]}><Routes><Route path="/teams/:teamId" element={<TeamDetailPage />} /></Routes></MemoryRouter>);
    const search = screen.getByRole("textbox", { name: "Buscar usuário por nome ou e-mail" });
    expect(screen.getAllByRole("option")).toHaveLength(9);

    await user.type(search, "jose");
    expect(screen.getByRole("option", { name: /José Silva/ })).toBeInTheDocument();
    await user.clear(search);
    await user.type(search, "pessoa30@acme.com");
    await user.selectOptions(screen.getByLabelText("Usuário disponível"), "u31");
    await user.click(screen.getByRole("button", { name: /adicionar membro/i }));
    expect(state.add).toHaveBeenCalledWith("u31");
  });
});
