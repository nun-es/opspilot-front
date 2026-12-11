import { pageInfo } from "@/components/layout/page-info";
import { PageInfoPopover } from "@/components/layout/page-info-popover";
import { useEffect, useMemo, useRef, useState } from "react";
import { CircleAlert, Plus, RotateCw, Search, SlidersHorizontal } from "lucide-react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuth } from "@/features/auth/auth-context";
import { TicketTable } from "@/features/tickets/components/ticket-table";
import { defaultTicketFilters, ticketListFromSearch, ticketListToSearch } from "@/features/tickets/lib/ticket-list-url";
import { priorityLabels, statusLabels, type TicketFilters } from "@/features/tickets/lib/ticket-utils";
import { useAllTeamMembers, useManagedServices, useTeams, useTickets } from "@/features/tickets/hooks/use-ticket-queries";
import { ticketPriorities, ticketStatuses } from "@/features/tickets/types/ticket";
import { getErrorMessage } from "@/lib/api-client";

const PAGE_SIZE = 10;

export function TicketListPage() {
  const { hasAnyRole } = useAuth();
  const canListTeams = hasAnyRole("ADMIN", "MANAGER");
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [initial] = useState(() => ticketListFromSearch(searchParams));
  const [filters, setFilters] = useState<TicketFilters>(initial.filters);
  const [search, setSearch] = useState(initial.filters.search);
  const [page, setPage] = useState(initial.page);
  useEffect(() => { const timer = window.setTimeout(() => setSearch(filters.search), 300); return () => window.clearTimeout(timer); }, [filters.search]);

  // The URL keeps filters and page, so going back from a ticket restores the list. `urlQuery` holds the last
  // query this page wrote: a different one means an outside navigation (e.g. the sidebar link), which wins.
  const urlQuery = useRef(searchParams.toString());
  useEffect(() => {
    const current = searchParams.toString();
    if (current === urlQuery.current) return;
    urlQuery.current = current;
    const next = ticketListFromSearch(searchParams);
    setFilters(next.filters);
    setSearch(next.filters.search);
    setPage(next.page);
  }, [searchParams]);
  useEffect(() => {
    const next = ticketListToSearch({ ...filters, search }, page).toString();
    if (next === urlQuery.current) return;
    urlQuery.current = next;
    navigate({ search: next ? `?${next}` : "" }, { replace: true });
  }, [filters, search, page, navigate]);
  const ticketsQuery = useTickets({ ...filters, search, page, size: PAGE_SIZE });
  useEffect(() => {
    if (ticketsQuery.data && !ticketsQuery.isPlaceholderData && page > 0 && page >= ticketsQuery.data.totalPages) {
      setPage(Math.max(0, ticketsQuery.data.totalPages - 1));
    }
  }, [page, ticketsQuery.data, ticketsQuery.isPlaceholderData]);
  const servicesQuery = useManagedServices();
  const teamsQuery = useTeams(canListTeams);
  const allMembersQuery = useAllTeamMembers(teamsQuery.data || [], canListTeams);

  const serviceNames = useMemo(() => new Map((servicesQuery.data || []).map((item) => [item.id, item.name])), [servicesQuery.data]);
  const teamNames = useMemo(() => new Map((teamsQuery.data || []).map((item) => [item.id, item.name])), [teamsQuery.data]);
  const assigneeNames = useMemo(() => new Map((allMembersQuery.data || []).map((item) => [item.userId, item.userName])), [allMembersQuery.data]);
  const result = ticketsQuery.isPlaceholderData && page === 0 && ticketsQuery.data?.number !== 0 ? undefined : ticketsQuery.data;
  const visible = result?.content || [];
  const updateFilter = <K extends keyof TicketFilters>(key: K, value: TicketFilters[K]) => { setFilters((current) => ({ ...current, [key]: value })); setPage(0); };
  const hasFilters = filters.search !== "" || filters.status !== "ALL" || filters.priority !== "ALL" || filters.teamId !== "";

  return <div className="mx-auto max-w-[1500px] space-y-6 animate-fade-up">
    <div className="page-heading"><div><p className="page-eyebrow">Atendimento</p><div className="page-title-row"><h2 className="page-title">Tickets</h2><PageInfoPopover {...pageInfo.tickets} /></div><p className="page-description">Consulte solicitações e acompanhe o andamento de cada atendimento.</p></div><Button asChild><Link to="/tickets/new"><Plus className="h-4 w-4" /> Novo ticket</Link></Button></div>

    <Card className="overflow-hidden">
      <div className="border-b p-4 sm:p-5"><div className="grid gap-3 lg:grid-cols-[minmax(260px,1fr)_repeat(4,minmax(150px,auto))]">
        <div className="relative"><Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" /><Input className="h-10 pl-9" placeholder="Buscar por título ou identificação" value={filters.search} onChange={(event) => updateFilter("search", event.target.value)} aria-label="Buscar tickets" /></div>
        <Select aria-label="Filtrar por status" value={filters.status} onChange={(event) => updateFilter("status", event.target.value as TicketFilters["status"])}><option value="ALL">Todos os status</option>{ticketStatuses.map((status) => <option key={status} value={status}>{statusLabels[status]}</option>)}</Select>
        <Select aria-label="Filtrar por prioridade" value={filters.priority} onChange={(event) => updateFilter("priority", event.target.value as TicketFilters["priority"])}><option value="ALL">Todas as prioridades</option>{ticketPriorities.map((priority) => <option key={priority} value={priority}>{priorityLabels[priority]}</option>)}</Select>
        {canListTeams && <Select aria-label="Filtrar por equipe" value={filters.teamId} onChange={(event) => updateFilter("teamId", event.target.value)} disabled={teamsQuery.isLoading}><option value="">Todas as equipes</option>{teamsQuery.data?.map((team) => <option key={team.id} value={team.id}>{team.name}</option>)}</Select>}
        <Select aria-label="Ordenar tickets" value={filters.sort} onChange={(event) => updateFilter("sort", event.target.value as TicketFilters["sort"])}><option value="created-desc">Mais recentes</option><option value="created-asc">Mais antigos</option><option value="priority-desc">Maior prioridade</option><option value="priority-asc">Menor prioridade</option></Select>
      </div></div>

      {ticketsQuery.isLoading || servicesQuery.isLoading || !result && !ticketsQuery.isError ? <TicketListSkeleton /> : ticketsQuery.isError ? <div className="flex flex-col items-center px-6 py-16 text-center"><CircleAlert className="h-9 w-9 text-red-500 dark:text-red-400" /><h3 className="mt-4 font-bold text-slate-800 dark:text-slate-200">Não foi possível carregar os tickets</h3><p className="mt-1 max-w-md text-sm text-slate-500 dark:text-slate-400">{getErrorMessage(ticketsQuery.error)}</p><Button variant="outline" size="sm" className="mt-5" onClick={() => void ticketsQuery.refetch()}><RotateCw className="h-4 w-4" /> Tentar novamente</Button></div> : <TicketTable tickets={visible} serviceNames={serviceNames} teamNames={teamNames} assigneeNames={assigneeNames} hasFilters={hasFilters} onClearFilters={() => { setFilters(defaultTicketFilters); setSearch(""); setPage(0); }} />}

      {!ticketsQuery.isLoading && !ticketsQuery.isError && result && result.totalElements > 0 && <div className="flex flex-col items-center justify-between gap-3 border-t bg-slate-50/60 dark:bg-slate-800/60 px-5 py-3 sm:flex-row"><p className="text-xs text-slate-500 dark:text-slate-400">Exibindo {result.number * result.size + 1}–{result.number * result.size + result.content.length} de {result.totalElements} tickets</p><div className="flex items-center gap-2"><Button variant="outline" size="sm" disabled={page === 0 || ticketsQuery.isPlaceholderData} onClick={() => setPage((value) => value - 1)}>Anterior</Button><span className="px-2 text-xs font-semibold text-slate-600 dark:text-slate-300">{result.number + 1} / {result.totalPages}</span><Button variant="outline" size="sm" disabled={result.last || ticketsQuery.isPlaceholderData} onClick={() => setPage((value) => value + 1)}>Próxima</Button></div></div>}
    </Card>
    <p className="flex items-center gap-2 text-xs text-muted-foreground"><SlidersHorizontal className="h-3.5 w-3.5" /> Os filtros consideram todos os tickets disponíveis.</p>
  </div>;
}

function TicketListSkeleton() {
  return <div className="divide-y" aria-label="Carregando tickets">{Array.from({ length: 6 }).map((_, index) => <div key={index} className="flex items-center gap-6 px-5 py-5"><div className="min-w-0 flex-1 space-y-2"><Skeleton className="h-3 w-20" /><Skeleton className="h-4 w-4/5 max-w-72" /></div><Skeleton className="hidden h-6 w-20 sm:block" /><Skeleton className="hidden h-6 w-24 md:block" /><Skeleton className="hidden h-8 w-32 lg:block" /></div>)}</div>;
}
