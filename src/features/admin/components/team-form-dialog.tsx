import { useEffect, type ReactNode } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";

import { Button } from "@/components/ui/button";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Spinner } from "@/components/ui/spinner";
import { Textarea } from "@/components/ui/textarea";
import { teamSchema, type TeamFormData } from "@/features/admin/schemas/admin-schemas";

interface TeamFormDialogProps { open: boolean; onOpenChange: (open: boolean) => void; trigger: ReactNode; initial?: TeamFormData; pending: boolean; error?: string; onSave: (data: TeamFormData) => Promise<boolean> }

export function TeamFormDialog({ open, onOpenChange, trigger, initial, pending, error, onSave }: TeamFormDialogProps) {
  const form = useForm<TeamFormData>({ resolver: zodResolver(teamSchema), defaultValues: initial || { name: "", description: "" } });
  useEffect(() => { if (open) form.reset(initial || { name: "", description: "" }); }, [form, initial, open]);
  const submit = async (data: TeamFormData) => { if (await onSave({ name: data.name.trim(), description: data.description?.trim() || undefined })) onOpenChange(false); };
  return <Dialog open={open} onOpenChange={onOpenChange}><DialogTrigger asChild>{trigger}</DialogTrigger><DialogContent><DialogHeader><DialogTitle>{initial ? "Editar equipe" : "Criar equipe"}</DialogTitle><DialogDescription>Organize os agentes responsáveis pelos atendimentos da organização.</DialogDescription></DialogHeader><form onSubmit={form.handleSubmit(submit)} className="space-y-4"><div className="space-y-2"><Label htmlFor="team-name">Nome</Label><Input id="team-name" maxLength={100} {...form.register("name")} />{form.formState.errors.name && <p role="alert" className="text-xs text-red-600 dark:text-red-400">{form.formState.errors.name.message}</p>}</div><div className="space-y-2"><Label htmlFor="team-description">Descrição</Label><Textarea id="team-description" maxLength={500} {...form.register("description")} />{form.formState.errors.description && <p role="alert" className="text-xs text-red-600 dark:text-red-400">{form.formState.errors.description.message}</p>}</div>{error && <p role="alert" className="rounded-lg border border-red-200 dark:border-red-800/60 bg-red-50 dark:bg-red-950/40 p-3 text-sm text-red-700 dark:text-red-300">{error}</p>}<DialogFooter><DialogClose asChild><Button type="button" variant="outline" disabled={pending}>Cancelar</Button></DialogClose><Button type="submit" disabled={pending}>{pending && <Spinner />} {initial ? "Salvar alterações" : "Criar equipe"}</Button></DialogFooter></form></DialogContent></Dialog>;
}
