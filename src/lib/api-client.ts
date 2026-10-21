import axios, { AxiosError } from "axios";

import { authToken } from "@/lib/auth-token";
import type { ProblemDetail } from "@/types/http";

let unauthorizedHandler: (() => void) | undefined;

export const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "/api/v1",
  headers: { Accept: "application/json" },
  timeout: 15_000,
});

apiClient.interceptors.request.use((config) => {
  const token = authToken.get();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  (error: AxiosError) => {
    if (error.response?.status === 401 && authToken.get()) {
      unauthorizedHandler?.();
    }
    return Promise.reject(error);
  },
);

export function onUnauthorized(handler?: () => void) {
  unauthorizedHandler = handler;
}

export function getProblemDetail(error: unknown): ProblemDetail | undefined {
  if (!axios.isAxiosError(error)) return undefined;
  const data: unknown = error.response?.data;
  if (!data || typeof data !== "object") return undefined;
  return data as ProblemDetail;
}

export function getErrorMessage(
  error: unknown,
  fallback = "Não foi possível concluir a solicitação.",
) {
  if (axios.isAxiosError(error) && !error.response) {
    return "Não foi possível conectar ao servidor. Verifique sua conexão e tente novamente.";
  }
  return getProblemDetail(error)?.detail || fallback;
}
