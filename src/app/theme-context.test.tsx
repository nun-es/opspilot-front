import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it } from "vitest";

import { ThemeProvider } from "@/app/theme-context";
import { ThemeToggle } from "@/components/layout/theme-toggle";

afterEach(() => {
  localStorage.removeItem("opspilot-theme");
  document.documentElement.classList.remove("dark");
  delete document.documentElement.dataset.theme;
  document.documentElement.style.colorScheme = "";
});

describe("ThemeProvider", () => {
  it("starts in dark mode and remembers the selected light mode", async () => {
    const user = userEvent.setup();
    const view = render(<ThemeProvider><ThemeToggle /></ThemeProvider>);

    expect(document.documentElement).toHaveClass("dark");
    await user.click(screen.getByRole("button", { name: "Ativar tema claro" }));
    expect(document.documentElement).not.toHaveClass("dark");
    expect(document.documentElement.style.colorScheme).toBe("light");
    expect(localStorage.getItem("opspilot-theme")).toBe("light");

    view.unmount();
    render(<ThemeProvider><ThemeToggle /></ThemeProvider>);
    expect(screen.getByRole("button", { name: "Ativar tema escuro" })).toBeInTheDocument();
  });

  it("restores the black and white theme and lets the quick toggle switch to light", async () => {
    localStorage.setItem("opspilot-theme", "mono");
    const user = userEvent.setup();
    const view = render(<ThemeProvider><ThemeToggle /></ThemeProvider>);

    expect(document.documentElement).toHaveClass("dark");
    expect(document.documentElement).toHaveAttribute("data-theme", "mono");
    await user.click(screen.getByRole("button", { name: "Ativar tema claro" }));
    expect(document.documentElement).toHaveAttribute("data-theme", "light");
    expect(localStorage.getItem("opspilot-theme")).toBe("light");

    view.unmount();
    render(<ThemeProvider><ThemeToggle /></ThemeProvider>);
    expect(document.documentElement).toHaveAttribute("data-theme", "light");
  });
});
