import type { OrganizationUser, SlaPolicy } from "@/features/admin/types/admin";

export function makePolicy(overrides: Partial<SlaPolicy> = {}): SlaPolicy { return { id: "55555555-5555-4555-8555-555555555555", managedServiceId: "11111111-1111-4111-8111-111111111111", name: "Incidentes críticos", priority: "CRITICAL", firstResponseMinutes: 15, resolutionMinutes: 240, active: true, createdAt: "2026-01-01T00:00:00Z", updatedAt: "2026-01-01T00:00:00Z", ...overrides }; }
export function makeOrganizationUser(overrides: Partial<OrganizationUser> = {}): OrganizationUser { return { id: "77777777-7777-4777-8777-777777777777", name: "Carla Souza", email: "carla@acme.com", status: "ACTIVE", createdAt: "2026-01-01T00:00:00Z", updatedAt: "2026-01-01T00:00:00Z", ...overrides }; }
