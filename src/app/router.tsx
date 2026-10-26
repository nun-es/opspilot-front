import { lazy, Suspense, type ReactNode } from "react";
import { createBrowserRouter } from "react-router-dom";

import { AppShell } from "@/components/layout/app-shell";
import { UnexpectedErrorPage } from "@/app/error-page";
import { Spinner } from "@/components/ui/spinner";
import { ProtectedRoute } from "@/features/auth/components/protected-route";
import { RoleProtectedRoute } from "@/features/auth/components/role-protected-route";

const LoginPage = lazy(() => import("@/features/auth/pages/login-page").then((module) => ({ default: module.LoginPage })));
const WorkspacePage = lazy(() => import("@/features/workspace/pages/workspace-page").then((module) => ({ default: module.WorkspacePage })));
const TicketListPage = lazy(() => import("@/features/tickets/pages/ticket-list-page").then((module) => ({ default: module.TicketListPage })));
const CreateTicketPage = lazy(() => import("@/features/tickets/pages/create-ticket-page").then((module) => ({ default: module.CreateTicketPage })));
const TicketDetailPage = lazy(() => import("@/features/tickets/pages/ticket-detail-page").then((module) => ({ default: module.TicketDetailPage })));
const IncidentListPage = lazy(() => import("@/features/incidents/pages/incident-list-page").then((module) => ({ default: module.IncidentListPage })));
const IncidentDetailPage = lazy(() => import("@/features/incidents/pages/incident-detail-page").then((module) => ({ default: module.IncidentDetailPage })));
const SlaAlertsPage = lazy(() => import("@/features/sla/pages/sla-alerts-page").then((module) => ({ default: module.SlaAlertsPage })));
const DashboardPage = lazy(() => import("@/features/dashboard/pages/dashboard-page").then((module) => ({ default: module.DashboardPage })));
const ActivateAccountPage = lazy(() => import("@/features/auth/pages/activate-account-page").then((module) => ({ default: module.ActivateAccountPage })));
const TeamsPage = lazy(() => import("@/features/admin/pages/teams-page").then((module) => ({ default: module.TeamsPage })));
const TeamDetailPage = lazy(() => import("@/features/admin/pages/team-detail-page").then((module) => ({ default: module.TeamDetailPage })));
const ServicesPage = lazy(() => import("@/features/admin/pages/services-page").then((module) => ({ default: module.ServicesPage })));
const SlaPoliciesPage = lazy(() => import("@/features/admin/pages/sla-policies-page").then((module) => ({ default: module.SlaPoliciesPage })));
const BusinessCalendarsPage = lazy(() => import("@/features/admin/pages/business-calendars-page").then((module) => ({ default: module.BusinessCalendarsPage })));
const EscalationPoliciesPage = lazy(() => import("@/features/admin/pages/escalation-policies-page").then((module) => ({ default: module.EscalationPoliciesPage })));
const UsersPage = lazy(() => import("@/features/admin/pages/users-page").then((module) => ({ default: module.UsersPage })));
const ProfilePage = lazy(() => import("@/features/profile/pages/profile-page").then((module) => ({ default: module.ProfilePage })));
const SettingsPage = lazy(() => import("@/features/settings/pages/settings-page").then((module) => ({ default: module.SettingsPage })));
const OrganizationPage = lazy(() => import("@/features/organization/pages/organization-page").then((module) => ({ default: module.OrganizationPage })));
const NotFoundPage = lazy(() => import("@/features/workspace/pages/not-found-page").then((module) => ({ default: module.NotFoundPage })));

function RouteLoader() {
  return <div className="flex min-h-64 items-center justify-center" aria-live="polite"><Spinner className="h-5 w-5 text-primary" /><span className="sr-only">Carregando página</span></div>;
}

function suspended(element: ReactNode) {
  return <Suspense fallback={<RouteLoader />}>{element}</Suspense>;
}

export const router = createBrowserRouter([
  {
    path: "/",
    errorElement: <UnexpectedErrorPage />,
    children: [
      { path: "login", element: suspended(<LoginPage />) },
      { path: "activate", element: suspended(<ActivateAccountPage />) },
      {
        element: <ProtectedRoute />,
        children: [{ element: <AppShell />, children: [
          { index: true, element: suspended(<WorkspacePage />) },
          { path: "profile", element: suspended(<ProfilePage />) },
          { path: "settings", element: suspended(<SettingsPage />) },
          { path: "tickets", element: suspended(<TicketListPage />) },
          { path: "tickets/new", element: suspended(<CreateTicketPage />) },
          { path: "tickets/:ticketId", element: suspended(<TicketDetailPage />) },
          { element: <RoleProtectedRoute allowedRoles={["ADMIN", "MANAGER", "AGENT"]} />, children: [
            { path: "incidents", element: suspended(<IncidentListPage />) },
            { path: "incidents/:incidentId", element: suspended(<IncidentDetailPage />) },
          ] },
          { path: "sla-alerts", element: suspended(<SlaAlertsPage />) },
          { element: <RoleProtectedRoute allowedRoles={["ADMIN", "MANAGER"]} />, children: [
            { path: "organization", element: suspended(<OrganizationPage />) },
            { path: "dashboard", element: suspended(<DashboardPage />) },
            { path: "teams", element: suspended(<TeamsPage />) },
            { path: "teams/:teamId", element: suspended(<TeamDetailPage />) },
            { path: "services", element: suspended(<ServicesPage />) },
            { path: "sla-policies", element: suspended(<SlaPoliciesPage />) },
            { path: "business-calendars", element: suspended(<BusinessCalendarsPage />) },
            { path: "escalation-policies", element: suspended(<EscalationPoliciesPage />) },
          ] },
          { element: <RoleProtectedRoute allowedRoles={["ADMIN"]} />, children: [
            { path: "users", element: suspended(<UsersPage />) },
          ] },
        ] }],
      },
      { path: "*", element: suspended(<NotFoundPage />) },
    ],
  },
]);
