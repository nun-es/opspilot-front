import { forwardRef, useEffect, useId, useLayoutEffect, useMemo, useRef, useState, type KeyboardEvent } from "react";
import { createPortal } from "react-dom";
import { Check, ChevronsUpDown, Search } from "lucide-react";

import { cn } from "@/lib/utils";

export interface ComboboxOption {
  value: string;
  label: string;
}

interface SearchableComboboxProps {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  onBlur?: () => void;
  options: ComboboxOption[];
  placeholder: string;
  searchPlaceholder: string;
  emptyMessage: string;
  clearLabel?: string;
  disabled?: boolean;
  invalid?: boolean;
}

const MAX_VISIBLE_OPTIONS = 50;

function normalize(value: string) {
  return value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLocaleLowerCase("pt-BR");
}

export const SearchableCombobox = forwardRef<HTMLButtonElement, SearchableComboboxProps>(function SearchableCombobox({
  id, label, value, onChange, onBlur, options, placeholder, searchPlaceholder, emptyMessage, clearLabel, disabled, invalid,
}, forwardedRef) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const [position, setPosition] = useState({ left: 0, width: 0, top: 0, bottom: 0, above: false, maxHeight: 320 });
  const anchorRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const listboxId = useId();
  const query = normalize(search.trim());
  const filtered = useMemo(() => options.filter((option) => normalize(option.label).includes(query)), [options, query]);
  const visible = useMemo(() => {
    const first = filtered.slice(0, MAX_VISIBLE_OPTIONS);
    const selected = !query && value ? options.find((option) => option.value === value) : undefined;
    return selected && !first.some((option) => option.value === value)
      ? [selected, ...first.slice(0, MAX_VISIBLE_OPTIONS - 1)]
      : first;
  }, [filtered, options, query, value]);
  const entries = clearLabel ? [{ value: "", label: clearLabel }, ...visible] : visible;
  const selectedLabel = options.find((option) => option.value === value)?.label ?? (clearLabel && !value ? clearLabel : placeholder);

  function assignTrigger(node: HTMLButtonElement | null) {
    triggerRef.current = node;
    if (typeof forwardedRef === "function") forwardedRef(node);
    else if (forwardedRef) forwardedRef.current = node;
  }

  function close(restoreFocus = false) {
    setOpen(false);
    setSearch("");
    onBlur?.();
    if (restoreFocus) triggerRef.current?.focus();
  }

  function choose(nextValue: string) {
    onChange(nextValue);
    close(true);
  }

  function show() {
    if (disabled) return;
    setSearch("");
    const selectedIndex = visible.findIndex((option) => option.value === value);
    setActiveIndex(selectedIndex < 0 ? 0 : selectedIndex + (clearLabel ? 1 : 0));
    setOpen(true);
  }

  useLayoutEffect(() => {
    if (!open) return;
    function updatePosition() {
      const rect = triggerRef.current?.getBoundingClientRect();
      if (!rect) return;
      const below = window.innerHeight - rect.bottom;
      const above = below < 260 && rect.top > below;
      const available = Math.max(160, (above ? rect.top : below) - 12);
      setPosition({
        left: Math.max(8, Math.min(rect.left, window.innerWidth - Math.min(rect.width, window.innerWidth - 16) - 8)),
        width: Math.min(rect.width, window.innerWidth - 16),
        top: rect.bottom + 4,
        bottom: window.innerHeight - rect.top + 4,
        above,
        maxHeight: Math.min(320, available),
      });
    }
    updatePosition();
    window.addEventListener("resize", updatePosition);
    window.addEventListener("scroll", updatePosition, true);
    return () => {
      window.removeEventListener("resize", updatePosition);
      window.removeEventListener("scroll", updatePosition, true);
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    searchRef.current?.focus();
    function onOutsidePointerDown(event: PointerEvent) {
      const target = event.target as Node;
      if (!anchorRef.current?.contains(target) && !panelRef.current?.contains(target)) {
        setOpen(false);
        setSearch("");
        onBlur?.();
      }
    }
    document.addEventListener("pointerdown", onOutsidePointerDown);
    return () => document.removeEventListener("pointerdown", onOutsidePointerDown);
  }, [onBlur, open]);

  useEffect(() => {
    if (!open) return;
    const option = document.getElementById(`${listboxId}-option-${activeIndex}`);
    option?.scrollIntoView?.({ block: "nearest" });
  }, [activeIndex, listboxId, open, search]);

  function onSearchKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActiveIndex((current) => Math.min(current + 1, Math.max(entries.length - 1, 0)));
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActiveIndex((current) => Math.max(current - 1, 0));
    } else if (event.key === "Home") {
      event.preventDefault();
      setActiveIndex(0);
    } else if (event.key === "End") {
      event.preventDefault();
      setActiveIndex(Math.max(entries.length - 1, 0));
    } else if (event.key === "Enter") {
      event.preventDefault();
      const selected = entries[activeIndex];
      if (selected) choose(selected.value);
    } else if (event.key === "Escape") {
      event.preventDefault();
      close(true);
    }
  }

  return (
    <div ref={anchorRef} className="relative">
      <button
        ref={assignTrigger}
        id={id}
        type="button"
        role="combobox"
        aria-label={label}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? listboxId : undefined}
        aria-invalid={invalid || undefined}
        disabled={disabled}
        onClick={() => open ? close() : show()}
        onKeyDown={(event) => {
          if (event.key === "ArrowDown" || event.key === "ArrowUp") {
            event.preventDefault();
            if (!open) show();
          } else if (event.key === "Escape" && open) {
            event.preventDefault();
            close(true);
          }
        }}
        className={cn(
          "flex h-11 w-full cursor-pointer items-center justify-between gap-2 rounded-xl border border-input bg-card px-3 text-left text-sm text-foreground shadow-sm transition-colors hover:border-primary/40 focus-visible:border-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/20 disabled:cursor-not-allowed disabled:opacity-50",
          invalid && "border-destructive",
        )}
      >
        <span className={cn("truncate", !value && !clearLabel && "text-muted-foreground")}>{selectedLabel}</span>
        <ChevronsUpDown aria-hidden="true" className="size-4 shrink-0 text-muted-foreground" />
      </button>
      {open && createPortal(
        <div
          ref={panelRef}
          className="fixed z-[60] flex flex-col overflow-hidden rounded-xl border border-border bg-popover p-1 shadow-xl"
          style={{
            left: position.left,
            width: position.width,
            ...(position.above ? { bottom: position.bottom } : { top: position.top }),
            maxHeight: position.maxHeight,
          }}
        >
          <div className="relative shrink-0 border-b border-border">
            <Search aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <input
              ref={searchRef}
              type="search"
              aria-label={searchPlaceholder}
              aria-controls={listboxId}
              aria-activedescendant={entries[activeIndex] ? `${listboxId}-option-${activeIndex}` : undefined}
              value={search}
              onChange={(event) => {
                const next = event.target.value;
                setSearch(next);
                setActiveIndex(clearLabel && next.trim() ? 1 : 0);
              }}
              onKeyDown={onSearchKeyDown}
              placeholder={searchPlaceholder}
              className="h-11 w-full bg-transparent py-2 pl-9 pr-3 text-sm text-popover-foreground outline-none placeholder:text-muted-foreground"
            />
          </div>
          <div id={listboxId} role="listbox" aria-label={label} className="min-h-0 flex-1 overflow-y-auto p-1">
            {entries.map((option, index) => (
              <button
                key={option.value}
                id={`${listboxId}-option-${index}`}
                type="button"
                role="option"
                aria-selected={value === option.value}
                onMouseEnter={() => setActiveIndex(index)}
                onClick={() => choose(option.value)}
                className={cn(
                  "flex w-full cursor-pointer items-center justify-between gap-2 rounded-lg px-3 py-2.5 text-left text-sm text-popover-foreground outline-none",
                  activeIndex === index && "bg-accent text-accent-foreground",
                  value === option.value && "font-semibold",
                )}
              >
                <span className="truncate">{option.label}</span>
                {value === option.value && <Check aria-hidden="true" className="size-4 shrink-0 text-primary" />}
              </button>
            ))}
            {!filtered.length && <p className="px-3 py-6 text-center text-sm text-muted-foreground">{emptyMessage}</p>}
            {filtered.length > MAX_VISIBLE_OPTIONS && (
              <p className="px-3 py-2 text-xs text-muted-foreground">Mostrando {MAX_VISIBLE_OPTIONS} opções. Refine a pesquisa para encontrar outras.</p>
            )}
          </div>
        </div>,
        document.body,
      )}
    </div>
  );
});
