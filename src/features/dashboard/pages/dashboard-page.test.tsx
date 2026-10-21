import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("recharts", () => ({
  ResponsiveContainer: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
  LineChart: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
  CartesianGrid: () => null,
  Line: () => null,
  Tooltip: () => null,
  XAxis: () => null,
  YAxis: () => null,
}));

const state = vi.hoisted(() => ({ role: "MANAGER", dashboard: vi.fn(), teams: vi.fn() }));
vi.mock("@/features/auth/auth-context", () => ({ useAuth: () => ({ hasAnyRole: (...roles: string[]) => roles.includes(state.role) }) }));
vi.mock("@/features/dashboard/hooks/use-dashboard-queries", () => ({ useDashboardQueries: state.dashboard }));
vi.mock("@/features/tickets/hooks/use-ticket-queries", () => ({ useTeams: state.teams }));

import { DashboardPage } from "@/features/dashboard/pages/dashboard-page";
import { makeDashboardOverview, makeDashboardSla, makeDashboardTeams, makeDashboardTrends } from "@/features/dashboard/test/dashboard-factories";
import { team } from "@/features/tickets/test/ticket-factories";

function query(data: unknown, overrides: Record<string, unknown> = {}) {
  return { data, isPending: false, isFetching: false, error: null, refetch: vi.fn(), ...overrides };
}

function completeQueries() {
  return { overview: query(makeDashboardOverview()), sla: query(makeDashboardSla()), teams: query(makeDashboardTeams()), trends: query(makeDashboardTrends()) };
}

function renderPage(entry = "/dashboard?from=2026-10-01&to=2026-10-21") {
  return render(<MemoryRouter initialEntries={[entry]}><Routes><Route path="/dashboard" element={<DashboardPage />} /><Route path="/tickets" element={<div>Página de tickets</div>} /></Routes></MemoryRouter>);
}

describe("DashboardPage", () => {
  beforeEach(() => {
    state.role = "MANAGER";
    state.dashboard.mockReset().mockReturnValue(completeQueries());
    state.teams.mockReset().mockReturnValue({ data: [team], isPending: false });
  });

  it("renders overview, trends, SLA and team performance using API values", () => {
    renderPage();
    expect(screen.getByRole("heading", { name: "Dashboard" })).toBeInTheDocument();
    expect(screen.getByText("Total de tickets")).toBeInTheDocument();
    expect(screen.getByText("Evolução dos tickets")).toBeInTheDocument();
    expect(screen.getByText("Cumprimento de SLA")).toBeInTheDocument();
    expect(screen.getByText("Desempenho por equipe")).toBeInTheDocument();
    expect(screen.getAllByText("Plataforma").length).toBeGreaterThan(0);
    expect(screen.getAllByText("Equipe sem tickets").length).toBeGreaterThan(0);
    expect(screen.getAllByText("Sem equipe").length).toBeGreaterThan(0);
    expect(screen.getAllByText("85,0%").length).toBeGreaterThan(0);
  });

  it("shows missing percentages as insufficient data instead of zero", () => {
    state.dashboard.mockReturnValue({ ...completeQueries(), overview: query(makeDashboardOverview({ resolutionSlaCompliancePercent: null })), sla: query(makeDashboardSla({ firstResponseCompliancePercent: null, resolutionCompliancePercent: null })) });
    renderPage();
    expect(screen.getAllByText("Sem dados suficientes").length).toBeGreaterThanOrEqual(3);
  });

  it("applies date, team and priority to every coordinated query", async () => {
    const user = userEvent.setup();
    renderPage();
    const from = screen.getByLabelText("Data inicial");
    await user.clear(from);
    await user.type(from, "2026-10-05");
    await user.selectOptions(screen.getByLabelText("Equipe"), team.id);
    await user.selectOptions(screen.getByLabelText("Prioridade"), "HIGH");
    await user.click(screen.getByRole("button", { name: /aplicar/i }));
    await waitFor(() => expect(state.dashboard).toHaveBeenLastCalledWith({ from: "2026-10-05", to: "2026-10-21", teamId: team.id, priority: "HIGH" }, true));
  });

  it("blocks invalid date ranges before changing the queries", async () => {
    const user = userEvent.setup();
    renderPage();
    const callsBefore = state.dashboard.mock.calls.length;
    const from = screen.getByLabelText("Data inicial");
    await user.clear(from);
    await user.type(from, "2026-10-22");
    await user.click(screen.getByRole("button", { name: /aplicar/i }));
    expect(screen.getByRole("alert")).toHaveTextContent("posterior");
    expect(state.dashboard.mock.calls.length).toBe(callsBefore);
  });

  it("keeps successful modules visible when one request fails", () => {
    state.dashboard.mockReturnValue({ ...completeQueries(), trends: query(undefined, { error: { isAxiosError: true, response: { status: 403, data: { detail: "Acesso negado às tendências" } } } }) });
    renderPage();
    expect(screen.getByText("Total de tickets")).toBeInTheDocument();
    expect(screen.getByText("Acesso negado às tendências")).toBeInTheDocument();
    expect(screen.getByText("Cumprimento de SLA")).toBeInTheDocument();
  });

  it("redirects agents and disables both dashboard and team requests", () => {
    state.role = "AGENT";
    renderPage();
    expect(screen.getByText("Página de tickets")).toBeInTheDocument();
    expect(state.dashboard).toHaveBeenCalledWith(expect.any(Object), false);
    expect(state.teams).toHaveBeenCalledWith(false);
  });
});
