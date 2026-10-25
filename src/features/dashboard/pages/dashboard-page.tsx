import { pageInfo } from "@/components/layout/page-info";
import { PageInfoPopover } from "@/components/layout/page-info-popover";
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
      <div className="page-heading">
        <div><p className="page-eyebrow">Indicadores</p><div className="page-title-row"><h2 className="page-title">Dashboard</h2><PageInfoPopover {...pageInfo.dashboard} /></div><p className="page-description">Volume de tickets, prazos e atendimento por equipe no período selecionado.</p></div>
        <p className="rounded-xl border bg-card px-3 py-2 text-xs font-semibold text-muted-foreground">{period}</p>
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
