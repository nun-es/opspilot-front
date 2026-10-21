import { useState } from "react";
import { ArrowLeft, CircleAlert, RotateCw } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/components/ui/toast";
import { useAuth } from "@/features/auth/auth-context";
import { CreateTicketForm } from "@/features/tickets/components/create-ticket-form";
import { useCreateTicket, useManagedServices, useTeams } from "@/features/tickets/hooks/use-ticket-queries";
import type { CreateTicketFormData } from "@/features/tickets/schemas/ticket-schemas";
import { getErrorMessage } from "@/lib/api-client";

export function CreateTicketPage() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const { hasAnyRole } = useAuth();
  const canSelectTeam = hasAnyRole("ADMIN", "MANAGER");
  const servicesQuery = useManagedServices();
  const teamsQuery = useTeams(canSelectTeam);
  const createMutation = useCreateTicket();
  const [submitError, setSubmitError] = useState<string>();

  const submit = async (data: CreateTicketFormData) => {
    setSubmitError(undefined);
    try {
      const ticket = await createMutation.mutateAsync({ title: data.title.trim(), description: data.description.trim(), type: data.type, priority: data.priority, managedServiceId: data.managedServiceId, ...(data.teamId ? { teamId: data.teamId } : {}) });
      toast({ title: "Ticket criado", description: "A solicitação já está disponível para acompanhamento." });
      navigate(`/tickets/${ticket.id}`, { replace: true });
    } catch (error) { setSubmitError(getErrorMessage(error, "Não foi possível criar o ticket.")); }
  };

  const dependencyError = servicesQuery.error || teamsQuery.error;
  return <div className="mx-auto max-w-4xl space-y-6 animate-fade-up">
    <div><Button variant="ghost" size="sm" asChild className="-ml-3 mb-3 text-slate-500"><Link to="/tickets"><ArrowLeft className="h-4 w-4" /> Voltar para tickets</Link></Button><p className="text-xs font-bold uppercase tracking-[0.16em] text-blue-600">Nova solicitação</p><h2 className="mt-2 text-2xl font-extrabold tracking-tight sm:text-3xl">Criar ticket</h2><p className="mt-2 text-sm text-slate-500">Forneça informações claras para agilizar a triagem e o atendimento.</p></div>
    <Card><CardHeader className="border-b"><CardTitle>Informações do ticket</CardTitle><CardDescription>Os campos marcados são validados antes do envio para a API.</CardDescription></CardHeader><CardContent className="pt-6">
      {servicesQuery.isLoading || (canSelectTeam && teamsQuery.isLoading) ? <div className="space-y-6"><Skeleton className="h-11 w-full" /><Skeleton className="h-36 w-full" /><div className="grid gap-4 sm:grid-cols-2"><Skeleton className="h-11" /><Skeleton className="h-11" /></div></div> : dependencyError ? <div className="flex flex-col items-center py-12 text-center"><CircleAlert className="h-9 w-9 text-red-500" /><h3 className="mt-3 font-bold">Não foi possível carregar o formulário</h3><p className="mt-1 text-sm text-slate-500">{getErrorMessage(dependencyError)}</p><Button variant="outline" size="sm" className="mt-4" onClick={() => { void servicesQuery.refetch(); if (canSelectTeam) void teamsQuery.refetch(); }}><RotateCw className="h-4 w-4" /> Tentar novamente</Button></div> : <CreateTicketForm services={servicesQuery.data || []} teams={teamsQuery.data} canSelectTeam={canSelectTeam} isSubmitting={createMutation.isPending} submitError={submitError} onSubmit={submit} onCancel={() => navigate("/tickets")} />}
    </CardContent></Card>
  </div>;
}
