import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { ProfilePage } from "@/features/profile/pages/profile-page";
import { makeUser } from "@/test/factories";

const state = vi.hoisted(() => ({ getMe: vi.fn(), update: vi.fn(), password: vi.fn(), updateSession: vi.fn(), logout: vi.fn(), toast: vi.fn() }));
vi.mock("@/features/auth/api/auth-api", () => ({ getMe: state.getMe }));
vi.mock("@/features/profile/api/profile-api", () => ({ updateProfile: state.update, changePassword: state.password }));
vi.mock("@/features/auth/auth-context", () => ({ meQueryKey: ["auth", "me"], useAuth: () => ({ user: makeUser(["CUSTOMER"]), updateProfile: state.updateSession, logout: state.logout }) }));
vi.mock("@/components/ui/toast", () => ({ useToast: () => ({ toast: state.toast }) }));

function renderPage() {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(<QueryClientProvider client={queryClient}><MemoryRouter initialEntries={["/profile"]}><Routes><Route path="/profile" element={<ProfilePage />} /><Route path="/login" element={<p>Login</p>} /></Routes></MemoryRouter></QueryClientProvider>);
}

describe("ProfilePage", () => {
  beforeEach(() => {
    Object.values(state).forEach((mock) => mock.mockReset());
    const { name, email, status, tenant } = makeUser(["CUSTOMER"]);
    state.getMe.mockResolvedValue({ name, email, status, tenant });
    state.update.mockImplementation(async (name: string) => ({ name, email, status, tenant }));
    state.password.mockResolvedValue(undefined);
  });

  it("loads account data and saves a new name in the shared session", async () => {
    const user = userEvent.setup();
    renderPage();
    expect(screen.getByRole("status", { name: "Carregando perfil" })).toBeInTheDocument();
    expect(await screen.findByText("Acme Tecnologia")).toBeInTheDocument();
    expect(screen.getByText("Cliente")).toBeInTheDocument();
    expect(screen.getByDisplayValue("ana@acme.com")).toHaveAttribute("readonly");
    const input = screen.getByLabelText("Nome completo");
    await user.clear(input);
    await user.type(input, "Ana Nova");
    await user.click(screen.getByRole("button", { name: "Salvar alterações" }));
    await waitFor(() => expect(state.update).toHaveBeenCalledWith("Ana Nova"));
    expect(state.updateSession).toHaveBeenCalledWith(expect.objectContaining({ name: "Ana Nova" }));
    expect(state.toast).toHaveBeenCalled();
  });

  it("validates the name and password confirmation before API calls", async () => {
    const user = userEvent.setup();
    renderPage();
    await screen.findByText("Acme Tecnologia");
    await user.clear(screen.getByLabelText("Nome completo"));
    await user.click(screen.getByRole("button", { name: "Salvar alterações" }));
    expect(await screen.findByText("Informe seu nome completo.")).toBeInTheDocument();
    await user.type(screen.getByLabelText("Senha atual"), "old-password");
    await user.type(screen.getByLabelText("Nova senha"), "new-password");
    await user.type(screen.getByLabelText("Confirmar nova senha"), "different");
    await user.click(screen.getByRole("button", { name: "Alterar senha" }));
    expect(await screen.findByText("As senhas não coincidem.")).toBeInTheDocument();
    expect(state.update).not.toHaveBeenCalled();
    expect(state.password).not.toHaveBeenCalled();
  });

  it("logs out and sends the user to login after changing password", async () => {
    const user = userEvent.setup();
    renderPage();
    await screen.findByText("Acme Tecnologia");
    await user.type(screen.getByLabelText("Senha atual"), "old-password");
    await user.type(screen.getByLabelText("Nova senha"), "new-password");
    await user.type(screen.getByLabelText("Confirmar nova senha"), "new-password");
    await user.click(screen.getByRole("button", { name: "Alterar senha" }));
    await waitFor(() => expect(state.password).toHaveBeenCalledWith("old-password", "new-password"));
    expect(state.logout).toHaveBeenCalled();
    expect(await screen.findByText("Login")).toBeInTheDocument();
  });

  it("shows backend password errors and keeps the session open", async () => {
    state.password.mockRejectedValue(Object.assign(new Error("bad request"), { isAxiosError: true, response: { status: 400 } }));
    const user = userEvent.setup();
    renderPage();
    await screen.findByText("Acme Tecnologia");
    await user.type(screen.getByLabelText("Senha atual"), "wrong-password");
    await user.type(screen.getByLabelText("Nova senha"), "new-password");
    await user.type(screen.getByLabelText("Confirmar nova senha"), "new-password");
    await user.click(screen.getByRole("button", { name: "Alterar senha" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("Confira os dados informados");
    expect(state.logout).not.toHaveBeenCalled();
  });

  it("offers retry when loading fails", async () => {
    state.getMe.mockRejectedValueOnce(new Error("offline"));
    renderPage();
    expect(await screen.findByText("Não foi possível carregar o perfil")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Tentar novamente" })).toBeInTheDocument();
  });
});
