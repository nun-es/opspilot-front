import { apiClient } from "@/lib/api-client";
import type { Tenant } from "@/types/auth";

export async function getOrganization() {
  return (await apiClient.get<Tenant>("/organizations/me")).data;
}

export async function updateOrganization(name: string) {
  return (await apiClient.patch<Tenant>("/organizations/me", { name })).data;
}
