import { cn } from "@/lib/utils";
import { statusLabels } from "@/features/tickets/lib/ticket-utils";
import type { TicketStatus } from "@/features/tickets/types/ticket";

const styles: Record<TicketStatus, string> = {
  OPEN: "border-blue-200 bg-blue-50 text-blue-700",
  ASSIGNED: "border-indigo-200 bg-indigo-50 text-indigo-700",
  IN_PROGRESS: "border-violet-200 bg-violet-50 text-violet-700",
  WAITING_FOR_CUSTOMER: "border-amber-200 bg-amber-50 text-amber-800",
  RESOLVED: "border-emerald-200 bg-emerald-50 text-emerald-700",
  CLOSED: "border-slate-200 bg-slate-100 text-slate-600",
  CANCELLED: "border-red-200 bg-red-50 text-red-700",
};

export function TicketStatusBadge({ status, className }: { status: TicketStatus; className?: string }) {
  return <span className={cn("inline-flex items-center rounded-full border px-2.5 py-1 text-[11px] font-bold whitespace-nowrap", styles[status], className)}>{statusLabels[status]}</span>;
}
