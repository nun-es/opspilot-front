import { beforeEach, describe, expect, it, vi } from "vitest";

const http = vi.hoisted(() => ({ get: vi.fn(), post: vi.fn() }));
const storage = vi.hoisted(() => ({ put: vi.fn() }));
vi.mock("@/lib/api-client", () => ({ apiClient: http }));
vi.mock("axios", async (importOriginal) => {
  const actual = await importOriginal<typeof import("axios")>();
  return { ...actual, default: { ...actual.default, put: storage.put } };
});

import * as api from "@/features/attachments/api/attachment-api";
import { makeAttachment } from "@/features/attachments/test/attachment-factories";

describe("attachment API", () => {
  beforeEach(() => {
    Object.values(http).forEach((mock) => mock.mockReset());
    storage.put.mockReset().mockResolvedValue({ status: 200 });
  });

  it("lists attachments of a ticket", async () => {
    http.get.mockResolvedValue({ data: [makeAttachment()] });
    expect(await api.listAttachments("t1")).toEqual([makeAttachment()]);
    expect(http.get).toHaveBeenCalledWith("/tickets/t1/attachments");
  });

  it("requests the presigned URL with file metadata only", async () => {
    const response = { attachmentId: "a1", storageKey: "k", uploadUrl: "https://s3.example/put?sig=1" };
    http.post.mockResolvedValue({ data: response });
    const payload = { originalFilename: "doc.pdf", contentType: "application/pdf", sizeBytes: 10 };
    expect(await api.requestAttachmentUpload("t1", payload)).toEqual(response);
    expect(http.post).toHaveBeenCalledWith("/tickets/t1/attachments", payload);
  });

  it("rejects a malformed presigned response", async () => {
    http.post.mockResolvedValue({ data: { storageKey: "k" } });
    await expect(api.requestAttachmentUpload("t1", { originalFilename: "a", contentType: "text/plain", sizeBytes: 1 })).rejects.toThrow(/inválida/);
  });

  it("PUTs the raw File to the untouched presigned URL without JWT or the API client", async () => {
    const file = new File(["abc"], "a.txt", { type: "text/plain" });
    const url = "https://s3.example/bucket/key?X-Amz-Signature=abc%2Fdef";
    await api.uploadFileToStorage(url, file, "text/plain");
    const [calledUrl, body, config] = storage.put.mock.calls[0];
    expect(calledUrl).toBe(url);
    expect(body).toBe(file);
    expect(config.headers).toEqual({ "Content-Type": "text/plain" });
    expect(http.post).not.toHaveBeenCalled();
  });

  it("confirms an upload without a body", async () => {
    http.post.mockResolvedValue({ data: undefined });
    await api.confirmAttachmentUpload("t1", "a1");
    expect(http.post).toHaveBeenCalledWith("/tickets/t1/attachments/a1/confirm");
  });
});
