import { pageInfo } from "@/components/layout/page-info";
import { useMemo, useState } from "react";
import { ChevronLeft, ChevronRight, Mail, Search, UserPlus, UserRound } from "lucide-react";
import { Navigate } from "react-router-dom";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useToast } from "@/components/ui/toast";
import { AdminPageHeader } from "@/features/admin/components/admin-page-header";
import { AdminPageState } from "@/features/admin/components/admin-page-state";
import { InviteUserDialog } from "@/features/admin/components/invite-user-dialog";
import { useInviteUser, useOrganizationUsers } from "@/features/admin/hooks/use-admin-queries";
import { userStatusLabels } from "@/features/admin/lib/admin-utils";
import type { InviteUserFormData } from "@/features/admin/schemas/admin-schemas";
import { useAuth } from "@/features/auth/auth-context";
import { formatDate } from "@/features/tickets/lib/ticket-utils";
import { getErrorMessage } from "@/lib/api-client";

const PAGE_SIZE = 10;
const statusClass = {
  ACTIVE: "bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300",
  INACTIVE: "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300",
  BLOCKED: "bg-red-50 dark:bg-red-950/40 text-red-700 dark:text-red-300",
  INVITED: "bg-teal-50 dark:bg-teal-950/40 text-teal-700 dark:text-teal-300",
} as const;

function searchableText(value: string) {
  return value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLocaleLowerCase("pt-BR");
}

export function UsersPage() {
  const { hasAnyRole } = useAuth();
  const allowed = hasAnyRole("ADMIN");
  const users = useOrganizationUsers(allowed);
  const invite = useInviteUser();
  const { toast } = useToast();
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(0);
  const allUsers = useMemo(() => users.data || [], [users.data]);
  const showSearch = allUsers.length > PAGE_SIZE;
  const filteredUsers = useMemo(() => {
    const query = searchableText(search.trim());
    return query
      ? allUsers.filter((user) => searchableText(`${user.name} ${user.email}`).includes(query))
      : allUsers;
  }, [allUsers, search]);
  const totalPages = Math.ceil(filteredUsers.length / PAGE_SIZE);
  const currentPage = Math.min(page, Math.max(totalPages - 1, 0));
  const visibleUsers = showSearch ? filteredUsers.slice(currentPage * PAGE_SIZE, (currentPage + 1) * PAGE_SIZE) : filteredUsers;

  if (!allowed) return <Navigate to="/tickets" replace />;

  const submit = async (data: InviteUserFormData) => {
    try {
      await invite.mutateAsync(data);
      toast({ title: "Convite registrado", description: "O envio foi encaminhado para processamento. Isso não confirma a entrega do e-mail." });
      return true;
    } catch {
      return false;
    }
  };

  return (
    <div className="mx-auto max-w-[1200px] space-y-6 animate-fade-up">
      <AdminPageHeader info={pageInfo.users}
        eyebrow="Administração"
        title="Usuários"
        description="Consulte os usuários da organização e envie novos convites de acesso."
        actions={
          <InviteUserDialog
            open={open}
            onOpenChange={setOpen}
            trigger={<Button><UserPlus className="h-4 w-4" /> Convidar usuário</Button>}
            pending={invite.isPending}
            error={invite.error ? getErrorMessage(invite.error) : undefined}
            onInvite={submit}
          />
        }
      />
      <AdminPageState
        loading={users.isPending}
        error={users.error}
        empty={!allUsers.length}
        emptyTitle="Nenhum usuário encontrado"
        emptyDescription="Convide o primeiro usuário para a organização."
        loadingLabel="Carregando usuários"
        onRetry={() => void users.refetch()}
      >
        <div className="space-y-3">
          {showSearch && (
            <div className="relative max-w-md">
              <Search aria-hidden="true" className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                aria-label="Buscar usuários"
                placeholder="Buscar por nome ou e-mail"
                autoComplete="off"
                value={search}
                onChange={(event) => { setSearch(event.target.value); setPage(0); }}
                className="pl-10"
              />
            </div>
          )}
          {filteredUsers.length ? (
            <Card className="overflow-hidden">
              <div className="divide-y">
                {visibleUsers.map((user) => (
                  <div key={user.id} className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:px-5">
                    <span className="rounded-full bg-slate-100 p-2.5 text-slate-500 dark:bg-slate-800 dark:text-slate-400"><UserRound className="h-4 w-4" /></span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-bold text-slate-800 dark:text-slate-200">{user.name}</p>
                      <p className="mt-1 flex items-center gap-1 truncate text-xs text-slate-400"><Mail className="h-3 w-3" /> {user.email}</p>
                    </div>
                    <div className="flex items-center justify-between gap-4 sm:justify-end">
                      <span className={`rounded-full px-2.5 py-1 text-xs font-bold ${statusClass[user.status]}`}>{userStatusLabels[user.status]}</span>
                      <span className="text-xs text-slate-400">Desde {formatDate(user.createdAt, { dateStyle: "medium" })}</span>
                    </div>
                  </div>
                ))}
              </div>
              {showSearch && (
                <div className="flex flex-col gap-3 border-t px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-5">
                  <p className="text-xs text-muted-foreground">
                    {filteredUsers.length} usuário{filteredUsers.length === 1 ? "" : "s"} · página {currentPage + 1} de {totalPages}
                  </p>
                  {totalPages > 1 && (
                    <div className="flex gap-2">
                      <Button variant="outline" size="sm" disabled={currentPage === 0} onClick={() => setPage(currentPage - 1)}><ChevronLeft className="h-4 w-4" /> Anterior</Button>
                      <Button variant="outline" size="sm" disabled={currentPage >= totalPages - 1} onClick={() => setPage(currentPage + 1)}>Próxima <ChevronRight className="h-4 w-4" /></Button>
                    </div>
                  )}
                </div>
              )}
            </Card>
          ) : (
            <Card className="px-6 py-12 text-center">
              <p className="text-sm font-semibold text-foreground">Nenhum usuário corresponde à busca.</p>
              <p className="mt-1 text-xs text-muted-foreground">Tente outro nome ou e-mail.</p>
            </Card>
          )}
        </div>
      </AdminPageState>
    </div>
  );
}
