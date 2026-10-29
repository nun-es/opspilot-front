import { AlertTriangle, BrainCircuit, Clock3, Link2, RotateCw, Sparkles, UserRoundX } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useGenerateIncidentContainment, useIncidentContainment } from "@/features/incidents/hooks/use-incident-queries";
import { formatDate, ticketCode } from "@/features/tickets/lib/ticket-utils";
import { getErrorMessage } from "@/lib/api-client";

export function IncidentContainmentCard({ incidentId }: { incidentId: string }) {
  const query = useIncidentContainment(incidentId);
  const generate = useGenerateIncidentContainment(incidentId);
  const data = query.data;

  return <Card className="overflow-hidden border-violet-200/80 dark:border-violet-800/70">
    <CardHeader className="border-b bg-gradient-to-r from-violet-50 via-card to-teal-50 dark:from-violet-950/40 dark:to-teal-950/30">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div><CardTitle className="flex items-center gap-2 text-base"><BrainCircuit className="h-5 w-5 text-violet-600" />Copiloto de Contenção</CardTitle><CardDescription className="mt-1">Prioridades e recomendações para responder a este incidente.</CardDescription></div>
        {data && data.summary.relatedTickets > 0 && <Button size="sm" variant="outline" disabled={generate.isPending} onClick={() => generate.mutate()}><Sparkles className="h-4 w-4" />{generate.isPending ? "Analisando..." : data.analysisStatus === "READY" ? "Verificar atualização" : "Gerar recomendações"}</Button>}
      </div>
    </CardHeader>
    <CardContent className="space-y-5 pt-5">
      {query.isLoading ? <div aria-label="Carregando copiloto" className="space-y-3"><Skeleton className="h-16" /><Skeleton className="h-24" /></div>
        : query.isError || !data ? <div className="flex flex-wrap items-center justify-between gap-3 text-sm"><p>Não foi possível carregar o copiloto. {getErrorMessage(query.error)}</p><Button size="sm" variant="outline" onClick={() => void query.refetch()}><RotateCw className="h-4 w-4" />Tentar novamente</Button></div>
        : <>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5" aria-label="Resumo operacional">
            <Metric label="Tickets" value={data.summary.relatedTickets} />
            <Metric label="SLA em risco" value={data.summary.slaAtRisk} tone="amber" />
            <Metric label="SLA violado" value={data.summary.slaBreached} tone="red" />
            <Metric label="Sem responsável" value={data.summary.unassigned} />
            <Metric label="Críticos" value={data.summary.critical} />
          </div>
          {data.summary.nextDueAt && <p className="flex items-center gap-2 text-xs text-muted-foreground"><Clock3 className="h-3.5 w-3.5" />Próximo vencimento: {formatDate(data.summary.nextDueAt)}</p>}
          {data.summary.relatedTickets === 0 ? <p className="rounded-lg border border-dashed p-4 text-sm text-muted-foreground">Nenhum ticket relacionado. Associe tickets ao incidente para ver prioridades e solicitar recomendações.</p>
            : <section aria-label="Tickets prioritários"><h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Tickets que precisam de atenção</h3>{data.priorities.length === 0 ? <p className="mt-2 text-sm text-muted-foreground">Não há tickets ativos para priorizar.</p> : <ol className="mt-2 divide-y rounded-lg border">{data.priorities.slice(0, 5).map(item => <li key={item.ticketId} className="flex flex-wrap items-start justify-between gap-2 px-3 py-2.5 text-sm"><div className="min-w-0"><Link className="font-semibold text-primary hover:underline" to={`/tickets/${item.ticketId}`}>{ticketCode(item.ticketId)} — {item.title}</Link><p className="mt-0.5 text-xs text-muted-foreground">{item.reason}</p>{item.dueAt && <p className="mt-0.5 text-xs text-muted-foreground">{item.slaState === "BREACHED" ? `Vencido${item.minutesRemaining && item.minutesRemaining < 0 ? ` há ${Math.abs(item.minutesRemaining)} min` : ""}` : item.minutesRemaining === 0 ? "Vence em menos de 1 min" : `Vence em ${item.minutesRemaining ?? 0} min`} · {formatDate(item.dueAt)}</p>}</div><span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${item.slaState === "BREACHED" ? "bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300" : item.slaState === "RISK" ? "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300" : "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300"}`}>{item.slaState === "BREACHED" ? "SLA violado" : item.slaState === "RISK" ? "SLA em risco" : item.unassigned ? "Sem responsável" : item.urgency === "HIGH" ? "Alta atenção" : "Acompanhar"}</span></li>)}</ol>}{data.priorities.length > 5 && <p className="mt-2 text-xs text-muted-foreground">Mostrando os 5 tickets mais urgentes de {data.priorities.length} ativos.</p>}</section>}
          <section aria-label="Recomendações de contenção" className="border-t pt-4"><div className="flex flex-wrap items-center justify-between gap-2"><h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Próximas ações recomendadas</h3>{data.analyzedAt && data.analysisStatus === "READY" && <span className="text-xs text-muted-foreground">Analisado em {formatDate(data.analyzedAt)}</span>}</div>
            {generate.isPending ? <p className="mt-3 text-sm text-muted-foreground">Buscando casos semelhantes e validando recomendações...</p>
              : (generate.isError && data.analysisStatus !== "READY") || data.analysisStatus === "UNAVAILABLE" ? <div className="mt-3 flex gap-2 rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900 dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-200"><AlertTriangle className="h-4 w-4 shrink-0" /><p>Não foi possível obter recomendações confiáveis agora. Os indicadores e a ordem dos tickets acima continuam disponíveis.</p></div>
              : data.analysisStatus === "STALE" ? <p className="mt-3 text-sm text-muted-foreground">O incidente mudou desde a última análise. Solicite novas recomendações.</p>
              : data.analysisStatus === "NOT_REQUESTED" ? <p className="mt-3 text-sm text-muted-foreground">Solicite a análise quando precisar de um plano baseado nos tickets e no histórico.</p>
              : data.recommendations.length === 0 ? <p className="mt-3 text-sm text-muted-foreground">Nenhuma recomendação sustentada pelas evidências disponíveis.</p>
              : <ol className="mt-3 space-y-2">{data.recommendations.map((action, index) => <li key={`${action.title}-${index}`} className="rounded-lg border bg-card p-3"><p className="text-sm font-semibold">{index + 1}. {action.title}</p><p className="mt-1 text-sm text-muted-foreground">{action.description}</p><p className="mt-1 text-xs text-muted-foreground">{action.reason}</p><div className="mt-2 flex flex-wrap items-center gap-2 text-xs"><Link2 className="h-3.5 w-3.5 text-muted-foreground" /><span className="text-muted-foreground">Evidências:</span>{action.evidence.map(evidence => <Link key={evidence.ticketId} className="font-semibold text-primary hover:underline" to={`/tickets/${evidence.ticketId}`}>{ticketCode(evidence.ticketId)}{evidence.kind === "HISTORICAL_SOLUTION" ? " · caso anterior" : ""}</Link>)}</div><p className="mt-2 text-xs text-amber-700 dark:text-amber-300">{action.uncertainty}</p></li>)}</ol>}
            {data.analysisStatus === "READY" && data.historicalEvidenceStatus === "NONE" && <p className="mt-3 text-xs text-muted-foreground">Nenhuma solução histórica semelhante e acessível foi encontrada.</p>}
          </section>
          <p className="flex items-start gap-2 border-t pt-3 text-xs text-muted-foreground"><UserRoundX className="mt-0.5 h-3.5 w-3.5 shrink-0" /><span><strong>Hipótese atual · causa não confirmada.</strong> {data.hypothesis.description}</span></p>
        </>}
    </CardContent>
  </Card>;
}

function Metric({ label, value, tone }: { label: string; value: number; tone?: "amber" | "red" }) {
  return <div className="rounded-lg border bg-card px-3 py-2"><p className={`text-xl font-bold ${value > 0 && tone === "red" ? "text-red-600 dark:text-red-400" : value > 0 && tone === "amber" ? "text-amber-700 dark:text-amber-300" : ""}`}>{value}</p><p className="text-[11px] text-muted-foreground">{label}</p></div>;
}
