import { act, renderHook } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import type { ReactNode } from "react";
import { describe, expect, it, vi } from "vitest";

const api = vi.hoisted(() => ({ create: vi.fn(), update: vi.fn() }));
vi.mock("@/features/tickets/api/ticket-api", () => ({ createTicket: api.create, updateTicket: api.update }));

import { ticketKeys, useCreateTicket, useUpdateTicket } from "@/features/tickets/hooks/use-ticket-queries";
import { makeTicket, service } from "@/features/tickets/test/ticket-factories";

describe("ticket cache invalidation", () => {
  it("invalidates every paged query and the workspace summary after creation and update", async () => {
    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    const invalidate = vi.spyOn(client, "invalidateQueries");
    const wrapper = ({ children }: { children: ReactNode }) => <QueryClientProvider client={client}>{children}</QueryClientProvider>;
    const ticket = makeTicket();
    api.create.mockResolvedValue(ticket);
    api.update.mockResolvedValue(ticket);
    const created = renderHook(() => useCreateTicket(), { wrapper });
    await act(async () => { await created.result.current.mutateAsync({ title: ticket.title, description: ticket.description, type: ticket.type, priority: ticket.priority, managedServiceId: service.id }); });
    const updated = renderHook(() => useUpdateTicket(ticket.id), { wrapper });
    await act(async () => { await updated.result.current.mutateAsync({ title: ticket.title, description: ticket.description, type: ticket.type }); });
    expect(invalidate).toHaveBeenCalledWith({ queryKey: ticketKeys.all });
    expect(invalidate.mock.calls.filter(([options]) => options?.queryKey === ticketKeys.all)).toHaveLength(2);
  });
});
