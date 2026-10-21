import { CheckCircle2, Clock3, KeyRound, Network, ShieldCheck, Sparkles } from "lucide-react";

import { roleLabels } from "@/components/layout/navigation";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useAuth } from "@/features/auth/auth-context";

export function WorkspacePage() {
  const { user } = useAuth();
  if (!user) return null;

  return (
    <div className="mx-auto max-w-7xl space-y-6 animate-fade-up">
      <section className="relative overflow-hidden rounded-2xl border border-blue-100 bg-gradient-to-br from-blue-600 to-blue-700 px-6 py-7 text-white shadow-[0_18px_50px_rgba(37,99,235,.18)] sm:px-8 sm:py-9">
        <div className="absolute -right-20 -top-24 h-72 w-72 rounded-full border-[48px] border-white/[0.055]" />
        <div className="relative max-w-2xl">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-xs font-semibold text-blue-50">
            <Sparkles className="h-3.5 w-3.5" /> Workspace conectado
          </div>
          <h2 className="text-balance text-2xl font-extrabold tracking-tight sm:text-3xl">Olá, {user.name.split(" ")[0]}. Sua central de operações está pronta.</h2>
          <p className="mt-3 max-w-xl text-sm leading-6 text-blue-100">Sua sessão foi validada pela API do OpsPilot e está vinculada à organização <strong className="font-semibold text-white">{user.tenant.name}</strong>.</p>
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.45fr)_minmax(300px,.55fr)]">
        <Card>
          <CardHeader>
            <div className="flex items-start justify-between gap-4">
              <div><CardTitle>Fundação da aplicação</CardTitle><CardDescription className="mt-1">Recursos disponíveis nesta primeira etapa.</CardDescription></div>
              <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-bold text-emerald-700">Operacional</span>
            </div>
          </CardHeader>
          <CardContent className="grid gap-3 sm:grid-cols-2">
            {[
              { icon: KeyRound, title: "Autenticação real", text: "Login JWT integrado ao backend." },
              { icon: ShieldCheck, title: "Sessão protegida", text: "Expiração e respostas 401 tratadas." },
              { icon: Network, title: "Contexto da organização", text: "Usuário e tenant carregados da API." },
              { icon: CheckCircle2, title: "Permissões por papel", text: "Navegação adaptada ao acesso atual." },
            ].map(({ icon: Icon, title, text }) => (
              <div key={title} className="flex gap-3 rounded-xl border bg-slate-50/70 p-4">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-600"><Icon className="h-[18px] w-[18px]" /></div>
                <div><p className="text-sm font-bold text-slate-800">{title}</p><p className="mt-1 text-xs leading-5 text-slate-500">{text}</p></div>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>Seu acesso</CardTitle><CardDescription>Dados fornecidos pelo ambiente autenticado.</CardDescription></CardHeader>
          <CardContent className="space-y-4">
            <div><p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Organização</p><p className="mt-1 truncate text-sm font-semibold text-slate-800">{user.tenant.name}</p></div>
            <div className="h-px bg-border" />
            <div><p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Papéis</p><div className="mt-2 flex flex-wrap gap-2">{user.roles.length ? user.roles.map((role) => <span key={role} className="rounded-md bg-blue-50 px-2 py-1 text-xs font-bold text-blue-700">{roleLabels[role]}</span>) : <span className="text-sm text-slate-500">Nenhum papel atribuído</span>}</div></div>
            <div className="h-px bg-border" />
            <div className="flex items-center gap-2 text-xs font-medium text-slate-500"><Clock3 className="h-4 w-4 text-emerald-500" /> Sessão ativa nesta aba</div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
