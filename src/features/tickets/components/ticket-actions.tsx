import { useEffect, useState, type ReactNode } from "react";
import { CheckCircle2, ShieldAlert } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ConfirmActionDialog } from "@/components/ui/confirm-action-dialog";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Spinner } from "@/components/ui/spinner";
import { useToast } from "@/components/ui/toast";
import { EditTicketDialog } from "@/features/tickets/components/edit-ticket-dialog";
import { ResolveTicketDialog } from "@/features/tickets/components/resolve-ticket-dialog";
import { useAssignTicketTeam, useAssignTicketUser, useChangeTicketPriority, useChangeTicketStatus, useResolveTicket, useUpdateTicket } from "@/features/tickets/hooks/use-ticket-queries";
import { allowedStatusTransitions, nonEditableStatuses, priorityLabels, statusLabels } from "@/features/tickets/lib/ticket-utils";
import type { UpdateTicketFormData } from "@/features/tickets/schemas/ticket-schemas";
import { ticketPriorities, type Team, type TeamMember, type Ticket, type TicketPriority, type TicketStatus } from "@/features/tickets/types/ticket";
import { getErrorMessage } from "@/lib/api-client";

interface TicketActionsProps { ticket: Ticket; teams: Team[]; members: TeamMember[]; canAssign: boolean }

