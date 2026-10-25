import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";

import { PageInfoPopover } from "@/components/layout/page-info-popover";

const info = {
  title: "Tickets",
  description: "Acompanhe as solicitações.",
  features: ["Buscar tickets.", "Abrir detalhes."],
  start: "Selecione um ticket.",
};

describe("PageInfoPopover", () => {
  it("abre pelo teclado, anuncia o conteúdo e fecha com Escape", async () => {
    const user = userEvent.setup();
    render(<PageInfoPopover {...info} />);
    const trigger = screen.getByRole("button", { name: "Sobre Tickets" });

    trigger.focus();
    await user.keyboard("{Enter}");
    const dialog = screen.getByRole("dialog", { name: "Sobre Tickets" });
    expect(trigger).toHaveAttribute("aria-expanded", "true");
    expect(dialog).toHaveFocus();
    expect(dialog).toHaveTextContent("Buscar tickets.");
    expect(dialog).toHaveTextContent("Para começar: Selecione um ticket.");

    await user.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(trigger).toHaveFocus();
  });

  it("fecha ao clicar fora", async () => {
    const user = userEvent.setup();
    render(<><PageInfoPopover {...info} /><button type="button">Outro controle</button></>);
    await user.click(screen.getByRole("button", { name: "Sobre Tickets" }));
    expect(screen.getByRole("dialog")).toBeInTheDocument();

    fireEvent.pointerDown(screen.getByRole("button", { name: "Outro controle" }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("permite fechar pelo botão e devolve o foco ao ícone", async () => {
    const user = userEvent.setup();
    render(<PageInfoPopover {...info} />);
    const trigger = screen.getByRole("button", { name: "Sobre Tickets" });
    await user.click(trigger);
    await user.click(screen.getByRole("button", { name: "Fechar ajuda sobre Tickets" }));

    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(trigger).toHaveFocus();
  });
});
