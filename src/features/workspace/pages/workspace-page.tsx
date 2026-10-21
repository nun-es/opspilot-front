import { ArrowRight, ArrowUpRight, Clock3, Plus, Ticket, TriangleAlert } from "lucide-react";
import { Link } from "react-router-dom";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuth } from "@/features/auth/auth-context";
import { TicketPriorityBadge } from "@/features/tickets/components/ticket-priority-badge";
import { TicketStatusBadge } from "@/features/tickets/components/ticket-status-badge";
import { useTickets } from "@/features/tickets/hooks/use-ticket-queries";
import { formatDate, ticketCode } from "@/features/tickets/lib/ticket-utils";
import type { Ticket as TicketData } from "@/features/tickets/types/ticket";

const activeStatuses = new Set(["OPEN", "ASSIGNED", "IN_PROGRESS", "WAITING_FOR_CUSTOMER"]);

export function WorkspacePage() {
  const { user, hasAnyRole } = useAuth();
  const tickets = useTickets();
  if (!user) return null;

  const visible = tickets.data || [];
  const active = visible.filter((ticket) => activeStatuses.has(ticket.status));
  const urgent = active.filter((ticket) => ticket.priority === "HIGH" || ticket.priority === "CRITICAL");
  const recent = [...visible].sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt)).slice(0, 5);
  const canSeeDashboard = hasAnyRole("ADMIN", "MANAGER");
  const canSeeAlerts = hasAnyRole("ADMIN", "MANAGER", "AGENT");
  const firstName = user.name.trim().split(/\s+/)[0];

  return (
    <div className="mx-auto max-w-[1540px] space-y-7 animate-fade-up">
      <section className="relative overflow-hidden rounded-[28px] border border-teal-700/20 bg-[#12343a] px-6 py-8 text-white shadow-[0_20px_60px_rgba(7,35,38,.16)] sm:px-9 sm:py-10">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 opacity-70 [background-image:radial-gradient(circle_at_92%_8%,rgba(55,211,175,.28),transparent_28%),radial-gradient(circle_at_65%_100%,rgba(18,118,110,.3),transparent_42%)]" />
        <div aria-hidden="true" className="pointer-events-none absolute -right-16 -top-28 h-72 w-72 rounded-full border-[44px] border-white/[0.045]" />
        <div className="relative max-w-2xl">
          <p className="text-[11px] font-bold uppercase tracking-[0.17em] text-teal-200">Visão geral</p>
          <h2 className="mt-3 text-balance text-3xl font-extrabold tracking-[-0.035em] sm:text-4xl">Olá, {firstName}.</h2>
          <p className="mt-3 max-w-xl text-sm leading-6 text-teal-50/80 sm:text-base">Acompanhe as solicitações da {user.tenant.name} e escolha o que precisa de atenção agora.</p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Button asChild className="bg-white text-[#12343a] shadow-none hover:bg-teal-50 hover:shadow-none"><Link to="/tickets">Ver tickets <ArrowRight className="h-4 w-4" /></Link></Button>
            <Button asChild variant="outline" className="border-white/25 bg-white/5 text-white hover:border-white/45 hover:bg-white/10 hover:text-white"><Link to="/tickets/new"><Plus className="h-4 w-4" /> Novo ticket</Link></Button>
          </div>
        </div>
      </section>

      <section aria-label="Resumo dos tickets" className="grid gap-3 sm:grid-cols-3">
        <SummaryCard icon={Ticket} label="Tickets visíveis" value={visible.length} loading={tickets.isPending || tickets.isError} detail="No seu acesso atual" />
        <SummaryCard icon={Clock3} label="Em atendimento" value={active.length} loading={tickets.isPending || tickets.isError} detail="Ainda sem conclusão" />
        <SummaryCard icon={TriangleAlert} label="Prioridade alta" value={urgent.length} loading={tickets.isPending || tickets.isError} detail="Entre os tickets ativos" />
      </section>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1.55fr)_minmax(280px,.65fr)]">
        <Card className="overflow-hidden">
          <div className="flex items-center justify-between gap-3 border-b px-5 py-5 sm:px-6">
            <div><h3 className="text-base font-extrabold">Tickets recentes</h3><p className="mt-1 text-xs text-muted-foreground">Últimas solicitações disponíveis para você</p></div>
            <Link to="/tickets" className="inline-flex shrink-0 items-center gap-1 text-xs font-bold text-primary hover:underline">Ver todos <ArrowUpRight className="h-3.5 w-3.5" /></Link>
          </div>
          {tickets.isPending ? <div className="space-y-3 p-5"><Skeleton className="h-16" /><Skeleton className="h-16" /><Skeleton className="h-16" /></div>
            : tickets.isError ? <div className="px-6 py-10 text-center"><p className="text-sm text-muted-foreground">Não foi possível carregar os tickets.</p><Button variant="outline" size="sm" className="mt-4" onClick={() => void tickets.refetch()}>Tentar novamente</Button></div>
            : recent.length ? <div className="divide-y">{recent.map((ticket) => <RecentTicket key={ticket.id} ticket={ticket} />)}</div>
            : <div className="px-6 py-12 text-center"><Ticket className="mx-auto h-7 w-7 text-muted-foreground" /><p className="mt-3 text-sm font-semibold">Ainda não há tickets</p><p className="mt-1 text-xs text-muted-foreground">Abra uma solicitação quando precisar de atendimento.</p></div>}
        </Card>

        <Card className="h-fit p-5 sm:p-6">
          <p className="page-eyebrow">Acesso rápido</p>
          <h3 className="mt-2 text-lg font-extrabold tracking-tight">Para onde vamos?</h3>
          <div className="mt-5 space-y-2">
            <QuickLink to="/tickets/new" title="Abrir um ticket" description="Registre uma nova solicitação" />
            {canSeeDashboard && <QuickLink to="/dashboard" title="Ver indicadores" description="Acompanhe volume e prazos" />}
            {canSeeAlerts && <QuickLink to="/sla-alerts" title="Alertas de SLA" description="Veja notificações recentes" />}
            {!canSeeDashboard && !canSeeAlerts && <QuickLink to="/tickets" title="Acompanhar tickets" description="Consulte o andamento" />}
          </div>
        </Card>
      </div>
    </div>
  );
}

