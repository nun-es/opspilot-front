import { roles, type Role } from "@/types/auth";

interface JwtPayload {
  sub?: string;
  exp?: number;
  roles?: unknown;
}

export function getTokenSubject(token: string) {
  return decodePayload(token)?.sub || "";
}

function decodePayload(token: string): JwtPayload | null {
  try {
    const encoded = token.split(".")[1];
    if (!encoded) return null;
    const normalized = encoded.replace(/-/g, "+").replace(/_/g, "/");
    const padded = normalized.padEnd(Math.ceil(normalized.length / 4) * 4, "=");
    return JSON.parse(atob(padded)) as JwtPayload;
  } catch {
    return null;
  }
}

export function getTokenRoles(token: string): Role[] {
  const payload = decodePayload(token);
  if (!Array.isArray(payload?.roles)) return [];
  return payload.roles.filter((role): role is Role =>
    roles.includes(role as Role),
  );
}

export function isTokenExpired(token: string) {
  const exp = decodePayload(token)?.exp;
  return typeof exp !== "number" || exp * 1000 <= Date.now();
}
