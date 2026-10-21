import { UsersRound } from "lucide-react";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import type { DashboardTeams } from "@/features/dashboard/types/dashboard";
import { formatPercent } from "@/features/dashboard/lib/dashboard-utils";

function ComplianceMeter({ value }: { value: number | null }) {
  return <div className="min-w-36"><div className="mb-1.5 flex items-center justify-between gap-3"><span className="text-xs font-bold text-slate-700">{formatPercent(value)}</span></div><div className="h-1.5 overflow-hidden rounded-full bg-slate-100"><div className="h-full rounded-full bg-blue-500" style={{ width: `${value === null ? 0 : Math.min(Math.max(value, 0), 100)}%` }} /></div></div>;
}

export function DashboardTeamPerformance({ data }: { data: DashboardTeams }) {
  return (
    <Card className="overflow-hidden">
      <CardHeader className="border-b bg-slate-50/50 pb-5"><div className="flex items-start justify-between gap-4"><div><CardTitle>Desempenho por equipe</CardTitle><CardDescription className="mt-1">Comparativo baseado na equipe atualmente atribuída a cada ticket.</CardDescription></div><span className="rounded-lg bg-blue-50 p-2 text-blue-600"><UsersRound className="h-4 w-4" /></span></div></CardHeader>
      <CardContent className="p-0">
        {!data.teams.length ? <div className="px-6 py-14 text-center"><UsersRound className="mx-auto h-8 w-8 text-slate-300" /><p className="mt-3 text-sm font-bold text-slate-700">Nenhuma equipe disponível</p><p className="mt-1 text-xs text-slate-400">Não existem equipes compatíveis com os filtros selecionados.</p></div> : <>
          <div className="hidden overflow-x-auto lg:block"><table className="w-full min-w-[880px] text-left"><thead><tr className="border-b bg-slate-50 text-[10px] font-bold uppercase tracking-wider text-slate-400"><th className="px-6 py-3.5">Equipe</th><th className="px-4 py-3.5">Total</th><th className="px-4 py-3.5">Ativos</th><th className="px-4 py-3.5">Em risco</th><th className="px-4 py-3.5">Vencidos</th><th className="px-4 py-3.5">Resolvidos no prazo</th><th className="px-6 py-3.5">Cumprimento</th></tr></thead><tbody>{data.teams.map((team) => <tr key={team.teamId || "unassigned"} className="border-b last:border-0 hover:bg-blue-50/30"><td className="px-6 py-4"><p className="text-sm font-bold text-slate-800">{team.teamName}</p>{!team.teamId && <span className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">Não atribuídos</span>}</td><td className="px-4 py-4 text-sm font-semibold text-slate-700">{team.totalTickets}</td><td className="px-4 py-4 text-sm text-slate-600">{team.activeTickets}</td><td className="px-4 py-4"><span className="rounded-full bg-amber-50 px-2 py-1 text-xs font-bold text-amber-700">{team.atRiskTickets}</span></td><td className="px-4 py-4"><span className="rounded-full bg-red-50 px-2 py-1 text-xs font-bold text-red-700">{team.breachedTickets}</span></td><td className="px-4 py-4 text-xs text-slate-500">{team.resolutionWithinSla} de {team.resolutionCompleted}</td><td className="px-6 py-4"><ComplianceMeter value={team.resolutionCompliancePercent} /></td></tr>)}</tbody></table></div>
          <div className="divide-y lg:hidden">{data.teams.map((team) => <article key={team.teamId || "unassigned"} className="p-4"><div className="flex items-start justify-between gap-3"><div><h3 className="text-sm font-bold text-slate-800">{team.teamName}</h3><p className="mt-1 text-xs text-slate-400">{team.totalTickets} totais · {team.activeTickets} ativos</p></div><span className="text-sm font-extrabold text-blue-700">{formatPercent(team.resolutionCompliancePercent)}</span></div><div className="mt-4 grid grid-cols-3 gap-2 text-center text-xs"><div className="rounded-lg bg-slate-50 p-2"><strong className="block text-slate-800">{team.activeTickets}</strong><span className="text-slate-400">Ativos</span></div><div className="rounded-lg bg-amber-50 p-2"><strong className="block text-amber-800">{team.atRiskTickets}</strong><span className="text-amber-600">Em risco</span></div><div className="rounded-lg bg-red-50 p-2"><strong className="block text-red-800">{team.breachedTickets}</strong><span className="text-red-600">Vencidos</span></div></div></article>)}</div>
        </>}
      </CardContent>
    </Card>
  );
}