function SummaryCard({ icon: Icon, label, value, detail, loading }: { icon: typeof Ticket; label: string; value: number; detail: string; loading: boolean }) {
  return <Card className="flex items-start justify-between gap-3 p-5"><div><p className="text-xs font-semibold text-muted-foreground">{label}</p><p className="mt-3 text-3xl font-extrabold tracking-tight tabular-nums">{loading ? "—" : value.toLocaleString("pt-BR")}</p><p className="mt-1 text-[11px] text-muted-foreground">{detail}</p></div><span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-teal-50 text-teal-700 dark:bg-teal-950/50 dark:text-teal-300"><Icon className="h-5 w-5" /></span></Card>;
}

function RecentTicket({ ticket }: { ticket: TicketData }) {
  return <Link to={`/tickets/${ticket.id}`} className="flex flex-col gap-3 px-5 py-4 transition-colors hover:bg-accent/40 sm:flex-row sm:items-center sm:justify-between sm:px-6"><div className="min-w-0"><span className="text-[11px] font-bold text-primary">{ticketCode(ticket.id)}</span><p className="mt-1 truncate text-sm font-semibold text-foreground">{ticket.title}</p><p className="mt-1 text-xs text-muted-foreground">Criado em {formatDate(ticket.createdAt)}</p></div><div className="flex shrink-0 flex-wrap gap-2"><TicketPriorityBadge priority={ticket.priority} /><TicketStatusBadge status={ticket.status} /></div></Link>;
}

function QuickLink({ to, title, description }: { to: string; title: string; description: string }) {
  return <Link to={to} className="group flex items-center justify-between gap-3 rounded-xl border border-border/70 bg-muted/35 px-4 py-3 transition-colors hover:border-primary/35 hover:bg-accent/50"><span><span className="block text-sm font-semibold">{title}</span><span className="mt-0.5 block text-xs text-muted-foreground">{description}</span></span><ArrowUpRight className="h-4 w-4 shrink-0 text-muted-foreground transition-colors group-hover:text-primary" /></Link>;
}
