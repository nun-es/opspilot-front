import { apiClient } from "@/lib/api-client";
import type { MeResponse } from "@/types/auth";

export async function updateProfile(name: string) {
  const { data } = await apiClient.patch<MeResponse>("/users/me", { name });
  return data;
}

export async function changePassword(currentPassword: string, newPassword: string) {
  await apiClient.post("/users/me/change-password", { currentPassword, newPassword });
}
