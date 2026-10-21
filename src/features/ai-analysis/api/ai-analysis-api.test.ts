import { beforeEach, describe, expect, it, vi } from "vitest";

const http = vi.hoisted(() => ({ get: vi.fn(), post: vi.fn() }));
vi.mock("@/lib/api-client", () => ({ apiClient: http }));

import * as api from "@/features/ai-analysis/api/ai-analysis-api";
import { makeAiAnalysis } from "@/features/ai-analysis/test/ai-analysis-factories";
import { makeTicket } from "@/features/tickets/test/ticket-factories";

describe("AI analysis API", () => {
  beforeEach(() => { http.get.mockReset().mockResolvedValue({ data: makeAiAnalysis() }); http.post.mockReset(); });

  it("queries the persisted asynchronous analysis", async () => {
    await api.getTicketAiAnalysis("ticket-id");
    expect(http.get).toHaveBeenCalledWith("/tickets/ticket-id/ai-analysis");
  });

  it("accepts and rejects through the real review endpoints", async () => {
    http.post.mockResolvedValueOnce({ data: makeTicket() }).mockResolvedValueOnce({ data: makeAiAnalysis({ reviewStatus: "REJECTED" }) });
    await api.acceptTicketAiAnalysis("ticket-id");
    await api.rejectTicketAiAnalysis("ticket-id");
    expect(http.post.mock.calls).toEqual([["/tickets/ticket-id/ai-analysis/accept"], ["/tickets/ticket-id/ai-analysis/reject"]]);
  });
});
