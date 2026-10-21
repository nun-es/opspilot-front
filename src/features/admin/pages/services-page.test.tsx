import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";

const state = vi.hoisted(() => ({ create: vi.fn(), update: vi.fn(), status: vi.fn(), remove: vi.fn(), deleteError: null as unknown, toast: vi.fn() }));
vi.mock("@/features/auth/auth-context", () => ({ useAuth: () => ({ hasAnyRole: () => true }) }));
vi.mock("@/components/ui/toast", () => ({ useToast: () => ({ toast: state.toast }) }));
vi.mock("@/features/admin/hooks/use-admin-queries", () => ({
  useAdminServices: () => ({ data: [{ id: "s1", name: "Payments API", description: "Cobranças", status: "ACTIVE", createdAt: "2026-01-01", updatedAt: "2026-01-01" }], isPending: false, error: null, refetch: vi.fn() }),
  useCreateService: () => ({ mutateAsync: state.create, isPending: false, error: null }),
  useUpdateService: () => ({ mutateAsync: state.update, isPending: false, error: null }),
  useUpdateServiceStatus: () => ({ mutateAsync: state.status, isPending: false, error: null }),
  useDeleteService: () => ({ mutateAsync: state.remove, isPending: false, error: state.deleteError }),
}));

import { ServicesPage } from "@/features/admin/pages/services-page";

describe("ServicesPage", () => {
  beforeEach(() => { state.create.mockReset().mockResolvedValue({}); state.update.mockReset().mockResolvedValue({}); state.status.mockReset().mockResolvedValue({}); state.remove.mockReset().mockResolvedValue(undefined); state.deleteError = null; });

  it("creates, edits and changes service status", async () => { const user = userEvent.setup(); render(<MemoryRouter><ServicesPage /></MemoryRouter>); await user.click(screen.getByRole("button", { name: /novo serviço/i })); await user.type(screen.getByLabelText("Nome"), "Observability"); await user.click(screen.getByRole("button", { name: "Cadastrar serviço" })); expect(state.create).toHaveBeenCalledWith({ name: "Observability", description: undefined }); await user.click(screen.getByRole("button", { name: "Editar Payments API" })); const name = screen.getByLabelText("Nome"); await user.clear(name); await user.type(name, "Payments Core"); await user.click(screen.getByRole("button", { name: /salvar alterações/i })); expect(state.update).toHaveBeenCalledWith({ name: "Payments Core", description: "Cobranças" }); await user.selectOptions(screen.getByLabelText("Status de Payments API"), "MAINTENANCE"); expect(state.status).toHaveBeenCalledWith("MAINTENANCE"); });

  it("shows backend conflicts when deletion is rejected", async () => { state.deleteError = { isAxiosError: true, response: { status: 409, data: { detail: "Service is referenced by tickets" } } }; const user = userEvent.setup(); render(<MemoryRouter><ServicesPage /></MemoryRouter>); await user.click(screen.getByRole("button", { name: "Excluir Payments API" })); expect(screen.getByText("Service is referenced by tickets")).toBeInTheDocument(); });
});
