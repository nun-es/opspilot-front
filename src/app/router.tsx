import { lazy, Suspense, type ReactNode } from "react";
import { createBrowserRouter, Navigate } from "react-router-dom";

import { AppShell } from "@/components/layout/app-shell";
import { Spinner } from "@/components/ui/spinner";
import { ProtectedRoute } from "@/features/auth/components/protected-route";

const LoginPage = lazy(() => import("@/features/auth/pages/login-page").then((module) => ({ default: module.LoginPage })));
const WorkspacePage = lazy(() => import("@/features/workspace/pages/workspace-page").then((module) => ({ default: module.WorkspacePage })));

function RouteLoader() {
  return <div className="flex min-h-64 items-center justify-center" aria-live="polite"><Spinner className="h-5 w-5 text-primary" /><span className="sr-only">Carregando página</span></div>;
}

function suspended(element: ReactNode) {
  return <Suspense fallback={<RouteLoader />}>{element}</Suspense>;
}

export const router = createBrowserRouter([
  { path: "/login", element: suspended(<LoginPage />) },
  {
    element: <ProtectedRoute />,
    children: [{ element: <AppShell />, children: [{ index: true, element: suspended(<WorkspacePage />) }] }],
  },
  { path: "*", element: <Navigate to="/" replace /> },
]);
