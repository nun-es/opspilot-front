import { AlertTriangle, CheckCircle2, CircleX, Clock3, SkipForward } from "lucide-react";

import { slaAlertKindLabels, slaAlertStatusLabels, isSlaBreach } from "@/features/sla/lib/sla-alert-utils";
import type { SlaAlertKind, SlaAlertStatus } from "@/features/sla/types/sla-alert";

export function SlaAlertKindBadge({ kind }: { kind: SlaAlertKind }) { const breach = isSlaBreach(kind); return <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-bold ${breach ? "bg-red-100 text-red-700" : "bg-amber-100 text-amber-800"}`}><AlertTriangle className="h-3 w-3" />{slaAlertKindLabels[kind]}</span>; }

export function SlaAlertStatusBadge({ status }: { status: SlaAlertStatus }) {
  const Icon = status === "PENDING" ? Clock3 : status === "DELIVERED" ? CheckCircle2 : status === "SKIPPED" ? SkipForward : CircleX;
  const colors = status === "PENDING" ? "bg-blue-100 text-blue-700" : status === "DELIVERED" ? "bg-emerald-100 text-emerald-700" : status === "SKIPPED" ? "bg-slate-200 text-slate-600" : "bg-red-100 text-red-700";
  return <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-bold ${colors}`}><Icon className="h-3 w-3" />{slaAlertStatusLabels[status]}</span>;
}
