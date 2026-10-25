import { pageInfo } from "@/components/layout/page-info";
import { useState } from "react";
import { Pencil, Plus, Trash2, Wrench } from "lucide-react";
import { Navigate } from "react-router-dom";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Select } from "@/components/ui/select";
import { useToast } from "@/components/ui/toast";
import { AdminPageHeader } from "@/features/admin/components/admin-page-header";
import { AdminPageState } from "@/features/admin/components/admin-page-state";
import { ConfirmActionDialog } from "@/features/admin/components/confirm-action-dialog";
import { ServiceFormDialog } from "@/features/admin/components/service-form-dialog";
import { useAdminServices, useCreateService, useDeleteService, useUpdateService, useUpdateServiceStatus } from "@/features/admin/hooks/use-admin-queries";
import { serviceStatusLabels } from "@/features/admin/lib/admin-utils";
import type { ServiceFormData } from "@/features/admin/schemas/admin-schemas";
import type { ServiceStatus } from "@/features/admin/types/admin";
import { useAuth } from "@/features/auth/auth-context";
import type { ManagedService } from "@/features/tickets/types/ticket";
import { getErrorMessage } from "@/lib/api-client";
import { cn } from "@/lib/utils";

const statusClass: Record<ServiceStatus, string> = { ACTIVE: "bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300", INACTIVE: "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300", MAINTENANCE: "bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300" };

function EditServiceDialog({ service, onClose }: { service: ManagedService; onClose: () => void }) { const mutation = useUpdateService(service.id); const { toast } = useToast(); return <ServiceFormDialog open onOpenChange={(open) => { if (!open) onClose(); }} trigger={<span />} initial={{ name: service.name, description: service.description || "" }} pending={mutation.isPending} error={mutation.error ? getErrorMessage(mutation.error) : undefined} onSave={async (data) => { try { await mutation.mutateAsync(data); toast({ title: "Serviço atualizado" }); return true; } catch { return false; } }} />; }

function ServiceRow({ service, onEdit, onDelete }: { service: ManagedService; onEdit: () => void; onDelete: () => void }) {
  const status = useUpdateServiceStatus(service.id); const { toast } = useToast();
  return <tr className="border-b last:border-0 hover:bg-teal-50/30 dark:hover:bg-teal-950/30"><td className="px-5 py-4"><div className="flex items-center gap-3"><span className="rounded-lg bg-teal-50 dark:bg-teal-950/40 p-2 text-teal-700 dark:text-teal-300"><Wrench className="h-4 w-4" /></span><div><p className="text-sm font-bold text-slate-800 dark:text-slate-200">{service.name}</p><p className="mt-0.5 max-w-md text-xs text-slate-400">{service.description || "Sem descrição"}</p></div></div></td><td className="px-4 py-4"><span className={cn("rounded-full px-2.5 py-1 text-xs font-bold", statusClass[service.status])}>{serviceStatusLabels[service.status]}</span></td><td className="px-4 py-4"><Select aria-label={`Status de ${service.name}`} className="h-9 min-w-40" value={service.status} disabled={status.isPending} onChange={(event) => void status.mutateAsync(event.target.value as ServiceStatus).then(() => toast({ title: "Status atualizado" })).catch(() => undefined)}>{(Object.keys(serviceStatusLabels) as ServiceStatus[]).map((value) => <option key={value} value={value}>{serviceStatusLabels[value]}</option>)}</Select>{status.error && <p className="mt-1 text-xs text-red-600 dark:text-red-400">{getErrorMessage(status.error)}</p>}</td><td className="px-5 py-4"><div className="flex justify-end gap-1"><Button variant="ghost" size="icon" aria-label={`Editar ${service.name}`} onClick={onEdit}><Pencil className="h-4 w-4" /></Button><Button variant="ghost" size="icon" className="text-red-500 dark:text-red-400" aria-label={`Excluir ${service.name}`} onClick={onDelete}><Trash2 className="h-4 w-4" /></Button></div></td></tr>;
}

export function ServicesPage() {
  const { hasAnyRole } = useAuth(); const allowed = hasAnyRole("ADMIN", "MANAGER"); const query = useAdminServices(allowed); const create = useCreateService(); const remove = useDeleteService(); const { toast } = useToast();
  const [createOpen, setCreateOpen] = useState(false); const [editing, setEditing] = useState<ManagedService | null>(null); const [deleting, setDeleting] = useState<ManagedService | null>(null);
  if (!allowed) return <Navigate to="/tickets" replace />;
  const save = async (data: ServiceFormData) => { try { await create.mutateAsync(data); toast({ title: "Serviço cadastrado" }); return true; } catch { return false; } };
  return <div className="mx-auto max-w-[1450px] space-y-6 animate-fade-up"><AdminPageHeader info={pageInfo.services} eyebrow="Administração" title="Serviços gerenciados" description="Cadastre serviços e defina se estão ativos, inativos ou em manutenção." actions={<ServiceFormDialog open={createOpen} onOpenChange={setCreateOpen} trigger={<Button><Plus className="h-4 w-4" /> Novo serviço</Button>} pending={create.isPending} error={create.error ? getErrorMessage(create.error) : undefined} onSave={save} />} /><AdminPageState loading={query.isPending} error={query.error} empty={!query.data?.length} emptyTitle="Nenhum serviço cadastrado" emptyDescription="Cadastre um serviço para utilizá-lo em tickets e políticas de SLA." loadingLabel="Carregando serviços" onRetry={() => void query.refetch()}><Card className="overflow-hidden"><div className="overflow-x-auto"><table className="w-full min-w-[760px] text-left"><thead><tr className="border-b bg-slate-50 dark:bg-slate-800 text-[10px] font-bold uppercase tracking-wider text-slate-400"><th className="px-5 py-3.5">Serviço</th><th className="px-4 py-3.5">Situação</th><th className="px-4 py-3.5">Alterar status</th><th className="px-5 py-3.5 text-right">Ações</th></tr></thead><tbody>{query.data?.map((service) => <ServiceRow key={service.id} service={service} onEdit={() => setEditing(service)} onDelete={() => setDeleting(service)} />)}</tbody></table></div></Card></AdminPageState>{editing && <EditServiceDialog service={editing} onClose={() => setEditing(null)} />}{deleting && <ConfirmActionDialog open onOpenChange={(open) => { if (!open) setDeleting(null); }} title="Excluir serviço?" description={`O serviço “${deleting.name}” será excluído se não houver tickets ou políticas que impeçam a ação.`} pending={remove.isPending} error={remove.error ? getErrorMessage(remove.error, "Não foi possível excluir. Verifique os vínculos existentes.") : undefined} onConfirm={() => void remove.mutateAsync(deleting.id).then(() => { toast({ title: "Serviço excluído" }); setDeleting(null); }).catch(() => undefined)} />}</div>;
}
