import { pageInfo } from "@/components/layout/page-info";
import { PageInfoPopover } from "@/components/layout/page-info-popover";
import { useEffect, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import axios from "axios";
import { Eye, EyeOff, LockKeyhole, Save, UserRound } from "lucide-react";
import { useForm } from "react-hook-form";
import { useNavigate } from "react-router-dom";

import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Spinner } from "@/components/ui/spinner";
import { useToast } from "@/components/ui/toast";
import { getMe } from "@/features/auth/api/auth-api";
import { meQueryKey, useAuth } from "@/features/auth/auth-context";
import { changePassword, updateProfile } from "@/features/profile/api/profile-api";
import { passwordSchema, profileSchema, type PasswordFormData, type ProfileFormData } from "@/features/profile/schemas/profile-schemas";
import { getErrorMessage } from "@/lib/api-client";
import { initials } from "@/lib/utils";
import type { MeResponse, Role } from "@/types/auth";

const roleLabels: Record<Role, string> = { ADMIN: "Administrador", MANAGER: "Gestor", AGENT: "Agente", CUSTOMER: "Cliente" };
const statusLabels: Record<MeResponse["status"], string> = { ACTIVE: "Ativa", INACTIVE: "Inativa", BLOCKED: "Bloqueada", INVITED: "Convidada" };

function profileError(error: unknown) {
  const status = axios.isAxiosError(error) ? error.response?.status : undefined;
  if (status === 401) return "Sua sessão expirou. Entre novamente.";
  if (status === 403) return "Você não tem permissão para acessar este perfil.";
  if (status === 404) return "Sua conta não foi encontrada nesta organização.";
  if (status === 400) return "Confira os dados informados e tente novamente.";
  return getErrorMessage(error);
}

