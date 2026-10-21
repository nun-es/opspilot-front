import { useEffect, useState } from "react";
import { Navigate, useSearchParams } from "react-router-dom";

import { DashboardFiltersBar } from "@/features/dashboard/components/dashboard-filters";
import { DashboardOverview } from "@/features/dashboard/components/dashboard-overview";
import { DashboardPanelState } from "@/features/dashboard/components/dashboard-panel-state";
import { DashboardSlaCompliance } from "@/features/dashboard/components/dashboard-sla-compliance";
import { DashboardTeamPerformance } from "@/features/dashboard/components/dashboard-team-performance";
import { DashboardTrendsChart } from "@/features/dashboard/components/dashboard-trends-chart";
import { useDashboardQueries } from "@/features/dashboard/hooks/use-dashboard-queries";
import { dashboardFiltersFromSearch, dashboardFiltersToSearch, formatDashboardDay } from "@/features/dashboard/lib/dashboard-utils";
import type { DashboardFilters } from "@/features/dashboard/types/dashboard";
import { useAuth } from "@/features/auth/auth-context";
import { useTeams } from "@/features/tickets/hooks/use-ticket-queries";

export function DashboardPage() {
  const { hasAnyRole } = useAuth();
  const allowed = hasAnyRole("ADMIN", "MANAGER");
  const [searchParams, setSearchParams] = useSearchParams();
  const searchValue = searchParams.toString();
  const [filters, setFilters] = useState<DashboardFilters>(() => dashboardFiltersFromSearch(searchParams));
  const queries = useDashboardQueries(filters, allowed);
  const teams = useTeams(allowed);

  useEffect(() => {
    const currentSearch = new URLSearchParams(searchValue);
    const next = dashboardFiltersFromSearch(currentSearch);
    setFilters(next);
    const normalizedSearch = dashboardFiltersToSearch(next);
    if (normalizedSearch.toString() !== currentSearch.toString()) {
      setSearchParams(normalizedSearch, { replace: true });
    }
  }, [searchValue, setSearchParams]);

  if (!allowed) return <Navigate to="/tickets" replace />;

  function apply(next: DashboardFilters) {
    setFilters(next);
    setSearchParams(dashboardFiltersToSearch(next));
  }

  const fetching = Object.values(queries).some((query) => query.isFetching);
  const period = `${formatDashboardDay(filters.from, "long")} a ${formatDashboardDay(filters.to, "long")}`;

  return (
    <div className="mx-auto max-w-[1540px] space-y-6 animate-fade-up">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div><p className="text-xs font-bold uppercase tracking-[0.16em] text-blue-600">Inteligência operacional</p><h2 className="mt-2 text-2xl font-extrabold tracking-tight text-slate-950 sm:text-3xl">Dashboard gerencial</h2><p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">Acompanhe volume, risco operacional e cumprimento dos acordos de nível de serviço.</p></div>
        <p className="rounded-full border bg-white px-3 py-1.5 text-xs font-semibold text-slate-500">{period}</p>
      </div>

      <DashboardFiltersBar filters={filters} teams={teams.data || []} teamsLoading={teams.isPending} applying={fetching} onApply={apply} />

      <DashboardPanelState loading={queries.overview.isPending} error={queries.overview.error} onRetry={() => void queries.overview.refetch()} loadingLabel="Carregando indicadores principais">
        {queries.overview.data && <DashboardOverview data={queries.overview.data} />}
      </DashboardPanelState>

      <div className="grid gap-5 xl:grid-cols-[1.15fr_0.85fr]">
        <DashboardPanelState loading={queries.trends.isPending} error={queries.trends.error} onRetry={() => void queries.trends.refetch()} loadingLabel="Carregando evolução dos tickets">
          {queries.trends.data && <DashboardTrendsChart data={queries.trends.data} />}
        </DashboardPanelState>
        <DashboardPanelState loading={queries.sla.isPending} error={queries.sla.error} onRetry={() => void queries.sla.refetch()} loadingLabel="Carregando indicadores de SLA">
          {queries.sla.data && <DashboardSlaCompliance data={queries.sla.data} />}
        </DashboardPanelState>
      </div>

      <DashboardPanelState loading={queries.teams.isPending} error={queries.teams.error} onRetry={() => void queries.teams.refetch()} loadingLabel="Carregando desempenho das equipes">
        {queries.teams.data && <DashboardTeamPerformance data={queries.teams.data} />}
      </DashboardPanelState>
    </div>
  );
}
