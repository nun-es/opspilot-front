import { describe, expect, it } from "vitest";

import { incidentListFromSearch, incidentListToSearch } from "@/features/incidents/lib/incident-list-url";

const defaults = { search: "", status: "ALL", severity: "ALL", sort: "created-desc", page: 0 };

describe("incident list URL state", () => {
  it("reads defaults from an empty query", () => {
    expect(incidentListFromSearch(new URLSearchParams())).toEqual(defaults);
  });

  it("round-trips filters and a 1-based page number", () => {
    const state = { search: "pagamento", status: "CONFIRMED", severity: "CRITICAL", sort: "severity-desc", page: 1 } as const;
    const query = incidentListToSearch(state);
    expect(query.toString()).toBe("q=pagamento&status=CONFIRMED&severity=CRITICAL&sort=severity-desc&page=2");
    expect(incidentListFromSearch(query)).toEqual(state);
  });

  it("leaves defaults out and ignores invalid values", () => {
    expect(incidentListToSearch(defaults as never).toString()).toBe("");
    expect(incidentListFromSearch(new URLSearchParams("status=OPEN&severity=URGENT&sort=x&page=0"))).toEqual(defaults);
  });
});
