import { useQuery } from "@tanstack/react-query";

import * as attachmentApi from "@/features/attachments/api/attachment-api";

export const attachmentKeys = {
  list: (ticketId: string) => ["tickets", ticketId, "attachments"] as const,
};

export function useTicketAttachments(ticketId: string) {
  return useQuery({
    queryKey: attachmentKeys.list(ticketId),
    queryFn: () => attachmentApi.listAttachments(ticketId),
    enabled: Boolean(ticketId),
    refetchOnMount: "always",
  });
}
