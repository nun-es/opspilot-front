import type { Features } from "@/features/feature-flags/types/features";
import { apiClient } from "@/lib/api-client";

export async function getFeatures() {
  return (await apiClient.get<Features>("/features")).data;
}
