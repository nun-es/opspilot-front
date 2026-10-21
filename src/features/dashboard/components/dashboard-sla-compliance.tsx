import { CheckCircle2, CircleHelp, MessageSquareReply, ShieldCheck, TimerOff } from "lucide-react";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import type { DashboardSla } from "@/features/dashboard/types/dashboard";
import { completedOutsideSla, formatPercent } from "@/features/dashboard/lib/dashboard-utils";
import { cn } from "@/lib/utils";

interface ComplianceBlockProps {
  title: string;
  description: string;
  completed: number;
  within: number;
  overdue: number;
  percent: number | null;
  response?: boolean;
}

function ComplianceBlock({ title, description, completed, within, overdue, percent, response }: ComplianceBlockProps) {
  const outside = completedOutsideSla(completed, within);
  const width = percent === null ? 0 : Math.min(Math.max(percent, 0), 100);
  const Icon = response ? MessageSquareReply : ShieldCheck;
  return (
    <div className="rounded-xl border bg-slate-50/60 dark:bg-slate-800/60 p-4 sm:p-5">
      <div className="flex items-start justify-between gap-3"><div className="flex items-center gap-3"><span className="rounded-lg bg-teal-100 dark:bg-teal-900/40 p-2 text-teal-700 dark:text-teal-300"><Icon className="h-4 w-4" /></span><div><h3 className="text-sm font-extrabold text-slate-900 dark:text-slate-100">{title}</h3><p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">{description}</p></div></div><span title="A taxa considera apenas obrigações concluídas que possuíam prazo." aria-label="A taxa considera apenas obrigações concluídas que possuíam prazo."><CircleHelp className="h-4 w-4 shrink-0 text-slate-300" /></span></div>
      <div className="mt-5 flex items-end justify-between gap-4"><div><p className="text-2xl font-extrabold text-slate-950 dark:text-slate-100">{formatPercent(percent)}</p><p className="mt-1 text-[11px] font-medium text-slate-400">Taxa de cumprimento</p></div><p className="text-right text-xs text-slate-500 dark:text-slate-400"><strong className="text-slate-700 dark:text-slate-200">{within}</strong> de {completed}<br />concluídas no prazo</p></div>
      <div className="mt-4 h-2 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700" role="progressbar" aria-label={`Cumprimento de ${title}`} aria-valuenow={percent ?? undefined} aria-valuemin={0} aria-valuemax={100}><div className={cn("h-full rounded-full", percent === null ? "bg-slate-300 dark:bg-slate-600" : width >= 90 ? "bg-emerald-500" : width >= 70 ? "bg-teal-500" : "bg-amber-500")} style={{ width: percent === null ? "100%" : `${width}%` }} /></div>
      <div className="mt-4 grid grid-cols-3 gap-2 text-center"><div className="rounded-lg bg-emerald-50 dark:bg-emerald-950/40 px-2 py-2"><CheckCircle2 className="mx-auto h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" /><strong className="mt-1 block text-sm text-emerald-800 dark:text-emerald-200">{within}</strong><span className="text-[10px] text-emerald-700 dark:text-emerald-300">No prazo</span></div><div className="rounded-lg bg-amber-50 dark:bg-amber-950/40 px-2 py-2"><TimerOff className="mx-auto h-3.5 w-3.5 text-amber-600 dark:text-amber-400" /><strong className="mt-1 block text-sm text-amber-800 dark:text-amber-200">{outside}</strong><span className="text-[10px] text-amber-700 dark:text-amber-300">Fora do prazo</span></div><div className="rounded-lg bg-red-50 dark:bg-red-950/40 px-2 py-2"><TimerOff className="mx-auto h-3.5 w-3.5 text-red-600 dark:text-red-400" /><strong className="mt-1 block text-sm text-red-800 dark:text-red-200">{overdue}</strong><span className="text-[10px] text-red-700 dark:text-red-300">Pendentes vencidas</span></div></div>
    </div>
  );
}

export function DashboardSlaCompliance({ data }: { data: DashboardSla }) {
  return (
    <Card className="h-full">
      <CardHeader className="pb-4"><CardTitle>Cumprimento de SLA</CardTitle><CardDescription>Métricas separadas entre obrigações concluídas e pendências atualmente vencidas.</CardDescription></CardHeader>
      <CardContent className="grid gap-4 lg:grid-cols-2 xl:grid-cols-1 2xl:grid-cols-2">
        <ComplianceBlock title="Primeira resposta" description="Tempo até o primeiro retorno" completed={data.firstResponseCompleted} within={data.firstResponseWithinSla} overdue={data.firstResponseOverdue} percent={data.firstResponseCompliancePercent} response />
        <ComplianceBlock title="Resolução" description="Tempo até a solução do ticket" completed={data.resolutionCompleted} within={data.resolutionWithinSla} overdue={data.resolutionOverdue} percent={data.resolutionCompliancePercent} />
      </CardContent>
    </Card>
  );
}
