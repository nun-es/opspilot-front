import { CircleHelp, TriangleAlert } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Spinner } from "@/components/ui/spinner";
import { cn } from "@/lib/utils";

interface ConfirmActionDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description: string;
  confirmLabel?: string;
  /** `destructive` for deletions; `default` for actions that change state but remove nothing. */
  variant?: "destructive" | "default";
  pending?: boolean;
  error?: string;
  onConfirm: () => void;
}

export function ConfirmActionDialog({ open, onOpenChange, title, description, confirmLabel = "Confirmar exclusão", variant = "destructive", pending, error, onConfirm }: ConfirmActionDialogProps) {
  const destructive = variant === "destructive";
  const Icon = destructive ? TriangleAlert : CircleHelp;
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <div className={cn("mb-2 flex h-10 w-10 items-center justify-center rounded-full", destructive ? "bg-red-50 text-red-600 dark:bg-red-950/40 dark:text-red-400" : "bg-accent text-accent-foreground")}>
            <Icon aria-hidden="true" className="h-5 w-5" />
          </div>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>
        {error && <div role="alert" className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700 dark:border-red-800/60 dark:bg-red-950/40 dark:text-red-300">{error}</div>}
        <DialogFooter>
          <DialogClose asChild><Button type="button" variant="outline" disabled={pending}>Cancelar</Button></DialogClose>
          <Button type="button" variant={destructive ? "destructive" : "default"} disabled={pending} onClick={onConfirm}>{pending && <Spinner />} {confirmLabel}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