function PasswordField({ id, label, error, registration, autoComplete }: {
  id: string; label: string; error?: string; registration: ReturnType<ReturnType<typeof useForm<PasswordFormData>>["register"]>;
  autoComplete: string;
}) {
  const [visible, setVisible] = useState(false);
  return <div className="space-y-2">
    <Label htmlFor={id}>{label}</Label>
    <div className="relative">
      <Input id={id} type={visible ? "text" : "password"} autoComplete={autoComplete} className="pr-11" aria-invalid={Boolean(error)} aria-describedby={error ? `${id}-error` : undefined} {...registration} />
      <button type="button" onClick={() => setVisible((value) => !value)} className="absolute inset-y-0 right-0 flex w-11 cursor-pointer items-center justify-center text-muted-foreground" aria-label={`${visible ? "Ocultar" : "Mostrar"} ${label.toLowerCase()}`}>
        {visible ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
      </button>
    </div>
    {error && <p id={`${id}-error`} role="alert" className="text-xs text-destructive">{error}</p>}
  </div>;
}

export function ProfilePage() {
  const { user, updateProfile: updateSessionProfile, logout } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const profile = useQuery({ queryKey: meQueryKey, queryFn: getMe });
  const nameForm = useForm<ProfileFormData>({ resolver: zodResolver(profileSchema), defaultValues: { name: "" } });
  const passwordForm = useForm<PasswordFormData>({ resolver: zodResolver(passwordSchema), defaultValues: { currentPassword: "", newPassword: "", confirmPassword: "" } });
  const [nameError, setNameError] = useState<string>();
  const [passwordError, setPasswordError] = useState<string>();

  useEffect(() => {
    if (profile.data) {
      updateSessionProfile(profile.data);
      nameForm.reset({ name: profile.data.name });
    }
  }, [profile.data, nameForm, updateSessionProfile]);

  const update = useMutation({ mutationFn: (name: string) => updateProfile(name), onSuccess: (updated) => {
    updateSessionProfile(updated);
    nameForm.reset({ name: updated.name });
    void queryClient.invalidateQueries({ queryKey: ["admin", "users"] });
    toast({ title: "Perfil atualizado", description: "Seu nome foi salvo com sucesso." });
  } });
  const password = useMutation({ mutationFn: (data: PasswordFormData) => changePassword(data.currentPassword, data.newPassword) });

  const saveName = nameForm.handleSubmit(async ({ name }) => {
    if (update.isPending) return;
    setNameError(undefined);
    try { await update.mutateAsync(name); }
    catch (error) { setNameError(profileError(error)); }
  });
  const savePassword = passwordForm.handleSubmit(async (data) => {
    if (password.isPending) return;
    setPasswordError(undefined);
    try {
      await password.mutateAsync(data);
      passwordForm.reset();
      logout();
      navigate("/login?passwordChanged=1", { replace: true });
    } catch (error) { setPasswordError(profileError(error)); }
  });

  if (profile.isPending) return <div aria-label="Carregando perfil" role="status" className="mx-auto max-w-5xl space-y-5 animate-pulse"><div className="h-36 rounded-2xl bg-muted" /><div className="grid gap-5 lg:grid-cols-2"><div className="h-72 rounded-2xl bg-muted" /><div className="h-72 rounded-2xl bg-muted" /></div></div>;
  if (profile.isError) return <Card className="mx-auto max-w-xl p-6"><h2 className="text-lg font-bold">Não foi possível carregar o perfil</h2><p role="alert" className="mt-2 text-sm text-muted-foreground">{profileError(profile.error)}</p><Button className="mt-5" onClick={() => void profile.refetch()}>Tentar novamente</Button></Card>;
  if (!user || !profile.data) return null;

  const account = profile.data;
  return <div className="mx-auto max-w-5xl space-y-6 animate-fade-up">
    <div><p className="text-xs font-bold uppercase tracking-widest text-primary">Sua conta</p><div className="flex items-center gap-1"><h2 className="mt-1 text-2xl font-extrabold tracking-tight">Meu perfil</h2><PageInfoPopover {...pageInfo.profile} className="mt-1" /></div><p className="mt-2 text-sm text-muted-foreground">Consulte seus dados e mantenha seu acesso seguro.</p></div>
    <Card><CardContent className="flex flex-col gap-5 pt-6 sm:flex-row sm:items-center"><Avatar className="h-16 w-16"><AvatarFallback className="text-lg">{initials(account.name)}</AvatarFallback></Avatar><div className="min-w-0 flex-1"><h3 className="truncate text-xl font-bold">{account.name}</h3><p className="truncate text-sm text-muted-foreground">{account.email}</p></div><span className="w-fit rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300">{statusLabels[account.status]}</span></CardContent><CardContent className="grid gap-4 border-t pt-5 text-sm sm:grid-cols-2"><div><p className="text-xs text-muted-foreground">Papel</p><p className="mt-1 font-semibold">{user.roles.map((role) => roleLabels[role]).join(", ")}</p></div><div><p className="text-xs text-muted-foreground">Organização</p><p className="mt-1 font-semibold">{account.tenant.name}</p></div></CardContent></Card>
    <div className="grid items-start gap-6 lg:grid-cols-2">
      <Card><CardHeader><CardTitle className="flex items-center gap-2"><UserRound className="h-5 w-5 text-primary" /> Informações pessoais</CardTitle><CardDescription>Atualize o nome exibido na sua conta.</CardDescription></CardHeader><CardContent><form className="space-y-5" noValidate onSubmit={(event) => void saveName(event)}><div className="space-y-2"><Label htmlFor="profile-name">Nome completo</Label><Input id="profile-name" autoComplete="name" maxLength={150} aria-invalid={Boolean(nameForm.formState.errors.name)} aria-describedby={nameForm.formState.errors.name ? "profile-name-error" : undefined} {...nameForm.register("name")} />{nameForm.formState.errors.name && <p id="profile-name-error" role="alert" className="text-xs text-destructive">{nameForm.formState.errors.name.message}</p>}</div><div className="space-y-2"><Label htmlFor="profile-email">E-mail</Label><Input id="profile-email" type="email" value={account.email} readOnly aria-describedby="profile-email-help" /><p id="profile-email-help" className="text-xs text-muted-foreground">Para alterar o e-mail, entre em contato com o administrador.</p></div>{nameError && <p role="alert" className="text-sm text-destructive">{nameError}</p>}<Button type="submit" disabled={update.isPending || nameForm.formState.isSubmitting || !nameForm.formState.isDirty}>{update.isPending ? <><Spinner /> Salvando…</> : <><Save className="h-4 w-4" /> Salvar alterações</>}</Button></form></CardContent></Card>
      <Card><CardHeader><CardTitle className="flex items-center gap-2"><LockKeyhole className="h-5 w-5 text-primary" /> Segurança</CardTitle><CardDescription>Depois de alterar a senha, você precisará entrar novamente.</CardDescription></CardHeader><CardContent><form className="space-y-5" noValidate onSubmit={(event) => void savePassword(event)}><PasswordField id="current-password" label="Senha atual" autoComplete="current-password" registration={passwordForm.register("currentPassword")} error={passwordForm.formState.errors.currentPassword?.message} /><PasswordField id="new-password" label="Nova senha" autoComplete="new-password" registration={passwordForm.register("newPassword")} error={passwordForm.formState.errors.newPassword?.message} /><p className="text-xs text-muted-foreground">Use pelo menos 8 caracteres e uma senha diferente da atual.</p><PasswordField id="confirm-password" label="Confirmar nova senha" autoComplete="new-password" registration={passwordForm.register("confirmPassword")} error={passwordForm.formState.errors.confirmPassword?.message} />{passwordError && <p role="alert" className="text-sm text-destructive">{passwordError}</p>}<Button type="submit" disabled={password.isPending || passwordForm.formState.isSubmitting}>{password.isPending ? <><Spinner /> Alterando…</> : "Alterar senha"}</Button></form></CardContent></Card>
    </div>
  </div>;
}
