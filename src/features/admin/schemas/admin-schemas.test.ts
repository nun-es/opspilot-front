import { describe, expect, it } from "vitest";

import { inviteUserSchema, serviceSchema, slaPolicySchema, teamSchema } from "@/features/admin/schemas/admin-schemas";

describe("admin schemas", () => {
  it("validates team and service required names", () => {
    expect(teamSchema.safeParse({ name: "", description: "" }).success).toBe(false);
    expect(serviceSchema.safeParse({ name: "Payments", description: "API" }).success).toBe(true);
  });

  it("requires positive SLA durations and resolution not shorter than first response", () => {
    const base = { managedServiceId: "11111111-1111-4111-8111-111111111111", name: "Critical", priority: "HIGH" };
    expect(slaPolicySchema.safeParse({ ...base, firstResponseMinutes: 30, resolutionMinutes: 20 }).success).toBe(false);
    expect(slaPolicySchema.safeParse({ ...base, firstResponseMinutes: 0, resolutionMinutes: 20 }).success).toBe(false);
    expect(slaPolicySchema.safeParse({ ...base, firstResponseMinutes: 30, resolutionMinutes: 30 }).success).toBe(true);
  });

  it("validates invite email and accepted backend roles", () => {
    expect(inviteUserSchema.safeParse({ name: "Ana", email: "invalid", roleName: "AGENT" }).success).toBe(false);
    expect(inviteUserSchema.safeParse({ name: "Ana", email: "ana@acme.com", roleName: "MANAGER" }).success).toBe(true);
    expect(inviteUserSchema.safeParse({ name: "Ana", email: "ana@acme.com", roleName: "OWNER" }).success).toBe(false);
  });
});
