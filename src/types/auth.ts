export const roles = ["ADMIN", "MANAGER", "AGENT", "CUSTOMER"] as const;

export type Role = (typeof roles)[number];

export interface Tenant {
  id: string;
  name: string;
  slug: string;
  createdAt: string;
  updatedAt: string;
}

export interface MeResponse {
  name: string;
  email: string;
  status: "INVITED" | "ACTIVE" | "INACTIVE" | "BLOCKED";
  tenant: Tenant;
}

export interface AuthUser extends MeResponse {
  id: string;
  roles: Role[];
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  token: string;
}
