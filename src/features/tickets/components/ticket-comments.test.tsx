import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { ToastProvider } from "@/components/ui/toast";
import { TicketComments } from "@/features/tickets/components/ticket-comments";
import { comments } from "@/features/tickets/test/ticket-factories";

const { addComment, useComments } = vi.hoisted(() => ({
  addComment: vi.fn(),
  useComments: vi.fn(),
}));

vi.mock("@/features/tickets/hooks/use-ticket-queries", () => ({
  useTicketComments: useComments,
  useAddTicketComment: () => ({ mutateAsync: addComment, isPending: false }),
}));

function renderComments(canUseInternal: boolean) {
  return render(<ToastProvider><TicketComments ticketId="ticket-1" canUseInternal={canUseInternal} /></ToastProvider>);
}

describe("TicketComments", () => {
  beforeEach(() => {
    addComment.mockReset().mockResolvedValue(comments[0]);
    useComments.mockReturnValue({ data: comments, isLoading: false, isError: false });
  });

  it("does not expose internal comments or controls to customers", () => {
    renderComments(false);
    expect(screen.getByText("Resposta pública")).toBeInTheDocument();
    expect(screen.queryByText("Nota confidencial")).not.toBeInTheDocument();
    expect(screen.queryByRole("checkbox", { name: /nota interna/i })).not.toBeInTheDocument();
  });

  it("allows support users to publish an internal comment", async () => {
    const user = userEvent.setup();
    renderComments(true);
    expect(screen.getByText("Nota confidencial")).toBeInTheDocument();
    await user.type(screen.getByLabelText("Novo comentário"), "  Diagnóstico em andamento  ");
    await user.click(screen.getByRole("checkbox", { name: /nota interna/i }));
    await user.click(screen.getByRole("button", { name: /publicar/i }));
    expect(addComment).toHaveBeenCalledWith({ content: "Diagnóstico em andamento", internal: true });
    expect(await screen.findByText("Nota interna adicionada")).toBeInTheDocument();
  });

  it("shows loading and API error states", () => {
    useComments.mockReturnValue({ data: undefined, isLoading: true, isError: false });
    const { rerender } = renderComments(true);
    expect(document.querySelectorAll(".animate-pulse")).toHaveLength(2);

    useComments.mockReturnValue({ data: undefined, isLoading: false, isError: true, error: new Error("Falha ao consultar") });
    rerender(<ToastProvider><TicketComments ticketId="ticket-2" canUseInternal /></ToastProvider>);
    expect(screen.getByRole("alert")).toHaveTextContent("Não foi possível concluir a solicitação.");
  });
});
