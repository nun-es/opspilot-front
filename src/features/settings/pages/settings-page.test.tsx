import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";

import { ThemeProvider } from "@/app/theme-context";
import { SettingsPage } from "@/features/settings/pages/settings-page";

vi.mock("@/features/notifications/notification-settings",()=>({NotificationSettings:()=>null}));

afterEach(() => {
  localStorage.removeItem("opspilot-theme");
  delete document.documentElement.dataset.theme;
  document.documentElement.classList.remove("dark");
});

describe("SettingsPage", () => {
  it("applies and saves the selected theme immediately", async () => {
    const user = userEvent.setup();
    render(<ThemeProvider><SettingsPage /></ThemeProvider>);

    expect(screen.getByRole("radio", { name: /^Escuro/ })).toBeChecked();
    await user.click(screen.getByRole("radio", { name: /Preto e branco/ }));
    expect(document.documentElement).toHaveAttribute("data-theme", "mono");
    expect(localStorage.getItem("opspilot-theme")).toBe("mono");
    expect(screen.getByRole("status")).toHaveTextContent("Preto e branco");

    await user.click(screen.getByRole("radio", { name: /Azul noturno/ }));
    expect(document.documentElement).toHaveAttribute("data-theme", "ocean");
    expect(localStorage.getItem("opspilot-theme")).toBe("ocean");
  });
});
