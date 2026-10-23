import { beforeEach, describe, expect, it, vi } from "vitest";

const http = vi.hoisted(() => ({ get: vi.fn(), post: vi.fn(), put: vi.fn(), patch: vi.fn() }));
vi.mock("@/lib/api-client", () => ({ apiClient: http }));

import * as api from "@/features/tickets/api/ticket-api";
import { makeTicket, service, team, member } from "@/features/tickets/test/ticket-factories";

describe("ticket API", () => {
  beforeEach(() => { Object.values(http).forEach((mock) => mock.mockReset().mockResolvedValue({ data: makeTicket() })); });

  it("uses the real list, detail and creation contracts", async () => {
    http.get.mockResolvedValueOnce({ data: { content: [makeTicket()], number: 0, size: 10, totalElements: 1, totalPages: 1, first: true, last: true } }).mockResolvedValueOnce({ data: makeTicket() });
    await api.listTickets({ page: 0, size: 10, search: "", status: "ALL", priority: "ALL", teamId: "", sort: "created-desc" });
    await api.getTicket("ticket-id");
    const payload = { title: "Falha", description: "Detalhes", type: "INCIDENT" as const, priority: "HIGH" as const, managedServiceId: service.id };
    await api.createTicket(payload);
    expect(http.get).toHaveBeenNthCalledWith(1, "/tickets", { params: { page: 0, size: 10, sort: "created-desc" } });
    expect(http.get).toHaveBeenNthCalledWith(2, "/tickets/ticket-id");
    expect(http.post).toHaveBeenCalledWith("/tickets", payload);
  });

  it("sends server filters and reads aggregate summary", async () => {
    http.get.mockResolvedValueOnce({ data: { content: [], number: 2, size: 5, totalElements: 11, totalPages: 3, first: false, last: true } })
      .mockResolvedValueOnce({ data: { total: 125, active: 80, urgent: 19 } });
    const result = await api.listTickets({ page: 2, size: 5, search: " erro ", status: "OPEN", priority: "HIGH", teamId: team.id, sort: "priority-desc" });
    expect(result.totalElements).toBe(11);
    expect(http.get).toHaveBeenNthCalledWith(1, "/tickets", { params: { page: 2, size: 5, search: "erro", status: "OPEN", priority: "HIGH", teamId: team.id, sort: "priority-desc" } });
    expect(await api.getTicketSummary()).toEqual({ total: 125, active: 80, urgent: 19 });
    expect(http.get).toHaveBeenNthCalledWith(2, "/tickets/summary");
  });

  it("sends exact bodies for updates, assignments, resolution and comments", async () => {
    await api.updateTicket("id", { title: "Novo", description: "Nova", type: "PROBLEM" });
    await api.changeTicketPriority("id", "CRITICAL");
    await api.changeTicketStatus("id", "IN_PROGRESS");
    await api.assignTicketUser("id", member.userId);
    await api.assignTicketTeam("id", team.id);
    await api.resolveTicket("id", "Serviço reiniciado");
    await api.addTicketComment("id", "Investigando", true);
    expect(http.put).toHaveBeenCalledWith("/tickets/id", { title: "Novo", description: "Nova", type: "PROBLEM" });
    expect(http.patch).toHaveBeenCalledWith("/tickets/id/priority", { priority: "CRITICAL" });
    expect(http.patch).toHaveBeenCalledWith("/tickets/id/status", { status: "IN_PROGRESS" });
    expect(http.patch).toHaveBeenCalledWith("/tickets/id/assignee", { userId: member.userId });
    expect(http.patch).toHaveBeenCalledWith("/tickets/id/team", { teamId: team.id });
    expect(http.post).toHaveBeenCalledWith("/tickets/id/resolve", { resolutionDescription: "Serviço reiniciado" });
    expect(http.post).toHaveBeenCalledWith("/tickets/id/comments", { content: "Investigando", internal: true });
  });

  it("loads comments, history and supported relation sources", async () => {
    http.get.mockResolvedValue({ data: [] });
    await api.listTicketComments("id"); await api.listTicketHistory("id"); await api.listManagedServices(); await api.listTeams(); await api.listTeamMembers(team.id);
    expect(http.get.mock.calls).toEqual([["/tickets/id/comments"], ["/tickets/id/history"], ["/services"], ["/teams"], [`/teams/${team.id}/members`]]);
  });
});
