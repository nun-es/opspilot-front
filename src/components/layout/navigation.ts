import type { LucideIcon } from "lucide-react";
import { Gauge, Headphones, ShieldCheck, UsersRound, UserRoundCog, Wrench } from "lucide-react";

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
  { label: "Equipes", icon: UsersRound, roles: ["ADMIN", "MANAGER"], available: false },
  { label: "Serviços", icon: Wrench, roles: ["ADMIN", "MANAGER"], available: false },
  { label: "Alertas de SLA", icon: ShieldCheck, roles: ["ADMIN", "MANAGER", "AGENT"], available: true, href: "/sla-alerts" },
  { label: "Usuários", icon: UserRoundCog, roles: ["ADMIN"], available: false },
];

export const roleLabels: Record<Role, string> = {
  ADMIN: "Administrador",
  MANAGER: "Gestor",
  AGENT: "Agente",
  CUSTOMER: "Cliente",
};
