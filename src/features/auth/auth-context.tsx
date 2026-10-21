import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type PropsWithChildren,
} from "react";

import { authToken } from "@/lib/auth-token";
import { onUnauthorized } from "@/lib/api-client";
import { getTokenRoles, getTokenSubject, isTokenExpired } from "@/lib/jwt";
import type { AuthUser, LoginRequest, Role } from "@/types/auth";
import { getMe, login as loginRequest } from "@/features/auth/api/auth-api";
import { useQueryClient } from "@tanstack/react-query";
import type { MeResponse } from "@/types/auth";

export const meQueryKey = ["auth", "me"] as const;

interface AuthContextValue {
  user: AuthUser | null;
  isAuthenticated: boolean;
  isRestoring: boolean;
  sessionExpired: boolean;
  login: (credentials: LoginRequest) => Promise<void>;
  logout: () => void;
  updateProfile: (profile: MeResponse) => void;
  hasAnyRole: (...roles: Role[]) => boolean;
}

const AuthContext = createContext<AuthContextValue | null>(null);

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
      hasAnyRole: (...allowedRoles) =>
        Boolean(user?.roles.some((role) => allowedRoles.includes(role))),
    }),
    [isRestoring, login, logout, sessionExpired, updateProfile, user],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used inside AuthProvider");
  return context;
}
