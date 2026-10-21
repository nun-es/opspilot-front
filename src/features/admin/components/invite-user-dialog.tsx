import { useEffect, type ReactNode } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";

import { Button } from "@/components/ui/button";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Spinner } from "@/components/ui/spinner";
import { inviteRoleLabels } from "@/features/admin/lib/admin-utils";
import { inviteUserSchema, type InviteUserFormData } from "@/features/admin/schemas/admin-schemas";
import { roles } from "@/types/auth";

interface InviteUserDialogProps { open: boolean; onOpenChange: (open: boolean) => void; trigger: ReactNode; pending: boolean; error?: string; onInvite: (data: InviteUserFormData) => Promise<boolean> }

export function InviteUserDialog({ open, onOpenChange, trigger, pending, error, onInvite }: InviteUserDialogProps) {
  const form = useForm<InviteUserFormData>({ resolver: zodResolver(inviteUserSchema), defaultValues: { name: "", email: "", roleName: "AGENT" } });
  useEffect(() => { if (!open) form.reset(); }, [form, open]);
  const submit = async (data: InviteUserFormData) => { if (await onInvite({ ...data, name: data.name.trim(), email: data.email.trim().toLowerCase() })) onOpenChange(false); };
  return <Dialog open={open} onOpenChange={onOpenChange}><DialogTrigger asChild>{trigger}</DialogTrigger><DialogContent><DialogHeader><DialogTitle>Convidar usuário</DialogTitle><DialogDescription>O convite será encaminhado pelo fluxo de mensageria. O sucesso confirma o registro, não a entrega na caixa de entrada.</DialogDescription></DialogHeader><form onSubmit={form.handleSubmit(submit)} className="space-y-4" noValidate><div className="space-y-2"><Label htmlFor="invite-name">Nome</Label><Input id="invite-name" autoComplete="name" {...form.register("name")} />{form.formState.errors.name && <p role="alert" className="text-xs text-red-600 dark:text-red-400">{form.formState.errors.name.message}</p>}</div><div className="space-y-2"><Label htmlFor="invite-email">E-mail</Label><Input id="invite-email" type="email" autoComplete="email" {...form.register("email")} />{form.formState.errors.email && <p role="alert" className="text-xs text-red-600 dark:text-red-400">{form.formState.errors.email.message}</p>}</div><div className="space-y-2"><Label htmlFor="invite-role">Papel</Label><Select id="invite-role" {...form.register("roleName")}>{roles.map((role) => <option key={role} value={role}>{inviteRoleLabels[role]}</option>)}</Select></div>{error && <p role="alert" className="rounded-lg border border-red-200 dark:border-red-800/60 bg-red-50 dark:bg-red-950/40 p-3 text-sm text-red-700 dark:text-red-300">{error}</p>}<DialogFooter><DialogClose asChild><Button type="button" variant="outline" disabled={pending}>Cancelar</Button></DialogClose><Button type="submit" disabled={pending}>{pending && <Spinner />} Enviar convite</Button></DialogFooter></form></DialogContent></Dialog>;
}
