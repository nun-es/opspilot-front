import { pageInfo } from "@/components/layout/page-info";
import { PageInfoPopover } from "@/components/layout/page-info-popover";
import { useState, type ReactNode } from "react";
import { ArrowLeft, BrainCircuit, CircleAlert, Link2, ShieldAlert, Trash2 } from "lucide-react";
import { Link, useLocation, useParams } from "react-router-dom";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ConfirmActionDialog } from "@/components/ui/confirm-action-dialog";
import { Select } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/components/ui/toast";
import { useAuth } from "@/features/auth/auth-context";
import { IncidentSeverityBadge, IncidentStatusBadge, incidentSeverityLabels } from "@/features/incidents/components/incident-badges";
import { IncidentContainmentCard } from "@/features/incidents/components/incident-containment-card";
import { IncidentTicketPicker } from "@/features/incidents/components/incident-ticket-picker";
import { useAddIncidentTicket, useChangeIncidentSeverity, useChangeIncidentStatus, useConfirmIncident, useIncident, useIncidentHistory, useIncidentStream, useRejectIncident, useRemoveIncidentTicket } from "@/features/incidents/hooks/use-incident-queries";
import { incidentSeverities, type IncidentSeverity } from "@/features/incidents/types/incident";
import { TicketPriorityBadge } from "@/features/tickets/components/ticket-priority-badge";
import { TicketStatusBadge } from "@/features/tickets/components/ticket-status-badge";
import { formatDate, ticketCode } from "@/features/tickets/lib/ticket-utils";
import { getErrorMessage } from "@/lib/api-client";
import { listBackTo } from "@/lib/list-back-to";

interface PendingConfirmation {
  title: string;
  description: string;
  confirmLabel: string;
  variant: "default" | "destructive";
  action: () => Promise<unknown>;
  success: string;
}

