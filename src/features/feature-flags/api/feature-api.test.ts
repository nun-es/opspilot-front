import { beforeEach, describe, expect, it, vi } from "vitest";

const http = vi.hoisted(() => ({ get: vi.fn() }));
vi.mock("@/lib/api-client", () => ({ apiClient: http }));

import * as api from "@/features/feature-flags/api/feature-api";

describe("feature API", () => {
  beforeEach(() => http.get.mockReset());

  it("reads the enabled features from GET /features", async () => {
    http.get.mockResolvedValue({ data: { ticketAttachmentsEnabled: true } });
    await expect(api.getFeatures()).resolves.toEqual({ ticketAttachmentsEnabled: true });
    expect(http.get).toHaveBeenCalledWith("/features");
  });
});
