import { incidentSeverities, incidentStatuses, type IncidentFilters } from "@/features/incidents/types/incident";

export type IncidentListState = Omit<IncidentFilters, "size">;
const sorts: IncidentFilters["sort"][] = ["created-desc", "created-asc", "severity-desc"];
export const defaultIncidentList: IncidentListState = { search: "", status: "ALL", severity: "ALL", sort: "created-desc", page: 0 };

function oneOf<T extends string>(value: string | null, allowed: readonly T[], fallback: T): T {
  return value && (allowed as readonly string[]).includes(value) ? (value as T) : fallback;
}

/** Reads the incident list state from the URL; invalid values fall back to the defaults. Pages are 1-based in the URL. */
export function incidentListFromSearch(params: URLSearchParams): IncidentListState {
  const page = Number.parseInt(params.get("page") || "", 10);
  return {
    search: params.get("q") || "",
    status: oneOf(params.get("status"), incidentStatuses, "ALL"),
    severity: oneOf(params.get("severity"), incidentSeverities, "ALL"),
    sort: oneOf(params.get("sort"), sorts, defaultIncidentList.sort),
    page: Number.isFinite(page) && page > 1 ? page - 1 : 0,
  };
}

export function incidentListToSearch(state: IncidentListState) {
  const params = new URLSearchParams();
  if (state.search) params.set("q", state.search);
  if (state.status !== "ALL") params.set("status", state.status);
  if (state.severity !== "ALL") params.set("severity", state.severity);
  if (state.sort !== defaultIncidentList.sort) params.set("sort", state.sort);
  if (state.page > 0) params.set("page", String(state.page + 1));
  return params;
}
