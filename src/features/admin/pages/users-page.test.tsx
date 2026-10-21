import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";

const state = vi.hoisted(() => ({ role: "ADMIN", invite: vi.fn(), toast: vi.fn() }));
vi.mock("@/features/auth/auth-context", () => ({ useAuth: () => ({ hasAnyRole: (...roles: string[]) => roles.includes(state.role) }) }));
vi.mock("@/components/ui/toast", () => ({ useToast: () => ({ toast: state.toast }) }));
vi.mock("@/features/admin/hooks/use-admin-queries", () => ({
  useOrganizationUsers: () => ({ data: [{ id: "u1", name: "Ana", email: "ana@acme.com", status: "INVITED", createdAt: "2026-10-21T00:00:00Z" }], isPending: false, error: null, refetch: vi.fn() }),
  useInviteUser: () => ({ mutateAsync: state.invite, isPending: false, error: null }),
}));

import { UsersPage } from "@/features/admin/pages/users-page";

function renderPage() { return render(<MemoryRouter initialEntries={["/users"]}><Routes><Route path="/users" element={<UsersPage />} /><Route path="/tickets" element={<div>Tickets</div>} /></Routes></MemoryRouter>); }

describe("UsersPage", () => {
  beforeEach(() => { state.role = "ADMIN"; state.invite.mockReset().mockResolvedValue({}); state.toast.mockReset(); });
  it("validates email and sends the accepted role contract", async () => { const user = userEvent.setup(); renderPage(); expect(screen.getByText("Convite pendente")).toBeInTheDocument(); await user.click(screen.getByRole("button", { name: /convidar usuário/i })); await user.type(screen.getByLabelText("Nome"), "Bruno"); await user.type(screen.getByLabelText("E-mail"), "invalid"); await user.click(screen.getByRole("button", { name: "Enviar convite" })); expect(await screen.findByText(/e-mail válido/i)).toBeInTheDocument(); expect(state.invite).not.toHaveBeenCalled(); const email = screen.getByLabelText("E-mail"); await user.clear(email); await user.type(email, "BRUNO@ACME.COM"); await user.selectOptions(screen.getByLabelText("Papel"), "MANAGER"); await user.click(screen.getByRole("button", { name: "Enviar convite" })); expect(state.invite).toHaveBeenCalledWith({ name: "Bruno", email: "bruno@acme.com", roleName: "MANAGER" }); expect(state.toast).toHaveBeenCalledWith(expect.objectContaining({ title: "Convite registrado" })); });
  it("redirects managers because user listing and invitations are admin-only", () => { state.role = "MANAGER"; renderPage(); expect(screen.getByText("Tickets")).toBeInTheDocument(); });
});
