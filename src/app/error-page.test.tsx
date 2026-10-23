import { render, screen } from "@testing-library/react";
import { createMemoryRouter, RouterProvider } from "react-router-dom";
import { afterEach, describe, expect, it, vi } from "vitest";

import { AppErrorBoundary, UnexpectedErrorPage } from "@/app/error-page";
import { AppProviders } from "@/app/providers";
import { useAuth } from "@/features/auth/auth-context-store";

function BrokenPage(): never { throw new Error("private error details"); }
function SessionPage() {
  const { isAuthenticated } = useAuth();
  return <p>Contexto disponível: {isAuthenticated ? "sim" : "não"}</p>;
}

describe("application error handling", () => {
  afterEach(() => vi.restoreAllMocks());

  it("keeps the auth context available inside the router", () => {
    const router = createMemoryRouter([{ path: "/", element: <SessionPage /> }]);
    render(<AppProviders><RouterProvider router={router} /></AppProviders>);
    expect(screen.getByText("Contexto disponível: não")).toBeInTheDocument();
  });

  it("shows a friendly route error instead of the router's developer screen", () => {
    vi.spyOn(console, "error").mockImplementation(() => undefined);
    const router = createMemoryRouter([{ path: "/", errorElement: <UnexpectedErrorPage />, children: [{ index: true, element: <BrokenPage /> }] }]);
    render(<RouterProvider router={router} />);
    expect(screen.getByRole("alert")).toHaveTextContent("Não foi possível abrir esta página");
    expect(screen.getByRole("button", { name: "Tentar novamente" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Voltar ao início" })).toHaveAttribute("href", "/");
    expect(screen.queryByText("private error details")).not.toBeInTheDocument();
  });

  it("catches errors from providers and other components outside the router", () => {
    vi.spyOn(console, "error").mockImplementation(() => undefined);
    render(<AppErrorBoundary><BrokenPage /></AppErrorBoundary>);
    expect(screen.getByRole("alert")).toHaveTextContent("Não foi possível abrir esta página");
  });
});
