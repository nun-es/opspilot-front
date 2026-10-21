import { Circle } from "lucide-react";

import { cn } from "@/lib/utils";
import { priorityLabels } from "@/features/tickets/lib/ticket-utils";
import type { TicketPriority } from "@/features/tickets/types/ticket";

const styles: Record<TicketPriority, string> = { LOW: "text-slate-500 dark:text-slate-400", MEDIUM: "text-teal-700 dark:text-teal-300", HIGH: "text-orange-600 dark:text-orange-400", CRITICAL: "text-red-600 dark:text-red-400" };
export function TicketPriorityBadge({ priority, className }: { priority: TicketPriority; className?: string }) {
  return <span className={cn("inline-flex items-center gap-1.5 text-xs font-bold", styles[priority], className)}><Circle className="h-2 w-2 fill-current" />{priorityLabels[priority]}</span>;
}
