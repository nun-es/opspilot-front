import { render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";

const state = vi.hoisted(() => ({ role: "ADMIN" }));
vi.mock("@/features/auth/auth-context", () => ({ useAuth: () => ({ hasAnyRole: (...roles: string[]) => roles.includes(state.role) }) }));

import { RoleProtectedRoute } from "@/features/auth/components/role-protected-route";

describe("RoleProtectedRoute", () => {
  beforeEach(() => { state.role = "ADMIN"; });

  it("renders the protected management route for an allowed role", () => {
    render(<MemoryRouter initialEntries={["/dashboard"]}><Routes><Route element={<RoleProtectedRoute allowedRoles={["ADMIN", "MANAGER"]} />}><Route path="/dashboard" element={<div>Dashboard protegido</div>} /></Route></Routes></MemoryRouter>);
    expect(screen.getByText("Dashboard protegido")).toBeInTheDocument();
  });

  it("redirects unauthorized users", () => {
    state.role = "AGENT";
    render(<MemoryRouter initialEntries={["/dashboard"]}><Routes><Route element={<RoleProtectedRoute allowedRoles={["ADMIN", "MANAGER"]} />}><Route path="/dashboard" element={<div>Dashboard protegido</div>} /></Route><Route path="/tickets" element={<div>Página de tickets</div>} /></Routes></MemoryRouter>);
    expect(screen.getByText("Página de tickets")).toBeInTheDocument();
    expect(screen.queryByText("Dashboard protegido")).not.toBeInTheDocument();
  });

  it.each(["AGENT", "CUSTOMER"])("blocks %s from the organization route", (role) => {
    state.role = role;
    render(<MemoryRouter initialEntries={["/organization"]}><Routes><Route element={<RoleProtectedRoute allowedRoles={["ADMIN", "MANAGER"]} />}><Route path="/organization" element={<div>Minha organização</div>} /></Route><Route path="/tickets" element={<div>Página de tickets</div>} /></Routes></MemoryRouter>);
    expect(screen.getByText("Página de tickets")).toBeInTheDocument();
    expect(screen.queryByText("Minha organização")).not.toBeInTheDocument();
  });
});
