import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { Sidebar } from "@/components/layout/sidebar";
import { makeUser } from "@/test/factories";

const state = vi.hoisted(() => ({ user: null as ReturnType<typeof makeUser> | null }));

vi.mock("@/features/auth/auth-context", () => ({ useAuth: () => state }));

describe("Sidebar permissions", () => {
  beforeEach(() => { state.user = null; });

  it("shows administrative modules to admins", () => {
    state.user = makeUser(["ADMIN"]);
    render(<MemoryRouter><Sidebar /></MemoryRouter>);
    expect(screen.getByText("Dashboard")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Dashboard/i })).toHaveAttribute("href", "/dashboard");
    expect(screen.getByText("Usuários")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Alertas de SLA/i })).toHaveAttribute("href", "/sla-alerts");
  });

  it("hides administrative modules from customers", () => {
    state.user = makeUser(["CUSTOMER"]);
    render(<MemoryRouter><Sidebar /></MemoryRouter>);
    expect(screen.getByText("Tickets")).toBeInTheDocument();
    expect(screen.queryByText("Dashboard")).not.toBeInTheDocument();
    expect(screen.queryByText("Usuários")).not.toBeInTheDocument();
    expect(screen.queryByText("Alertas de SLA")).not.toBeInTheDocument();
  });
});
