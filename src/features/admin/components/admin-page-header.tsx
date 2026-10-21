import type { ReactNode } from "react";

interface AdminPageHeaderProps { eyebrow: string; title: string; description: string; actions?: ReactNode }

export function AdminPageHeader({ eyebrow, title, description, actions }: AdminPageHeaderProps) {
  return <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end"><div><p className="text-xs font-bold uppercase tracking-[0.16em] text-blue-600">{eyebrow}</p><h2 className="mt-2 text-2xl font-extrabold tracking-tight text-slate-950 sm:text-3xl">{title}</h2><p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">{description}</p></div>{actions && <div className="shrink-0">{actions}</div>}</div>;
}