export function TicketActions({ ticket, teams, members, canAssign }: TicketActionsProps) {
  const { toast } = useToast();
  const [priority, setPriority] = useState<TicketPriority>(ticket.priority);
  const transitions = allowedStatusTransitions(ticket.status);
  const [status, setStatus] = useState<TicketStatus | "">(transitions[0] || "");
  const [teamId, setTeamId] = useState(ticket.teamId || "");
  const [userId, setUserId] = useState(ticket.assignedUserId || "");
  const [resolveOpen, setResolveOpen] = useState(false);
  const [terminalStatus, setTerminalStatus] = useState<"CLOSED" | "CANCELLED" | null>(null);
  const [resolveError, setResolveError] = useState<string>();
  const [editError, setEditError] = useState<string>();
  const updateMutation = useUpdateTicket(ticket.id);
  const priorityMutation = useChangeTicketPriority(ticket.id);
  const statusMutation = useChangeTicketStatus(ticket.id);
  const teamMutation = useAssignTicketTeam(ticket.id);
  const userMutation = useAssignTicketUser(ticket.id);
  const resolveMutation = useResolveTicket(ticket.id);
  const isEditable = !nonEditableStatuses.includes(ticket.status);

  useEffect(() => { setPriority(ticket.priority); setStatus(allowedStatusTransitions(ticket.status)[0] || ""); setTeamId(ticket.teamId || ""); setUserId(ticket.assignedUserId || ""); }, [ticket]);
  const success = (title: string) => toast({ title, description: "Os dados do ticket foram atualizados." });
  const failure = (error: unknown) => toast({ title: "Não foi possível atualizar", description: getErrorMessage(error), variant: "error" });

  const saveEdit = async (data: UpdateTicketFormData) => { setEditError(undefined); try { await updateMutation.mutateAsync(data); success("Informações atualizadas"); return true; } catch (error) { setEditError(getErrorMessage(error)); return false; } };
  const savePriority = async () => { if (priority === ticket.priority) return; try { await priorityMutation.mutateAsync(priority); success("Prioridade atualizada"); } catch (error) { failure(error); } };
  const applyStatus = async (next: TicketStatus) => {
    try { await statusMutation.mutateAsync(next); setTerminalStatus(null); success("Status atualizado"); } catch (error) { failure(error); }
  };
  const saveStatus = () => {
    if (!status) return;
    if (status === "CLOSED" || status === "CANCELLED") { setTerminalStatus(status); return; }
    void applyStatus(status);
  };
  const saveTeam = async () => { if (!teamId || teamId === ticket.teamId) return; try { await teamMutation.mutateAsync(teamId); success("Equipe atualizada"); } catch (error) { failure(error); } };
  const saveUser = async () => { if (!userId || userId === ticket.assignedUserId) return; try { await userMutation.mutateAsync(userId); success("Responsável atualizado"); } catch (error) { failure(error); } };
  const confirmResolve = async (description: string) => { setResolveError(undefined); try { await resolveMutation.mutateAsync(description); setResolveOpen(false); success("Ticket resolvido"); } catch (error) { setResolveError(getErrorMessage(error)); } };

  if (ticket.status === "CLOSED" || ticket.status === "CANCELLED") return <Card><CardContent className="flex gap-3 p-5 text-sm text-slate-500 dark:text-slate-400"><ShieldAlert className="h-5 w-5 shrink-0 text-slate-400" /><p>Este ticket está {ticket.status === "CLOSED" ? "fechado" : "cancelado"} e não aceita novas alterações.</p></CardContent></Card>;

  return <Card><CardHeader><div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start"><div><CardTitle className="text-base">Ações do ticket</CardTitle><CardDescription className="mt-1">Altere as informações e o andamento deste ticket.</CardDescription></div>{isEditable && <EditTicketDialog ticket={ticket} isPending={updateMutation.isPending} error={editError} onSave={saveEdit} />}</div></CardHeader><CardContent className="space-y-5">
    {isEditable && <div className="grid gap-4 sm:grid-cols-2"><ActionField label="Prioridade"><div className="flex gap-2"><Select aria-label="Prioridade" value={priority} onChange={(event) => setPriority(event.target.value as TicketPriority)} disabled={priorityMutation.isPending}>{ticketPriorities.map((item) => <option key={item} value={item}>{priorityLabels[item]}</option>)}</Select><Button aria-label="Salvar prioridade" variant="outline" onClick={() => void savePriority()} disabled={priorityMutation.isPending || priority === ticket.priority}>{priorityMutation.isPending ? <Spinner /> : "Salvar"}</Button></div></ActionField>
    {canAssign && <ActionField label="Equipe"><div className="flex gap-2"><Select aria-label="Equipe" value={teamId} onChange={(event) => setTeamId(event.target.value)} disabled={teamMutation.isPending}><option value="">Selecione</option>{teams.map((team) => <option key={team.id} value={team.id}>{team.name}</option>)}</Select><Button aria-label="Salvar equipe" variant="outline" onClick={() => void saveTeam()} disabled={teamMutation.isPending || !teamId || teamId === ticket.teamId}>{teamMutation.isPending ? <Spinner /> : "Salvar"}</Button></div></ActionField>}
    {canAssign && ticket.teamId && <ActionField label="Responsável"><div className="flex gap-2"><Select aria-label="Responsável" value={userId} onChange={(event) => setUserId(event.target.value)} disabled={userMutation.isPending}><option value="">Selecione</option>{members.map((member) => <option key={member.userId} value={member.userId}>{member.userName}</option>)}</Select><Button aria-label="Salvar responsável" variant="outline" onClick={() => void saveUser()} disabled={userMutation.isPending || !userId || userId === ticket.assignedUserId}>{userMutation.isPending ? <Spinner /> : "Salvar"}</Button></div>{!members.length && <p className="mt-1.5 text-xs text-amber-700 dark:text-amber-300">A equipe não possui membros elegíveis.</p>}</ActionField>}</div>}
    <div className="grid gap-4 border-t pt-5 sm:grid-cols-[1fr_auto] sm:items-end"><ActionField label="Alterar status"><div className="flex gap-2"><Select aria-label="Alterar status" value={status} onChange={(event) => setStatus(event.target.value as TicketStatus)} disabled={!transitions.length || statusMutation.isPending}>{!transitions.length && <option value="">Sem transições disponíveis</option>}{transitions.map((item) => <option key={item} value={item}>{statusLabels[item]}</option>)}</Select><Button variant="outline" onClick={() => void saveStatus()} disabled={!status || statusMutation.isPending}>{statusMutation.isPending ? <Spinner /> : "Aplicar"}</Button></div></ActionField>{isEditable && <Button onClick={() => setResolveOpen(true)} className="bg-emerald-600 hover:bg-emerald-700"><CheckCircle2 className="h-4 w-4" /> Resolver ticket</Button>}</div>
    {terminalStatus && <ConfirmActionDialog open onOpenChange={(open) => { if (!open) setTerminalStatus(null); }} title={terminalStatus === "CLOSED" ? "Fechar o ticket?" : "Cancelar o ticket?"} description={`O status passa para ${statusLabels[terminalStatus]} e o ticket deixa de aceitar novas alterações.`} confirmLabel={terminalStatus === "CLOSED" ? "Fechar ticket" : "Cancelar ticket"} variant={terminalStatus === "CANCELLED" ? "destructive" : "default"} pending={statusMutation.isPending} onConfirm={() => void applyStatus(terminalStatus)} />}
    <ResolveTicketDialog open={resolveOpen} onOpenChange={setResolveOpen} isPending={resolveMutation.isPending} error={resolveError} onConfirm={confirmResolve} />
  </CardContent></Card>;
}

function ActionField({ label, children }: { label: string; children: ReactNode }) { return <div className="space-y-2"><Label>{label}</Label>{children}</div>; }
