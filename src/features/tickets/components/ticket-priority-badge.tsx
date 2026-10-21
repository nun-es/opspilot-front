import { Circle } from "lucide-react";

import { cn } from "@/lib/utils";
import { priorityLabels } from "@/features/tickets/lib/ticket-utils";
import type { TicketPriority } from "@/features/tickets/types/ticket";

const styles: Record<TicketPriority, string> = { LOW: "text-slate-500", MEDIUM: "text-blue-600", HIGH: "text-orange-600", CRITICAL: "text-red-600" };
export function TicketPriorityBadge({ priority, className }: { priority: TicketPriority; className?: string }) {
  return <span className={cn("inline-flex items-center gap-1.5 text-xs font-bold", styles[priority], className)}><Circle className="h-2 w-2 fill-current" />{priorityLabels[priority]}</span>;
}
