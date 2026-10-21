import { act, renderHook, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { PropsWithChildren } from "react";

import { makeAiAnalysis } from "@/features/ai-analysis/test/ai-analysis-factories";
import { makeTicket } from "@/features/tickets/test/ticket-factories";

const api = vi.hoisted(() => ({ get: vi.fn(), accept: vi.fn(), reject: vi.fn() }));
vi.mock("@/features/ai-analysis/api/ai-analysis-api", () => ({
  getTicketAiAnalysis: api.get,
  acceptTicketAiAnalysis: api.accept,
  rejectTicketAiAnalysis: api.reject,
}));

import { AI_ANALYSIS_POLL_INTERVAL_MS, aiAnalysisKeys, getAiAnalysisPollingInterval, useAcceptTicketAiAnalysis, useTicketAiAnalysis } from "@/features/ai-analysis/hooks/use-ai-analysis";
import { ticketKeys } from "@/features/tickets/hooks/use-ticket-queries";

describe("AI analysis queries", () => {
  let queryClient: QueryClient;
  let wrapper: ({ children }: PropsWithChildren) => JSX.Element;

  beforeEach(() => {
    queryClient = new QueryClient({ defaultOptions: { queries: { retry: false }, mutations: { retry: false } } });
    wrapper = ({ children }) => <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>;
    api.get.mockReset(); api.accept.mockReset(); api.reject.mockReset();
  });

  afterEach(() => { queryClient.clear(); });

  it("polls only while analysis is pending", () => {
    expect(getAiAnalysisPollingInterval("PENDING")).toBe(AI_ANALYSIS_POLL_INTERVAL_MS);
    expect(getAiAnalysisPollingInterval("COMPLETED")).toBe(false);
    expect(getAiAnalysisPollingInterval("FAILED")).toBe(false);
    expect(getAiAnalysisPollingInterval()).toBe(false);
  });

  it("cancels polling when the component unmounts", async () => {
    api.get.mockResolvedValue(makeAiAnalysis({ status: "PENDING" }));
    const { result, unmount } = renderHook(() => useTicketAiAnalysis("ticket-id"), { wrapper });
    await waitFor(() => expect(result.current.data?.status).toBe("PENDING"));
    expect(api.get).toHaveBeenCalledOnce();
    unmount();
    expect(queryClient.getQueryCache().find({ queryKey: aiAnalysisKeys.analysis("ticket-id") })?.getObserversCount()).toBe(0);
  });

  it("refreshes ticket, history, analysis and SLA caches after acceptance", async () => {
    const ticket = makeTicket();
    api.accept.mockResolvedValue(ticket);
    const invalidate = vi.spyOn(queryClient, "invalidateQueries");
    const { result } = renderHook(() => useAcceptTicketAiAnalysis(ticket.id), { wrapper });
    await act(async () => { await result.current.mutateAsync(); });
    expect(queryClient.getQueryData(ticketKeys.detail(ticket.id))).toEqual(ticket);
    expect(invalidate).toHaveBeenCalledWith({ queryKey: ticketKeys.history(ticket.id) });
    expect(invalidate).toHaveBeenCalledWith({ queryKey: aiAnalysisKeys.analysis(ticket.id) });
    expect(invalidate).toHaveBeenCalledWith({ queryKey: ["sla-alerts"] });
  });
});
