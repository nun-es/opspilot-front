import { pageInfo } from "@/components/layout/page-info";
import { PageInfoPopover } from "@/components/layout/page-info-popover";
import { useEffect, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { Building2, Pencil, Save } from "lucide-react";
import { useForm } from "react-hook-form";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Spinner } from "@/components/ui/spinner";
import { useToast } from "@/components/ui/toast";
import { useAuth } from "@/features/auth/auth-context";
import { useOrganization, useUpdateOrganization } from "@/features/organization/hooks/use-organization";
import { organizationSchema, type OrganizationFormData } from "@/features/organization/schemas/organization-schema";
import { formatDate } from "@/features/tickets/lib/ticket-utils";
import { getErrorMessage } from "@/lib/api-client";

export function OrganizationPage() {
  const { hasAnyRole, updateOrganization } = useAuth();
  const isAdmin = hasAnyRole("ADMIN");
  const organization = useOrganization();
  const mutation = useUpdateOrganization();
  const { toast } = useToast();
  const [editing, setEditing] = useState(false);
  const [saveError, setSaveError] = useState<string>();
  const form = useForm<OrganizationFormData>({ resolver: zodResolver(organizationSchema), defaultValues: { name: "" } });

  useEffect(() => {
    if (organization.data) {
      updateOrganization(organization.data);
      if (!editing) form.reset({ name: organization.data.name });
    }
  }, [organization.data, updateOrganization, editing, form]);

  const save = form.handleSubmit(async ({ name }) => {
    setSaveError(undefined);
    try {
      const updated = await mutation.mutateAsync(name);
      form.reset({ name: updated.name });
      setEditing(false);
      toast({ title: "Empresa atualizada", description: "O nome da organização foi salvo." });
    } catch (error) {
      const message = getErrorMessage(error);
      setSaveError(message);
      toast({ title: "Não foi possível atualizar a empresa", description: message, variant: "error" });
    }
  });

  if (organization.isPending) return <div aria-label="Carregando organização" className="mx-auto max-w-5xl space-y-5"><Skeleton className="h-20" /><Skeleton className="h-80" /></div>;
  if (organization.isError) return <Card className="mx-auto max-w-xl p-6"><h2 className="text-lg font-bold">Não foi possível carregar a empresa</h2><p role="alert" className="mt-2 text-sm text-muted-foreground">{getErrorMessage(organization.error)}</p><Button className="mt-5" onClick={() => void organization.refetch()}>Tentar novamente</Button></Card>;
  if (!organization.data) return null;

  const tenant = organization.data;
  return <div className="mx-auto max-w-5xl space-y-6 animate-fade-up">
    <div className="flex flex-wrap items-center justify-between gap-4">
      <div><p className="page-eyebrow">Administração</p><div className="page-title-row"><h2 className="page-title">Minha organização</h2><PageInfoPopover {...pageInfo.organization} /></div><p className="page-description">Consulte os dados da empresa exibidos no OpsPilot.</p></div>
      {isAdmin && !editing && <Button onClick={() => { setSaveError(undefined); form.reset({ name: tenant.name }); setEditing(true); }}><Pencil className="h-4 w-4" /> Editar empresa</Button>}
    </div>
    <Card>
      <CardHeader><CardTitle className="flex items-center gap-2"><Building2 className="h-5 w-5 text-primary" /> Dados da empresa</CardTitle><CardDescription>O identificador e a data de criação não podem ser alterados.</CardDescription></CardHeader>
      <CardContent className="space-y-6">
        {editing && isAdmin ? <form noValidate className="space-y-4" onSubmit={(event) => void save(event)}>
          <div className="max-w-xl space-y-2"><Label htmlFor="organization-name">Nome da empresa</Label><Input id="organization-name" maxLength={150} aria-invalid={Boolean(form.formState.errors.name)} aria-describedby={form.formState.errors.name ? "organization-name-error" : undefined} {...form.register("name")} />{form.formState.errors.name && <p id="organization-name-error" role="alert" className="text-xs text-destructive">{form.formState.errors.name.message}</p>}</div>
          {saveError && <p role="alert" className="text-sm text-destructive">{saveError}</p>}
          <div className="flex gap-2"><Button type="submit" disabled={mutation.isPending || !form.formState.isDirty}>{mutation.isPending ? <><Spinner /> Salvando…</> : <><Save className="h-4 w-4" /> Salvar alterações</>}</Button><Button type="button" variant="outline" disabled={mutation.isPending} onClick={() => { form.reset({ name: tenant.name }); setEditing(false); setSaveError(undefined); }}>Cancelar</Button></div>
        </form> : <div><p className="text-xs text-muted-foreground">Nome da empresa</p><p className="mt-1 text-lg font-bold">{tenant.name}</p></div>}
        <div className="grid gap-5 border-t pt-5 text-sm sm:grid-cols-3">
          <div><p className="text-xs text-muted-foreground">Identificador</p><p className="mt-1 font-semibold">{tenant.slug}</p></div>
          <div><p className="text-xs text-muted-foreground">Criada em</p><p className="mt-1 font-semibold">{formatDate(tenant.createdAt)}</p></div>
          <div><p className="text-xs text-muted-foreground">Última atualização</p><p className="mt-1 font-semibold">{formatDate(tenant.updatedAt)}</p></div>
        </div>
      </CardContent>
    </Card>
  </div>;
}
