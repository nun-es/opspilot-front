import { Navigate, Outlet, useLocation } from "react-router-dom";

import { Spinner } from "@/components/ui/spinner";
import { useAuth } from "@/features/auth/auth-context";

export function ProtectedRoute() {
  const { isAuthenticated, isRestoring, sessionExpired } = useAuth();
  const location = useLocation();

  if (isRestoring) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-50 dark:bg-slate-800" aria-live="polite">
        <div className="flex items-center gap-3 text-sm font-medium text-slate-600 dark:text-slate-300">
          <Spinner className="h-5 w-5 text-primary" />
          Restaurando sua sessão…
        </div>
      </main>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location.pathname, sessionExpired }} />;
  }

  return <Outlet />;
}
