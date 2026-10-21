import { CircleAlert, CircleCheck, Clock3, Minus } from "lucide-react";

import { cn } from "@/lib/utils";
import type { SlaState } from "@/features/tickets/lib/ticket-utils";

const config: Record<SlaState, { label: string; style: string; icon: typeof Clock3 }> = {
  "not-applicable": { label: "Não aplicável", style: "text-slate-400", icon: Minus },
  "on-track": { label: "Dentro do prazo", style: "text-emerald-600 dark:text-emerald-400", icon: CircleCheck },
  near: { label: "Próximo do prazo", style: "text-amber-600 dark:text-amber-400", icon: Clock3 },
  overdue: { label: "SLA vencido", style: "text-red-600 dark:text-red-400", icon: CircleAlert },
  met: { label: "SLA cumprido", style: "text-emerald-600 dark:text-emerald-400", icon: CircleCheck },
  missed: { label: "Concluído fora do prazo", style: "text-red-600 dark:text-red-400", icon: CircleAlert },
};
export function SlaIndicator({ state, compact = false }: { state: SlaState; compact?: boolean }) {
  const item = config[state];
  const Icon = item.icon;
  return <span className={cn("inline-flex items-center gap-1.5 text-xs font-semibold whitespace-nowrap", item.style)}><Icon className="h-3.5 w-3.5" />{compact && state === "on-track" ? "No prazo" : item.label}</span>;
}
