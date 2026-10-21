import { useEffect, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { Pencil } from "lucide-react";
import { useForm } from "react-hook-form";

import { Button } from "@/components/ui/button";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Spinner } from "@/components/ui/spinner";
import { Textarea } from "@/components/ui/textarea";
import { typeLabels } from "@/features/tickets/lib/ticket-utils";
import { updateTicketSchema, type UpdateTicketFormData } from "@/features/tickets/schemas/ticket-schemas";
import { ticketTypes, type Ticket } from "@/features/tickets/types/ticket";

interface EditTicketDialogProps { ticket: Ticket; isPending: boolean; error?: string; onSave: (data: UpdateTicketFormData) => Promise<boolean> }

export function EditTicketDialog({ ticket, isPending, error, onSave }: EditTicketDialogProps) {
  const [open, setOpen] = useState(false);
  const { register, handleSubmit, reset, formState: { errors } } = useForm<UpdateTicketFormData>({ resolver: zodResolver(updateTicketSchema), defaultValues: { title: ticket.title, description: ticket.description, type: ticket.type } });
  useEffect(() => { reset({ title: ticket.title, description: ticket.description, type: ticket.type }); }, [reset, ticket]);
  const submit = async (data: UpdateTicketFormData) => { if (await onSave({ ...data, title: data.title.trim(), description: data.description.trim() })) setOpen(false); };
  return <Dialog open={open} onOpenChange={setOpen}><DialogTrigger asChild><Button variant="outline" size="sm"><Pencil className="h-3.5 w-3.5" /> Editar informações</Button></DialogTrigger><DialogContent><DialogHeader><DialogTitle>Editar ticket</DialogTitle><DialogDescription>Você pode alterar o título, a descrição e o tipo deste ticket.</DialogDescription></DialogHeader><form onSubmit={handleSubmit(submit)} className="space-y-4"><div className="space-y-2"><Label htmlFor="edit-title">Título</Label><Input id="edit-title" maxLength={200} {...register("title")} />{errors.title && <p role="alert" className="text-xs text-red-600 dark:text-red-400">{errors.title.message}</p>}</div><div className="space-y-2"><Label htmlFor="edit-description">Descrição</Label><Textarea id="edit-description" className="min-h-32" {...register("description")} />{errors.description && <p role="alert" className="text-xs text-red-600 dark:text-red-400">{errors.description.message}</p>}</div><div className="space-y-2"><Label htmlFor="edit-type">Tipo</Label><Select id="edit-type" {...register("type")}>{ticketTypes.map((type) => <option key={type} value={type}>{typeLabels[type]}</option>)}</Select></div>{error && <div role="alert" className="rounded-lg border border-red-200 dark:border-red-800/60 bg-red-50 dark:bg-red-950/40 p-3 text-sm text-red-700 dark:text-red-300">{error}</div>}<DialogFooter><DialogClose asChild><Button type="button" variant="outline" disabled={isPending}>Cancelar</Button></DialogClose><Button type="submit" disabled={isPending}>{isPending && <Spinner />} Salvar alterações</Button></DialogFooter></form></DialogContent></Dialog>;
}
