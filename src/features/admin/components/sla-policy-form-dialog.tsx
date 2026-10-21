import { useEffect, type ReactNode } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";

import { Button } from "@/components/ui/button";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Spinner } from "@/components/ui/spinner";
import { slaPolicySchema, type SlaPolicyFormData } from "@/features/admin/schemas/admin-schemas";
import { priorityLabels } from "@/features/tickets/lib/ticket-utils";
import { ticketPriorities, type ManagedService } from "@/features/tickets/types/ticket";

interface SlaPolicyFormDialogProps { open: boolean; onOpenChange: (open: boolean) => void; trigger: ReactNode; services: ManagedService[]; initial?: SlaPolicyFormData; pending: boolean; error?: string; onSave: (data: SlaPolicyFormData) => Promise<boolean> }

const createDefaults: SlaPolicyFormData = { managedServiceId: "", name: "", priority: "MEDIUM", firstResponseMinutes: 30, resolutionMinutes: 240 };

export function SlaPolicyFormDialog({ open, onOpenChange, trigger, services, initial, pending, error, onSave }: SlaPolicyFormDialogProps) {
  const form = useForm<SlaPolicyFormData>({ resolver: zodResolver(slaPolicySchema), defaultValues: initial || createDefaults });
  useEffect(() => { if (open) form.reset(initial || createDefaults); }, [form, initial, open]);
  const submit = async (data: SlaPolicyFormData) => { if (await onSave({ ...data, name: data.name.trim() })) onOpenChange(false); };
  return <Dialog open={open} onOpenChange={onOpenChange}><DialogTrigger asChild>{trigger}</DialogTrigger><DialogContent><DialogHeader><DialogTitle>{initial ? "Editar política de SLA" : "Criar política de SLA"}</DialogTitle><DialogDescription>Os prazos são enviados em minutos. Alterações não recalculam automaticamente os prazos já gravados em tickets existentes.</DialogDescription></DialogHeader><form onSubmit={form.handleSubmit(submit)} className="space-y-4" noValidate><div className="space-y-2"><Label htmlFor="policy-service">Serviço</Label>{initial ? <><Select id="policy-service" value={initial.managedServiceId} disabled><option value={initial.managedServiceId}>{services.find((service) => service.id === initial.managedServiceId)?.name || "Serviço atual"}</option></Select><input type="hidden" {...form.register("managedServiceId")} /></> : <Select id="policy-service" {...form.register("managedServiceId")}><option value="">Selecione um serviço</option>{services.map((service) => <option key={service.id} value={service.id}>{service.name}</option>)}</Select>}{form.formState.errors.managedServiceId && <p role="alert" className="text-xs text-red-600 dark:text-red-400">{form.formState.errors.managedServiceId.message}</p>}</div><div className="space-y-2"><Label htmlFor="policy-name">Nome</Label><Input id="policy-name" maxLength={100} {...form.register("name")} />{form.formState.errors.name && <p role="alert" className="text-xs text-red-600 dark:text-red-400">{form.formState.errors.name.message}</p>}</div><div className="space-y-2"><Label htmlFor="policy-priority">Prioridade</Label><Select id="policy-priority" {...form.register("priority")}>{ticketPriorities.map((priority) => <option key={priority} value={priority}>{priorityLabels[priority]}</option>)}</Select></div><div className="grid gap-4 sm:grid-cols-2"><div className="space-y-2"><Label htmlFor="first-response-minutes">Primeira resposta (min)</Label><Input id="first-response-minutes" type="number" min={1} {...form.register("firstResponseMinutes")} />{form.formState.errors.firstResponseMinutes && <p role="alert" className="text-xs text-red-600 dark:text-red-400">{form.formState.errors.firstResponseMinutes.message}</p>}</div><div className="space-y-2"><Label htmlFor="resolution-minutes">Resolução (min)</Label><Input id="resolution-minutes" type="number" min={1} {...form.register("resolutionMinutes")} />{form.formState.errors.resolutionMinutes && <p role="alert" className="text-xs text-red-600 dark:text-red-400">{form.formState.errors.resolutionMinutes.message}</p>}</div></div>{error && <p role="alert" className="rounded-lg border border-red-200 dark:border-red-800/60 bg-red-50 dark:bg-red-950/40 p-3 text-sm text-red-700 dark:text-red-300">{error}</p>}<DialogFooter><DialogClose asChild><Button type="button" variant="outline" disabled={pending}>Cancelar</Button></DialogClose><Button type="submit" disabled={pending}>{pending && <Spinner />} {initial ? "Salvar alterações" : "Criar política"}</Button></DialogFooter></form></DialogContent></Dialog>;
}
