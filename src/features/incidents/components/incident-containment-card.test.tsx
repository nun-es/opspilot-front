import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { IncidentContainmentCard } from "@/features/incidents/components/incident-containment-card";
import type { IncidentContainment } from "@/features/incidents/types/incident";

const state = vi.hoisted(() => ({ data: null as IncidentContainment | null, isLoading: false, isError: false,
  generatePending: false, generateError: false, mutate: vi.fn(), refetch: vi.fn() }));
vi.mock("@/features/incidents/hooks/use-incident-queries", () => ({
  useIncidentContainment: () => ({ data: state.data, isLoading: state.isLoading, isError: state.isError, error: new Error("offline"), refetch: state.refetch }),
  useGenerateIncidentContainment: () => ({ mutate: state.mutate, isPending: state.generatePending, isError: state.generateError }),
}));

const ticketId = "33333333-3333-4333-8333-333333333333";
const historicalId = "44444444-4444-4444-8444-444444444444";
function data(overrides: Partial<IncidentContainment> = {}): IncidentContainment {
  return { calculatedAt: "2026-10-28T12:00:00Z", summary: { relatedTickets: 1, slaAtRisk: 1, slaBreached: 0, unassigned: 1, critical: 0, nextDueAt: "2026-10-28T12:20:00Z" },
    priorities: [{ ticketId, title: "Falha no pagamento", ticketPriority: "HIGH", urgency: "HIGH", slaState: "RISK", dueAt: "2026-10-28T12:20:00Z", minutesRemaining: 20, unassigned: true, reason: "SLA de resolução em janela de aviso; ticket sem responsável." }],
    hypothesis: { status: "UNCONFIRMED", description: "Sintomas semelhantes; causa a investigar." },
    analysisStatus: "READY", analyzedAt: "2026-10-28T12:00:00Z", historicalEvidenceStatus: "FOUND",
    recommendations: [{ title: "Verificar integração", description: "Inspecionar erros do serviço.", reason: "Relatos semelhantes.", uncertainty: "Causa ainda não confirmada.", evidence: [{ ticketId, title: "Falha no pagamento", kind: "INCIDENT_TICKET", similarity: null }, { ticketId: historicalId, title: "Falha anterior", kind: "HISTORICAL_SOLUTION", similarity: .88 }] }], ...overrides };
}
function renderCard() { return render(<MemoryRouter><IncidentContainmentCard incidentId="11111111-1111-4111-8111-111111111111" /></MemoryRouter>); }

describe("IncidentContainmentCard", () => {
  beforeEach(() => { state.data = data(); state.isLoading = false; state.isError = false; state.generatePending = false; state.generateError = false; state.mutate.mockReset(); state.refetch.mockReset(); });
  it("shows real summary, priorities and navigable evidence", () => {
    renderCard();
    expect(screen.getByText("Copiloto de Contenção")).toBeInTheDocument();
    expect(screen.getByLabelText("Resumo operacional")).toHaveTextContent("SLA em risco");
    expect(screen.getByText(/1\. Verificar integração/)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /caso anterior/i })).toHaveAttribute("href", `/tickets/${historicalId}`);
    expect(screen.getByText("Causa ainda não confirmada.")).toBeInTheDocument();
    expect(screen.getByText(/Hipótese atual · causa não confirmada/)).toBeInTheDocument();
  });
  it("shows loading and operational error states", async () => {
    state.isLoading = true; const view = renderCard(); expect(screen.getByLabelText("Carregando copiloto")).toBeInTheDocument();
    state.isLoading = false; state.isError = true; state.data = null; view.rerender(<MemoryRouter><IncidentContainmentCard incidentId="11111111-1111-4111-8111-111111111111" /></MemoryRouter>);
    await userEvent.click(screen.getByRole("button", { name: "Tentar novamente" })); expect(state.refetch).toHaveBeenCalled();
  });
  it("keeps priorities visible when AI is unavailable", () => {
    state.data = data({ analysisStatus: "UNAVAILABLE", recommendations: [] }); renderCard();
    expect(screen.getByText(/SLA de resolução em janela de aviso/)).toBeInTheDocument();
    expect(screen.getByText(/Não foi possível obter recomendações confiáveis/)).toBeInTheDocument();
  });
  it("handles no tickets and no historical evidence", () => {
    state.data = data({ summary: { relatedTickets: 0, slaAtRisk: 0, slaBreached: 0, unassigned: 0, critical: 0, nextDueAt: null }, priorities: [], recommendations: [], historicalEvidenceStatus: "NONE" });
    renderCard(); expect(screen.getByText(/Nenhum ticket relacionado/)).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /recomendações/i })).not.toBeInTheDocument();
    expect(screen.getByText(/Nenhuma solução histórica/)).toBeInTheDocument();
  });
  it("requests analysis only on user action", async () => {
    renderCard(); expect(state.mutate).not.toHaveBeenCalled(); await userEvent.click(screen.getByRole("button", { name: "Verificar atualização" })); expect(state.mutate).toHaveBeenCalledTimes(1);
  });
});
