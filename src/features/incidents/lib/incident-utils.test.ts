import { describe, expect, it } from "vitest";

import { formatDueIn } from "@/features/incidents/lib/incident-utils";

describe("formatDueIn", () => {
  it.each([
    ["RISK", 20, "Vence em 20 min"],
    ["RISK", 0, "Vence em menos de 1 min"],
    ["ON_TRACK", 120, "Vence em 2 h"],
    ["ON_TRACK", 340, "Vence em 5 h 40 min"],
    ["ON_TRACK", 3000, "Vence em 2 d 2 h"],
    ["BREACHED", -95, "Vencido há 1 h 35 min"],
    ["BREACHED", null, "Vencido"],
    ["BREACHED", 0, "Vencido"],
  ] as const)("%s with %s minutes reads “%s”", (slaState, minutes, expected) => {
    expect(formatDueIn(slaState, minutes)).toBe(expected);
  });
});
