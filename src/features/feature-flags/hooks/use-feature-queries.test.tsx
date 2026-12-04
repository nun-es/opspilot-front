import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { renderHook, waitFor } from "@testing-library/react";
import type { PropsWithChildren } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const api = vi.hoisted(() => ({ getFeatures: vi.fn() }));
vi.mock("@/features/feature-flags/api/feature-api", () => api);

import { useTicketAttachmentsEnabled } from "@/features/feature-flags/hooks/use-feature-queries";

describe("feature queries", () => {
  let client: QueryClient;
  let wrapper: ({ children }: PropsWithChildren) => JSX.Element;

  beforeEach(() => {
    client = new QueryClient();
    wrapper = ({ children }) => <QueryClientProvider client={client}>{children}</QueryClientProvider>;
    api.getFeatures.mockReset();
  });
  afterEach(() => client.clear());

  it("keeps attachments hidden while the features are loading", () => {
    api.getFeatures.mockReturnValue(new Promise(() => undefined));
    const { result } = renderHook(() => useTicketAttachmentsEnabled(), { wrapper });
    expect(result.current).toBe(false);
  });

  it("enables attachments when the backend reports them enabled", async () => {
    api.getFeatures.mockResolvedValue({ ticketAttachmentsEnabled: true });
    const { result } = renderHook(() => useTicketAttachmentsEnabled(), { wrapper });
    await waitFor(() => expect(result.current).toBe(true));
  });

  it("keeps attachments hidden when the backend reports them disabled", async () => {
    api.getFeatures.mockResolvedValue({ ticketAttachmentsEnabled: false });
    const { result } = renderHook(() => useTicketAttachmentsEnabled(), { wrapper });
    await waitFor(() => expect(api.getFeatures).toHaveBeenCalled());
    await waitFor(() => expect(client.isFetching()).toBe(0));
    expect(result.current).toBe(false);
  });

  it("keeps attachments hidden when the features cannot be loaded", async () => {
    api.getFeatures.mockRejectedValue(new Error("not found"));
    const { result } = renderHook(() => useTicketAttachmentsEnabled(), { wrapper });
    await waitFor(() => expect(api.getFeatures).toHaveBeenCalled());
    await waitFor(() => expect(client.isFetching()).toBe(0));
    expect(result.current).toBe(false);
  });
});
