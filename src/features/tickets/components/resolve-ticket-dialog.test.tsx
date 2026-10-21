import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { ResolveTicketDialog } from "@/features/tickets/components/resolve-ticket-dialog";

describe("ResolveTicketDialog", () => {
  it("requires and submits a resolution description", async () => {
    const user = userEvent.setup();
    const confirm = vi.fn().mockResolvedValue(undefined);
    render(<ResolveTicketDialog open onOpenChange={vi.fn()} isPending={false} onConfirm={confirm} />);
    await user.click(screen.getByRole("button", { name: /Confirmar resolução/i }));
    expect(await screen.findByText("Descreva a solução aplicada.")).toBeInTheDocument();
    await user.type(screen.getByLabelText("Descrição da solução"), "Reiniciamos o serviço");
    await user.click(screen.getByRole("button", { name: /Confirmar resolução/i }));
    expect(confirm).toHaveBeenCalledWith("Reiniciamos o serviço");
  });
});
