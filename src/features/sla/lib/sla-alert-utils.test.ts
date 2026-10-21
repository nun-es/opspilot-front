import { describe, expect, it } from "vitest";

import { isSlaBreach, slaAlertKindLabels, slaAlertStatusLabels } from "@/features/sla/lib/sla-alert-utils";

describe("SLA alert presentation", () => {
  it("maps every warning and breach kind", () => {
    expect(slaAlertKindLabels.FIRST_RESPONSE_WARNING).toContain("Primeira resposta");
    expect(slaAlertKindLabels.FIRST_RESPONSE_BREACH).toContain("fora do prazo");
    expect(slaAlertKindLabels.RESOLUTION_WARNING).toContain("próxima");
    expect(slaAlertKindLabels.RESOLUTION_BREACH).toContain("fora do prazo");
    expect(isSlaBreach("RESOLUTION_BREACH")).toBe(true);
    expect(isSlaBreach("RESOLUTION_WARNING")).toBe(false);
  });

  it("uses processing language for every status", () => {
    expect(Object.keys(slaAlertStatusLabels)).toEqual(["PENDING", "DELIVERED", "SKIPPED", "FAILED"]);
    expect(slaAlertStatusLabels.DELIVERED).toBe("Envio processado");
  });
});
