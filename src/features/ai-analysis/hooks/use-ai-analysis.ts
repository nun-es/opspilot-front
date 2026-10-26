import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import * as aiApi from "@/features/ai-analysis/api/ai-analysis-api";
import { ticketKeys, useTicketDetails } from "@/features/tickets/hooks/use-ticket-queries";
import { getProblemDetail } from "@/lib/api-client";

export const aiAnalysisKeys = {
  analysis: (ticketId: string) => ["tickets", ticketId, "ai-analysis"] as const,
};
export const AI_ANALYSIS_POLL_INTERVAL_MS = 5_000;
export function getAiAnalysisPollingInterval(status?: string) { return status === "PENDING" || status === "PROCESSING" ? AI_ANALYSIS_POLL_INTERVAL_MS : false; }

export function useTicketAiAnalysis(ticketId: string) {
  return useQuery({
    queryKey: aiAnalysisKeys.analysis(ticketId),
    queryFn: () => aiApi.getTicketAiAnalysis(ticketId),
    enabled: Boolean(ticketId),
    retry: (failureCount, error) => getProblemDetail(error)?.status !== 404 && failureCount < 1,
    refetchInterval: (query) => getAiAnalysisPollingInterval(query.state.data?.status),
  });
}

export function useAcceptTicketAiAnalysis(ticketId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => aiApi.acceptTicketAiAnalysis(ticketId),
    onSuccess: (ticket) => {
      queryClient.setQueryData(ticketKeys.detail(ticketId), ticket);
      void queryClient.invalidateQueries({ queryKey: ticketKeys.all });
      void queryClient.invalidateQueries({ queryKey: ticketKeys.history(ticketId) });
      void queryClient.invalidateQueries({ queryKey: aiAnalysisKeys.analysis(ticketId) });
      void queryClient.invalidateQueries({ queryKey: ["sla-alerts"] });
    },
  });
}

export function useRejectTicketAiAnalysis(ticketId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => aiApi.rejectTicketAiAnalysis(ticketId),
    onSuccess: (analysis) => {
      queryClient.setQueryData(aiAnalysisKeys.analysis(ticketId), analysis);
      void queryClient.invalidateQueries({ queryKey: aiAnalysisKeys.analysis(ticketId) });
    },
  });
}

export function useReferencedTickets(ticketIds: string[]) {
  return useTicketDetails(ticketIds);
}
export function useRetryTicketAiAnalysis(ticketId:string){const queryClient=useQueryClient();return useMutation({mutationFn:()=>aiApi.retryTicketAiAnalysis(ticketId),onSuccess:analysis=>{queryClient.setQueryData(aiAnalysisKeys.analysis(ticketId),analysis);void queryClient.invalidateQueries({queryKey:aiAnalysisKeys.analysis(ticketId)})}})}
