import { CircleCheckBig, CircleDot, Clock3, ShieldAlert, Ticket } from "lucide-react";

import { Card } from "@/components/ui/card";
import type { DashboardOverview as DashboardOverviewData } from "@/features/dashboard/types/dashboard";
import { formatPercent } from "@/features/dashboard/lib/dashboard-utils";
const metrics = [
  { key: "totalTickets", label: "Total de tickets", help: "Tickets criados no período selecionado.", icon: Ticket, iconColor: "text-primary" },
  { key: "activeTickets", label: "Tickets ativos", help: "Tickets do período que permanecem em um status ativo.", icon: CircleDot, iconColor: "text-muted-foreground" },
  { key: "atRiskTickets", label: "SLA em risco", help: "Tickets ativos dentro da janela de aviso, ainda sem vencimento.", icon: Clock3, iconColor: "text-amber-500" },
  { key: "breachedTickets", label: "SLA vencido", help: "Tickets ativos com ao menos uma obrigação de SLA vencida.", icon: ShieldAlert, iconColor: "text-rose-500" },
] as const;

export function DashboardOverview({ data }: { data: DashboardOverviewData }) {
  return (
    <section aria-labelledby="overview-title">
      <div className="mb-3 flex items-center justify-between gap-4">
        <div><h2 id="overview-title" className="text-base font-extrabold text-slate-900 dark:text-slate-100">Resumo do período</h2><p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">Volume atual dos tickets criados no período</p></div>
        <span className="hidden text-xs text-slate-400 sm:inline">{data.resolvedWithinSla} de {data.resolvedWithSla} resolvidos no prazo</span>
      </div>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
        {metrics.map((metric) => {
          const Icon = metric.icon;
          return (
            <Card key={metric.key} className="flex min-h-28 flex-col justify-between p-4" title={metric.help}>
              <div className="flex items-center gap-2">
                <Icon className={`size-4 shrink-0 ${metric.iconColor}`} aria-hidden="true" />
                <p className="text-xs font-semibold text-muted-foreground">{metric.label}</p>
              </div>
              <p className="mt-4 text-3xl font-extrabold leading-none tabular-nums tracking-tight text-foreground">
                {data[metric.key].toLocaleString("pt-BR")}
              </p>
            </Card>
          );
        })}
        <Card
          className="flex min-h-28 flex-col justify-between border-teal-100 bg-[hsl(var(--feature-card))] p-4 text-white dark:border-teal-800/60"
          title="Percentual de tickets resolvidos dentro do prazo entre os que possuíam SLA de resolução."
        >
          <div className="flex items-center gap-2">
            <CircleCheckBig className="size-4 shrink-0 text-teal-200" aria-hidden="true" />
            <p className="text-xs font-semibold text-teal-100">Cumprimento de resolução</p>
          </div>
          <p className="mt-4 text-3xl font-extrabold leading-none tabular-nums tracking-tight text-white">
            {formatPercent(data.resolutionSlaCompliancePercent)}
          </p>
        </Card>
      </div>
    </section>
  );
}
