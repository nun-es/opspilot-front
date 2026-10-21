import { useState } from "react";
import { BellRing, ChevronLeft, ChevronRight } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { SlaAlertKindBadge, SlaAlertStatusBadge } from "@/features/sla/components/sla-alert-badges";
import { useTicketSlaAlerts } from "@/features/sla/hooks/use-sla-alerts";
import { formatDate } from "@/features/tickets/lib/ticket-utils";
import { getErrorMessage } from "@/lib/api-client";

export function TicketSlaAlertHistory({ ticketId, enabled }: { ticketId: string; enabled: boolean }) {
  const [page, setPage] = useState(0);
  const query = useTicketSlaAlerts(ticketId, page, 10, enabled);
  if (!enabled) return null;
  return <Card><CardHeader><CardTitle className="flex items-center gap-2 text-base"><BellRing className="h-4 w-4 text-teal-700 dark:text-teal-300" /> Histórico de alertas de SLA</CardTitle><CardDescription>Notificações persistidas, separadas da situação atual dos prazos.</CardDescription></CardHeader><CardContent>{query.isLoading ? <div className="space-y-3"><Skeleton className="h-20" /><Skeleton className="h-20" /></div> : query.isError ? <div role="alert" className="rounded-lg border border-red-200 dark:border-red-800/60 bg-red-50 dark:bg-red-950/40 p-3 text-sm text-red-700 dark:text-red-300">{getErrorMessage(query.error)}</div> : query.data?.content.length ? <><ol className="space-y-3">{query.data.content.map((alert) => <li key={alert.id} className="rounded-xl border p-4"><div className="flex flex-wrap gap-2"><SlaAlertKindBadge kind={alert.kind} /><SlaAlertStatusBadge status={alert.status} /></div><dl className="mt-3 grid gap-x-5 gap-y-2 text-xs sm:grid-cols-2"><div><dt className="text-slate-400">Prazo relacionado</dt><dd className="mt-0.5 font-semibold text-slate-600 dark:text-slate-300">{formatDate(alert.dueAt)}</dd></div><div><dt className="text-slate-400">Registrado em</dt><dd className="mt-0.5 font-semibold text-slate-600 dark:text-slate-300">{formatDate(alert.createdAt)}</dd></div>{alert.deliveredAt && <div><dt className="text-slate-400">Envio processado</dt><dd className="mt-0.5 font-semibold text-slate-600 dark:text-slate-300">{formatDate(alert.deliveredAt)}</dd></div>}</dl></li>)}</ol>{query.data.totalPages > 1 && <div className="mt-4 flex items-center justify-between border-t pt-4"><Button variant="outline" size="sm" disabled={query.data.first} onClick={() => setPage((value) => value - 1)}><ChevronLeft className="h-4 w-4" /> Anterior</Button><span className="text-xs text-slate-400">Página {query.data.number + 1} de {query.data.totalPages}</span><Button variant="outline" size="sm" disabled={query.data.last} onClick={() => setPage((value) => value + 1)}>Próxima <ChevronRight className="h-4 w-4" /></Button></div>}</> : <div className="rounded-xl border border-dashed py-8 text-center"><BellRing className="mx-auto h-7 w-7 text-slate-300" /><p className="mt-3 text-sm font-semibold text-slate-600 dark:text-slate-300">Nenhum alerta registrado</p><p className="mt-1 text-xs text-slate-400">A situação atual do SLA continua disponível no painel lateral.</p></div>}</CardContent></Card>;
}
