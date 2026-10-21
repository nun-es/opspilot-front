import type { ReactNode } from "react";
import { CircleAlert, RotateCw } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { getErrorMessage } from "@/lib/api-client";

interface DashboardPanelStateProps {
  loading: boolean;
  error: unknown;
  onRetry: () => void;
  loadingLabel: string;
  children: ReactNode;
}

export function DashboardPanelState({ loading, error, onRetry, loadingLabel, children }: DashboardPanelStateProps) {
  if (loading) {
    return (
      <div className="space-y-3" aria-label={loadingLabel} aria-live="polite">
        <Skeleton className="h-16 w-full" />
        <Skeleton className="h-40 w-full" />
      </div>
    );
  }
  if (error) {
    return (
      <div className="flex min-h-48 flex-col items-center justify-center px-5 py-8 text-center" role="alert">
        <CircleAlert className="h-8 w-8 text-red-500 dark:text-red-400" />
        <p className="mt-3 text-sm font-bold text-slate-800 dark:text-slate-200">Não foi possível carregar esta seção</p>
        <p className="mt-1 max-w-md text-xs leading-5 text-slate-500 dark:text-slate-400">{getErrorMessage(error)}</p>
        <Button variant="outline" size="sm" className="mt-4" onClick={onRetry}>
          <RotateCw className="h-4 w-4" /> Tentar novamente
        </Button>
      </div>
    );
  }
  return children;
}
