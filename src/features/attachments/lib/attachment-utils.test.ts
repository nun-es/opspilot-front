import { describe, expect, it } from "vitest";

import { attachmentStatusLabel, fileTypeLabel, formatFileSize, resolveContentType } from "@/features/attachments/lib/attachment-utils";

describe("attachment utils", () => {
  it("formats sizes in B, KB and MB", () => {
    expect(formatFileSize(512)).toBe("512 B");
    expect(formatFileSize(102_400)).toBe("100 KB");
    expect(formatFileSize(1_572_864)).toBe("1,5 MB");
  });
  it("derives a type label and falls back to a generic content type", () => {
    expect(fileTypeLabel("application/pdf", "doc.pdf")).toBe("PDF");
    expect(fileTypeLabel("image/png", "sem-extensao")).toBe("PNG");
    expect(resolveContentType(new File([""], "x"))).toBe("application/octet-stream");
  });
  it("labels known and unknown statuses", () => {
    expect(attachmentStatusLabel("UPLOADED")).toBe("Enviado");
    expect(attachmentStatusLabel("PENDING_UPLOAD")).toBe("Pending upload");
  });
});
