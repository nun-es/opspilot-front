import { useEffect, type ReactNode } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";

import { Button } from "@/components/ui/button";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Spinner } from "@/components/ui/spinner";
import { Textarea } from "@/components/ui/textarea";
import { serviceSchema, type ServiceFormData } from "@/features/admin/schemas/admin-schemas";

interface ServiceFormDialogProps { open: boolean; onOpenChange: (open: boolean) => void; trigger: ReactNode; initial?: ServiceFormData; pending: boolean; error?: string; onSave: (data: ServiceFormData) => Promise<boolean> }

export function ServiceFormDialog({ open, onOpenChange, trigger, initial, pending, error, onSave }: ServiceFormDialogProps) {
  const form = useForm<ServiceFormData>({ resolver: zodResolver(serviceSchema), defaultValues: initial || { name: "", description: "" } });
  useEffect(() => { if (open) form.reset(initial || { name: "", description: "" }); }, [form, initial, open]);
  const submit = async (data: ServiceFormData) => { if (await onSave({ name: data.name.trim(), description: data.description?.trim() || undefined })) onOpenChange(false); };
  return <Dialog open={open} onOpenChange={onOpenChange}><DialogTrigger asChild>{trigger}</DialogTrigger><DialogContent><DialogHeader><DialogTitle>{initial ? "Editar serviço" : "Cadastrar serviço"}</DialogTitle><DialogDescription>Defina o serviço gerenciado que poderá ser associado aos tickets.</DialogDescription></DialogHeader><form onSubmit={form.handleSubmit(submit)} className="space-y-4"><div className="space-y-2"><Label htmlFor="service-name">Nome</Label><Input id="service-name" maxLength={150} {...form.register("name")} />{form.formState.errors.name && <p role="alert" className="text-xs text-red-600 dark:text-red-400">{form.formState.errors.name.message}</p>}</div><div className="space-y-2"><Label htmlFor="service-description">Descrição</Label><Textarea id="service-description" maxLength={500} {...form.register("description")} />{form.formState.errors.description && <p role="alert" className="text-xs text-red-600 dark:text-red-400">{form.formState.errors.description.message}</p>}</div>{error && <p role="alert" className="rounded-lg border border-red-200 dark:border-red-800/60 bg-red-50 dark:bg-red-950/40 p-3 text-sm text-red-700 dark:text-red-300">{error}</p>}<DialogFooter><DialogClose asChild><Button type="button" variant="outline" disabled={pending}>Cancelar</Button></DialogClose><Button type="submit" disabled={pending}>{pending && <Spinner />} {initial ? "Salvar alterações" : "Cadastrar serviço"}</Button></DialogFooter></form></DialogContent></Dialog>;
}
