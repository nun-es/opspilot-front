import { pageInfo } from "@/components/layout/page-info";
import { PageInfoPopover } from "@/components/layout/page-info-popover";
import { ArrowLeft, Compass } from "lucide-react";
import { Link } from "react-router-dom";

import { Brand } from "@/components/brand/brand-mark";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/features/auth/auth-context";

export function NotFoundPage() {
  const { isAuthenticated } = useAuth();
  return <main className="flex min-h-screen items-center justify-center bg-background px-6"><div className="w-full max-w-lg rounded-2xl border bg-card p-8 text-center shadow-panel sm:p-12"><div className="flex justify-center"><Brand /></div><span className="mx-auto mt-10 flex h-14 w-14 items-center justify-center rounded-2xl bg-teal-50 dark:bg-teal-950/40 text-teal-700 dark:text-teal-300"><Compass className="h-7 w-7" /></span><p className="mt-6 text-xs font-bold uppercase tracking-[0.2em] text-teal-700 dark:text-teal-300">Erro 404</p><div className="mt-2 flex items-center justify-center gap-1"><h1 className="text-3xl font-extrabold text-slate-950 dark:text-slate-100">Página não encontrada</h1><PageInfoPopover {...pageInfo.notFound} /></div><p className="mt-3 text-sm leading-6 text-slate-500 dark:text-slate-400">O endereço informado não corresponde a uma página disponível no OpsPilot.</p><Button asChild className="mt-7"><Link to={isAuthenticated ? "/tickets" : "/login"}><ArrowLeft className="h-4 w-4" /> {isAuthenticated ? "Voltar aos tickets" : "Voltar ao login"}</Link></Button></div></main>;
}
