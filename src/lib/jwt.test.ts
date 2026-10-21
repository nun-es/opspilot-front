import { describe, expect, it } from "vitest";

import { getTokenRoles, isTokenExpired } from "@/lib/jwt";
import { makeToken } from "@/test/factories";

describe("JWT helpers", () => {
  it("reads only supported roles", () => {
    expect(getTokenRoles(makeToken(["ADMIN", "AGENT"]))).toEqual(["ADMIN", "AGENT"]);
  });

  it("identifies expired and malformed tokens", () => {
    expect(isTokenExpired(makeToken(["ADMIN"], -10))).toBe(true);
    expect(isTokenExpired("invalid")).toBe(true);
  });
});
