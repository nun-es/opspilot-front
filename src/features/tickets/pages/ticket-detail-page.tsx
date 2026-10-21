import { useMemo } from "react";
import { ArrowLeft, Building2, CalendarDays, CircleAlert, RotateCw, UserRound, UsersRound, Wrench } from "lucide-react";
import { Link, useParams } from "react-router-dom";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuth } from "@/features/auth/auth-context";
import { AiAnalysisCard } from "@/features/ai-analysis/components/ai-analysis-card";
import { TicketSlaAlertHistory } from "@/features/sla/components/ticket-sla-alert-history";
import { TicketActions } from "@/features/tickets/components/ticket-actions";
import { TicketComments } from "@/features/tickets/components/ticket-comments";
import { TicketHistoryTimeline } from "@/features/tickets/components/ticket-history-timeline";
import { TicketPriorityBadge } from "@/features/tickets/components/ticket-priority-badge";
import { TicketSlaCard } from "@/features/tickets/components/ticket-sla-card";
import { TicketStatusBadge } from "@/features/tickets/components/ticket-status-badge";
import { useManagedServices, useTeamMembers, useTeams, useTicket } from "@/features/tickets/hooks/use-ticket-queries";
import { formatDate, ticketCode, typeLabels } from "@/features/tickets/lib/ticket-utils";
import { getErrorMessage, getProblemDetail } from "@/lib/api-client";

