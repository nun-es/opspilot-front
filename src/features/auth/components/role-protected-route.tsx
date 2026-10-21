import { Navigate, Outlet, useLocation } from "react-router-dom";

import { useAuth } from "@/features/auth/auth-context";
import type { Role } from "@/types/auth";

interface RoleProtectedRouteProps {
  allowedRoles: Role[];
  redirectTo?: string;
}

export function RoleProtectedRoute({ allowedRoles, redirectTo = "/tickets" }: RoleProtectedRouteProps) {
  const { hasAnyRole } = useAuth();
  const location = useLocation();
  if (!hasAnyRole(...allowedRoles)) {
    return <Navigate to={redirectTo} replace state={{ deniedFrom: location.pathname }} />;
  }
  return <Outlet />;
}
