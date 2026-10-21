import { useEffect } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { CheckCircle2 } from "lucide-react";
import { useForm } from "react-hook-form";

import { Button } from "@/components/ui/button";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Spinner } from "@/components/ui/spinner";
import { Textarea } from "@/components/ui/textarea";
import { resolveTicketSchema, type ResolveTicketFormData } from "@/features/tickets/schemas/ticket-schemas";

interface ResolveTicketDialogProps { open: boolean; onOpenChange: (open: boolean) => void; isPending: boolean; error?: string; onConfirm: (description: string) => Promise<void> }

export function ResolveTicketDialog({ open, onOpenChange, isPending, error, onConfirm }: ResolveTicketDialogProps) {
  const { register, handleSubmit, reset, formState: { errors } } = useForm<ResolveTicketFormData>({ resolver: zodResolver(resolveTicketSchema), defaultValues: { resolutionDescription: "" } });
  useEffect(() => { if (!open) reset(); }, [open, reset]);
  const submit = async (data: ResolveTicketFormData) => { await onConfirm(data.resolutionDescription.trim()); };
  return <Dialog open={open} onOpenChange={onOpenChange}><DialogContent><DialogHeader><DialogTitle>Resolver ticket</DialogTitle><DialogDescription>Registre a solução aplicada. Esta ação concluirá a obrigação de resolução do SLA.</DialogDescription></DialogHeader><form onSubmit={handleSubmit(submit)}><div className="space-y-2"><Label htmlFor="resolutionDescription">Descrição da solução</Label><Textarea id="resolutionDescription" className="min-h-32" placeholder="Explique o que foi feito para solucionar o ticket…" aria-invalid={Boolean(errors.resolutionDescription)} {...register("resolutionDescription")} />{errors.resolutionDescription && <p role="alert" className="text-xs font-medium text-red-600 dark:text-red-400">{errors.resolutionDescription.message}</p>}</div>{error && <div role="alert" className="mt-4 rounded-lg border border-red-200 dark:border-red-800/60 bg-red-50 dark:bg-red-950/40 p-3 text-sm text-red-700 dark:text-red-300">{error}</div>}<DialogFooter><DialogClose asChild><Button type="button" variant="outline" disabled={isPending}>Cancelar</Button></DialogClose><Button type="submit" disabled={isPending}>{isPending ? <Spinner /> : <CheckCircle2 className="h-4 w-4" />} Confirmar resolução</Button></DialogFooter></form></DialogContent></Dialog>;
}
