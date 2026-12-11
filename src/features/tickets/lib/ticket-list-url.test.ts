import { describe, expect, it } from "vitest";

import { ticketListFromSearch, ticketListToSearch } from "@/features/tickets/lib/ticket-list-url";

const defaults = { search: "", status: "ALL", priority: "ALL", teamId: "", sort: "created-desc" };

describe("ticket list URL state", () => {
  it("reads defaults from an empty query", () => {
    expect(ticketListFromSearch(new URLSearchParams())).toEqual({ filters: defaults, page: 0 });
  });

  it("round-trips filters and a 1-based page number", () => {
    const filters = { search: "pix", status: "OPEN", priority: "HIGH", teamId: "t1", sort: "priority-desc" } as const;
    const query = ticketListToSearch(filters, 2);
    expect(query.toString()).toBe("q=pix&status=OPEN&priority=HIGH&team=t1&sort=priority-desc&page=3");
    expect(ticketListFromSearch(query)).toEqual({ filters, page: 2 });
  });

  it("leaves defaults out of the query", () => {
    expect(ticketListToSearch(defaults as never, 0).toString()).toBe("");
  });

  it("ignores values the API would reject", () => {
    const query = new URLSearchParams("status=DELETED&priority=URGENT&sort=random&page=-4");
    expect(ticketListFromSearch(query)).toEqual({ filters: defaults, page: 0 });
    expect(ticketListFromSearch(new URLSearchParams("page=abc")).page).toBe(0);
  });
});
