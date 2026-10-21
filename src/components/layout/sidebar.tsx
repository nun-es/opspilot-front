import { CircleGauge } from "lucide-react";
import { NavLink } from "react-router-dom";

import { Brand } from "@/components/brand/brand-mark";
import { navigationItems } from "@/components/layout/navigation";
import { useAuth } from "@/features/auth/auth-context";
import { cn } from "@/lib/utils";

interface SidebarProps { onNavigate?: () => void }

export function Sidebar({ onNavigate }: SidebarProps) {
  const { user } = useAuth();
  const visibleItems = navigationItems.filter((item) =>
    item.roles.some((role) => user?.roles.includes(role)),
  );

  return (
    <div className="flex h-full flex-col bg-[#0d1525] text-slate-300">
      <div className="flex h-[76px] items-center border-b border-white/[0.07] px-5">
        <Brand inverted />
      </div>

      <nav aria-label="Navegação principal" className="flex-1 overflow-y-auto px-3 py-6">
        <p className="mb-2 px-3 text-[10px] font-bold uppercase tracking-[0.18em] text-slate-500">Workspace</p>
        <NavLink
          to="/"
          end
          onClick={onNavigate}
          className={({ isActive }) => cn(
            "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-semibold transition-colors",
            isActive ? "bg-blue-600 text-white shadow-lg shadow-blue-950/30" : "text-slate-400 hover:bg-white/[0.06] hover:text-white",
          )}
        >
          <CircleGauge className="h-[18px] w-[18px]" />
          Visão geral
        </NavLink>

        <p className="mb-2 mt-7 px-3 text-[10px] font-bold uppercase tracking-[0.18em] text-slate-500">Módulos</p>
        <div className="space-y-1">
          {visibleItems.map((item) => {
            const Icon = item.icon;
            if (item.available && item.href) {
              return (
                <NavLink key={item.label} to={item.href} onClick={onNavigate} className={({ isActive }) => cn(
                  "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                  isActive ? "bg-blue-600 text-white shadow-lg shadow-blue-950/30" : "text-slate-400 hover:bg-white/[0.06] hover:text-white",
                )}>
                  <Icon className="h-[18px] w-[18px]" /> {item.label}
                </NavLink>
              );
            }
            return (
              <div key={item.label} aria-disabled="true" className="flex cursor-not-allowed items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-slate-600">
                <Icon className="h-[18px] w-[18px]" />
                <span>{item.label}</span>
                <span className="ml-auto rounded-full border border-white/[0.07] px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider text-slate-600">Em breve</span>
              </div>
            );
          })}
        </div>
      </nav>

      <div className="border-t border-white/[0.07] p-4">
        <div className="rounded-lg bg-white/[0.04] px-3 py-3">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-300">
            <span className="relative flex h-2 w-2"><span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-50" /><span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" /></span>
            Sessão protegida
          </div>
          <p className="mt-1.5 truncate text-[11px] text-slate-500">{user?.tenant.name}</p>
        </div>
      </div>
    </div>
  );
}
