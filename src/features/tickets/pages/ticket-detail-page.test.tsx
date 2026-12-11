import { render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@/features/incidents/hooks/use-incident-queries", () => ({
  useTicketIncidents: () => ({ data: [], isLoading: false, isError: false }),
}));

import { TicketDetailPage } from "@/features/tickets/pages/ticket-detail-page";
import { makeTicket, member, service, team } from "@/features/tickets/test/ticket-factories";

const state = vi.hoisted(() => ({ role: "MANAGER", ticket: vi.fn(), attachmentsEnabled: true }));

vi.mock("@/features/auth/auth-context", () => ({
  useAuth: () => ({
    user: { id: "requester-id", name: "Ana Souza", roles: [state.role] },
    hasAnyRole: (...roles: string[]) => roles.includes(state.role),
  }),
}));
vi.mock("@/features/tickets/hooks/use-ticket-queries", () => ({
  useTicket: state.ticket,
  useManagedServices: () => ({ data: [service] }),
  useTeams: () => ({ data: [team] }),
  useTeamMembers: () => ({ data: [member] }),
}));
vi.mock("@/features/feature-flags/hooks/use-feature-queries", () => ({ useTicketAttachmentsEnabled: () => state.attachmentsEnabled }));
vi.mock("@/features/tickets/components/ticket-actions", () => ({ TicketActions: () => <div>Ações operacionais</div> }));
vi.mock("@/features/tickets/components/ticket-comments", () => ({ TicketComments: () => <div>Comentários carregados</div> }));
vi.mock("@/features/tickets/components/ticket-history-timeline", () => ({ TicketHistoryTimeline: () => <div>Histórico carregado</div> }));
vi.mock("@/features/ai-analysis/components/ai-analysis-card", () => ({ AiAnalysisCard: () => <div>Análise com IA carregada</div> }));
vi.mock("@/features/attachments/components/ticket-attachments", () => ({ TicketAttachments: () => <div>Anexos carregados</div> }));
vi.mock("@/features/sla/components/ticket-sla-alert-history", () => ({ TicketSlaAlertHistory: () => <div>Alertas de SLA carregados</div> }));

function renderPage(state?: unknown) {
  return render(<MemoryRouter initialEntries={[{ pathname: "/tickets/ticket-1", state }]}><Routes><Route path="/tickets/:ticketId" element={<TicketDetailPage />} /></Routes></MemoryRouter>);
}

describe("TicketDetailPage", () => {
  beforeEach(() => {
    state.role = "MANAGER";
    state.attachmentsEnabled = true;
    state.ticket.mockReturnValue({ data: makeTicket({ requesterId: "requester-id", resolutionDescription: "Cache invalidado e serviço normalizado." }), isLoading: false, isError: false });
  });

  it("renders related names, SLA area and resolution without leaking UUID labels", () => {
    renderPage();
    expect(screen.getByRole("heading", { name: "Falha ao processar pagamento" })).toBeInTheDocument();
    expect(screen.getByText("API de Pagamentos")).toBeInTheDocument();
    expect(screen.getByText("Plataforma")).toBeInTheDocument();
    expect(screen.getByText("Bruno Lima")).toBeInTheDocument();
    expect(screen.getByText("Ana Souza")).toBeInTheDocument();
    expect(screen.getByText("Cache invalidado e serviço normalizado.")).toBeInTheDocument();
    expect(screen.getByText("Ações operacionais")).toBeInTheDocument();
    expect(screen.queryByText(member.userId)).not.toBeInTheDocument();
  });

  it("goes back to the filtered list the ticket was opened from", () => {
    renderPage({ backTo: "/tickets?status=OPEN&page=2" });
    expect(screen.getByRole("link", { name: /voltar para tickets/i })).toHaveAttribute("href", "/tickets?status=OPEN&page=2");
  });

  it("limits customers to tracking and comments", () => {
    state.role = "CUSTOMER";
    renderPage();
    expect(screen.getByText(/alterações operacionais são realizadas pela equipe de suporte/i)).toBeInTheDocument();
    expect(screen.queryByText("Ações operacionais")).not.toBeInTheDocument();
  });

  it("shows the attachments section when the backend enables it", () => {
    renderPage();
    expect(screen.getByText("Anexos carregados")).toBeInTheDocument();
  });

  it("hides the attachments section when the backend disables it", () => {
    state.attachmentsEnabled = false;
    renderPage();
    expect(screen.getByText("Comentários carregados")).toBeInTheDocument();
    expect(screen.queryByText("Anexos carregados")).not.toBeInTheDocument();
  });
});
