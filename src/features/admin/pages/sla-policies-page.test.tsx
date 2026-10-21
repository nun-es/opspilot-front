import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";

const serviceId = "11111111-1111-4111-8111-111111111111";
const state = vi.hoisted(() => ({ create: vi.fn(), update: vi.fn(), remove: vi.fn(), toast: vi.fn() }));
vi.mock("@/features/auth/auth-context", () => ({ useAuth: () => ({ hasAnyRole: () => true }) }));
vi.mock("@/components/ui/toast", () => ({ useToast: () => ({ toast: state.toast }) }));
vi.mock("@/features/admin/hooks/use-admin-queries", () => ({
  useSlaPolicies: () => ({ data: [{ id: "p1", managedServiceId: serviceId, name: "Crítica", priority: "CRITICAL", firstResponseMinutes: 15, resolutionMinutes: 240, active: true }], isPending: false, error: null, refetch: vi.fn() }),
  useAdminServices: () => ({ data: [{ id: serviceId, name: "Payments", description: null, status: "ACTIVE" }], isPending: false, isError: false }),
  useCreateSlaPolicy: () => ({ mutateAsync: state.create, isPending: false, error: null }),
  useUpdateSlaPolicy: () => ({ mutateAsync: state.update, isPending: false, error: null }),
  useDeleteSlaPolicy: () => ({ mutateAsync: state.remove, isPending: false, error: null }),
}));

import { SlaPoliciesPage } from "@/features/admin/pages/sla-policies-page";

describe("SlaPoliciesPage", () => {
  beforeEach(() => { state.create.mockReset().mockResolvedValue({}); state.update.mockReset().mockResolvedValue({}); state.remove.mockReset().mockResolvedValue(undefined); });
  it("renders comprehensible durations and validates policy creation", async () => { const user = userEvent.setup(); render(<MemoryRouter><SlaPoliciesPage /></MemoryRouter>); expect(screen.getByText("15 min")).toBeInTheDocument(); expect(screen.getByText("4h")).toBeInTheDocument(); await user.click(screen.getByRole("button", { name: /nova política/i })); await user.selectOptions(screen.getByLabelText("Serviço"), serviceId); await user.type(screen.getByLabelText("Nome"), "Alta"); const response = screen.getByLabelText("Primeira resposta (min)"); const resolution = screen.getByLabelText("Resolução (min)"); await user.clear(response); await user.type(response, "60"); await user.clear(resolution); await user.type(resolution, "30"); await user.click(screen.getByRole("button", { name: "Criar política" })); expect(await screen.findByText(/maior ou igual/i)).toBeInTheDocument(); expect(state.create).not.toHaveBeenCalled(); });
  it("edits without changing the managed service and deletes after confirmation", async () => { const user = userEvent.setup(); render(<MemoryRouter><SlaPoliciesPage /></MemoryRouter>); await user.click(screen.getByRole("button", { name: "Editar Crítica" })); expect(screen.getByLabelText("Serviço")).toBeDisabled(); const name = screen.getByLabelText("Nome"); await user.clear(name); await user.type(name, "Crítica 24x7"); await user.click(screen.getByRole("button", { name: /salvar alterações/i })); await waitFor(() => expect(state.update).toHaveBeenCalledWith(expect.objectContaining({ managedServiceId: serviceId, name: "Crítica 24x7" }))); await user.click(screen.getByRole("button", { name: "Excluir Crítica" })); await user.click(screen.getByRole("button", { name: "Confirmar exclusão" })); await waitFor(() => expect(state.remove).toHaveBeenCalledWith("p1")); });
});
