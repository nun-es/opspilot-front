import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";

import { SimilarTickets } from "@/features/ai-analysis/components/similar-tickets";
import { makeTicket } from "@/features/tickets/test/ticket-factories";

const { referenced } = vi.hoisted(() => ({ referenced: vi.fn() }));
vi.mock("@/features/ai-analysis/hooks/use-ai-analysis", () => ({ useReferencedTickets: referenced }));

describe("SimilarTickets", () => {
  it("renders accessible RAG references without claiming similarity percentages", () => {
    referenced.mockReturnValue([{ data: makeTicket({ id: "related", title: "Incidente anterior", status: "RESOLVED", resolutionDescription: "Worker reiniciado." }), isLoading: false, isError: false }]);
    render(<MemoryRouter><SimilarTickets ticketIds={["related"]} /></MemoryRouter>);
    expect(screen.getByText("Incidente anterior")).toBeInTheDocument();
    expect(screen.getByText(/Worker reiniciado/)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /visualizar referência/i })).toHaveAttribute("href", "/tickets/related");
    expect(screen.queryByText(/%/)).not.toBeInTheDocument();
  });

  it("renders empty and inaccessible reference states", () => {
    referenced.mockReturnValue([]);
    const { rerender } = render(<MemoryRouter><SimilarTickets ticketIds={[]} /></MemoryRouter>);
    const emptyState = screen.getByText("Nenhuma referência semelhante utilizada").parentElement!;
    // A fixed white background turned into a bright box in the dark themes.
    expect(emptyState.className).not.toMatch(/\bbg-white/);
    referenced.mockReturnValue([{ data: undefined, isLoading: false, isError: true }]);
    rerender(<MemoryRouter><SimilarTickets ticketIds={["hidden"]} /></MemoryRouter>);
    expect(screen.getByText(/não está disponível para o seu perfil/i)).toBeInTheDocument();
  });
});
