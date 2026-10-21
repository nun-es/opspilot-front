import { useMemo, useState } from "react";
import { CircleAlert, Plus, RotateCw, Search, SlidersHorizontal } from "lucide-react";
import { Link } from "react-router-dom";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuth } from "@/features/auth/auth-context";
import { TicketTable } from "@/features/tickets/components/ticket-table";
import { filterAndSortTickets, priorityLabels, statusLabels, type TicketFilters } from "@/features/tickets/lib/ticket-utils";
import { useAllTeamMembers, useManagedServices, useTeams, useTickets } from "@/features/tickets/hooks/use-ticket-queries";
import { ticketPriorities, ticketStatuses } from "@/features/tickets/types/ticket";
import { getErrorMessage } from "@/lib/api-client";

const PAGE_SIZE = 10;
const initialFilters: TicketFilters = { search: "", status: "ALL", priority: "ALL", teamId: "", sort: "created-desc" };

export function TicketListPage() {
  const { hasAnyRole } = useAuth();
  const canListTeams = hasAnyRole("ADMIN", "MANAGER");
  const ticketsQuery = useTickets();
  const servicesQuery = useManagedServices();
  const teamsQuery = useTeams(canListTeams);
  const allMembersQuery = useAllTeamMembers(teamsQuery.data || [], canListTeams);
  const [filters, setFilters] = useState<TicketFilters>(initialFilters);
  const [page, setPage] = useState(1);

  const serviceNames = useMemo(() => new Map((servicesQuery.data || []).map((item) => [item.id, item.name])), [servicesQuery.data]);
  const teamNames = useMemo(() => new Map((teamsQuery.data || []).map((item) => [item.id, item.name])), [teamsQuery.data]);
  const assigneeNames = useMemo(() => new Map((allMembersQuery.data || []).map((item) => [item.userId, item.userName])), [allMembersQuery.data]);
  const filtered = useMemo(() => filterAndSortTickets(ticketsQuery.data || [], filters), [filters, ticketsQuery.data]);
  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, pageCount);
  const visible = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);
  const updateFilter = <K extends keyof TicketFilters>(key: K, value: TicketFilters[K]) => { setFilters((current) => ({ ...current, [key]: value })); setPage(1); };
  const hasFilters = filters.search !== "" || filters.status !== "ALL" || filters.priority !== "ALL" || filters.teamId !== "";

  return <div className="mx-auto max-w-[1500px] space-y-6 animate-fade-up">
    <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end"><div><p className="text-xs font-bold uppercase tracking-[0.16em] text-blue-600">Operação de suporte</p><h2 className="mt-2 text-2xl font-extrabold tracking-tight text-slate-950 sm:text-3xl">Tickets</h2><p className="mt-2 text-sm text-slate-500">Acompanhe, organize e resolva as solicitações da sua organização.</p></div><Button asChild size="lg"><Link to="/tickets/new"><Plus className="h-4 w-4" /> Novo ticket</Link></Button></div>

    <Card className="overflow-hidden">
      <div className="border-b p-4 sm:p-5"><div className="grid gap-3 lg:grid-cols-[minmax(260px,1fr)_repeat(4,minmax(150px,auto))]">
        <div className="relative"><Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" /><Input className="h-10 pl-9" placeholder="Buscar por título ou identificação" value={filters.search} onChange={(event) => updateFilter("search", event.target.value)} aria-label="Buscar tickets" /></div>
        <Select aria-label="Filtrar por status" value={filters.status} onChange={(event) => updateFilter("status", event.target.value as TicketFilters["status"])}><option value="ALL">Todos os status</option>{ticketStatuses.map((status) => <option key={status} value={status}>{statusLabels[status]}</option>)}</Select>
        <Select aria-label="Filtrar por prioridade" value={filters.priority} onChange={(event) => updateFilter("priority", event.target.value as TicketFilters["priority"])}><option value="ALL">Todas as prioridades</option>{ticketPriorities.map((priority) => <option key={priority} value={priority}>{priorityLabels[priority]}</option>)}</Select>
        {canListTeams && <Select aria-label="Filtrar por equipe" value={filters.teamId} onChange={(event) => updateFilter("teamId", event.target.value)} disabled={teamsQuery.isLoading}><option value="">Todas as equipes</option>{teamsQuery.data?.map((team) => <option key={team.id} value={team.id}>{team.name}</option>)}</Select>}
        <Select aria-label="Ordenar tickets" value={filters.sort} onChange={(event) => updateFilter("sort", event.target.value as TicketFilters["sort"])}><option value="created-desc">Mais recentes</option><option value="created-asc">Mais antigos</option><option value="priority-desc">Maior prioridade</option><option value="priority-asc">Menor prioridade</option></Select>
      </div></div>

      {ticketsQuery.isLoading || servicesQuery.isLoading ? <TicketListSkeleton /> : ticketsQuery.isError ? <div className="flex flex-col items-center px-6 py-16 text-center"><CircleAlert className="h-9 w-9 text-red-500" /><h3 className="mt-4 font-bold text-slate-800">Não foi possível carregar os tickets</h3><p className="mt-1 max-w-md text-sm text-slate-500">{getErrorMessage(ticketsQuery.error)}</p><Button variant="outline" size="sm" className="mt-5" onClick={() => void ticketsQuery.refetch()}><RotateCw className="h-4 w-4" /> Tentar novamente</Button></div> : <TicketTable tickets={visible} serviceNames={serviceNames} teamNames={teamNames} assigneeNames={assigneeNames} hasFilters={hasFilters} onClearFilters={() => { setFilters(initialFilters); setPage(1); }} />}

      {!ticketsQuery.isLoading && !ticketsQuery.isError && filtered.length > 0 && <div className="flex flex-col items-center justify-between gap-3 border-t bg-slate-50/60 px-5 py-3 sm:flex-row"><p className="text-xs text-slate-500">Exibindo {(safePage - 1) * PAGE_SIZE + 1}–{Math.min(safePage * PAGE_SIZE, filtered.length)} de {filtered.length} tickets</p><div className="flex items-center gap-2"><Button variant="outline" size="sm" disabled={safePage === 1} onClick={() => setPage((value) => value - 1)}>Anterior</Button><span className="px-2 text-xs font-semibold text-slate-600">{safePage} / {pageCount}</span><Button variant="outline" size="sm" disabled={safePage === pageCount} onClick={() => setPage((value) => value + 1)}>Próxima</Button></div></div>}
    </Card>
    <p className="flex items-center gap-2 text-xs text-slate-400"><SlidersHorizontal className="h-3.5 w-3.5" /> Busca, filtros, ordenação e paginação são aplicados localmente sobre a lista retornada pela API.</p>
  </div>;
}

function TicketListSkeleton() {
  return <div className="divide-y" aria-label="Carregando tickets">{Array.from({ length: 6 }).map((_, index) => <div key={index} className="flex items-center gap-6 px-5 py-5"><div className="min-w-0 flex-1 space-y-2"><Skeleton className="h-3 w-20" /><Skeleton className="h-4 w-4/5 max-w-72" /></div><Skeleton className="hidden h-6 w-20 sm:block" /><Skeleton className="hidden h-6 w-24 md:block" /><Skeleton className="hidden h-8 w-32 lg:block" /></div>)}</div>;
}
