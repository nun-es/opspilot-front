import { History } from "lucide-react";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useTicketHistory } from "@/features/tickets/hooks/use-ticket-queries";
import { formatDate, historyDescription } from "@/features/tickets/lib/ticket-utils";
import { getErrorMessage } from "@/lib/api-client";

export function TicketHistoryTimeline({ ticketId }: { ticketId: string }) {
  const query = useTicketHistory(ticketId);
  return <Card><CardHeader><CardTitle className="flex items-center gap-2 text-base"><History className="h-4 w-4 text-teal-700 dark:text-teal-300" /> Histórico</CardTitle><CardDescription>Registro auditável das alterações do ticket.</CardDescription></CardHeader><CardContent>
    {query.isLoading ? <div className="space-y-4"><Skeleton className="h-14" /><Skeleton className="h-14" /><Skeleton className="h-14" /></div> : query.isError ? <div role="alert" className="rounded-lg border border-red-200 dark:border-red-800/60 bg-red-50 dark:bg-red-950/40 p-3 text-sm text-red-700 dark:text-red-300">{getErrorMessage(query.error)}</div> : query.data?.length ? <ol className="relative ml-2 border-l border-slate-200 dark:border-slate-700">{query.data.map((item) => <li key={item.id} className="relative pb-6 pl-6 last:pb-0"><span className="absolute -left-[5px] top-1.5 h-2.5 w-2.5 rounded-full border-2 border-white bg-teal-500 ring-2 ring-teal-100 dark:ring-teal-800/60" /><p className="text-sm font-medium leading-6 text-slate-700 dark:text-slate-200">{historyDescription(item)}</p><p className="mt-1 text-xs text-slate-400">{item.userName} · {formatDate(item.createdAt)}</p></li>)}</ol> : <p className="py-8 text-center text-sm text-slate-500 dark:text-slate-400">Nenhuma alteração registrada.</p>}
  </CardContent></Card>;
}
