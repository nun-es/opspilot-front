import { Building2, ChevronDown, LogOut, Menu, UserRound } from "lucide-react";
import { useLocation } from "react-router-dom";

import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { useAuth } from "@/features/auth/auth-context";
import { initials } from "@/lib/utils";

interface AppHeaderProps { onOpenMenu: () => void }

export function AppHeader({ onOpenMenu }: AppHeaderProps) {
  const { user, logout } = useAuth();
  const location = useLocation();
  if (!user) return null;

  const title = location.pathname === "/tickets/new" ? "Novo ticket" : location.pathname.startsWith("/tickets/") ? "Detalhes do ticket" : location.pathname === "/tickets" ? "Tickets" : location.pathname === "/sla-alerts" ? "Alertas de SLA" : location.pathname === "/dashboard" ? "Dashboard gerencial" : location.pathname.startsWith("/teams/") ? "Detalhes da equipe" : location.pathname === "/teams" ? "Equipes" : location.pathname === "/services" ? "Serviços gerenciados" : location.pathname === "/sla-policies" ? "Políticas de SLA" : location.pathname === "/users" ? "Usuários" : "Visão geral";

  return (
    <header className="sticky top-0 z-30 flex h-[76px] items-center justify-between border-b bg-white/90 px-4 backdrop-blur-md sm:px-6 lg:px-8">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="icon" className="lg:hidden" onClick={onOpenMenu} aria-label="Abrir navegação">
          <Menu className="h-5 w-5" />
        </Button>
        <div>
          <p className="text-xs font-medium text-slate-400">Área de trabalho</p>
          <h1 className="text-base font-bold text-slate-900 sm:text-lg">{title}</h1>
        </div>
      </div>

      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button className="flex items-center gap-2 rounded-lg p-1.5 text-left transition-colors hover:bg-slate-100 sm:gap-3" aria-label="Abrir menu do perfil">
            <Avatar><AvatarFallback>{initials(user.name)}</AvatarFallback></Avatar>
            <span className="hidden min-w-0 sm:block">
              <span className="block max-w-40 truncate text-sm font-semibold text-slate-800">{user.name}</span>
              <span className="block max-w-40 truncate text-xs text-slate-400">{user.tenant.name}</span>
            </span>
            <ChevronDown className="hidden h-4 w-4 text-slate-400 sm:block" />
          </button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-64">
          <DropdownMenuLabel className="py-2 font-normal">
            <span className="block truncate text-sm font-semibold text-slate-800">{user.name}</span>
            <span className="mt-0.5 block truncate text-xs font-normal text-slate-500">{user.email}</span>
          </DropdownMenuLabel>
          <DropdownMenuSeparator />
          <DropdownMenuItem disabled><UserRound className="h-4 w-4" /> Perfil <span className="ml-auto text-[10px] uppercase text-slate-400">Em breve</span></DropdownMenuItem>
          <DropdownMenuItem disabled><Building2 className="h-4 w-4" /> {user.tenant.name}</DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem onSelect={logout} className="text-red-600 focus:bg-red-50 focus:text-red-700"><LogOut className="h-4 w-4" /> Sair</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </header>
  );
}
