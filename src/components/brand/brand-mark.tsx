import { cn } from "@/lib/utils";

export function BrandMark({ className }: { className?: string }) {
  return (
    <div className={cn("relative flex h-10 w-10 items-center justify-center rounded-[14px] bg-teal-600 shadow-[0_8px_24px_rgba(15,118,110,.25)]", className)} aria-hidden="true">
      <span className="absolute h-4 w-1.5 -translate-x-[5px] translate-y-[2px] -skew-y-[28deg] rounded-full bg-white/70" />
      <span className="absolute h-5 w-1.5 translate-x-[1px] -translate-y-[1px] -skew-y-[28deg] rounded-full bg-white" />
      <span className="absolute h-3 w-1.5 translate-x-[7px] -translate-y-[3px] -skew-y-[28deg] rounded-full bg-teal-200" />
    </div>
  );
}

export function Brand({ compact = false, inverted = false }: { compact?: boolean; inverted?: boolean }) {
  return (
    <div className="flex items-center gap-3">
      <BrandMark />
      {!compact && (
        <div>
          <p className={cn("font-['Manrope'] text-lg font-extrabold leading-none tracking-tight", inverted ? "text-white" : "text-slate-950 dark:text-slate-100")}>OpsPilot</p>
          <p className="mt-1 text-[10px] font-semibold uppercase tracking-[0.15em] text-slate-400">Operações de suporte</p>
        </div>
      )}
    </div>
  );
}
