import { useId, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { CircleHelp, X } from "lucide-react";

import type { PageInfo } from "@/components/layout/page-info";
import { cn } from "@/lib/utils";

export function PageInfoPopover({ title, description, features, start, className }: PageInfo & { className?: string }) {
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const titleId = useId();
  const panelId = useId();

  useLayoutEffect(() => {
    if (!open) return;
    const trigger = triggerRef.current;
    const panel = panelRef.current;
    if (!trigger || !panel) return;

    function position() {
      if (!trigger || !panel) return;
      const rect = trigger.getBoundingClientRect();
      const width = panel.offsetWidth;
      const height = panel.offsetHeight;
      const gap = 8;
      const margin = 16;
      const below = window.innerHeight - rect.bottom;
      const above = rect.top;
      const placeAbove = below < height + gap + margin && above > below;
      panel.style.left = `${Math.max(margin, Math.min(rect.left, window.innerWidth - width - margin))}px`;
      panel.style.top = `${placeAbove ? Math.max(margin, rect.top - height - gap) : Math.min(rect.bottom + gap, window.innerHeight - height - margin)}px`;
      panel.style.visibility = "visible";
    }

    function onPointerDown(event: PointerEvent) {
      if (event.target instanceof Node && !panel?.contains(event.target) && !trigger?.contains(event.target)) setOpen(false);
    }

    function onKeyDown(event: KeyboardEvent) {
      if (event.key !== "Escape") return;
      event.stopPropagation();
      setOpen(false);
      trigger?.focus();
    }

    position();
    panel.focus();
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown, true);
    window.addEventListener("resize", position);
    window.addEventListener("scroll", position, true);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown, true);
      window.removeEventListener("resize", position);
      window.removeEventListener("scroll", position, true);
    };
  }, [open]);

  return <>
    <button ref={triggerRef} type="button" aria-label={`Sobre ${title}`} aria-expanded={open} aria-controls={open ? panelId : undefined} onClick={() => setOpen((value) => !value)} className={cn("page-info-trigger inline-flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-accent hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring", className)}>
      <CircleHelp aria-hidden="true" className="size-5" />
    </button>
    {open && createPortal(<div ref={panelRef} id={panelId} role="dialog" aria-modal="false" aria-labelledby={titleId} tabIndex={-1} style={{ visibility: "hidden" }} className="page-info-popover fixed z-[70] max-h-[calc(100dvh-2rem)] w-[min(22rem,calc(100vw-2rem))] overflow-y-auto rounded-xl border border-border bg-popover p-5 text-popover-foreground shadow-xl outline-none">
      <div className="flex items-start justify-between gap-2"><h3 id={titleId} className="pt-1 text-sm font-bold">Sobre {title}</h3><button type="button" aria-label={`Fechar ajuda sobre ${title}`} onClick={() => { setOpen(false); triggerRef.current?.focus(); }} className="-mr-2 -mt-2 inline-flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-full text-muted-foreground hover:bg-accent hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"><X aria-hidden="true" className="size-4" /></button></div>
      <p className="mt-2 text-sm leading-5 text-muted-foreground">{description}</p>
      <p className="mt-4 text-xs font-bold uppercase tracking-wide text-primary">O que você pode fazer aqui</p>
      <ul className="mt-2 list-disc space-y-1 pl-5 text-sm leading-5">{features.map((feature) => <li key={feature}>{feature}</li>)}</ul>
      <p className="mt-4 border-t border-border pt-3 text-xs leading-5 text-muted-foreground"><span className="font-bold text-popover-foreground">Para começar:</span> {start}</p>
    </div>, document.body)}
  </>;
}
