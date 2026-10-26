import { Building2, ChevronDown, LogOut, Menu, Plus, Settings2, UserRound } from "lucide-react";
import { Link, useLocation } from "react-router-dom";

import { ThemeToggle } from "@/components/layout/theme-toggle";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { useAuth } from "@/features/auth/auth-context";
import { initials } from "@/lib/utils";
import { NotificationBell } from "@/features/notifications/notification-bell";

interface AppHeaderProps { onOpenMenu: () => void }

function pageContext(pathname: string) {
  if (pathname === "/tickets/new") return { section: "Tickets", title: "Novo ticket" };
  if (pathname.startsWith("/tickets/")) return { section: "Tickets", title: "Detalhes do ticket" };
  if (pathname === "/tickets") return { section: "Operação", title: "Tickets" };
  if (pathname === "/sla-alerts") return { section: "Operação", title: "Alertas de SLA" };
  if (pathname === "/dashboard") return { section: "Operação", title: "Dashboard" };
  if (pathname.startsWith("/teams/")) return { section: "Administração", title: "Detalhes da equipe" };
  if (pathname === "/teams") return { section: "Administração", title: "Equipes" };
  if (pathname === "/services") return { section: "Administração", title: "Serviços" };
  if (pathname === "/sla-policies") return { section: "Administração", title: "Políticas de SLA" };
  if (pathname === "/business-calendars") return { section: "Administração", title: "Calendários de atendimento" };
  if (pathname === "/escalation-policies") return { section: "Administração", title: "Políticas de escalonamento" };
  if (pathname === "/users") return { section: "Administração", title: "Usuários" };
  if (pathname === "/profile") return { section: "Sua conta", title: "Meu perfil" };
  if (pathname === "/settings") return { section: "Sua conta", title: "Configurações" };
  if (pathname === "/organization") return { section: "Administração", title: "Minha organização" };
  return { section: "Seu espaço", title: "Visão geral" };
}

export function AppHeader({ onOpenMenu }: AppHeaderProps) {
  const { user, logout } = useAuth();
  const { pathname } = useLocation();
  if (!user) return null;
  const page = pageContext(pathname);

  return (
    <header className="sticky top-0 z-30 flex h-20 items-center justify-between gap-3 border-b border-border/70 bg-card/90 px-4 backdrop-blur-xl sm:px-6 xl:px-10">
      <div className="flex min-w-0 items-center gap-2 sm:gap-4">
        <Button variant="ghost" size="icon" className="lg:hidden" onClick={onOpenMenu} aria-label="Abrir navegação">
          <Menu className="h-5 w-5" />
        </Button>
        <div className="min-w-0">
          <p className="hidden text-[11px] font-medium text-muted-foreground sm:block">{page.section} <span className="px-1.5 text-border">/</span> OpsPilot</p>
          <h1 className="truncate text-sm font-extrabold tracking-tight text-foreground sm:mt-0.5 sm:text-base">{page.title}</h1>
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-1.5 sm:gap-3">
        {pathname !== "/tickets" && pathname !== "/tickets/new" && <>
          <Button asChild size="sm" className="hidden sm:inline-flex"><Link to="/tickets/new"><Plus className="h-4 w-4" /> Novo ticket</Link></Button>
          <Button asChild size="icon" className="sm:hidden" aria-label="Novo ticket"><Link to="/tickets/new"><Plus className="h-4 w-4" /></Link></Button>
        </>}
        {pathname !== "/tickets" && pathname !== "/tickets/new" && <span className="mx-1 hidden h-6 w-px bg-border sm:block" />}
        <ThemeToggle />
        <NotificationBell />
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button className="flex cursor-pointer items-center gap-2 rounded-xl p-1.5 text-left transition-colors hover:bg-accent sm:gap-3" aria-label="Abrir menu do perfil">
              <Avatar><AvatarFallback>{initials(user.name)}</AvatarFallback></Avatar>
              <span className="hidden min-w-0 md:block">
                <span className="block max-w-36 truncate text-xs font-bold text-foreground">{user.name}</span>
                <span className="block max-w-36 truncate text-[11px] text-muted-foreground">{user.tenant.name}</span>
              </span>
              <ChevronDown className="hidden h-4 w-4 text-muted-foreground md:block" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-64">
            <DropdownMenuLabel className="py-2 font-normal">
              <span className="block truncate text-sm font-semibold text-foreground">{user.name}</span>
              <span className="mt-0.5 block truncate text-xs font-normal text-muted-foreground">{user.email}</span>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem asChild><Link to="/profile"><UserRound className="h-4 w-4" /> Meu perfil</Link></DropdownMenuItem>
            <DropdownMenuItem asChild><Link to="/settings"><Settings2 className="h-4 w-4" /> Configurações</Link></DropdownMenuItem>
            {user.roles.some((role) => role === "ADMIN" || role === "MANAGER")
              ? <DropdownMenuItem asChild><Link to="/organization"><Building2 className="h-4 w-4" /> Minha organização</Link></DropdownMenuItem>
              : <DropdownMenuItem disabled><Building2 className="h-4 w-4" /> {user.tenant.name}</DropdownMenuItem>}
            <DropdownMenuSeparator />
            <DropdownMenuItem onSelect={logout} className="text-red-600 dark:text-red-400 focus:bg-red-50 dark:focus:bg-red-950/40 focus:text-red-700 dark:focus:text-red-300"><LogOut className="h-4 w-4" /> Sair</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}
