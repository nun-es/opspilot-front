import type { ReactNode } from "react";
import { CircleAlert, Inbox, RotateCw } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { getErrorMessage } from "@/lib/api-client";

interface AdminPageStateProps { loading: boolean; error: unknown; empty: boolean; emptyTitle: string; emptyDescription: string; loadingLabel: string; onRetry: () => void; children: ReactNode }

export function AdminPageState({ loading, error, empty, emptyTitle, emptyDescription, loadingLabel, onRetry, children }: AdminPageStateProps) {
  if (loading) return <Card className="space-y-3 p-5" aria-label={loadingLabel}><Skeleton className="h-20" /><Skeleton className="h-20" /><Skeleton className="h-20" /></Card>;
  if (error) return <Card className="flex flex-col items-center px-6 py-16 text-center" role="alert"><CircleAlert className="h-9 w-9 text-red-500 dark:text-red-400" /><h3 className="mt-4 font-bold text-slate-800 dark:text-slate-200">Não foi possível carregar os dados</h3><p className="mt-1 max-w-md text-sm text-slate-500 dark:text-slate-400">{getErrorMessage(error)}</p><Button variant="outline" size="sm" className="mt-5" onClick={onRetry}><RotateCw className="h-4 w-4" /> Tentar novamente</Button></Card>;
  if (empty) return <Card className="px-6 py-16 text-center"><Inbox className="mx-auto h-9 w-9 text-slate-300" /><h3 className="mt-4 font-bold text-slate-700 dark:text-slate-200">{emptyTitle}</h3><p className="mt-1 text-sm text-slate-400">{emptyDescription}</p></Card>;
  return children;
}
