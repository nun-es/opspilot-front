import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { DashboardPanelState } from "@/features/dashboard/components/dashboard-panel-state";

describe("DashboardPanelState", () => {
  it("renders a loading skeleton without stale children", () => {
    render(<DashboardPanelState loading error={null} onRetry={vi.fn()} loadingLabel="Carregando módulo"><div>Dados antigos</div></DashboardPanelState>);
    expect(screen.getByLabelText("Carregando módulo")).toBeInTheDocument();
    expect(screen.queryByText("Dados antigos")).not.toBeInTheDocument();
  });

  it.each([400, 401, 403, 404])("presents the backend ProblemDetail for HTTP %s", (status) => {
    const error = { isAxiosError: true, response: { status, data: { detail: `Erro HTTP ${status}` } } };
    render(<DashboardPanelState loading={false} error={error} onRetry={vi.fn()} loadingLabel="Carregando"><div>Dados</div></DashboardPanelState>);
    expect(screen.getByText(`Erro HTTP ${status}`)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /tentar novamente/i })).toBeInTheDocument();
  });
});
