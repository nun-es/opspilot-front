import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { Activity, ArrowRight, Eye, EyeOff, LockKeyhole, ShieldCheck } from "lucide-react";
import { useForm } from "react-hook-form";
import { Navigate, useLocation, useNavigate, useSearchParams } from "react-router-dom";

import { Brand } from "@/components/brand/brand-mark";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Spinner } from "@/components/ui/spinner";
import { useAuth } from "@/features/auth/auth-context";
import { loginSchema, type LoginFormData } from "@/features/auth/schemas/login-schema";
import { getProblemDetail, getErrorMessage } from "@/lib/api-client";

interface LocationState { from?: string }

export function getLoginErrorMessage(error: unknown) {
  const problem = getProblemDetail(error);
  return problem?.status === 401
    ? "E-mail ou senha incorretos. Revise os dados e tente novamente."
    : getErrorMessage(error, "Não foi possível entrar. Tente novamente.");
}

export function LoginPage() {
  const [showPassword, setShowPassword] = useState(false);
  const [submitError, setSubmitError] = useState<string>();
  const { login, isAuthenticated, isRestoring } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormData>({ resolver: zodResolver(loginSchema), defaultValues: { email: "", password: "" } });

  if (!isRestoring && isAuthenticated) return <Navigate to="/" replace />;

  const showLoginError = (error: unknown) => {
    setSubmitError(getLoginErrorMessage(error));
  };

  const onSubmit = async (data: LoginFormData) => {
    setSubmitError(undefined);
    await login(data);
    const target = (location.state as LocationState | null)?.from || "/";
    navigate(target, { replace: true });
  };

  const submitForm = handleSubmit(onSubmit);

  return (
    <main className="grid min-h-screen bg-white lg:grid-cols-[minmax(0,1.05fr)_minmax(520px,.95fr)]">
      <section className="relative hidden overflow-hidden bg-[#0b1220] p-12 text-white lg:flex lg:flex-col xl:p-16">
        <div className="absolute inset-0 opacity-40 [background-image:radial-gradient(circle_at_20%_20%,rgba(37,99,235,.42),transparent_34%),radial-gradient(circle_at_80%_76%,rgba(14,165,233,.18),transparent_30%)]" />
        <div className="absolute inset-0 opacity-[0.055] [background-image:linear-gradient(rgba(255,255,255,.8)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,.8)_1px,transparent_1px)] [background-size:48px_48px]" />
        <div className="relative z-10"><Brand inverted /></div>

        <div className="relative z-10 my-auto max-w-xl animate-fade-up">
          <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-blue-400/20 bg-blue-400/10 px-3 py-1.5 text-xs font-semibold text-blue-200">
            <Activity className="h-3.5 w-3.5" /> Operações sob controle
          </div>
          <h1 className="text-balance text-4xl font-extrabold leading-[1.12] tracking-[-0.035em] xl:text-5xl">
            Suporte mais inteligente. Decisões mais rápidas.
          </h1>
          <p className="mt-6 max-w-lg text-base leading-7 text-slate-300">
            Centralize tickets, acompanhe SLAs e transforme sinais operacionais em ações claras para sua equipe.
          </p>

          <div className="mt-10 grid max-w-lg gap-3 sm:grid-cols-2">
            <div className="rounded-xl border border-white/10 bg-white/[0.055] p-4 backdrop-blur-sm">
              <ShieldCheck className="mb-3 h-5 w-5 text-blue-400" />
              <p className="text-sm font-semibold">Ambiente multi-tenant</p>
              <p className="mt-1 text-xs leading-5 text-slate-400">Dados e acessos isolados por organização.</p>
            </div>
            <div className="rounded-xl border border-white/10 bg-white/[0.055] p-4 backdrop-blur-sm">
              <LockKeyhole className="mb-3 h-5 w-5 text-sky-400" />
              <p className="text-sm font-semibold">Acesso protegido</p>
              <p className="mt-1 text-xs leading-5 text-slate-400">Sessões seguras e permissões por função.</p>
            </div>
          </div>
        </div>

        <p className="relative z-10 text-xs text-slate-500">© {new Date().getFullYear()} OpsPilot</p>
      </section>

      <section className="flex min-h-screen items-center justify-center px-6 py-12 sm:px-12">
        <div className="w-full max-w-[420px] animate-fade-up">
          <div className="mb-10 lg:hidden"><Brand /></div>
          <div className="mb-8">
            <p className="mb-2 text-sm font-bold text-primary">Bem-vindo de volta</p>
            <h2 className="text-3xl font-extrabold tracking-tight text-slate-950">Acesse sua conta</h2>
            <p className="mt-3 text-sm leading-6 text-slate-500">Use as credenciais fornecidas pela sua organização.</p>
          </div>

          <form className="space-y-5" onSubmit={(event) => void submitForm(event).catch(showLoginError)} noValidate>
            {searchParams.get("activated") === "1" && <div role="status" className="rounded-lg border border-emerald-200 bg-emerald-50 px-3.5 py-3 text-sm leading-5 text-emerald-700">Conta ativada com sucesso. Você já pode entrar.</div>}
            <div className="space-y-2">
              <Label htmlFor="email">E-mail</Label>
              <Input id="email" type="email" autoComplete="email" autoFocus placeholder="voce@empresa.com" aria-invalid={Boolean(errors.email)} aria-describedby={errors.email ? "email-error" : undefined} {...register("email")} />
              {errors.email && <p id="email-error" role="alert" className="text-xs font-medium text-destructive">{errors.email.message}</p>}
            </div>

            <div className="space-y-2">
              <Label htmlFor="password">Senha</Label>
              <div className="relative">
                <Input id="password" type={showPassword ? "text" : "password"} autoComplete="current-password" placeholder="Digite sua senha" className="pr-11" aria-invalid={Boolean(errors.password)} aria-describedby={errors.password ? "password-error" : undefined} {...register("password")} />
                <button type="button" onClick={() => setShowPassword((value) => !value)} className="absolute inset-y-0 right-0 flex w-11 items-center justify-center rounded-r-lg text-slate-400 transition-colors hover:text-slate-700" aria-label={showPassword ? "Ocultar senha" : "Mostrar senha"}>
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              {errors.password && <p id="password-error" role="alert" className="text-xs font-medium text-destructive">{errors.password.message}</p>}
            </div>

            {submitError && (
              <div role="alert" className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-3 text-sm leading-5 text-red-700">
                {submitError}
              </div>
            )}

            <Button type="submit" size="lg" className="w-full" disabled={isSubmitting || isRestoring}>
              {isSubmitting ? <><Spinner /> Entrando…</> : <>Entrar <ArrowRight className="h-4 w-4" /></>}
            </Button>
          </form>

          <p className="mt-8 border-t pt-6 text-center text-xs leading-5 text-slate-400">
            Problemas com o acesso? Fale com o administrador da sua organização.
          </p>
        </div>
      </section>
    </main>
  );
}
