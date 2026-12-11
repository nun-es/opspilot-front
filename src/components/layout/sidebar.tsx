import { CircleGauge, Settings2 } from "lucide-react";
import { Link, NavLink } from "react-router-dom";

import { Brand } from "@/components/brand/brand-mark";
import { navigationItems, roleLabels, type NavigationItem } from "@/components/layout/navigation";
import { useId } from "react";

import { useAuth } from "@/features/auth/auth-context";
import { cn, initials } from "@/lib/utils";

interface SidebarProps { onNavigate?: () => void }

const operations = ["/dashboard", "/tickets", "/incidents", "/sla-alerts"];

export function Sidebar({ onNavigate }: SidebarProps) {
  const { user } = useAuth();
  const visibleItems = navigationItems.filter((item) =>
    item.roles.some((role) => user?.roles.includes(role)),
  );
  const canViewOrganization = Boolean(user?.roles.some((role) => role === "ADMIN" || role === "MANAGER"));
  const organizationCard = <>
    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-teal-400/15 text-xs font-bold text-teal-200">{initials(user?.tenant.name || "OP")}</span>
    <div className="min-w-0"><p className="truncate text-xs font-semibold text-slate-100">{user?.tenant.name}</p><p className="mt-0.5 truncate text-[11px] text-slate-400">{user?.roles[0] ? roleLabels[user.roles[0]] : "Minha organização"}</p></div>
  </>;

  return (
    <div className="flex h-full flex-col bg-[hsl(var(--sidebar))] text-slate-300">
      <div className="flex h-20 items-center border-b border-white/10 px-6">
        <Brand inverted />
      </div>

      <nav aria-label="Navegação principal" className="flex-1 space-y-7 overflow-y-auto px-3 py-7">
        <div className="space-y-1">
          <p className="mb-2 px-3 text-[10px] font-bold uppercase tracking-[0.19em] text-slate-500">Seu espaço</p>
          <NavLink to="/" end onClick={onNavigate} className={({ isActive }) => navClass(isActive)}>
            <CircleGauge className="h-[18px] w-[18px]" /> Visão geral
          </NavLink>
          <NavLink to="/settings" onClick={onNavigate} className={({ isActive }) => navClass(isActive)}>
            <Settings2 className="h-[18px] w-[18px]" /> Configurações
          </NavLink>
        </div>

        <NavGroup title="Operação" items={visibleItems.filter((item) => item.href && operations.includes(item.href))} onNavigate={onNavigate} />
        <NavGroup title="Administração" items={visibleItems.filter((item) => !item.href || !operations.includes(item.href))} onNavigate={onNavigate} />
      </nav>

      <div className="border-t border-white/10 p-4">
        {canViewOrganization
          ? <Link to="/organization" onClick={onNavigate} className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/[0.045] p-3 transition-colors hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-300">{organizationCard}</Link>
          : <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/[0.045] p-3">{organizationCard}</div>}
      </div>
    </div>
  );
}

function NavGroup({ title, items, onNavigate }: { title: string; items: NavigationItem[]; onNavigate?: () => void }) {
  const titleId = useId();
  if (!items.length) return null;

  return (
    <div role="group" aria-labelledby={titleId}>
      <p id={titleId} className="mb-2 px-3 text-[10px] font-bold uppercase tracking-[0.19em] text-slate-500">{title}</p>
      <div className="space-y-1">
        {items.map((item) => {
          const Icon = item.icon;
          if (item.available && item.href) {
            return (
              <NavLink key={item.label} to={item.href} onClick={onNavigate} className={({ isActive }) => navClass(isActive)}>
                <Icon className="h-[18px] w-[18px]" /> {item.label}
              </NavLink>
            );
          }
          return (
            <div key={item.label} aria-disabled="true" className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-slate-600">
              <Icon className="h-[18px] w-[18px]" /> {item.label}
              <span className="ml-auto text-[10px]">Em breve</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function navClass(isActive: boolean) {
  return cn(
    "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
    isActive
      ? "bg-white/[0.08] font-semibold text-white ring-1 ring-inset ring-white/10 [&>svg]:text-teal-300"
      : "text-slate-400 hover:bg-white/[0.06] hover:text-white",
  );
}
