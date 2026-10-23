import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";

const state = vi.hoisted(() => ({
  role: "ADMIN",
  invite: vi.fn(),
  toast: vi.fn(),
  users: [] as { id: string; name: string; email: string; status: "ACTIVE" | "INACTIVE" | "BLOCKED" | "INVITED"; createdAt: string }[],
}));
vi.mock("@/features/auth/auth-context", () => ({ useAuth: () => ({ hasAnyRole: (...roles: string[]) => roles.includes(state.role) }) }));
vi.mock("@/components/ui/toast", () => ({ useToast: () => ({ toast: state.toast }) }));
vi.mock("@/features/admin/hooks/use-admin-queries", () => ({
  useOrganizationUsers: () => ({ data: state.users, isPending: false, error: null, refetch: vi.fn() }),
  useInviteUser: () => ({ mutateAsync: state.invite, isPending: false, error: null }),
}));

import { UsersPage } from "@/features/admin/pages/users-page";

function renderPage() { return render(<MemoryRouter initialEntries={["/users"]}><Routes><Route path="/users" element={<UsersPage />} /><Route path="/tickets" element={<div>Tickets</div>} /></Routes></MemoryRouter>); }

describe("UsersPage", () => {
  beforeEach(() => {
    state.role = "ADMIN";
    state.invite.mockReset().mockResolvedValue({});
    state.toast.mockReset();
    state.users = [{ id: "u1", name: "Ana", email: "ana@acme.com", status: "INVITED", createdAt: "2026-10-21T00:00:00Z" }];
  });
  it("validates email and sends the accepted role contract", async () => { const user = userEvent.setup(); renderPage(); expect(screen.getByText("Convite pendente")).toBeInTheDocument(); await user.click(screen.getByRole("button", { name: /convidar usuário/i })); await user.type(screen.getByLabelText("Nome"), "Bruno"); await user.type(screen.getByLabelText("E-mail"), "invalid"); await user.click(screen.getByRole("button", { name: "Enviar convite" })); expect(await screen.findByText(/e-mail válido/i)).toBeInTheDocument(); expect(state.invite).not.toHaveBeenCalled(); const email = screen.getByLabelText("E-mail"); await user.clear(email); await user.type(email, "BRUNO@ACME.COM"); await user.selectOptions(screen.getByLabelText("Papel"), "MANAGER"); await user.click(screen.getByRole("button", { name: "Enviar convite" })); expect(state.invite).toHaveBeenCalledWith({ name: "Bruno", email: "bruno@acme.com", roleName: "MANAGER" }); expect(state.toast).toHaveBeenCalledWith(expect.objectContaining({ title: "Convite registrado" })); });
  it("redirects managers because user listing and invitations are admin-only", () => { state.role = "MANAGER"; renderPage(); expect(screen.getByText("Tickets")).toBeInTheDocument(); });

  it("keeps the simple list for a small organization", () => {
    renderPage();
    expect(screen.getByText("Ana")).toBeInTheDocument();
    expect(screen.queryByRole("textbox", { name: "Buscar usuários" })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Próxima" })).not.toBeInTheDocument();
  });

  it("searches and paginates when many users are present", async () => {
    state.users = Array.from({ length: 23 }, (_, index) => ({
      id: `u${index + 1}`,
      name: `Pessoa ${String(index + 1).padStart(2, "0")}`,
      email: `pessoa${index + 1}@acme.com`,
      status: "ACTIVE" as const,
      createdAt: "2026-10-21T00:00:00Z",
    }));
    state.users.push({ id: "u24", name: "José Silva", email: "jose@acme.com", status: "ACTIVE", createdAt: "2026-10-21T00:00:00Z" });
    const user = userEvent.setup();
    renderPage();

    expect(screen.getByText("Pessoa 01")).toBeInTheDocument();
    expect(screen.queryByText("Pessoa 11")).not.toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Próxima" }));
    expect(screen.getByText("Pessoa 11")).toBeInTheDocument();

    const search = screen.getByRole("textbox", { name: "Buscar usuários" });
    await user.type(search, "jose");
    expect(screen.getByText("José Silva")).toBeInTheDocument();
    expect(screen.getByText(/página 1 de 1/i)).toBeInTheDocument();
    await user.clear(search);
    await user.type(search, "pessoa23@acme.com");
    expect(screen.getByText("Pessoa 23")).toBeInTheDocument();
  });
});
