import { ArrowRight, CalendarClock, Inbox } from "lucide-react";
import { Link, useLocation } from "react-router-dom";

import { Button } from "@/components/ui/button";
import { TicketPriorityBadge } from "@/features/tickets/components/ticket-priority-badge";
import { TicketStatusBadge } from "@/features/tickets/components/ticket-status-badge";
import { SlaIndicator } from "@/features/tickets/components/sla-indicator";
import { formatDate, getSlaState, ticketCode } from "@/features/tickets/lib/ticket-utils";
import type { Ticket } from "@/features/tickets/types/ticket";

interface TicketTableProps {
  tickets: Ticket[];
  serviceNames: Map<string, string>;
  teamNames: Map<string, string>;
  assigneeNames?: Map<string, string>;
  hasFilters?: boolean;
  onClearFilters?: () => void;
}

export function TicketTable({ tickets, serviceNames, teamNames, assigneeNames = new Map(), hasFilters, onClearFilters }: TicketTableProps) {
  const location = useLocation();
  const linkState = { backTo: location.pathname + location.search };
  if (!tickets.length) {
    return <div className="flex flex-col items-center justify-center px-6 py-16 text-center"><div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-400"><Inbox className="h-6 w-6" /></div><h3 className="font-bold text-slate-800 dark:text-slate-200">{hasFilters ? "Nenhum ticket encontrado" : "Nenhum ticket criado"}</h3><p className="mt-1 max-w-sm text-sm leading-6 text-slate-500 dark:text-slate-400">{hasFilters ? "Tente ajustar a busca ou os filtros aplicados." : "Crie o primeiro ticket para começar a acompanhar o atendimento."}</p>{hasFilters && onClearFilters && <Button variant="outline" size="sm" className="mt-4" onClick={onClearFilters}>Limpar filtros</Button>}</div>;
  }

  return <>
    <div className="hidden overflow-x-auto lg:block">
      <table className="w-full min-w-[1050px] border-collapse text-left">
        <thead><tr className="border-b bg-slate-50/80 dark:bg-slate-800/80 text-[11px] font-bold uppercase tracking-wider text-slate-400"><th className="px-5 py-3.5">Ticket</th><th className="px-4 py-3.5">Prioridade</th><th className="px-4 py-3.5">Status</th><th className="px-4 py-3.5">Serviço</th><th className="px-4 py-3.5">Equipe / responsável</th><th className="px-4 py-3.5">Criado em</th><th className="px-4 py-3.5">SLA de resolução</th><th className="w-12" /></tr></thead>
        <tbody>{tickets.map((ticket) => {
          const sla = getSlaState(ticket.resolutionDueAt, ticket.resolutionWarningAt, ticket.resolvedAt, ticket.status);
          return <tr key={ticket.id} className="group border-b last:border-0 hover:bg-teal-50/35 dark:hover:bg-teal-950/35">
            <td className="max-w-72 px-5 py-4"><Link to={`/tickets/${ticket.id}`} state={linkState} className="block rounded-sm"><span className="block text-[11px] font-bold tracking-wide text-teal-700 dark:text-teal-300">{ticketCode(ticket.id)}</span><span className="mt-1 block truncate text-sm font-semibold text-slate-800 dark:text-slate-200 group-hover:text-teal-700 dark:group-hover:text-teal-300">{ticket.title}</span></Link></td>
            <td className="px-4 py-4"><TicketPriorityBadge priority={ticket.priority} /></td>
            <td className="px-4 py-4"><TicketStatusBadge status={ticket.status} /></td>
            <td className="max-w-40 truncate px-4 py-4 text-sm text-slate-600 dark:text-slate-300">{serviceNames.get(ticket.managedServiceId) || "Serviço indisponível"}</td>
            <td className="max-w-44 px-4 py-4"><p className="truncate text-sm font-medium text-slate-700 dark:text-slate-200">{ticket.teamId ? teamNames.get(ticket.teamId) || "Equipe atribuída" : "Sem equipe"}</p><p className="mt-0.5 truncate text-xs text-slate-400">{ticket.assignedUserId ? assigneeNames.get(ticket.assignedUserId) || "Responsável atribuído" : "Sem responsável"}</p></td>
            <td className="px-4 py-4 text-xs text-slate-500 dark:text-slate-400">{formatDate(ticket.createdAt, { dateStyle: "short", timeStyle: "short" })}</td>
            <td className="px-4 py-4"><SlaIndicator state={sla} compact /><p className="mt-1 text-[11px] text-slate-400">{formatDate(ticket.resolutionDueAt, { dateStyle: "short", timeStyle: "short" })}</p></td>
            <td className="pr-4"><Link to={`/tickets/${ticket.id}`} state={linkState} aria-label={`Abrir ${ticketCode(ticket.id)}`} className="flex h-8 w-8 items-center justify-center rounded-md text-slate-300 transition group-hover:bg-white dark:group-hover:bg-card group-hover:text-teal-700 dark:group-hover:text-teal-400"><ArrowRight className="h-4 w-4" /></Link></td>
          </tr>;
        })}</tbody>
      </table>
    </div>

    <div className="divide-y lg:hidden">{tickets.map((ticket) => <Link key={ticket.id} to={`/tickets/${ticket.id}`} state={linkState} className="block p-4 transition hover:bg-teal-50/40 dark:hover:bg-teal-950/40">
      <div className="flex items-start justify-between gap-3"><div className="min-w-0"><p className="text-[11px] font-bold text-teal-700 dark:text-teal-300">{ticketCode(ticket.id)}</p><h3 className="mt-1 truncate text-sm font-bold text-slate-800 dark:text-slate-200">{ticket.title}</h3></div><TicketStatusBadge status={ticket.status} /></div>
      <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2"><TicketPriorityBadge priority={ticket.priority} /><span className="text-xs text-slate-500 dark:text-slate-400">{serviceNames.get(ticket.managedServiceId) || "Serviço indisponível"}</span><SlaIndicator state={getSlaState(ticket.resolutionDueAt, ticket.resolutionWarningAt, ticket.resolvedAt, ticket.status)} compact /></div>
      <div className="mt-3 flex items-center justify-between border-t pt-3 text-xs text-slate-400"><span className="flex items-center gap-1.5"><CalendarClock className="h-3.5 w-3.5" />{formatDate(ticket.createdAt, { dateStyle: "short", timeStyle: "short" })}</span><ArrowRight className="h-4 w-4 text-teal-500 dark:text-teal-300" /></div>
    </Link>)}</div>
  </>;
}
