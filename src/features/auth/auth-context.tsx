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

interface AuthContextValue {
  user: AuthUser | null;
  isAuthenticated: boolean;
  isRestoring: boolean;
  login: (credentials: LoginRequest) => Promise<void>;
  logout: () => void;
  hasAnyRole: (...roles: Role[]) => boolean;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: PropsWithChildren) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isRestoring, setIsRestoring] = useState(true);
  const restoreStarted = useRef(false);

  const logout = useCallback(() => {
    authToken.clear();
    setUser(null);
  }, []);

  useEffect(() => {
    onUnauthorized(logout);
    return () => onUnauthorized(undefined);
  }, [logout]);

  useEffect(() => {
    if (restoreStarted.current) return;
    restoreStarted.current = true;
    const restoreSession = async () => {
      const token = authToken.get();
      if (!token || isTokenExpired(token)) {
        authToken.clear();
        setIsRestoring(false);
        return;
      }

      try {
        const profile = await getMe();
        setUser({ ...profile, id: getTokenSubject(token), roles: getTokenRoles(token) });
      } catch {
        authToken.clear();
      } finally {
        setIsRestoring(false);
      }
    };

    void restoreSession();
  }, []);

  const login = useCallback(async (credentials: LoginRequest) => {
    const { token } = await loginRequest(credentials);
    authToken.set(token);
    try {
      const profile = await getMe();
      setUser({ ...profile, id: getTokenSubject(token), roles: getTokenRoles(token) });
    } catch (error) {
      authToken.clear();
      throw error;
    }
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      isAuthenticated: Boolean(user),
      isRestoring,
      login,
      logout,
      hasAnyRole: (...allowedRoles) =>
        Boolean(user?.roles.some((role) => allowedRoles.includes(role))),
    }),
    [isRestoring, login, logout, user],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used inside AuthProvider");
  return context;
}
