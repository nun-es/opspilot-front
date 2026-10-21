import { ArrowUpRight, BookOpenCheck } from "lucide-react";
import { Link } from "react-router-dom";

import { Skeleton } from "@/components/ui/skeleton";
import { TicketStatusBadge } from "@/features/tickets/components/ticket-status-badge";
import { useReferencedTickets } from "@/features/ai-analysis/hooks/use-ai-analysis";
import { ticketCode } from "@/features/tickets/lib/ticket-utils";

export function SimilarTickets({ ticketIds }: { ticketIds: string[] }) {
  const queries = useReferencedTickets(ticketIds);
  if (!ticketIds.length) return <div className="rounded-xl border border-dashed bg-white/70 px-5 py-8 text-center"><BookOpenCheck className="mx-auto h-7 w-7 text-slate-300" /><p className="mt-3 text-sm font-semibold text-slate-600">Nenhuma referência semelhante utilizada</p><p className="mt-1 text-xs text-slate-400">A análise foi concluída sem tickets anteriores no contexto RAG.</p></div>;

  return <div className="space-y-3">{queries.map((query, index) => {
    if (query.isLoading) return <Skeleton key={ticketIds[index]} className="h-28" />;
    if (query.isError || !query.data) return <div key={ticketIds[index]} className="rounded-xl border border-dashed px-4 py-5 text-sm text-slate-500">Esta referência não está disponível para o seu perfil.</div>;
    const ticket = query.data;
    return <article key={ticket.id} className="rounded-xl border bg-white p-4 shadow-sm"><div className="flex flex-wrap items-start justify-between gap-3"><div className="min-w-0"><p className="text-[10px] font-extrabold tracking-wider text-violet-600">{ticketCode(ticket.id)}</p><h4 className="mt-1 truncate text-sm font-bold text-slate-800">{ticket.title}</h4></div><TicketStatusBadge status={ticket.status} /></div><p className="mt-3 line-clamp-2 text-xs leading-5 text-slate-500">{ticket.description}</p>{ticket.resolutionDescription && <div className="mt-3 rounded-lg bg-emerald-50 px-3 py-2 text-xs leading-5 text-emerald-800"><span className="font-bold">Solução registrada:</span> {ticket.resolutionDescription}</div>}<Link to={`/tickets/${ticket.id}`} className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-blue-600 hover:text-blue-800">Visualizar referência <ArrowUpRight className="h-3.5 w-3.5" /></Link></article>;
  })}</div>;
}
