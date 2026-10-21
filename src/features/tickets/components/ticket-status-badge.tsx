import { cn } from "@/lib/utils";
import { statusLabels } from "@/features/tickets/lib/ticket-utils";
import type { TicketStatus } from "@/features/tickets/types/ticket";

const styles: Record<TicketStatus, string> = {
  OPEN: "border-teal-200 dark:border-teal-800/60 bg-teal-50 dark:bg-teal-950/40 text-teal-700 dark:text-teal-300",
  ASSIGNED: "border-indigo-200 dark:border-indigo-800/60 bg-indigo-50 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-300",
  IN_PROGRESS: "border-violet-200 dark:border-violet-800/60 bg-violet-50 dark:bg-violet-950/40 text-violet-700 dark:text-violet-300",
  WAITING_FOR_CUSTOMER: "border-amber-200 dark:border-amber-800/60 bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-200",
  RESOLVED: "border-emerald-200 dark:border-emerald-800/60 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300",
  CLOSED: "border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300",
  CANCELLED: "border-red-200 dark:border-red-800/60 bg-red-50 dark:bg-red-950/40 text-red-700 dark:text-red-300",
};

export function TicketStatusBadge({ status, className }: { status: TicketStatus; className?: string }) {
  return <span className={cn("inline-flex items-center rounded-full border px-2.5 py-1 text-[11px] font-bold whitespace-nowrap", styles[status], className)}>{statusLabels[status]}</span>;
}
