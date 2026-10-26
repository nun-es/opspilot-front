import type { LucideIcon } from "lucide-react";
import { CalendarClock, Gauge, Headphones, Siren, ShieldCheck, TimerReset, UsersRound, UserRoundCog, Wrench } from "lucide-react";

import type { Role } from "@/types/auth";

export interface NavigationItem {
  label: string;
  icon: LucideIcon;
  roles: Role[];
  available: boolean;
  href?: string;
}

export const navigationItems: NavigationItem[] = [
  { label: "Dashboard", icon: Gauge, roles: ["ADMIN", "MANAGER"], available: true, href: "/dashboard" },
  { label: "Tickets", icon: Headphones, roles: ["ADMIN", "MANAGER", "AGENT", "CUSTOMER"], available: true, href: "/tickets" },
  { label: "Incidentes", icon: Siren, roles: ["ADMIN", "MANAGER", "AGENT"], available: true, href: "/incidents" },
  { label: "Equipes", icon: UsersRound, roles: ["ADMIN", "MANAGER"], available: true, href: "/teams" },
  { label: "Serviços", icon: Wrench, roles: ["ADMIN", "MANAGER"], available: true, href: "/services" },
  { label: "Políticas de SLA", icon: TimerReset, roles: ["ADMIN", "MANAGER"], available: true, href: "/sla-policies" },
  { label: "Calendários", icon: CalendarClock, roles: ["ADMIN", "MANAGER"], available: true, href: "/business-calendars" },
  { label: "Escalonamentos", icon: Siren, roles: ["ADMIN", "MANAGER"], available: true, href: "/escalation-policies" },
  { label: "Alertas de SLA", icon: ShieldCheck, roles: ["ADMIN", "MANAGER", "AGENT"], available: true, href: "/sla-alerts" },
  { label: "Usuários", icon: UserRoundCog, roles: ["ADMIN"], available: true, href: "/users" },
];

export const roleLabels: Record<Role, string> = {
  ADMIN: "Administrador",
  MANAGER: "Gestor",
  AGENT: "Agente",
  CUSTOMER: "Cliente",
};