export function IncidentDetailPage() {
  useIncidentStream();
  const { incidentId = "" } = useParams();
  const backTo = listBackTo(useLocation().state, "/incidents");
  const { hasAnyRole } = useAuth();
  const canManage = hasAnyRole("ADMIN", "MANAGER");
  const { toast } = useToast();
  const [confirmation, setConfirmation] = useState<PendingConfirmation | null>(null);
  const query = useIncident(incidentId);
  const history = useIncidentHistory(incidentId);
  const confirmMutation = useConfirmIncident(incidentId);
  const rejectMutation = useRejectIncident(incidentId);
  const statusMutation = useChangeIncidentStatus(incidentId);
  const severityMutation = useChangeIncidentSeverity(incidentId);
  const addMutation = useAddIncidentTicket(incidentId);
  const removeMutation = useRemoveIncidentTicket(incidentId);

  const run = async (action: () => Promise<unknown>, success: string) => {
    try {
      await action();
      toast({ title: success, variant: "success" });
      return true;
    } catch (error) {
      toast({ title: "Não foi possível concluir a ação", description: getErrorMessage(error), variant: "error" });
      return false;
    }
  };
  const confirmPending = async () => {
    if (!confirmation) return;
    if (await run(confirmation.action, confirmation.success)) setConfirmation(null);
  };

  if (query.isLoading) return <div className="space-y-5"><Skeleton className="h-8 w-32" /><Skeleton className="h-24" /><Skeleton className="h-72" /></div>;
  if (query.isError || !query.data) {
    return (
      <div className="py-20 text-center">
        <CircleAlert className="mx-auto h-10 w-10 text-red-500" />
        <h2 className="mt-3 text-xl font-bold">Incidente não encontrado</h2>
        <p className="mt-2 text-sm text-muted-foreground">{getErrorMessage(query.error)}</p>
        <Button asChild className="mt-5"><Link to={backTo}>Voltar</Link></Button>
      </div>
    );
  }

  const incident = query.data;
  const busy = confirmMutation.isPending || rejectMutation.isPending || statusMutation.isPending || severityMutation.isPending || addMutation.isPending || removeMutation.isPending;

  return (
    <div className="mx-auto max-w-[1450px] space-y-6 animate-fade-up">
      <div>
        <Button variant="ghost" size="sm" asChild className="-ml-3 mb-3 text-muted-foreground"><Link to={backTo}><ArrowLeft className="h-4 w-4" />Voltar para incidentes</Link></Button>
        <div className="page-heading">
          <div>
            <div className="flex flex-wrap items-center gap-2"><span className="page-eyebrow">{incident.code}</span><IncidentStatusBadge status={incident.status} /><IncidentSeverityBadge severity={incident.severity} /></div>
            <div className="page-title-row"><h2 className="page-title min-w-0 break-words">{incident.title}</h2><PageInfoPopover {...pageInfo.incidentDetail} /></div>
            <p className="mt-2 text-sm text-muted-foreground">Detectado em {formatDate(incident.createdAt)} · {incident.serviceName || "Serviço não informado"}</p>
          </div>
        </div>
      </div>

      {canManage && (
        <Card>
          <CardContent className="flex flex-wrap items-center gap-2 p-4">
            {incident.status === "SUGGESTED" && <>
              <Button disabled={busy} onClick={() => setConfirmation({ title: "Confirmar incidente?", description: "A sugestão passa a ser um incidente confirmado e deixa de receber tickets automaticamente.", confirmLabel: "Confirmar incidente", variant: "default", action: () => confirmMutation.mutateAsync(undefined), success: "Incidente confirmado" })}>Confirmar incidente</Button>
              <Button variant="outline" disabled={busy} onClick={() => setConfirmation({ title: "Rejeitar sugestão?", description: "A sugestão será descartada. Os tickets relacionados não serão alterados.", confirmLabel: "Rejeitar sugestão", variant: "destructive", action: () => rejectMutation.mutateAsync(undefined), success: "Sugestão rejeitada" })}>Rejeitar sugestão</Button>
            </>}
            {incident.status === "CONFIRMED" && <Button disabled={busy} onClick={() => void run(() => statusMutation.mutateAsync("INVESTIGATING"), "Investigação iniciada")}>Iniciar investigação</Button>}
            {(incident.status === "CONFIRMED" || incident.status === "INVESTIGATING") && <Button variant="outline" disabled={busy} onClick={() => setConfirmation({ title: "Marcar como resolvido?", description: "O incidente será encerrado. Você pode reabrir a investigação depois, se necessário.", confirmLabel: "Marcar como resolvido", variant: "default", action: () => statusMutation.mutateAsync("RESOLVED"), success: "Incidente resolvido" })}>Marcar como resolvido</Button>}
            {incident.status === "RESOLVED" && <Button variant="outline" disabled={busy} onClick={() => void run(() => statusMutation.mutateAsync("INVESTIGATING"), "Incidente reaberto")}>Reabrir investigação</Button>}
            <div className="ml-auto flex items-center gap-2">
              <label className="text-xs font-bold text-muted-foreground" htmlFor="severity">Severidade</label>
              <Select id="severity" disabled={busy} value={incident.severity} onChange={(event) => void run(() => severityMutation.mutateAsync(event.target.value as IncidentSeverity), "Severidade atualizada")}>
                {incidentSeverities.map((value) => <option key={value} value={value}>{incidentSeverityLabels[value]}</option>)}
              </Select>
            </div>
          </CardContent>
        </Card>
      )}

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_360px]">
        <div className="space-y-6">
          <IncidentContainmentCard incidentId={incident.id} />
          <Card>
            <CardHeader className="border-b"><CardTitle className="flex items-center gap-2 text-base"><BrainCircuit className="h-5 w-5 text-primary" />Análise inteligente</CardTitle></CardHeader>
            <CardContent className="space-y-4 pt-6">
              <p className="text-sm leading-7">{incident.description}</p>
              <div className="rounded-xl bg-slate-50 p-4 text-sm leading-6 dark:bg-slate-900">{incident.correlationExplanation || "A sugestão foi formada por similaridade semântica, proximidade temporal, estado ativo e serviço afetado."}</div>
              <div className="flex gap-2 rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs leading-5 text-amber-900 dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-200"><ShieldAlert className="h-5 w-5 shrink-0" /><p>Esta correlação é uma sugestão de triagem. Os scores medem proximidade vetorial e não representam probabilidade, causa raiz comprovada ou diagnóstico definitivo.</p></div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="border-b"><CardTitle className="flex items-center gap-2 text-base"><Link2 className="h-5 w-5" />Tickets relacionados ({incident.ticketCount})</CardTitle></CardHeader>
            <CardContent className="divide-y p-0">
              {incident.tickets.map((ticket) => (
                <div key={ticket.ticketId} className="flex flex-col gap-3 p-5 sm:flex-row sm:items-center">
                  <div className="min-w-0 flex-1">
                    <Link className="font-bold text-primary hover:underline" to={`/tickets/${ticket.ticketId}`}>{ticketCode(ticket.ticketId)} — {ticket.title}</Link>
                    <div className="mt-2 flex flex-wrap items-center gap-2">
                      <TicketPriorityBadge priority={ticket.priority} />
                      <TicketStatusBadge status={ticket.status} />
                      <span className="text-xs text-muted-foreground">{ticket.associationSource === "AUTOMATIC" ? "Associação automática" : "Associação manual"}{ticket.similarityScore != null ? ` · similaridade ${(ticket.similarityScore * 100).toFixed(1)}%` : ""}</span>
                    </div>
                    <p className="mt-2 text-xs text-muted-foreground">Criado em {formatDate(ticket.createdAt)}</p>
                  </div>
                  {canManage && <Button variant="ghost" size="sm" disabled={busy} aria-label={`Remover ${ticket.title}`} onClick={() => setConfirmation({ title: "Remover ticket do incidente?", description: `“${ticket.title}” deixará de fazer parte deste incidente. O ticket em si não é alterado.`, confirmLabel: "Remover ticket", variant: "destructive", action: () => removeMutation.mutateAsync(ticket.ticketId), success: "Ticket removido" })}><Trash2 className="h-4 w-4" /></Button>}
                </div>
              ))}
              {canManage && <IncidentTicketPicker linkedTicketIds={incident.tickets.map((ticket) => ticket.ticketId)} disabled={busy} onAdd={(ticketId) => void run(() => addMutation.mutateAsync(ticketId), "Ticket associado")} />}
            </CardContent>
          </Card>
        </div>

        <aside className="space-y-6 xl:sticky xl:top-28 xl:self-start">
          <Card role="region" aria-labelledby="incident-info-title">
            <CardHeader><CardTitle id="incident-info-title" className="text-base">Informações</CardTitle></CardHeader>
            <CardContent className="space-y-4 text-sm">
              <InfoItem label="Status"><IncidentStatusBadge status={incident.status} /></InfoItem>
              <InfoItem label="Severidade"><IncidentSeverityBadge severity={incident.severity} /></InfoItem>
              <InfoItem label="Serviço">{incident.serviceName || "Não informado"}</InfoItem>
              <InfoItem label="Confirmado por">{incident.confirmedByName || "Ainda não confirmado"}</InfoItem>
              <InfoItem label="Atualizado">{formatDate(incident.updatedAt)}</InfoItem>
            </CardContent>
          </Card>
          <Card>
            <CardHeader><CardTitle className="text-base">Histórico</CardTitle></CardHeader>
            <CardContent>
              {history.isLoading ? <Skeleton className="h-40" /> : (
                <div className="space-y-4">
                  {history.data?.map((item) => (
                    <div key={item.id} className="relative border-l-2 border-border pl-4">
                      <span className="absolute -left-[5px] top-1 h-2 w-2 rounded-full bg-primary" />
                      <p className="text-sm font-bold">{historyLabel(item.action)}</p>
                      <p className="mt-1 text-xs text-muted-foreground">{formatDate(item.createdAt)}</p>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </aside>
      </div>

      {confirmation && <ConfirmActionDialog open onOpenChange={(open) => { if (!open) setConfirmation(null); }} title={confirmation.title} description={confirmation.description} confirmLabel={confirmation.confirmLabel} variant={confirmation.variant} pending={busy} onConfirm={() => void confirmPending()} />}
    </div>
  );
}

function InfoItem({ label, children }: { label: string; children: ReactNode }) {
  return <div><p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">{label}</p><div className="mt-1 font-semibold">{children}</div></div>;
}

function historyLabel(action: string) {
  return ({ INCIDENT_SUGGESTED: "Incidente sugerido", INCIDENT_CONFIRMED: "Incidente confirmado", INCIDENT_REJECTED: "Sugestão rejeitada", INCIDENT_RESOLVED: "Incidente resolvido", STATUS_CHANGED: "Status alterado", SEVERITY_CHANGED: "Severidade alterada", TICKET_ASSOCIATED: "Ticket associado", TICKET_REMOVED: "Ticket removido" } as Record<string, string>)[action] || action;
}
