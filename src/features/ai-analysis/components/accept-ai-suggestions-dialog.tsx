import { ArrowRight, Sparkles } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Spinner } from "@/components/ui/spinner";
import { priorityLabels, typeLabels } from "@/features/tickets/lib/ticket-utils";
import type { Team, Ticket } from "@/features/tickets/types/ticket";
import type { TicketAiAnalysis } from "@/features/ai-analysis/types/ai-analysis";

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  ticket: Ticket;
  analysis: TicketAiAnalysis;
  teams: Team[];
  isPending: boolean;
  onConfirm: () => Promise<void>;
}

export function AcceptAiSuggestionsDialog({ open, onOpenChange, ticket, analysis, teams, isPending, onConfirm }: Props) {
  const currentTeam = teams.find((item) => item.id === ticket.teamId)?.name || (ticket.teamId ? "Equipe atual" : "Sem equipe");
  const suggestedTeam = teams.find((item) => item.id === analysis.suggestedTeamId)?.name || (analysis.suggestedTeamId ? "Equipe sugerida" : null);
  const changes = [
    analysis.suggestedPriority && { label: "Prioridade", current: priorityLabels[ticket.priority], suggested: priorityLabels[analysis.suggestedPriority] },
    analysis.suggestedType && { label: "Tipo", current: typeLabels[ticket.type], suggested: typeLabels[analysis.suggestedType] },
    suggestedTeam && { label: "Equipe", current: currentTeam, suggested: suggestedTeam },
  ].filter(Boolean) as Array<{ label: string; current: string; suggested: string }>;

  return <Dialog open={open} onOpenChange={onOpenChange}><DialogContent><DialogHeader><DialogTitle className="flex items-center gap-2"><Sparkles className="h-5 w-5 text-violet-600 dark:text-violet-400" /> Aplicar sugestões da IA</DialogTitle><DialogDescription>A operação atualizará os campos abaixo usando os endpoints do ticket. Alterações de prioridade podem recalcular os prazos de SLA.</DialogDescription></DialogHeader><div className="space-y-2 py-2">{changes.map((change) => <div key={change.label} className="grid grid-cols-[90px_1fr_auto_1fr] items-center gap-2 rounded-lg border bg-slate-50 dark:bg-slate-800 px-3 py-2.5 text-sm"><span className="font-bold text-slate-600 dark:text-slate-300">{change.label}</span><span className="truncate text-slate-500 dark:text-slate-400">{change.current}</span><ArrowRight className="h-3.5 w-3.5 text-slate-400" /><span className="truncate font-semibold text-violet-700 dark:text-violet-300">{change.suggested}</span></div>)}</div><DialogFooter><DialogClose asChild><Button variant="outline" disabled={isPending}>Cancelar</Button></DialogClose><Button onClick={() => void onConfirm()} disabled={isPending || !changes.length}>{isPending && <Spinner />} Confirmar aplicação</Button></DialogFooter></DialogContent></Dialog>;
}