export function TicketDetailPage() {
  const { ticketId = "" } = useParams();
  const { user, hasAnyRole } = useAuth();
  const canManage = hasAnyRole("ADMIN", "MANAGER", "AGENT");
  const canAssign = hasAnyRole("ADMIN", "MANAGER");
  const ticketQuery = useTicket(ticketId);
  const servicesQuery = useManagedServices();
  const teamsQuery = useTeams(canAssign);
  const membersQuery = useTeamMembers(ticketQuery.data?.teamId, canAssign);
  const serviceNames = useMemo(() => new Map((servicesQuery.data || []).map((item) => [item.id, item.name])), [servicesQuery.data]);
  const teamNames = useMemo(() => new Map((teamsQuery.data || []).map((item) => [item.id, item.name])), [teamsQuery.data]);
  const userNames = useMemo(() => {
    const values = new Map((membersQuery.data || []).map((item) => [item.userId, item.userName]));
    if (user) values.set(user.id, user.name);
    return values;
  }, [membersQuery.data, user]);

  if (ticketQuery.isLoading) return <TicketDetailSkeleton />;
  if (ticketQuery.isError || !ticketQuery.data) {
    const notFound = getProblemDetail(ticketQuery.error)?.status === 404;
    return <div className="mx-auto flex max-w-xl flex-col items-center py-20 text-center"><CircleAlert className="h-10 w-10 text-red-500" /><h2 className="mt-4 text-xl font-extrabold">{notFound ? "Ticket não encontrado" : "Não foi possível carregar o ticket"}</h2><p className="mt-2 text-sm leading-6 text-slate-500">{getErrorMessage(ticketQuery.error, "O ticket solicitado não está disponível.")}</p><div className="mt-5 flex gap-2"><Button variant="outline" asChild><Link to="/tickets">Voltar</Link></Button>{!notFound && <Button onClick={() => void ticketQuery.refetch()}><RotateCw className="h-4 w-4" /> Tentar novamente</Button>}</div></div>;
  }

  const ticket = ticketQuery.data;
  const serviceName = serviceNames.get(ticket.managedServiceId) || "Serviço indisponível";
  const teamName = ticket.teamId ? teamNames.get(ticket.teamId) || "Equipe atribuída" : "Sem equipe atribuída";
  const assigneeName = ticket.assignedUserId ? userNames.get(ticket.assignedUserId) || "Responsável atribuído" : "Sem responsável";
  const requesterName = userNames.get(ticket.requesterId) || (ticket.requesterId === user?.id ? user.name : "Solicitante não disponível");

  return <div className="mx-auto max-w-[1450px] space-y-6 animate-fade-up">
    <div><Button variant="ghost" size="sm" asChild className="-ml-3 mb-3 text-slate-500"><Link to="/tickets"><ArrowLeft className="h-4 w-4" /> Voltar para tickets</Link></Button><div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-start"><div className="min-w-0"><div className="flex flex-wrap items-center gap-2"><span className="text-xs font-extrabold tracking-wider text-blue-600">{ticketCode(ticket.id)}</span><TicketStatusBadge status={ticket.status} /><TicketPriorityBadge priority={ticket.priority} /></div><h2 className="mt-3 text-balance text-2xl font-extrabold tracking-tight text-slate-950 sm:text-3xl">{ticket.title}</h2><p className="mt-2 text-xs text-slate-400">Atualizado em {formatDate(ticket.updatedAt)}</p></div></div></div>

    <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_360px]">
      <div className="space-y-6">
        <Card><CardHeader className="border-b"><CardTitle className="text-base">Descrição</CardTitle></CardHeader><CardContent className="pt-6"><p className="whitespace-pre-wrap text-sm leading-7 text-slate-600">{ticket.description}</p>{ticket.resolutionDescription && <div className="mt-6 rounded-xl border border-emerald-200 bg-emerald-50 p-4"><p className="text-xs font-bold uppercase tracking-wider text-emerald-700">Solução aplicada</p><p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-emerald-900">{ticket.resolutionDescription}</p></div>}</CardContent></Card>
        {canManage ? <TicketActions ticket={ticket} teams={teamsQuery.data || []} members={membersQuery.data || []} canAssign={canAssign} /> : <Card><CardContent className="p-5 text-sm text-slate-500">Você pode acompanhar e comentar este ticket. Alterações operacionais são realizadas pela equipe de suporte.</CardContent></Card>}
        <AiAnalysisCard ticket={ticket} teams={teamsQuery.data || []} canReview={canManage} />
        <TicketSlaAlertHistory ticketId={ticket.id} enabled={canManage} />
        <div className="grid gap-6 2xl:grid-cols-2"><TicketComments ticketId={ticket.id} canUseInternal={canManage} /><TicketHistoryTimeline ticketId={ticket.id} /></div>
      </div>

      <aside className="space-y-6">
        <Card><CardHeader className="pb-4"><CardTitle className="text-base">Informações</CardTitle></CardHeader><CardContent className="space-y-4"><InfoRow icon={Wrench} label="Serviço" value={serviceName} /><InfoRow icon={Building2} label="Tipo" value={typeLabels[ticket.type]} /><InfoRow icon={UserRound} label="Solicitante" value={requesterName} /><InfoRow icon={UsersRound} label="Equipe" value={teamName} /><InfoRow icon={UserRound} label="Responsável" value={assigneeName} /><InfoRow icon={CalendarDays} label="Criado em" value={formatDate(ticket.createdAt)} /><InfoRow icon={CalendarDays} label="Última atualização" value={formatDate(ticket.updatedAt)} /></CardContent></Card>
        <TicketSlaCard ticket={ticket} />
      </aside>
    </div>
  </div>;
}

function InfoRow({ icon: Icon, label, value }: { icon: typeof Wrench; label: string; value: string }) { return <div className="flex gap-3"><div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-500"><Icon className="h-4 w-4" /></div><div className="min-w-0"><p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">{label}</p><p className="mt-1 break-words text-sm font-semibold text-slate-700">{value}</p></div></div>; }

function TicketDetailSkeleton() { return <div className="mx-auto max-w-[1450px] space-y-6" aria-label="Carregando ticket"><Skeleton className="h-8 w-28" /><div className="space-y-3"><Skeleton className="h-6 w-40" /><Skeleton className="h-9 w-3/4" /></div><div className="grid gap-6 xl:grid-cols-[1fr_360px]"><div className="space-y-6"><Skeleton className="h-64" /><Skeleton className="h-72" /></div><div className="space-y-6"><Skeleton className="h-80" /><Skeleton className="h-72" /></div></div></div>; }
