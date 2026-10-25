import type { ReactNode } from "react";
import { PageInfoPopover } from "@/components/layout/page-info-popover";
import type { PageInfo } from "@/components/layout/page-info";

interface AdminPageHeaderProps { eyebrow: string; title: string; description: string; info: PageInfo; actions?: ReactNode }

export function AdminPageHeader({ eyebrow, title, description, info, actions }: AdminPageHeaderProps) {
  return <div className="page-heading"><div><p className="page-eyebrow">{eyebrow}</p><div className="page-title-row"><h2 className="page-title">{title}</h2><PageInfoPopover {...info} /></div><p className="page-description">{description}</p></div>{actions && <div className="shrink-0">{actions}</div>}</div>;
}
