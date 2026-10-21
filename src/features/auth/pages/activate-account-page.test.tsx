import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { ThemeProvider } from "@/app/theme-context";

const activate = vi.hoisted(() => vi.fn());
vi.mock("@/features/auth/api/auth-api", () => ({ activateAccount: activate }));

import { ActivateAccountPage, getActivationErrorMessage } from "@/features/auth/pages/activate-account-page";

function renderPage(entry = "/activate?token=secure-invitation-token") { return render(<ThemeProvider><MemoryRouter initialEntries={[entry]}><Routes><Route path="/activate" element={<ActivateAccountPage />} /><Route path="/login" element={<div>Login após ativação</div>} /></Routes></MemoryRouter></ThemeProvider>); }

describe("ActivateAccountPage", () => {
  beforeEach(() => activate.mockReset());

  it("rejects mismatched and short passwords before calling the API", async () => {
    const user = userEvent.setup(); renderPage();
    await user.type(screen.getByLabelText("Nova senha"), "short");
    await user.type(screen.getByLabelText("Confirmar senha"), "different");
    await user.click(screen.getByRole("button", { name: /ativar conta/i }));
    expect(await screen.findByText(/pelo menos 8 caracteres/i)).toBeInTheDocument();
    expect(activate).not.toHaveBeenCalled();
  });

  it("activates with the URL token and redirects to login", async () => {
    activate.mockResolvedValue(undefined); const user = userEvent.setup(); renderPage();
    await user.type(screen.getByLabelText("Nova senha"), "strong-password");
    await user.type(screen.getByLabelText("Confirmar senha"), "strong-password");
    await user.click(screen.getByRole("button", { name: /ativar conta/i }));
    expect(activate).toHaveBeenCalledWith("secure-invitation-token", "strong-password");
    expect(await screen.findByText("Login após ativação")).toBeInTheDocument();
  });

  it("does not render a password form when the token is missing", () => {
    renderPage("/activate");
    expect(screen.getByText(/não contém um token válido/i)).toBeInTheDocument();
    expect(screen.queryByLabelText("Nova senha")).not.toBeInTheDocument();
  });

  it("maps invalid or expired invitation errors without exposing credentials", () => {
    const error = { isAxiosError: true, response: { status: 400, data: { detail: "Invitation expired" } } };
    expect(getActivationErrorMessage(error)).toBe("Invitation expired");
    expect(getActivationErrorMessage(new Error("secure-invitation-token"))).not.toContain("secure-invitation-token");
  });
});
