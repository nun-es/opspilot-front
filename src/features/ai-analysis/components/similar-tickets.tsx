import { ArrowUpRight, BookOpenCheck } from "lucide-react";
import { Link } from "react-router-dom";

import { Skeleton } from "@/components/ui/skeleton";
import { TicketStatusBadge } from "@/features/tickets/components/ticket-status-badge";
import { useReferencedTickets } from "@/features/ai-analysis/hooks/use-ai-analysis";
import { ticketCode } from "@/features/tickets/lib/ticket-utils";

export function SimilarTickets({ ticketIds }: { ticketIds: string[] }) {
  const queries = useReferencedTickets(ticketIds);
  if (!ticketIds.length) return <div className="rounded-xl border border-dashed bg-white/70 px-5 py-8 text-center"><BookOpenCheck className="mx-auto h-7 w-7 text-slate-300" /><p className="mt-3 text-sm font-semibold text-slate-600 dark:text-slate-300">Nenhuma referência semelhante utilizada</p><p className="mt-1 text-xs text-slate-400">A análise não encontrou tickets anteriores para consultar.</p></div>;

  return <div className="space-y-3">{queries.map((query, index) => {
    if (query.isLoading) return <Skeleton key={ticketIds[index]} className="h-28" />;
    if (query.isError || !query.data) return <div key={ticketIds[index]} className="rounded-xl border border-dashed px-4 py-5 text-sm text-slate-500 dark:text-slate-400">Esta referência não está disponível para o seu perfil.</div>;
    const ticket = query.data;
    return <article key={ticket.id} className="rounded-xl border bg-card p-4 shadow-sm"><div className="flex flex-wrap items-start justify-between gap-3"><div className="min-w-0"><p className="text-[10px] font-extrabold tracking-wider text-violet-600 dark:text-violet-400">{ticketCode(ticket.id)}</p><h4 className="mt-1 truncate text-sm font-bold text-slate-800 dark:text-slate-200">{ticket.title}</h4></div><TicketStatusBadge status={ticket.status} /></div><p className="mt-3 line-clamp-2 text-xs leading-5 text-slate-500 dark:text-slate-400">{ticket.description}</p>{ticket.resolutionDescription && <div className="mt-3 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 px-3 py-2 text-xs leading-5 text-emerald-800 dark:text-emerald-200"><span className="font-bold">Solução registrada:</span> {ticket.resolutionDescription}</div>}<Link to={`/tickets/${ticket.id}`} className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-teal-700 dark:text-teal-300 hover:text-teal-800 dark:hover:text-teal-200">Visualizar referência <ArrowUpRight className="h-3.5 w-3.5" /></Link></article>;
  })}</div>;
}
