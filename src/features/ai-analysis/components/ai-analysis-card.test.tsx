import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { ToastProvider } from "@/components/ui/toast";
import { AiAnalysisCard } from "@/features/ai-analysis/components/ai-analysis-card";
import { makeAiAnalysis } from "@/features/ai-analysis/test/ai-analysis-factories";
import { makeTicket, team } from "@/features/tickets/test/ticket-factories";

const state = vi.hoisted(() => ({
  query: vi.fn(), accept: vi.fn(), reject: vi.fn(), refetch: vi.fn(),
}));

vi.mock("@/features/ai-analysis/hooks/use-ai-analysis", () => ({
  useTicketAiAnalysis: () => state.query(),
  useAcceptTicketAiAnalysis: () => ({ mutateAsync: state.accept, isPending: false }),
  useRejectTicketAiAnalysis: () => ({ mutateAsync: state.reject, isPending: false }),
}));
vi.mock("@/features/ai-analysis/components/similar-tickets", () => ({
  SimilarTickets: ({ ticketIds }: { ticketIds: string[] }) => <div>Referências RAG: {ticketIds.length}</div>,
}));

function renderCard(canReview = true) {
  return render(<ToastProvider><AiAnalysisCard ticket={makeTicket({ priority: "MEDIUM", type: "INCIDENT", teamId: null })} teams={[team]} canReview={canReview} /></ToastProvider>);
}

describe("AiAnalysisCard", () => {
  beforeEach(() => {
    state.accept.mockReset().mockResolvedValue(makeTicket());
    state.reject.mockReset().mockResolvedValue(makeAiAnalysis({ reviewStatus: "REJECTED" }));
    state.refetch.mockReset();
    state.query.mockReturnValue({ data: makeAiAnalysis(), isLoading: false, isError: false, refetch: state.refetch });
  });

  it("renders pending, failed and missing analysis as distinct states", () => {
    state.query.mockReturnValue({ data: makeAiAnalysis({ status: "PENDING", summary: null }), isLoading: false, isError: false });
    const { rerender } = renderCard();
    expect(screen.getByText("Análise em processamento")).toBeInTheDocument();

    state.query.mockReturnValue({ data: makeAiAnalysis({ status: "FAILED", summary: null }), isLoading: false, isError: false });
    rerender(<ToastProvider><AiAnalysisCard ticket={makeTicket()} teams={[team]} canReview /></ToastProvider>);
    expect(screen.getByText("A análise não pôde ser concluída")).toBeInTheDocument();

    state.query.mockReturnValue({ data: undefined, isLoading: false, isError: true, error: { isAxiosError: true, response: { status: 404, data: { status: 404 } } } });
    rerender(<ToastProvider><AiAnalysisCard ticket={makeTicket()} teams={[team]} canReview /></ToastProvider>);
    expect(screen.getByText("Análise ainda não disponível")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /tentar novamente/i })).not.toBeInTheDocument();
  });

  it("compares completed suggestions and exposes RAG references", () => {
    renderCard();
    expect(screen.getByText("Falha recorrente no processamento de pagamentos.")).toBeInTheDocument();
    expect(screen.getByText("O impacto e a recorrência indicam prioridade crítica.")).toBeInTheDocument();
    expect(screen.getByText("Verificar filas do processamento")).toBeInTheDocument();
    expect(screen.getByText("Referências RAG: 1")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Aplicar sugestões" })).toBeInTheDocument();
  });

  it("does not expose review actions to customers", () => {
    renderCard(false);
    expect(screen.queryByRole("button", { name: "Aplicar sugestões" })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Rejeitar sugestões" })).not.toBeInTheDocument();
  });

  it("confirms acceptance and rejection before mutating", async () => {
    const user = userEvent.setup();
    const nativeConfirm = vi.spyOn(window, "confirm");
    renderCard();
    await user.click(screen.getByRole("button", { name: "Aplicar sugestões" }));
    expect(screen.getByText(/prioridade podem recalcular os prazos/i)).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Confirmar aplicação" }));
    expect(state.accept).toHaveBeenCalledOnce();
    await user.click(screen.getByRole("button", { name: "Rejeitar sugestões" }));
    expect(state.reject).not.toHaveBeenCalled();
    await user.click(within(screen.getByRole("dialog")).getByRole("button", { name: "Rejeitar sugestões" }));
    expect(state.reject).toHaveBeenCalledOnce();
    expect(nativeConfirm).not.toHaveBeenCalled();
  });
});
