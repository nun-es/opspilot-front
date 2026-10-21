import { apiClient } from "@/lib/api-client";
import type { LoginRequest, LoginResponse, MeResponse } from "@/types/auth";

export async function login(credentials: LoginRequest) {
  const { data } = await apiClient.post<LoginResponse>("/auth/login", credentials);
  return data;
}

export async function getMe() {
  const { data } = await apiClient.get<MeResponse>("/auth/me");
  return data;
}

export async function activateAccount(token: string, password: string) {
  await apiClient.post("/auth/activate", { token, password });
}
