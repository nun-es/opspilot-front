import { beforeEach, describe, expect, it, vi } from "vitest";

const http = vi.hoisted(() => ({ get: vi.fn() }));
vi.mock("@/lib/api-client", () => ({ apiClient: http }));

import * as api from "@/features/sla/api/sla-alert-api";
import { makeSlaAlert, makeSlaAlertPage } from "@/features/sla/test/sla-alert-factories";

describe("SLA alerts API", () => {
  beforeEach(() => http.get.mockReset().mockResolvedValue({ data: makeSlaAlertPage([makeSlaAlert()]) }));

  it("uses backend pagination and deterministic sorting", async () => {
    await api.listSlaAlerts({ page: 2, size: 12 });
    expect(http.get).toHaveBeenCalledWith("/sla-alerts", { params: { page: 2, size: 12, sort: "createdAt,desc" } });
  });

  it("loads alert details and ticket-scoped history", async () => {
    await api.getSlaAlert("alert-id");
    await api.listTicketSlaAlerts("ticket-id", { page: 1, size: 10 });
    expect(http.get.mock.calls).toEqual([["/sla-alerts/alert-id"], ["/tickets/ticket-id/sla-alerts", { params: { page: 1, size: 10, sort: "createdAt,desc" } }]]);
  });
});
