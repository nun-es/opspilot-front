import { render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes, useLocation } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";

import { ProtectedRoute } from "@/features/auth/components/protected-route";

const authState = vi.hoisted(() => ({ isAuthenticated: false, isRestoring: false }));

vi.mock("@/features/auth/auth-context", () => ({ useAuth: () => authState }));

function LoginTarget() {
  const location = useLocation();
  return <p>Login from {(location.state as { from?: string })?.from}</p>;
}

describe("ProtectedRoute", () => {
  it("redirects unauthenticated visitors and preserves the destination", () => {
    authState.isAuthenticated = false;
    render(<MemoryRouter initialEntries={["/tickets"]}><Routes><Route path="/login" element={<LoginTarget />} /><Route element={<ProtectedRoute />}><Route path="/tickets" element={<p>Tickets</p>} /></Route></Routes></MemoryRouter>);
    expect(screen.getByText("Login from /tickets")).toBeInTheDocument();
  });

  it("renders protected content for authenticated users", () => {
    authState.isAuthenticated = true;
    render(<MemoryRouter initialEntries={["/tickets"]}><Routes><Route element={<ProtectedRoute />}><Route path="/tickets" element={<p>Tickets protegidos</p>} /></Route></Routes></MemoryRouter>);
    expect(screen.getByText("Tickets protegidos")).toBeInTheDocument();
  });

  it("protects the profile route for unauthenticated visitors", () => {
    authState.isAuthenticated = false;
    render(<MemoryRouter initialEntries={["/profile"]}><Routes><Route path="/login" element={<LoginTarget />} /><Route element={<ProtectedRoute />}><Route path="/profile" element={<p>Perfil protegido</p>} /></Route></Routes></MemoryRouter>);
    expect(screen.getByText("Login from /profile")).toBeInTheDocument();
  });
});
