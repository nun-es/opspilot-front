import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

vi.mock("recharts", () => ({
  ResponsiveContainer: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
  LineChart: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
  CartesianGrid: () => null,
  Line: ({ name }: { name: string }) => <span>{name}</span>,
  Tooltip: () => null,
  XAxis: () => null,
  YAxis: () => null,
}));

import { DashboardTrendsChart } from "@/features/dashboard/components/dashboard-trends-chart";
import { makeDashboardTrends } from "@/features/dashboard/test/dashboard-factories";

describe("DashboardTrendsChart", () => {
  it("renders both real series", () => {
    render(<DashboardTrendsChart data={makeDashboardTrends()} />);
    expect(screen.getByLabelText("Gráfico de tickets criados e resolvidos")).toBeInTheDocument();
    expect(screen.getAllByText("Criados").length).toBeGreaterThan(0);
    expect(screen.getAllByText("Resolvidos").length).toBeGreaterThan(0);
  });

  it("shows an explicit empty state when every day has zero events", () => {
    render(<DashboardTrendsChart data={makeDashboardTrends({ days: [{ day: "2026-10-21", createdTickets: 0, resolvedTickets: 0 }] })} />);
    expect(screen.getByText("Sem movimentação no período")).toBeInTheDocument();
  });
});
