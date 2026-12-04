import { useQuery } from "@tanstack/react-query";

import * as featureApi from "@/features/feature-flags/api/feature-api";

export const featureKeys = {
  all: ["features"] as const,
};

export function useFeatures() {
  return useQuery({
    queryKey: featureKeys.all,
    queryFn: featureApi.getFeatures,
    // As funcionalidades dependem da configuração do deploy e não mudam durante a sessão.
    staleTime: Infinity,
    retry: false,
  });
}

/** Anexos só aparecem quando o backend confirma que estão habilitados; carregando ou com erro, ficam ocultos. */
export function useTicketAttachmentsEnabled() {
  return useFeatures().data?.ticketAttachmentsEnabled === true;
}
