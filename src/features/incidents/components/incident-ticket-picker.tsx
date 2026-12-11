import { useEffect, useState } from "react";
import { Plus, Search } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { TicketStatusBadge } from "@/features/tickets/components/ticket-status-badge";
import { useTickets } from "@/features/tickets/hooks/use-ticket-queries";
import { ticketCode } from "@/features/tickets/lib/ticket-utils";

const RESULT_LIMIT = 6;

interface IncidentTicketPickerProps {
  linkedTicketIds: string[];
  disabled: boolean;
  onAdd: (ticketId: string) => void;
}

/** Finds tickets by title or code so managers never have to paste a UUID. */
export function IncidentTicketPicker({ linkedTicketIds, disabled, onAdd }: IncidentTicketPickerProps) {
  const [draft, setDraft] = useState("");
  const [search, setSearch] = useState("");
  useEffect(() => {
    const timer = window.setTimeout(() => setSearch(draft.trim()), 300);
    return () => window.clearTimeout(timer);
  }, [draft]);

  const query = useTickets({ page: 0, size: RESULT_LIMIT + linkedTicketIds.length, search, status: "ALL", priority: "ALL", teamId: "", sort: "created-desc" });
  const linked = new Set(linkedTicketIds);
  const results = (query.data?.content || []).filter((ticket) => !linked.has(ticket.id)).slice(0, RESULT_LIMIT);

  return (
    <div className="space-y-3 p-5">
      <div className="relative">
        <Search aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input type="search" aria-label="Buscar ticket para associar" placeholder="Buscar ticket por título ou código…" autoComplete="off" className="pl-9" value={draft} onChange={(event) => setDraft(event.target.value)} />
      </div>
      {query.isLoading ? (
        <div className="space-y-2" aria-label="Carregando tickets"><Skeleton className="h-12" /><Skeleton className="h-12" /></div>
      ) : query.isError ? (
        <p role="alert" className="text-sm text-red-600 dark:text-red-400">Não foi possível buscar tickets.</p>
      ) : results.length ? (
        <ul className="divide-y rounded-lg border" aria-label="Tickets disponíveis para associar">
          {results.map((ticket) => (
            <li key={ticket.id} className="flex items-center gap-3 px-3 py-2.5">
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold"><span className="text-primary">{ticketCode(ticket.id)}</span> — {ticket.title}</p>
              </div>
              <TicketStatusBadge status={ticket.status} />
              <Button type="button" size="sm" variant="outline" disabled={disabled} aria-label={`Adicionar ${ticketCode(ticket.id)} ${ticket.title}`} onClick={() => onAdd(ticket.id)}>
                <Plus className="h-4 w-4" /> Adicionar
              </Button>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-sm text-muted-foreground">{search ? "Nenhum ticket encontrado para essa busca." : "Nenhum outro ticket disponível."}</p>
      )}
    </div>
  );
}
