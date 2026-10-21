import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, renderHook } from "@testing-library/react";
import type { PropsWithChildren } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const api = vi.hoisted(() => ({ createTeam: vi.fn(), updateTeam: vi.fn(), deleteTeam: vi.fn(), addMember: vi.fn(), removeMember: vi.fn(), createService: vi.fn(), updateService: vi.fn(), status: vi.fn(), deleteService: vi.fn(), createPolicy: vi.fn(), updatePolicy: vi.fn(), deletePolicy: vi.fn(), invite: vi.fn() }));
vi.mock("@/features/admin/api/admin-api", () => ({
  createTeam: api.createTeam, updateTeam: api.updateTeam, deleteTeam: api.deleteTeam, addTeamMember: api.addMember, removeTeamMember: api.removeMember,
  createService: api.createService, updateService: api.updateService, updateServiceStatus: api.status, deleteService: api.deleteService,
  createSlaPolicy: api.createPolicy, updateSlaPolicy: api.updatePolicy, deleteSlaPolicy: api.deletePolicy, inviteUser: api.invite,
  listTeams: vi.fn(), getTeam: vi.fn(), listTeamMembers: vi.fn(), listServices: vi.fn(), listSlaPolicies: vi.fn(), listUsers: vi.fn(),
}));

import { adminKeys, useAddTeamMember, useCreateService, useInviteUser } from "@/features/admin/hooks/use-admin-queries";
import { ticketKeys } from "@/features/tickets/hooks/use-ticket-queries";

describe("admin mutations", () => {
  let client: QueryClient; let wrapper: ({ children }: PropsWithChildren) => JSX.Element;
  beforeEach(() => { client = new QueryClient({ defaultOptions: { mutations: { retry: false } } }); wrapper = ({ children }) => <QueryClientProvider client={client}>{children}</QueryClientProvider>; Object.values(api).forEach((mock) => mock.mockReset().mockResolvedValue({})); });
  it("refreshes member lists after inclusion", async () => { const spy = vi.spyOn(client, "invalidateQueries"); const { result } = renderHook(() => useAddTeamMember("t1"), { wrapper }); await act(async () => { await result.current.mutateAsync("u1"); }); expect(spy).toHaveBeenCalledWith({ queryKey: ticketKeys.members("t1") }); });
  it("refreshes services after creation", async () => { const spy = vi.spyOn(client, "invalidateQueries"); const { result } = renderHook(() => useCreateService(), { wrapper }); await act(async () => { await result.current.mutateAsync({ name: "API" }); }); expect(spy).toHaveBeenCalledWith({ queryKey: ticketKeys.services }); });
  it("refreshes organization users after an invitation", async () => { const spy = vi.spyOn(client, "invalidateQueries"); const { result } = renderHook(() => useInviteUser(), { wrapper }); await act(async () => { await result.current.mutateAsync({ name: "Ana", email: "ana@acme.com", roleName: "AGENT" }); }); expect(spy).toHaveBeenCalledWith({ queryKey: adminKeys.users }); });
});
