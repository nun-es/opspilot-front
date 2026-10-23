import { cn } from "@/lib/utils";

export function BrandMark({ className }: { className?: string }) {
  return (
    <svg
      className={cn("brand-mark h-10 w-10 shrink-0 rounded-[14px]", className)}
      viewBox="0 0 40 40"
      fill="none"
      aria-hidden="true"
    >
      <rect width="40" height="40" rx="14" fill="hsl(var(--primary))" />
      <circle cx="19.5" cy="20.5" r="9.5" stroke="hsl(var(--primary-foreground))" strokeOpacity=".55" strokeWidth="2.5" />
      <path d="m19.3 20.7 9.2-9.2M21.8 11.5h6.7v6.7" stroke="hsl(var(--primary-foreground))" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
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
