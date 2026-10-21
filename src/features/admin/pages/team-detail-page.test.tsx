import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";

const state = vi.hoisted(() => ({ add: vi.fn(), remove: vi.fn(), toast: vi.fn() }));
vi.mock("@/features/auth/auth-context", () => ({ useAuth: () => ({ hasAnyRole: (...roles: string[]) => roles.includes("ADMIN") }) }));
vi.mock("@/components/ui/toast", () => ({ useToast: () => ({ toast: state.toast }) }));
vi.mock("@/features/tickets/hooks/use-ticket-queries", () => ({ useAllTeamMembers: () => ({ data: [] }) }));
vi.mock("@/features/admin/hooks/use-admin-queries", () => ({
  useAdminTeam: () => ({ data: { id: "t1", name: "Plataforma", description: "Ops" }, isPending: false, error: null, refetch: vi.fn() }),
  useAdminTeamMembers: () => ({ data: [{ id: "m1", userId: "u1", userName: "Bruno", userEmail: "bruno@acme.com", createdAt: "2026-01-01" }], isPending: false, error: null, refetch: vi.fn() }),
  useAdminTeams: () => ({ data: [{ id: "t1" }] }),
  useOrganizationUsers: () => ({ data: [{ id: "u1", name: "Bruno", email: "bruno@acme.com" }, { id: "u2", name: "Carla", email: "carla@acme.com" }] }),
  useAddTeamMember: () => ({ mutateAsync: state.add, isPending: false, error: null }),
  useRemoveTeamMember: () => ({ mutateAsync: state.remove, isPending: false, error: null }),
}));

import { TeamDetailPage } from "@/features/admin/pages/team-detail-page";

describe("TeamDetailPage", () => {
  beforeEach(() => { state.add.mockReset().mockResolvedValue({}); state.remove.mockReset().mockResolvedValue(undefined); });
  it("adds an eligible user and removes a member with confirmation", async () => { const user = userEvent.setup(); render(<MemoryRouter initialEntries={["/teams/t1"]}><Routes><Route path="/teams/:teamId" element={<TeamDetailPage />} /></Routes></MemoryRouter>); await user.selectOptions(screen.getByLabelText("Usuário disponível"), "u2"); await user.click(screen.getByRole("button", { name: /adicionar membro/i })); expect(state.add).toHaveBeenCalledWith("u2"); await user.click(screen.getByRole("button", { name: "Remover Bruno" })); expect(state.remove).not.toHaveBeenCalled(); await user.click(screen.getByRole("button", { name: "Remover membro" })); expect(state.remove).toHaveBeenCalledWith("u1"); });
});
