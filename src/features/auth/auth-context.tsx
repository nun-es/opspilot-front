import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type PropsWithChildren,
} from "react";

import { authToken } from "@/lib/auth-token";
import { onUnauthorized } from "@/lib/api-client";
import { getTokenRoles, getTokenSubject, isTokenExpired } from "@/lib/jwt";
import type { AuthUser, LoginRequest, MeResponse, Tenant } from "@/types/auth";
import { getMe, login as loginRequest } from "@/features/auth/api/auth-api";
import { useQueryClient } from "@tanstack/react-query";
import { AuthContext, type AuthContextValue } from "@/features/auth/auth-context-store";

export { useAuth } from "@/features/auth/auth-context-store";

export const meQueryKey = ["auth", "me"] as const;

export function AuthProvider({ children }: PropsWithChildren) {
  const queryClient = useQueryClient();
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isRestoring, setIsRestoring] = useState(true);
  const [sessionExpired, setSessionExpired] = useState(false);
  const restoreStarted = useRef(false);

  const logout = useCallback(() => {
    authToken.clear();
    queryClient.clear();
    setUser(null);
  }, [queryClient]);

  const updateProfile = useCallback((profile: MeResponse) => {
    queryClient.setQueryData(meQueryKey, profile);
    setUser((current) => current ? { ...current, ...profile } : current);
  }, [queryClient]);

  const updateOrganization = useCallback((tenant: Tenant) => {
    queryClient.setQueryData<MeResponse>(meQueryKey, (current) => current ? { ...current, tenant } : current);
    setUser((current) => current && (current.tenant.name !== tenant.name || current.tenant.updatedAt !== tenant.updatedAt)
      ? { ...current, tenant } : current);
  }, [queryClient]);

  useEffect(() => {
    onUnauthorized(() => { setSessionExpired(true); logout(); });
    return () => onUnauthorized(undefined);
  }, [logout]);

  useEffect(() => {
    if (restoreStarted.current) return;
    restoreStarted.current = true;
    const restoreSession = async () => {
      const token = authToken.get();
      if (!token || isTokenExpired(token)) {
        if (token) setSessionExpired(true);
        authToken.clear();
        setIsRestoring(false);
        return;
      }

      try {
        const profile = await getMe();
        queryClient.setQueryData(meQueryKey, profile);
        setUser({ ...profile, id: getTokenSubject(token), roles: getTokenRoles(token) });
      } catch {
        authToken.clear();
      } finally {
        setIsRestoring(false);
      }
    };

    void restoreSession();
  }, [queryClient]);

  const login = useCallback(async (credentials: LoginRequest) => {
    setSessionExpired(false);
    const { token } = await loginRequest(credentials);
    authToken.set(token);
    try {
      const profile = await getMe();
      queryClient.setQueryData(meQueryKey, profile);
      setUser({ ...profile, id: getTokenSubject(token), roles: getTokenRoles(token) });
    } catch (error) {
      authToken.clear();
      throw error;
    }
  }, [queryClient]);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      isAuthenticated: Boolean(user),
      isRestoring,
      sessionExpired,
      login,
      logout,
      updateProfile,
      updateOrganization,
      hasAnyRole: (...allowedRoles) =>
        Boolean(user?.roles.some((role) => allowedRoles.includes(role))),
    }),
    [isRestoring, login, logout, sessionExpired, updateProfile, updateOrganization, user],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
