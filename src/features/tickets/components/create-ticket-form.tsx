import { zodResolver } from "@hookform/resolvers/zod";
import { AlertTriangle, ArrowRight } from "lucide-react";
import { Controller, useForm } from "react-hook-form";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { SearchableCombobox } from "@/components/ui/searchable-combobox";
import { Spinner } from "@/components/ui/spinner";
import { Textarea } from "@/components/ui/textarea";
import { priorityLabels, typeLabels } from "@/features/tickets/lib/ticket-utils";
import { createTicketSchema, type CreateTicketFormData } from "@/features/tickets/schemas/ticket-schemas";
import { ticketPriorities, ticketTypes, type ManagedService, type Team } from "@/features/tickets/types/ticket";

interface CreateTicketFormProps {
  services: ManagedService[];
  teams?: Team[];
  canSelectTeam: boolean;
  isSubmitting: boolean;
  submitError?: string;
  onSubmit: (data: CreateTicketFormData) => Promise<void>;
  onCancel: () => void;
}

export function CreateTicketForm({ services, teams = [], canSelectTeam, isSubmitting, submitError, onSubmit, onCancel }: CreateTicketFormProps) {
  const activeServices = services.filter((service) => service.status === "ACTIVE").sort((first, second) => first.name.localeCompare(second.name, "pt-BR"));
  const sortedTeams = [...teams].sort((first, second) => first.name.localeCompare(second.name, "pt-BR"));
  const { register, control, handleSubmit, formState: { errors } } = useForm<CreateTicketFormData>({ resolver: zodResolver(createTicketSchema), defaultValues: { title: "", description: "", priority: "MEDIUM", type: "INCIDENT", managedServiceId: "", teamId: "" } });

  return <form onSubmit={handleSubmit(onSubmit)} className="space-y-6" noValidate>
    <div className="space-y-2"><Label htmlFor="title">Título</Label><Input id="title" placeholder="Resumo claro do problema ou solicitação" maxLength={200} aria-invalid={Boolean(errors.title)} {...register("title")} />{errors.title && <p role="alert" className="text-xs font-medium text-red-600 dark:text-red-400">{errors.title.message}</p>}</div>
    <div className="space-y-2"><Label htmlFor="description">Descrição</Label><Textarea id="description" placeholder="Descreva o contexto, impacto e comportamento observado…" className="min-h-36" aria-invalid={Boolean(errors.description)} {...register("description")} />{errors.description && <p role="alert" className="text-xs font-medium text-red-600 dark:text-red-400">{errors.description.message}</p>}</div>
    <div className="grid gap-5 sm:grid-cols-2">
      <div className="space-y-2"><Label htmlFor="type">Tipo</Label><Select id="type" aria-invalid={Boolean(errors.type)} {...register("type")}>{ticketTypes.map((type) => <option value={type} key={type}>{typeLabels[type]}</option>)}</Select>{errors.type && <p role="alert" className="text-xs font-medium text-red-600 dark:text-red-400">{errors.type.message}</p>}</div>
      <div className="space-y-2"><Label htmlFor="priority">Prioridade</Label><Select id="priority" aria-invalid={Boolean(errors.priority)} {...register("priority")}>{ticketPriorities.map((priority) => <option value={priority} key={priority}>{priorityLabels[priority]}</option>)}</Select>{errors.priority && <p role="alert" className="text-xs font-medium text-red-600 dark:text-red-400">{errors.priority.message}</p>}</div>
    </div>
    <div className="grid gap-5 sm:grid-cols-2">
      <div className="space-y-2"><Label htmlFor="managedServiceId">Serviço gerenciado</Label><Controller name="managedServiceId" control={control} render={({ field }) => <SearchableCombobox ref={field.ref} id="managedServiceId" label="Serviço gerenciado" value={field.value} onChange={field.onChange} onBlur={field.onBlur} options={activeServices.map((service) => ({ value: service.id, label: service.name }))} placeholder="Selecione um serviço" searchPlaceholder="Buscar serviço" emptyMessage="Nenhum serviço encontrado" invalid={Boolean(errors.managedServiceId)} />} />{errors.managedServiceId && <p role="alert" className="text-xs font-medium text-red-600 dark:text-red-400">{errors.managedServiceId.message}</p>}{!activeServices.length && <p className="flex items-center gap-1.5 text-xs text-amber-700 dark:text-amber-300"><AlertTriangle className="h-3.5 w-3.5" /> Não há serviços ativos disponíveis.</p>}</div>
      {canSelectTeam && <div className="space-y-2"><Label htmlFor="teamId">Equipe responsável <span className="font-normal text-slate-400">(opcional)</span></Label><Controller name="teamId" control={control} render={({ field }) => <SearchableCombobox ref={field.ref} id="teamId" label="Equipe responsável" value={field.value || ""} onChange={field.onChange} onBlur={field.onBlur} options={sortedTeams.map((team) => ({ value: team.id, label: team.name }))} placeholder="Definir depois" clearLabel="Definir depois" searchPlaceholder="Buscar equipe" emptyMessage="Nenhuma equipe encontrada" />} /></div>}
    </div>
    {submitError && <div role="alert" className="rounded-lg border border-red-200 dark:border-red-800/60 bg-red-50 dark:bg-red-950/40 p-3.5 text-sm text-red-700 dark:text-red-300">{submitError}</div>}
    <div className="flex flex-col-reverse gap-3 border-t pt-5 sm:flex-row sm:justify-end"><Button type="button" variant="outline" onClick={onCancel} disabled={isSubmitting}>Cancelar</Button><Button type="submit" disabled={isSubmitting || !activeServices.length}>{isSubmitting ? <><Spinner /> Criando ticket…</> : <>Criar ticket <ArrowRight className="h-4 w-4" /></>}</Button></div>
  </form>;
}
