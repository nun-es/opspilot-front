import { describe, expect, it } from "vitest";

import { listBackTo } from "@/lib/list-back-to";

describe("listBackTo", () => {
  it("returns to the filtered list the detail was opened from", () => {
    expect(listBackTo({ backTo: "/tickets?status=OPEN&page=2" }, "/tickets")).toBe("/tickets?status=OPEN&page=2");
    expect(listBackTo({ backTo: "/incidents?severity=HIGH" }, "/incidents")).toBe("/incidents?severity=HIGH");
  });

  it.each([[null], [undefined], [{}], [{ backTo: 42 }], [{ backTo: "https://evil.example/tickets" }], [{ backTo: "//evil.example" }], [{ backTo: "/admin/users" }], [{ backTo: "/ticketsfoo" }], [{ backTo: "/incidents?x=1" }]])(
    "falls back to the plain list for %j",
    (state) => {
      expect(listBackTo(state, "/tickets")).toBe("/tickets");
    },
  );
});
