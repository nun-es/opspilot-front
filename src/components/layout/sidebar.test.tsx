import { render, screen, within } from "@testing-library/react";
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
    expect(screen.getByRole("link", { name: "Equipes" })).toHaveAttribute("href", "/teams");
    expect(screen.getByRole("link", { name: "Serviços" })).toHaveAttribute("href", "/services");
    expect(screen.getByRole("link", { name: "Políticas de SLA" })).toHaveAttribute("href", "/sla-policies");
    expect(screen.getByRole("link", { name: "Usuários" })).toHaveAttribute("href", "/users");
    expect(screen.getByRole("link", { name: "Configurações" })).toHaveAttribute("href", "/settings");
    expect(screen.getByRole("link", { name: /Acme Tecnologia/i })).toHaveAttribute("href", "/organization");
  });

  it("hides administrative modules from customers", () => {
    state.user = makeUser(["CUSTOMER"]);
    render(<MemoryRouter><Sidebar /></MemoryRouter>);
    expect(screen.getByText("Tickets")).toBeInTheDocument();
    expect(screen.queryByText("Dashboard")).not.toBeInTheDocument();
    expect(screen.queryByText("Usuários")).not.toBeInTheDocument();
    expect(screen.queryByText("Alertas de SLA")).not.toBeInTheDocument();
    expect(screen.queryByRole("link", { name: /Acme Tecnologia/i })).not.toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Configurações" })).toHaveAttribute("href", "/settings");
  });

  it("lists incidents with the other operational areas", () => {
    state.user = makeUser(["AGENT"]);
    render(<MemoryRouter><Sidebar /></MemoryRouter>);
    const operations = screen.getByRole("group", { name: "Operação" });
    expect(within(operations).getByRole("link", { name: "Incidentes" })).toHaveAttribute("href", "/incidents");
    expect(screen.queryByRole("group", { name: "Administração" })).not.toBeInTheDocument();
  });

  it("shows management resources but not users to managers", () => {
    state.user = makeUser(["MANAGER"]);
    render(<MemoryRouter><Sidebar /></MemoryRouter>);
    expect(screen.getByRole("link", { name: "Equipes" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Serviços" })).toBeInTheDocument();
    expect(screen.queryByText("Usuários")).not.toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Acme Tecnologia/i })).toHaveAttribute("href", "/organization");
  });
});
