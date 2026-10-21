import { beforeEach, describe, expect, it, vi } from "vitest";

const http = vi.hoisted(() => ({ get: vi.fn(), post: vi.fn(), put: vi.fn(), patch: vi.fn(), delete: vi.fn() }));
vi.mock("@/lib/api-client", () => ({ apiClient: http }));

import * as api from "@/features/admin/api/admin-api";

describe("admin API", () => {
  beforeEach(() => Object.values(http).forEach((mock) => mock.mockReset().mockResolvedValue({ data: {} })));

  it("uses the complete team and member contracts", async () => {
    await api.listTeams(); await api.getTeam("t1"); await api.createTeam({ name: "N1" }); await api.updateTeam("t1", { name: "N2", description: "Desc" }); await api.deleteTeam("t1"); await api.listTeamMembers("t1"); await api.addTeamMember("t1", "u1"); await api.removeTeamMember("t1", "u1");
    expect(http.get.mock.calls).toEqual([["/teams"], ["/teams/t1"], ["/teams/t1/members"]]);
    expect(http.post.mock.calls).toEqual([["/teams", { name: "N1" }], ["/teams/t1/members", { userId: "u1" }]]);
    expect(http.put).toHaveBeenCalledWith("/teams/t1", { name: "N2", description: "Desc" });
    expect(http.delete.mock.calls).toEqual([["/teams/t1"], ["/teams/t1/members/u1"]]);
  });

  it("uses the managed service contracts including status", async () => {
    await api.listServices(); await api.createService({ name: "API" }); await api.updateService("s1", { name: "API 2" }); await api.updateServiceStatus("s1", "MAINTENANCE"); await api.deleteService("s1");
    expect(http.get).toHaveBeenCalledWith("/services");
    expect(http.post).toHaveBeenCalledWith("/services", { name: "API" });
    expect(http.put).toHaveBeenCalledWith("/services/s1", { name: "API 2" });
    expect(http.patch).toHaveBeenCalledWith("/services/s1/status", { status: "MAINTENANCE" });
    expect(http.delete).toHaveBeenCalledWith("/services/s1");
  });

  it("uses the SLA policy and user invitation contracts", async () => {
    const policy = { managedServiceId: "s1", name: "Crítica", priority: "CRITICAL" as const, firstResponseMinutes: 15, resolutionMinutes: 120 };
    const user = { name: "Ana", email: "ana@acme.com", roleName: "AGENT" as const };
    await api.listSlaPolicies(); await api.createSlaPolicy(policy); await api.updateSlaPolicy("p1", policy); await api.deleteSlaPolicy("p1"); await api.listUsers(); await api.inviteUser(user);
    expect(http.get.mock.calls).toEqual([["/sla-policies"], ["/users"]]);
    expect(http.post.mock.calls).toEqual([["/sla-policies", policy], ["/users", user]]);
    expect(http.put).toHaveBeenCalledWith("/sla-policies/p1", policy);
    expect(http.delete).toHaveBeenCalledWith("/sla-policies/p1");
  });
});
