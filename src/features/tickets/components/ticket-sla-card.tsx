import { MessageSquareReply, TimerReset } from "lucide-react";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { SlaIndicator } from "@/features/tickets/components/sla-indicator";
import { formatDate, getSlaState } from "@/features/tickets/lib/ticket-utils";
import type { Ticket } from "@/features/tickets/types/ticket";
import { useQuery } from "@tanstack/react-query";
import { apiClient } from "@/lib/api-client";

export function TicketSlaCard({ ticket }: { ticket: Ticket }) {
  const context = useQuery({ queryKey: ["tickets", ticket.id, "sla-context"], queryFn: () => apiClient.get<{ calendarName: string; timeZone: string; withinBusinessHours: boolean; twentyFourSeven: boolean }>(`/tickets/${ticket.id}/sla-context`).then((r) => r.data), enabled: Boolean(ticket.slaPolicyId) });
  const firstResponseState = getSlaState(ticket.firstResponseDueAt, ticket.firstResponseWarningAt, ticket.firstResponseAt, ticket.status);
  const resolutionState = getSlaState(ticket.resolutionDueAt, ticket.resolutionWarningAt, ticket.resolvedAt, ticket.status);
  return <Card><CardHeader className="pb-4"><CardTitle className="text-base">Acordos de SLA</CardTitle></CardHeader><CardContent className="space-y-5">
    <SlaRow icon={MessageSquareReply} label="Primeira resposta" dueAt={ticket.firstResponseDueAt} warningAt={ticket.firstResponseWarningAt} completedAt={ticket.firstResponseAt} state={firstResponseState} />
    <div className="h-px bg-border" />
    <SlaRow icon={TimerReset} label="Resolução" dueAt={ticket.resolutionDueAt} warningAt={ticket.resolutionWarningAt} completedAt={ticket.resolvedAt} state={resolutionState} />
    {context.data && <div className={`rounded-lg p-3 text-xs ${context.data.withinBusinessHours ? "bg-emerald-50 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-200" : "bg-amber-50 text-amber-800 dark:bg-amber-950/40 dark:text-amber-200"}`}><b>{context.data.withinBusinessHours ? "Dentro do horário de atendimento" : "Fora do horário de atendimento"}</b><p className="mt-1">{context.data.calendarName} · {context.data.timeZone}</p></div>}
    <p className="rounded-lg bg-slate-50 dark:bg-slate-800 p-3 text-[11px] leading-5 text-slate-500 dark:text-slate-400">A situação é calculada pelos prazos e datas reais do ticket. Ela não indica se um alerta por e-mail foi enviado.</p>
  </CardContent></Card>;
}

function SlaRow({ icon: Icon, label, dueAt, warningAt, completedAt, state }: { icon: typeof MessageSquareReply; label: string; dueAt: string | null; warningAt: string | null; completedAt: string | null; state: ReturnType<typeof getSlaState> }) {
  return <div><div className="flex items-center gap-2"><Icon className="h-4 w-4 text-teal-700 dark:text-teal-300" /><p className="text-sm font-bold text-slate-800 dark:text-slate-200">{label}</p></div><div className="mt-3 space-y-2 pl-6"><SlaIndicator state={state} /><p className="text-xs text-slate-500 dark:text-slate-400"><span className="text-slate-400">Prazo:</span> {formatDate(dueAt)}</p>{warningAt && !completedAt && <p className="text-xs text-slate-500 dark:text-slate-400"><span className="text-slate-400">Janela de aviso:</span> {formatDate(warningAt)}</p>}{completedAt && <p className="text-xs text-slate-500 dark:text-slate-400"><span className="text-slate-400">Concluído:</span> {formatDate(completedAt)}</p>}</div></div>;
}
