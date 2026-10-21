import { AlertTriangle, CheckCircle2, CircleX, Clock3, SkipForward } from "lucide-react";

import { slaAlertKindLabels, slaAlertStatusLabels, isSlaBreach } from "@/features/sla/lib/sla-alert-utils";
import type { SlaAlertKind, SlaAlertStatus } from "@/features/sla/types/sla-alert";

export function SlaAlertKindBadge({ kind }: { kind: SlaAlertKind }) { const breach = isSlaBreach(kind); return <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-bold ${breach ? "bg-red-100 dark:bg-red-900/40 text-red-700 dark:text-red-300" : "bg-amber-100 dark:bg-amber-900/40 text-amber-800 dark:text-amber-200"}`}><AlertTriangle className="h-3 w-3" />{slaAlertKindLabels[kind]}</span>; }

export function SlaAlertStatusBadge({ status }: { status: SlaAlertStatus }) {
  const Icon = status === "PENDING" ? Clock3 : status === "DELIVERED" ? CheckCircle2 : status === "SKIPPED" ? SkipForward : CircleX;
  const colors = status === "PENDING" ? "bg-teal-100 dark:bg-teal-900/40 text-teal-700 dark:text-teal-300" : status === "DELIVERED" ? "bg-emerald-100 dark:bg-emerald-900/40 text-emerald-700 dark:text-emerald-300" : status === "SKIPPED" ? "bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300" : "bg-red-100 dark:bg-red-900/40 text-red-700 dark:text-red-300";
  return <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-bold ${colors}`}><Icon className="h-3 w-3" />{slaAlertStatusLabels[status]}</span>;
}
