import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { SlaAlertsPage } from "@/features/sla/pages/sla-alerts-page";
import { makeSlaAlert, makeSlaAlertPage } from "@/features/sla/test/sla-alert-factories";
import { makeTicket } from "@/features/tickets/test/ticket-factories";

const state = vi.hoisted(() => ({ role: "MANAGER", alerts: vi.fn(), detail: vi.fn(), tickets: vi.fn() }));
vi.mock("@/features/auth/auth-context", () => ({ useAuth: () => ({ hasAnyRole: (...roles: string[]) => roles.includes(state.role) }) }));
vi.mock("@/features/sla/hooks/use-sla-alerts", () => ({ useSlaAlerts: state.alerts, useSlaAlert: state.detail }));
vi.mock("@/features/tickets/hooks/use-ticket-queries", () => ({ useTicketDetails: state.tickets }));

function renderPage() { return render(<MemoryRouter initialEntries={["/sla-alerts"]}><Routes><Route path="/sla-alerts" element={<SlaAlertsPage />} /><Route path="/tickets" element={<div>Página de tickets</div>} /></Routes></MemoryRouter>); }

describe("SlaAlertsPage", () => {
  const alerts = [
    makeSlaAlert({ id: "a1", kind: "FIRST_RESPONSE_WARNING", status: "PENDING" }),
    makeSlaAlert({ id: "a2", kind: "FIRST_RESPONSE_BREACH", status: "DELIVERED", deliveredAt: "2026-10-21T15:00:00Z" }),
    makeSlaAlert({ id: "a3", kind: "RESOLUTION_WARNING", status: "SKIPPED" }),
    makeSlaAlert({ id: "a4", kind: "RESOLUTION_BREACH", status: "FAILED", failedAt: "2026-10-21T15:00:00Z" }),
  ];

  beforeEach(() => {
    state.role = "MANAGER";
    state.alerts.mockReset().mockReturnValue({ data: makeSlaAlertPage(alerts, { totalElements: 16, totalPages: 2, last: false }), isLoading: false, isError: false, isFetching: false });
    state.detail.mockReturnValue({ data: alerts[0], isLoading: false, isError: false });
    state.tickets.mockReturnValue([{ data: makeTicket(), isLoading: false, isError: false }]);
  });

  it("renders every alert kind and processing status from the backend page", () => {
    renderPage();
    expect(screen.getAllByText("Primeira resposta próxima do vencimento").length).toBeGreaterThan(0);
    expect(screen.getAllByText("Primeira resposta fora do prazo").length).toBeGreaterThan(0);
    expect(screen.getAllByText("Resolução próxima do vencimento").length).toBeGreaterThan(0);
    expect(screen.getAllByText("Resolução fora do prazo").length).toBeGreaterThan(0);
    expect(screen.getAllByText("Aguardando processamento").length).toBeGreaterThan(0);
    expect(screen.getAllByText("Envio processado").length).toBeGreaterThan(0);
    expect(screen.getAllByText("Alerta ignorado").length).toBeGreaterThan(0);
    expect(screen.getAllByText("Falha definitiva").length).toBeGreaterThan(0);
    expect(screen.getAllByText("Marina Costa").length).toBeGreaterThan(0);
  });

  it("requests the next real backend page", async () => {
    const user = userEvent.setup();
    renderPage();
    await user.click(screen.getByRole("button", { name: /próxima/i }));
    expect(state.alerts).toHaveBeenLastCalledWith(1, 12, true);
  });

  it("redirects customers before requesting protected alerts", () => {
    state.role = "CUSTOMER";
    renderPage();
    expect(screen.getByText("Página de tickets")).toBeInTheDocument();
    expect(state.alerts).toHaveBeenCalledWith(0, 12, false);
  });

  it("shows loading, empty and API error states", () => {
    state.alerts.mockReturnValue({ data: undefined, isLoading: true, isError: false });
    const { unmount } = renderPage();
    expect(screen.getByLabelText("Carregando alertas")).toBeInTheDocument();
    unmount();
    state.alerts.mockReturnValue({ data: makeSlaAlertPage([]), isLoading: false, isError: false });
    const empty = renderPage();
    expect(screen.getByText("Nenhum alerta de SLA registrado")).toBeInTheDocument();
    empty.unmount();
    state.alerts.mockReturnValue({ data: undefined, isLoading: false, isError: true, error: { isAxiosError: true, response: { status: 403, data: { detail: "Acesso negado" } } }, refetch: vi.fn() });
    renderPage();
    expect(screen.getByText("Acesso negado")).toBeInTheDocument();
  });
});
