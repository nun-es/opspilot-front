import { pageInfo } from "@/components/layout/page-info";
import { PageInfoPopover } from "@/components/layout/page-info-popover";
import { useMemo, useState } from "react";
import { ArrowLeft, Mail, Trash2, UserRound, UsersRound } from "lucide-react";
import { Link, Navigate, useParams } from "react-router-dom";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useToast } from "@/components/ui/toast";
import { AdminPageState } from "@/features/admin/components/admin-page-state";
import { ConfirmActionDialog } from "@/features/admin/components/confirm-action-dialog";
import { TeamMemberPicker } from "@/features/admin/components/team-member-picker";
import { useAddTeamMember, useAdminTeam, useAdminTeamMembers, useAdminTeams, useOrganizationUsers, useRemoveTeamMember } from "@/features/admin/hooks/use-admin-queries";
import { useAuth } from "@/features/auth/auth-context";
import { useAllTeamMembers } from "@/features/tickets/hooks/use-ticket-queries";
import type { TeamMember } from "@/features/tickets/types/ticket";
import { getErrorMessage } from "@/lib/api-client";

export function TeamDetailPage() {
  const { teamId = "" } = useParams(); const { hasAnyRole } = useAuth(); const allowed = hasAnyRole("ADMIN", "MANAGER"); const isAdmin = hasAnyRole("ADMIN");
  const team = useAdminTeam(teamId, allowed); const members = useAdminTeamMembers(teamId, allowed); const teams = useAdminTeams(allowed); const users = useOrganizationUsers(allowed && isAdmin); const knownMembers = useAllTeamMembers(teams.data || [], allowed && !isAdmin);
  const add = useAddTeamMember(teamId); const remove = useRemoveTeamMember(teamId); const { toast } = useToast(); const [userId, setUserId] = useState(""); const [removing, setRemoving] = useState<TeamMember | null>(null);
  const candidates = useMemo(() => {
    const current = new Set((members.data || []).map((member) => member.userId));
    if (isAdmin) return (users.data || []).filter((user) => !current.has(user.id)).map((user) => ({ id: user.id, name: user.name, email: user.email }));
    return (knownMembers.data || []).filter((user) => !current.has(user.userId)).map((user) => ({ id: user.userId, name: user.userName, email: user.userEmail }));
  }, [isAdmin, knownMembers.data, members.data, users.data]);
  const candidatesLoading = members.isPending || (isAdmin ? users.isPending : teams.isPending || (Boolean(teams.data?.length) && knownMembers.isPending));
  const candidatesError = isAdmin ? users.error : teams.error || knownMembers.error;
  if (!allowed) return <Navigate to="/tickets" replace />;
  return <div className="mx-auto max-w-5xl space-y-6 animate-fade-up"><Link to="/teams" className="inline-flex items-center gap-2 text-sm font-semibold text-slate-500 dark:text-slate-400 hover:text-teal-700 dark:hover:text-teal-400"><ArrowLeft className="h-4 w-4" /> Voltar para equipes</Link><AdminPageState loading={team.isPending} error={team.error} empty={!team.data} emptyTitle="Equipe não encontrada" emptyDescription="Verifique se a equipe ainda existe." loadingLabel="Carregando equipe" onRetry={() => void team.refetch()}>{team.data && <Card className="overflow-hidden"><div className="bg-[hsl(var(--feature-card))] p-6 text-white"><div className="flex items-center gap-3"><span className="rounded-xl bg-white/10 p-3"><UsersRound className="h-5 w-5" /></span><div><div className="flex items-center gap-1"><h2 className="min-w-0 break-words text-xl font-extrabold">{team.data.name}</h2><PageInfoPopover {...pageInfo.teamDetail} className="text-teal-100 hover:bg-white/10 hover:text-white" /></div><p className="mt-1 text-sm text-teal-100">{team.data.description || "Sem descrição cadastrada."}</p></div></div></div></Card>}</AdminPageState><Card><div className="border-b p-5"><h3 className="text-lg font-extrabold text-slate-900 dark:text-slate-100">Membros da equipe</h3><p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Inclua usuários disponíveis ou remova vínculos existentes.</p><TeamMemberPicker
  candidates={candidates}
  selectedId={userId}
  onSelect={setUserId}
  loading={candidatesLoading}
  pending={add.isPending}
  onAdd={() => void add.mutateAsync(userId).then(() => { toast({ title: "Membro adicionado" }); setUserId(""); }).catch(() => undefined)}
/>
{!isAdmin && <p className="mt-2 text-xs text-slate-400">Como gestor, o seletor mostra usuários já visíveis nas equipes existentes. Apenas administradores podem consultar a lista completa da organização.</p>}{candidatesError && <p role="alert" className="mt-3 text-sm text-red-600 dark:text-red-400">{getErrorMessage(candidatesError)}</p>}{add.error && <p role="alert" className="mt-3 text-sm text-red-600 dark:text-red-400">{getErrorMessage(add.error)}</p>}</div><AdminPageState loading={members.isPending} error={members.error} empty={!members.data?.length} emptyTitle="Equipe sem membros" emptyDescription="Adicione o primeiro membro usando o seletor acima." loadingLabel="Carregando membros" onRetry={() => void members.refetch()}><div className="divide-y">{members.data?.map((member) => <div key={member.id} className="flex items-center gap-3 p-4 sm:px-5"><span className="rounded-full bg-slate-100 dark:bg-slate-800 p-2 text-slate-500 dark:text-slate-400"><UserRound className="h-4 w-4" /></span><div className="min-w-0 flex-1"><p className="truncate text-sm font-bold text-slate-800 dark:text-slate-200">{member.userName}</p><p className="mt-0.5 flex items-center gap-1 truncate text-xs text-slate-400"><Mail className="h-3 w-3" /> {member.userEmail}</p></div><Button variant="ghost" size="icon" className="text-red-500 dark:text-red-400" aria-label={`Remover ${member.userName}`} onClick={() => setRemoving(member)}><Trash2 className="h-4 w-4" /></Button></div>)}</div></AdminPageState></Card>{removing && <ConfirmActionDialog open onOpenChange={(open) => { if (!open) setRemoving(null); }} title="Remover membro?" description={`${removing.userName} deixará de fazer parte desta equipe.`} confirmLabel="Remover membro" pending={remove.isPending} error={remove.error ? getErrorMessage(remove.error) : undefined} onConfirm={() => void remove.mutateAsync(removing.userId).then(() => { toast({ title: "Membro removido" }); setRemoving(null); }).catch(() => undefined)} />}</div>;
}
