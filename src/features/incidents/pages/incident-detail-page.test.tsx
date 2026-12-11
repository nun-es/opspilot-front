import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { IncidentDetailPage } from "@/features/incidents/pages/incident-detail-page";
import { makeIncident } from "@/features/incidents/test/incident-factories";

const state = vi.hoisted(() => ({
  role: "MANAGER",
  confirm: vi.fn(),
  reject: vi.fn(),
  status: vi.fn(),
  severity: vi.fn(),
  add: vi.fn(),
  remove: vi.fn(),
  toast: vi.fn(),
  useTickets: vi.fn(),
}));

vi.mock("@/features/auth/auth-context", () => ({ useAuth: () => ({ hasAnyRole: (...roles: string[]) => roles.includes(state.role) }) }));
vi.mock("@/components/ui/toast", async (original) => ({ ...await original<typeof import("@/components/ui/toast")>(), useToast: () => ({ toast: state.toast }) }));
vi.mock("@/features/tickets/hooks/use-ticket-queries", () => ({ useTickets: state.useTickets }));
vi.mock("@/features/incidents/hooks/use-incident-queries", () => ({
  useIncidentStream: vi.fn(),
  useIncident: () => ({ data: makeIncident(), isLoading: false, isError: false }),
  useIncidentHistory: () => ({ data: [{ id: "h1", action: "INCIDENT_SUGGESTED", createdAt: "2026-10-23T10:05:00Z" }], isLoading: false }),
  useIncidentContainment: () => ({ data: null, isLoading: true, isError: false }),
  useGenerateIncidentContainment: () => ({ mutate: vi.fn(), isPending: false, isError: false }),
  useConfirmIncident: () => ({ mutateAsync: state.confirm, isPending: false }),
  useRejectIncident: () => ({ mutateAsync: state.reject, isPending: false }),
  useChangeIncidentStatus: () => ({ mutateAsync: state.status, isPending: false }),
  useChangeIncidentSeverity: () => ({ mutateAsync: state.severity, isPending: false }),
  useAddIncidentTicket: () => ({ mutateAsync: state.add, isPending: false }),
  useRemoveIncidentTicket: () => ({ mutateAsync: state.remove, isPending: false }),
}));

const candidate = { id: "44444444-4444-4444-8444-444444444444", title: "Pix indisponível", status: "OPEN", priority: "HIGH" };
const linked = { id: "33333333-3333-4333-8333-333333333333", title: "Cartão recusado", status: "OPEN", priority: "HIGH" };

function renderPage(state?: unknown) {
  return render(<MemoryRouter initialEntries={[{ pathname: "/incidents/11111111-1111-4111-8111-111111111111", state }]}><Routes><Route path="/incidents/:incidentId" element={<IncidentDetailPage />} /></Routes></MemoryRouter>);
}

describe("IncidentDetailPage", () => {
  beforeEach(() => {
    state.role = "MANAGER";
    [state.confirm, state.reject, state.status, state.severity, state.add, state.remove].forEach((fn) => fn.mockReset().mockResolvedValue(makeIncident()));
    state.toast.mockReset();
    state.useTickets.mockReset().mockReturnValue({ data: { content: [linked, candidate] }, isLoading: false, isError: false });
  });

  it("shows AI criteria, linked tickets and history", () => {
    renderPage();
    expect(screen.getByText("Análise inteligente")).toBeInTheDocument();
    expect(screen.getByText(/similaridade 91.0%/i)).toBeInTheDocument();
    expect(screen.getByText(/não representam probabilidade/i)).toBeInTheDocument();
    expect(screen.getByText("Incidente sugerido")).toBeInTheDocument();
  });

  it("goes back to the filtered list the incident was opened from", () => {
    renderPage({ backTo: "/incidents?severity=CRITICAL" });
    expect(screen.getByRole("link", { name: /voltar para incidentes/i })).toHaveAttribute("href", "/incidents?severity=CRITICAL");
  });

  it("uses a level-2 title and no nested main landmark", () => {
    const { container } = renderPage();
    expect(screen.getByRole("heading", { level: 2, name: "Possível falha em Pagamentos" })).toBeInTheDocument();
    expect(container.querySelector("main")).toBeNull();
  });

  it("shows translated status and severity in the information card", () => {
    renderPage();
    const info = screen.getByRole("region", { name: "Informações" });
    expect(within(info).getByText("Sugestão")).toBeInTheDocument();
    expect(within(info).getByText("Alta")).toBeInTheDocument();
    expect(within(info).queryByText("SUGGESTED")).not.toBeInTheDocument();
    expect(within(info).queryByText("HIGH")).not.toBeInTheDocument();
  });

  it("confirms and rejects only after confirming in a dialog", async () => {
    const user = userEvent.setup();
    const nativeConfirm = vi.spyOn(window, "confirm");
    renderPage();

    await user.click(screen.getByRole("button", { name: "Confirmar incidente" }));
    expect(state.confirm).not.toHaveBeenCalled();
    await user.click(within(screen.getByRole("dialog")).getByRole("button", { name: "Confirmar incidente" }));
    expect(state.confirm).toHaveBeenCalled();

    await user.click(screen.getByRole("button", { name: "Rejeitar sugestão" }));
    await user.click(within(screen.getByRole("dialog")).getByRole("button", { name: "Cancelar" }));
    expect(state.reject).not.toHaveBeenCalled();

    expect(nativeConfirm).not.toHaveBeenCalled();
  });

  it("adds a ticket found by search, without typing its id", async () => {
    const user = userEvent.setup();
    renderPage();

    await user.type(screen.getByRole("searchbox", { name: "Buscar ticket para associar" }), "pix");
    await vi.waitFor(() => expect(state.useTickets).toHaveBeenLastCalledWith(expect.objectContaining({ search: "pix" })));
    expect(screen.queryByRole("button", { name: /Adicionar .* Cartão recusado/ })).not.toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: /Adicionar .* Pix indisponível/ }));

    expect(state.add).toHaveBeenCalledWith(candidate.id);
  });

  it("hides management actions from agents", () => {
    state.role = "AGENT";
    renderPage();
    expect(screen.queryByRole("button", { name: "Confirmar incidente" })).not.toBeInTheDocument();
    expect(screen.queryByRole("searchbox", { name: "Buscar ticket para associar" })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /remover cartão/i })).not.toBeInTheDocument();
    expect(screen.getByRole("link", { name: /cartão recusado/i })).toBeInTheDocument();
  });
});
