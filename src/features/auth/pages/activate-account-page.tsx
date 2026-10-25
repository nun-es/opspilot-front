import { pageInfo } from "@/components/layout/page-info";
import { PageInfoPopover } from "@/components/layout/page-info-popover";
import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowRight, Eye, EyeOff, KeyRound, ShieldCheck } from "lucide-react";
import { useForm } from "react-hook-form";
import { Link, useNavigate, useSearchParams } from "react-router-dom";

import { Brand } from "@/components/brand/brand-mark";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Spinner } from "@/components/ui/spinner";
import { activateAccount } from "@/features/auth/api/auth-api";
import { activationSchema, type ActivationFormData } from "@/features/auth/schemas/activation-schema";
import { getErrorMessage } from "@/lib/api-client";

export function getActivationErrorMessage(error: unknown) {
  return getErrorMessage(error, "Não foi possível ativar a conta. O convite pode estar inválido ou expirado.");
}

export function ActivateAccountPage() {
  const [search] = useSearchParams(); const token = search.get("token") || ""; const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false); const [submitError, setSubmitError] = useState<string>();
  const form = useForm<ActivationFormData>({ resolver: zodResolver(activationSchema), defaultValues: { password: "", passwordConfirmation: "" } });
  const submit = async (data: ActivationFormData) => { setSubmitError(undefined); const activated = await activateAccount(token, data.password).then(() => true, (error: unknown) => { setSubmitError(getActivationErrorMessage(error)); return false; }); if (activated) navigate("/login?activated=1", { replace: true }); };
  return <main className="relative grid min-h-screen bg-background lg:grid-cols-[minmax(420px,.85fr)_minmax(0,1.15fr)]"><div className="absolute left-4 top-4 z-20 sm:left-8 sm:top-6"><ThemeToggle /></div><section className="flex min-h-screen items-center justify-center px-6 py-12 sm:px-12"><div className="w-full max-w-[470px] animate-fade-up rounded-[26px] border border-border/80 bg-card p-7 shadow-panel sm:p-10"><div className="mb-10"><Brand /></div><p className="text-sm font-bold text-teal-700 dark:text-teal-300">Primeiro acesso</p><div className="mt-2 flex items-center gap-1"><h1 className="text-3xl font-extrabold tracking-tight text-slate-950 dark:text-slate-100">Ative sua conta</h1><PageInfoPopover {...pageInfo.activate} /></div><p className="mt-3 text-sm leading-6 text-slate-500 dark:text-slate-400">Crie sua senha para entrar no OpsPilot.</p>{!token ? <div role="alert" className="mt-8 rounded-xl border border-red-200 dark:border-red-800/60 bg-red-50 dark:bg-red-950/40 p-4 text-sm leading-6 text-red-700 dark:text-red-300">O link de ativação não contém um token válido. Solicite um novo convite ao administrador.<div className="mt-4"><Button asChild variant="outline"><Link to="/login">Voltar ao login</Link></Button></div></div> : <form className="mt-8 space-y-5" onSubmit={form.handleSubmit(submit)} noValidate><div className="space-y-2"><Label htmlFor="activation-password">Nova senha</Label><div className="relative"><Input id="activation-password" type={showPassword ? "text" : "password"} autoComplete="new-password" className="pr-11" {...form.register("password")} /><button type="button" onClick={() => setShowPassword((value) => !value)} className="absolute inset-y-0 right-0 flex w-11 cursor-pointer items-center justify-center text-slate-400" aria-label={showPassword ? "Ocultar senha" : "Mostrar senha"}>{showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}</button></div>{form.formState.errors.password && <p role="alert" className="text-xs text-red-600 dark:text-red-400">{form.formState.errors.password.message}</p>}</div><div className="space-y-2"><Label htmlFor="activation-confirmation">Confirmar senha</Label><Input id="activation-confirmation" type={showPassword ? "text" : "password"} autoComplete="new-password" {...form.register("passwordConfirmation")} />{form.formState.errors.passwordConfirmation && <p role="alert" className="text-xs text-red-600 dark:text-red-400">{form.formState.errors.passwordConfirmation.message}</p>}</div>{submitError && <div role="alert" className="rounded-lg border border-red-200 dark:border-red-800/60 bg-red-50 dark:bg-red-950/40 p-3 text-sm text-red-700 dark:text-red-300">{submitError}</div>}<Button type="submit" size="lg" className="w-full" disabled={form.formState.isSubmitting}>{form.formState.isSubmitting ? <><Spinner /> Ativando…</> : <>Ativar conta <ArrowRight className="h-4 w-4" /></>}</Button></form>}</div></section><section className="relative hidden overflow-hidden bg-[hsl(var(--sidebar))] p-14 text-white lg:flex lg:flex-col"><div className="absolute inset-0 opacity-40 theme-glow" /><div className="relative z-10 my-auto max-w-xl"><span className="inline-flex rounded-2xl bg-teal-500/10 p-4 text-teal-300 ring-1 ring-teal-400/20"><KeyRound className="h-7 w-7" /></span><h2 className="mt-7 text-4xl font-extrabold leading-tight">Falta definir sua senha.</h2><p className="mt-5 text-base leading-7 text-slate-300">Depois da ativação, entre para acompanhar os tickets da sua organização.</p><div className="mt-8 flex items-center gap-3 text-sm text-slate-400"><ShieldCheck className="h-5 w-5 text-emerald-400" /> Este link é usado para ativar sua conta.</div></div></section></main>;
}
