import { describe, expect, it } from "vitest";

import { getErrorMessage, getProblemDetail } from "@/lib/api-client";

describe("API error handling", () => {
  it("extracts backend ProblemDetail messages", () => {
    const error = {
      isAxiosError: true,
      response: { status: 400, data: { title: "Invalid request", detail: "Validation failed for 1 field", code: "VALIDATION_FAILED" } },
    };

    expect(getProblemDetail(error)).toMatchObject({ code: "VALIDATION_FAILED" });
    expect(getErrorMessage(error)).toBe("Validation failed for 1 field");
  });

  it("returns a useful message for network failures", () => {
    expect(getErrorMessage({ isAxiosError: true })).toContain("conectar ao servidor");
  });
});
