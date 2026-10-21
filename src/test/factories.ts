import type { AuthUser, Role } from "@/types/auth";

export function makeUser(roles: Role[] = ["ADMIN"]): AuthUser {
  return {
    id: "115e6213-5794-49cb-94f0-c39fba3f310e",
    name: "Ana Martins",
    email: "ana@acme.com",
    status: "ACTIVE",
    roles,
    tenant: {
      id: "7bf43b9e-76b1-43d6-b5cb-0388c32c105a",
      name: "Acme Tecnologia",
      slug: "acme",
      createdAt: "2026-01-01T00:00:00Z",
      updatedAt: "2026-01-01T00:00:00Z",
    },
  };
}

export function makeToken(roles: Role[] = ["ADMIN"], expiresInSeconds = 3600) {
  const encode = (value: object) => btoa(JSON.stringify(value)).replace(/=/g, "").replace(/\+/g, "-").replace(/\//g, "_");
  return `${encode({ alg: "none" })}.${encode({ sub: "115e6213-5794-49cb-94f0-c39fba3f310e", roles, exp: Math.floor(Date.now() / 1000) + expiresInSeconds })}.signature`;
}
