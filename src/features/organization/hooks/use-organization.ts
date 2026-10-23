import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import * as organizationApi from "@/features/organization/api/organization-api";
import { useAuth } from "@/features/auth/auth-context";

export const organizationKey = ["organization", "me"] as const;

export function useOrganization() {
  return useQuery({ queryKey: organizationKey, queryFn: organizationApi.getOrganization });
}

export function useUpdateOrganization() {
  const queryClient = useQueryClient();
  const { updateOrganization } = useAuth();
  return useMutation({
    mutationFn: organizationApi.updateOrganization,
    onSuccess: async (tenant) => {
      await queryClient.cancelQueries({ queryKey: organizationKey });
      queryClient.setQueryData(organizationKey, tenant);
      updateOrganization(tenant);
    },
  });
}
