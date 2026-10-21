import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { ThemeProvider } from "@/app/theme-context";
import { getLoginErrorMessage, LoginPage } from "@/features/auth/pages/login-page";

const loginMock = vi.fn();

vi.mock("@/features/auth/auth-context", () => ({
  useAuth: () => ({
    login: loginMock,
    logout: vi.fn(),
    user: null,
    isAuthenticated: false,
    isRestoring: false,
    hasAnyRole: vi.fn(),
  }),
}));

function renderLogin(entry = "/login") {
  return render(<ThemeProvider><MemoryRouter initialEntries={[entry]}><Routes><Route path="/login" element={<LoginPage />} /><Route path="/" element={<p>Área autenticada</p>} /></Routes></MemoryRouter></ThemeProvider>);
}

describe("Login page", () => {
  beforeEach(() => loginMock.mockReset());

  it("validates required fields before sending", async () => {
    const user = userEvent.setup();
    renderLogin();
    await user.click(screen.getByRole("button", { name: /entrar/i }));
    expect(await screen.findByText("Informe seu e-mail.")).toBeInTheDocument();
    expect(screen.getByText("Informe sua senha.")).toBeInTheDocument();
    expect(loginMock).not.toHaveBeenCalled();
  });

  it("submits valid credentials and redirects", async () => {
    loginMock.mockResolvedValue(undefined);
    const user = userEvent.setup();
    renderLogin();
    await user.type(screen.getByLabelText("E-mail"), "ana@acme.com");
    await user.type(screen.getByLabelText("Senha"), "strong-password");
    await user.click(screen.getByRole("button", { name: /entrar/i }));
    expect(loginMock).toHaveBeenCalledWith({ email: "ana@acme.com", password: "strong-password" });
    expect(await screen.findByText("Área autenticada")).toBeInTheDocument();
  });

  it("translates backend authentication failures", () => {
    const error = {
      isAxiosError: true,
      response: { status: 401, data: { status: 401, detail: "Email or password is invalid" } },
    };
    expect(getLoginErrorMessage(error)).toContain("E-mail ou senha incorretos");
  });

  it("shows a loading state while authenticating", async () => {
    let finishLogin: (() => void) | undefined;
    loginMock.mockReturnValue(new Promise<void>((resolve) => { finishLogin = resolve; }));
    const user = userEvent.setup();
    renderLogin();
    await user.type(screen.getByLabelText("E-mail"), "ana@acme.com");
    await user.type(screen.getByLabelText("Senha"), "strong-password");
    const interaction = user.click(screen.getByRole("button", { name: /entrar/i }));
    expect(await screen.findByRole("button", { name: /entrando/i })).toBeDisabled();
    finishLogin?.();
    await interaction;
  });

  it("confirms successful account activation", () => {
    renderLogin("/login?activated=1");
    expect(screen.getByRole("status")).toHaveTextContent("Conta ativada com sucesso");
  });
});
