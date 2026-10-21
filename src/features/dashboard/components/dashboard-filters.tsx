import { useEffect, useState, type FormEvent } from "react";
import { CalendarRange, Filter, RotateCcw } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import type { DashboardFilters } from "@/features/dashboard/types/dashboard";
import { defaultDashboardFilters, validateDashboardFilters } from "@/features/dashboard/lib/dashboard-utils";
import { priorityLabels } from "@/features/tickets/lib/ticket-utils";
import { ticketPriorities, type Team, type TicketPriority } from "@/features/tickets/types/ticket";

interface DashboardFiltersBarProps {
  filters: DashboardFilters;
  teams: Team[];
  teamsLoading: boolean;
  applying: boolean;
  onApply: (filters: DashboardFilters) => void;
}

export function DashboardFiltersBar({ filters, teams, teamsLoading, applying, onApply }: DashboardFiltersBarProps) {
  const [draft, setDraft] = useState(filters);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => setDraft(filters), [filters]);

  function submit(event: FormEvent) {
    event.preventDefault();
    const validationError = validateDashboardFilters(draft);
    setError(validationError);
    if (!validationError) onApply(draft);
  }

  function clear() {
    const defaults = defaultDashboardFilters();
    setDraft(defaults);
    setError(null);
    onApply(defaults);
  }

  return (
    <Card className="overflow-hidden border-teal-100 dark:border-teal-800/60 bg-gradient-to-r from-card to-teal-50/40 dark:to-teal-950/40">
      <form onSubmit={submit} className="p-4 sm:p-5">
        <div className="flex flex-col gap-4 xl:flex-row xl:items-end">
          <div className="flex min-w-0 items-center gap-3 xl:w-56 xl:pb-1">
            <span className="rounded-lg bg-teal-100 dark:bg-teal-900/40 p-2 text-teal-700 dark:text-teal-300"><Filter className="h-4 w-4" /></span>
            <div><p className="text-sm font-bold text-slate-800 dark:text-slate-200">Filtros gerenciais</p><p className="text-xs text-slate-500 dark:text-slate-400">Período inclusivo em UTC</p></div>
          </div>
          <div className="grid flex-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
            <div className="space-y-1.5">
              <Label htmlFor="dashboard-from">Data inicial</Label>
              <Input id="dashboard-from" name="from" type="date" value={draft.from} onChange={(event) => setDraft((value) => ({ ...value, from: event.target.value }))} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="dashboard-to">Data final</Label>
              <Input id="dashboard-to" name="to" type="date" value={draft.to} onChange={(event) => setDraft((value) => ({ ...value, to: event.target.value }))} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="dashboard-team">Equipe</Label>
              <Select id="dashboard-team" name="teamId" value={draft.teamId || ""} disabled={teamsLoading} onChange={(event) => setDraft((value) => ({ ...value, teamId: event.target.value || undefined }))}>
                <option value="">Todas as equipes</option>
                {teams.map((team) => <option key={team.id} value={team.id}>{team.name}</option>)}
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="dashboard-priority">Prioridade</Label>
              <Select id="dashboard-priority" name="priority" value={draft.priority || ""} onChange={(event) => setDraft((value) => ({ ...value, priority: (event.target.value || undefined) as TicketPriority | undefined }))}>
                <option value="">Todas as prioridades</option>
                {ticketPriorities.map((priority) => <option key={priority} value={priority}>{priorityLabels[priority]}</option>)}
              </Select>
            </div>
          </div>
          <div className="flex gap-2 xl:pb-0.5">
            <Button type="submit" disabled={applying}><CalendarRange className="h-4 w-4" /> Aplicar</Button>
            <Button type="button" variant="outline" onClick={clear} disabled={applying} aria-label="Limpar filtros"><RotateCcw className="h-4 w-4" /><span className="sm:hidden 2xl:inline">Limpar</span></Button>
          </div>
        </div>
        {error && <p className="mt-3 text-xs font-semibold text-red-600 dark:text-red-400" role="alert">{error}</p>}
      </form>
    </Card>
  );
}
