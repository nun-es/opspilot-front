import { pageInfo } from "@/components/layout/page-info";
import { PageInfoPopover } from "@/components/layout/page-info-popover";
import { Component, type ErrorInfo, type ReactNode } from "react";
import { CircleAlert, RotateCw } from "lucide-react";

import { Brand } from "@/components/brand/brand-mark";
import { Button } from "@/components/ui/button";

export function UnexpectedErrorPage() {
  return <main className="flex min-h-screen items-center justify-center bg-background px-6">
    <div role="alert" className="w-full max-w-lg rounded-2xl border bg-card p-8 text-center shadow-panel sm:p-12">
      <div className="flex justify-center"><Brand /></div>
      <span className="mx-auto mt-10 flex h-14 w-14 items-center justify-center rounded-2xl bg-red-50 text-red-600 dark:bg-red-950/40 dark:text-red-400"><CircleAlert className="h-7 w-7" /></span>
      <div className="mt-6 flex items-center justify-center gap-1"><h1 className="text-2xl font-extrabold tracking-tight">Não foi possível abrir esta página</h1><PageInfoPopover {...pageInfo.error} /></div>
      <p className="mt-3 text-sm leading-6 text-muted-foreground">Ocorreu um erro inesperado. Tente novamente ou volte ao início.</p>
      <div className="mt-7 flex flex-wrap justify-center gap-3"><Button onClick={() => window.location.reload()}><RotateCw className="h-4 w-4" /> Tentar novamente</Button><Button asChild variant="outline"><a href="/">Voltar ao início</a></Button></div>
    </div>
  </main>;
}

interface BoundaryState { failed: boolean }

export class AppErrorBoundary extends Component<{ children: ReactNode }, BoundaryState> {
  state: BoundaryState = { failed: false };

  static getDerivedStateFromError(): BoundaryState { return { failed: true }; }

  componentDidCatch(error: Error, info: ErrorInfo) { console.error("OpsPilot render error", error, info); }

  render() { return this.state.failed ? <UnexpectedErrorPage /> : this.props.children; }
}
