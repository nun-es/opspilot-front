import { BellRing } from "lucide-react";

import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { SlaAlertKindBadge, SlaAlertStatusBadge } from "@/features/sla/components/sla-alert-badges";
import { useSlaAlert } from "@/features/sla/hooks/use-sla-alerts";
import { formatDate } from "@/features/tickets/lib/ticket-utils";
import { getErrorMessage } from "@/lib/api-client";

export function SlaAlertDetailsDialog({ alertId, open, onOpenChange }: { alertId: string; open: boolean; onOpenChange: (open: boolean) => void }) {
  const query = useSlaAlert(open ? alertId : "");
  return <Dialog open={open} onOpenChange={onOpenChange}><DialogContent><DialogHeader><DialogTitle className="flex items-center gap-2"><BellRing className="h-5 w-5 text-teal-700 dark:text-teal-300" /> Detalhes do alerta</DialogTitle><DialogDescription>Confira o prazo e o processamento desta notificação.</DialogDescription></DialogHeader>{query.isLoading ? <div className="space-y-3"><Skeleton className="h-8 w-3/4" /><Skeleton className="h-24" /></div> : query.isError || !query.data ? <div role="alert" className="rounded-lg border border-red-200 dark:border-red-800/60 bg-red-50 dark:bg-red-950/40 p-3 text-sm text-red-700 dark:text-red-300">{getErrorMessage(query.error)}</div> : <div className="space-y-4"><div className="flex flex-wrap gap-2"><SlaAlertKindBadge kind={query.data.kind} /><SlaAlertStatusBadge status={query.data.status} /></div><dl className="grid gap-4 rounded-xl bg-slate-50 dark:bg-slate-800 p-4 sm:grid-cols-2"><Detail label="Destinatário" value={query.data.recipientName} /><Detail label="Prazo relacionado" value={formatDate(query.data.dueAt)} /><Detail label="Registrado em" value={formatDate(query.data.createdAt)} /><Detail label="Envio processado em" value={formatDate(query.data.deliveredAt)} />{query.data.failedAt && <Detail label="Falha definitiva em" value={formatDate(query.data.failedAt)} />}</dl><p className="text-xs leading-5 text-slate-400">“Envio processado” registra o processamento realizado pelo OpsPilot e não confirma leitura ou chegada à caixa de entrada.</p></div>}</DialogContent></Dialog>;
}

function Detail({ label, value }: { label: string; value: string }) { return <div><dt className="text-[10px] font-bold uppercase tracking-wider text-slate-400">{label}</dt><dd className="mt-1 text-sm font-semibold text-slate-700 dark:text-slate-200">{value}</dd></div>; }
