import { Activity, CircleCheckBig, CircleHelp, Clock3, ShieldAlert, TicketCheck } from "lucide-react";

import { Card } from "@/components/ui/card";
import type { DashboardOverview as DashboardOverviewData } from "@/features/dashboard/types/dashboard";
import { formatPercent } from "@/features/dashboard/lib/dashboard-utils";
import { cn } from "@/lib/utils";

const metrics = [
  { key: "totalTickets", label: "Total de tickets", help: "Tickets criados no período selecionado.", icon: TicketCheck, color: "blue" },
  { key: "activeTickets", label: "Tickets ativos", help: "Tickets do período que permanecem em um status ativo.", icon: Activity, color: "slate" },
  { key: "atRiskTickets", label: "SLA em risco", help: "Tickets ativos dentro da janela de aviso, ainda sem vencimento.", icon: Clock3, color: "amber" },
  { key: "breachedTickets", label: "SLA vencido", help: "Tickets ativos com ao menos uma obrigação de SLA vencida.", icon: ShieldAlert, color: "red" },
] as const;

const metricColors = {
  blue: "bg-teal-50 dark:bg-teal-950/40 text-teal-700 dark:text-teal-300 ring-teal-100 dark:ring-teal-800/60",
  slate: "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 ring-slate-200 dark:ring-slate-700",
  amber: "bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400 ring-amber-100",
  red: "bg-red-50 dark:bg-red-950/40 text-red-600 dark:text-red-400 ring-red-100",
};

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
          return <Card key={metric.key} className="p-4"><div className="flex items-start justify-between"><span className={cn("rounded-lg p-2 ring-1", metricColors[metric.color])}><Icon className="h-4 w-4" /></span><span title={metric.help} aria-label={metric.help}><CircleHelp className="h-4 w-4 text-slate-300" /></span></div><p className="mt-5 text-2xl font-extrabold tracking-tight text-slate-950 dark:text-slate-100">{data[metric.key].toLocaleString("pt-BR")}</p><p className="mt-1 text-xs font-semibold text-slate-500 dark:text-slate-400">{metric.label}</p></Card>;
        })}
        <Card className="border-teal-100 dark:border-teal-800/60 bg-[#123a3c] p-4 text-white">
          <div className="flex items-start justify-between"><span className="rounded-lg bg-white/10 p-2 text-teal-200 ring-1 ring-white/10"><CircleCheckBig className="h-4 w-4" /></span><span title="Percentual de tickets resolvidos dentro do prazo entre os que possuíam SLA de resolução." aria-label="Percentual de tickets resolvidos dentro do prazo entre os que possuíam SLA de resolução."><CircleHelp className="h-4 w-4 text-teal-200/60" /></span></div>
          <p className="mt-5 text-2xl font-extrabold tracking-tight">{formatPercent(data.resolutionSlaCompliancePercent)}</p>
          <p className="mt-1 text-xs font-semibold text-teal-100">Cumprimento de resolução</p>
        </Card>
      </div>
    </section>
  );
}
