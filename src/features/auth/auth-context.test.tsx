import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { AuthProvider, useAuth } from "@/features/auth/auth-context";
import { makeToken, makeUser } from "@/test/factories";

const api = vi.hoisted(() => ({ login: vi.fn(), getMe: vi.fn() }));
vi.mock("@/features/auth/api/auth-api", () => ({ login: api.login, getMe: api.getMe }));

function Consumer() {
  const { user, login, logout, isRestoring } = useAuth();
  if (isRestoring) return <p>Restaurando</p>;
  return user ? <><p>{user.name}</p><button onClick={logout}>Sair</button></> : <button onClick={() => void login({ email: "ana@acme.com", password: "secret" })}>Entrar</button>;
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

    render(<AuthProvider><Consumer /></AuthProvider>);
    await user.click(await screen.findByRole("button", { name: "Entrar" }));
    expect(await screen.findByText("Ana Martins")).toBeInTheDocument();
    expect(sessionStorage.getItem("opspilot.session-token")).toBe(token);

    await user.click(screen.getByRole("button", { name: "Sair" }));
    await waitFor(() => expect(sessionStorage.getItem("opspilot.session-token")).toBeNull());
    expect(screen.getByRole("button", { name: "Entrar" })).toBeInTheDocument();
  });
});
