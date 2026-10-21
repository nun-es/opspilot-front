import type { ReactNode } from "react";

interface AdminPageHeaderProps { eyebrow: string; title: string; description: string; actions?: ReactNode }

export function AdminPageHeader({ eyebrow, title, description, actions }: AdminPageHeaderProps) {
  return <div className="page-heading"><div><p className="page-eyebrow">{eyebrow}</p><h2 className="page-title">{title}</h2><p className="page-description">{description}</p></div>{actions && <div className="shrink-0">{actions}</div>}</div>;
}
