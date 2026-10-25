import { pageInfo } from "@/components/layout/page-info";
import { useState } from "react";
import { Eye, Pencil, Plus, Trash2, UsersRound } from "lucide-react";
import { Link, Navigate } from "react-router-dom";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { AdminPageHeader } from "@/features/admin/components/admin-page-header";
import { AdminPageState } from "@/features/admin/components/admin-page-state";
import { ConfirmActionDialog } from "@/features/admin/components/confirm-action-dialog";
import { TeamFormDialog } from "@/features/admin/components/team-form-dialog";
import { useCreateTeam, useDeleteTeam, useAdminTeamMembers, useAdminTeams, useUpdateTeam } from "@/features/admin/hooks/use-admin-queries";
import type { TeamFormData } from "@/features/admin/schemas/admin-schemas";
import { useAuth } from "@/features/auth/auth-context";
import type { Team } from "@/features/tickets/types/ticket";
import { getErrorMessage } from "@/lib/api-client";
import { useToast } from "@/components/ui/toast";

function TeamCard({ team, onEdit, onDelete }: { team: Team; onEdit: () => void; onDelete: () => void }) {
  const members = useAdminTeamMembers(team.id);
  return <Card className="group p-5"><div className="flex items-start justify-between gap-3"><span className="rounded-xl bg-teal-50 dark:bg-teal-950/40 p-2.5 text-teal-700 dark:text-teal-300"><UsersRound className="h-5 w-5" /></span><div className="flex gap-1"><Button asChild variant="ghost" size="icon"><Link to={`/teams/${team.id}`} aria-label={`Consultar ${team.name}`}><Eye className="h-4 w-4" /></Link></Button><Button variant="ghost" size="icon" aria-label={`Editar ${team.name}`} onClick={onEdit}><Pencil className="h-4 w-4" /></Button><Button variant="ghost" size="icon" className="text-red-500 dark:text-red-400" aria-label={`Excluir ${team.name}`} onClick={onDelete}><Trash2 className="h-4 w-4" /></Button></div></div><h3 className="mt-4 text-base font-extrabold text-slate-900 dark:text-slate-100">{team.name}</h3><p className="mt-1 min-h-10 text-sm leading-5 text-slate-500 dark:text-slate-400">{team.description || "Sem descrição cadastrada."}</p><div className="mt-4 border-t pt-3 text-xs font-semibold text-slate-400">{members.isPending ? "Carregando membros…" : members.isError ? "Membros indisponíveis" : `${members.data?.length || 0} membro(s)`}</div></Card>;
}

export function TeamsPage() {
  const { hasAnyRole } = useAuth(); const allowed = hasAnyRole("ADMIN", "MANAGER");
  const teams = useAdminTeams(allowed); const create = useCreateTeam(); const remove = useDeleteTeam(); const { toast } = useToast();
  const [createOpen, setCreateOpen] = useState(false); const [editing, setEditing] = useState<Team | null>(null); const [deleting, setDeleting] = useState<Team | null>(null);
  if (!allowed) return <Navigate to="/tickets" replace />;
  const createTeam = async (data: TeamFormData) => { try { await create.mutateAsync(data); toast({ title: "Equipe criada", description: "A equipe já está disponível para atribuições." }); return true; } catch { return false; } };
  return <div className="mx-auto max-w-[1450px] space-y-6 animate-fade-up"><AdminPageHeader info={pageInfo.teams} eyebrow="Administração" title="Equipes" description="Organize os responsáveis pelos serviços e atendimentos da operação." actions={<TeamFormDialog open={createOpen} onOpenChange={setCreateOpen} trigger={<Button><Plus className="h-4 w-4" /> Nova equipe</Button>} pending={create.isPending} error={create.error ? getErrorMessage(create.error) : undefined} onSave={createTeam} />} /><AdminPageState loading={teams.isPending} error={teams.error} empty={!teams.data?.length} emptyTitle="Nenhuma equipe cadastrada" emptyDescription="Crie a primeira equipe para organizar os atendimentos." loadingLabel="Carregando equipes" onRetry={() => void teams.refetch()}><div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{teams.data?.map((team) => <TeamCard key={team.id} team={team} onEdit={() => setEditing(team)} onDelete={() => setDeleting(team)} />)}</div></AdminPageState>{editing && <EditTeamMutationDialog team={editing} onClose={() => setEditing(null)} />}{deleting && <ConfirmActionDialog open onOpenChange={(open) => { if (!open) setDeleting(null); }} title="Excluir equipe?" description={`A equipe “${deleting.name}” será excluída se não houver vínculos que impeçam a ação.`} pending={remove.isPending} error={remove.error ? getErrorMessage(remove.error) : undefined} onConfirm={() => void remove.mutateAsync(deleting.id).then(() => { toast({ title: "Equipe excluída" }); setDeleting(null); }).catch(() => undefined)} />}</div>;
}

function EditTeamMutationDialog({ team, onClose }: { team: Team; onClose: () => void }) {
  const mutation = useUpdateTeam(team.id); const { toast } = useToast();
  return <TeamFormDialog open onOpenChange={(open) => { if (!open) onClose(); }} trigger={<span />} initial={{ name: team.name, description: team.description || "" }} pending={mutation.isPending} error={mutation.error ? getErrorMessage(mutation.error) : undefined} onSave={async (data) => { try { await mutation.mutateAsync(data); toast({ title: "Equipe atualizada" }); return true; } catch { return false; } }} />;
}

