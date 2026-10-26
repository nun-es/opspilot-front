import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { ToastProvider } from "@/components/ui/toast";
import { TicketAttachments } from "./ticket-attachments";

vi.mock("@/lib/api-client", () => ({ apiClient: { get: vi.fn().mockResolvedValue({ data: [] }), post: vi.fn(), delete: vi.fn() }, getErrorMessage: () => "Falha" }));

describe("TicketAttachments", () => {
  it("renders the private upload drop zone and empty state", async () => {
    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    render(<QueryClientProvider client={client}><ToastProvider><TicketAttachments ticketId="ticket-1" canDelete /></ToastProvider></QueryClientProvider>);
    expect(screen.getByText(/arraste um arquivo/i)).toBeInTheDocument();
    expect(await screen.findByText("Nenhum arquivo anexado.")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Selecionar arquivo" })).toBeEnabled();
  });
});
