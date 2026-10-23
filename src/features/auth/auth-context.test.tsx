import { render, screen, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MemoryRouter } from "react-router-dom";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { AuthProvider, useAuth } from "@/features/auth/auth-context";
import { AppHeader } from "@/components/layout/app-header";
import { Sidebar } from "@/components/layout/sidebar";
import { ThemeProvider } from "@/app/theme-context";
import { makeToken, makeUser } from "@/test/factories";

const api = vi.hoisted(() => ({ login: vi.fn(), getMe: vi.fn() }));
vi.mock("@/features/auth/api/auth-api", () => ({ login: api.login, getMe: api.getMe }));

function Consumer() {
  const { user, login, logout, updateProfile, updateOrganization, isRestoring } = useAuth();
  if (isRestoring) return <p>Restaurando</p>;
  return user ? <><p>{user.name}</p><p data-testid="organization-name">{user.tenant.name}</p><button onClick={() => updateProfile({ name: "Ana Nova", email: user.email, status: user.status, tenant: user.tenant })}>Atualizar</button><button onClick={() => updateOrganization({ ...user.tenant, name: "Nova Empresa" })}>Atualizar empresa</button><button onClick={logout}>Sair</button></> : <button onClick={() => void login({ email: "ana@acme.com", password: "secret" })}>Entrar</button>;
}

describe("AuthProvider", () => {
  beforeEach(() => {
    api.login.mockReset();
    api.getMe.mockReset();
  });

  it("logs in, exposes the API profile and logs out", async () => {
    const token = makeToken(["MANAGER"]);
    const profile = makeUser(["MANAGER"]);
    const meResponse = {
      name: profile.name,
      email: profile.email,
      status: profile.status,
      tenant: profile.tenant,
    };
    api.login.mockResolvedValue({ token });
    api.getMe.mockResolvedValue(meResponse);
    const user = userEvent.setup();

    render(<ThemeProvider><QueryClientProvider client={new QueryClient()}><MemoryRouter><AuthProvider><Consumer /><AppHeader onOpenMenu={() => {}} /><Sidebar /></AuthProvider></MemoryRouter></QueryClientProvider></ThemeProvider>);
    await user.click(await screen.findByRole("button", { name: "Entrar" }));
    expect((await screen.findAllByText("Ana Martins")).length).toBeGreaterThan(1);
    expect(sessionStorage.getItem("opspilot.session-token")).toBe(token);

    await user.click(screen.getByRole("button", { name: "Atualizar" }));
    expect(screen.getAllByText("Ana Nova").length).toBeGreaterThan(1);
    expect(screen.getAllByText("Ana Nova").length).toBeGreaterThan(1);
    await user.click(screen.getByRole("button", { name: "Abrir menu do perfil" }));
    expect(screen.getByRole("menuitem", { name: "Meu perfil" })).toHaveAttribute("href", "/profile");
    expect(screen.getByRole("menuitem", { name: "Minha organização" })).toHaveAttribute("href", "/organization");
    await user.keyboard("{Escape}");

    await user.click(screen.getByRole("button", { name: "Atualizar empresa" }));
    expect(screen.getByTestId("organization-name")).toHaveTextContent("Nova Empresa");
    expect(screen.getByRole("link", { name: /Nova Empresa/i })).toHaveAttribute("href", "/organization");
    expect(screen.getByRole("button", { name: "Abrir menu do perfil" })).toHaveTextContent("Nova Empresa");

    await user.click(screen.getByRole("button", { name: "Abrir menu do perfil" }));
    await user.click(screen.getByRole("menuitem", { name: "Sair" }));
    await waitFor(() => expect(sessionStorage.getItem("opspilot.session-token")).toBeNull());
    expect(screen.getByRole("button", { name: "Entrar" })).toBeInTheDocument();
  });

  it("restores the latest organization name after reload", async () => {
    sessionStorage.setItem("opspilot.session-token", makeToken(["ADMIN"]));
    const profile = makeUser(["ADMIN"]);
    api.getMe.mockResolvedValue({ name: profile.name, email: profile.email, status: profile.status,
      tenant: { ...profile.tenant, name: "Empresa Atualizada" } });
    render(<ThemeProvider><QueryClientProvider client={new QueryClient()}><MemoryRouter><AuthProvider><Consumer /><AppHeader onOpenMenu={() => {}} /><Sidebar /></AuthProvider></MemoryRouter></QueryClientProvider></ThemeProvider>);
    expect(await screen.findByTestId("organization-name")).toHaveTextContent("Empresa Atualizada");
    expect(screen.getByRole("link", { name: /Empresa Atualizada/i })).toHaveAttribute("href", "/organization");
    sessionStorage.removeItem("opspilot.session-token");
  });
});
