import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { AxiosError } from "axios";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { ToastProvider } from "@/components/ui/toast";
import { TicketAttachments } from "@/features/attachments/components/ticket-attachments";
import { makeAttachment } from "@/features/attachments/test/attachment-factories";

const api = vi.hoisted(() => ({ listAttachments: vi.fn(), requestAttachmentUpload: vi.fn(), uploadFileToStorage: vi.fn(), confirmAttachmentUpload: vi.fn() }));
vi.mock("@/features/attachments/api/attachment-api", () => api);

function renderSection() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(<QueryClientProvider client={client}><ToastProvider><TicketAttachments ticketId="t1" /></ToastProvider></QueryClientProvider>);
}
const pdf = () => new File(["conteudo"], "contrato.pdf", { type: "application/pdf" });
const problem = (detail: string) => Object.assign(new AxiosError("fail"), { response: { status: 422, data: { detail } } });

describe("TicketAttachments", () => {
  beforeEach(() => {
    Object.values(api).forEach((mock) => mock.mockReset());
    api.listAttachments.mockResolvedValue([makeAttachment()]);
    api.requestAttachmentUpload.mockResolvedValue({ attachmentId: "a1", storageKey: "k", uploadUrl: "https://s3.example/put" });
    api.uploadFileToStorage.mockResolvedValue(undefined);
    api.confirmAttachmentUpload.mockResolvedValue(undefined);
  });

  it("lists attachments with name, type, size, date and status", async () => {
    renderSection();
    expect(await screen.findByText("relatorio.pdf")).toBeInTheDocument();
    expect(screen.getByText(/100 KB/)).toBeInTheDocument();
    expect(screen.getByText("Enviado")).toBeInTheDocument();
  });

  it("runs request → S3 PUT → confirm in order and refreshes the list", async () => {
    const order: string[] = [];
    api.requestAttachmentUpload.mockImplementation(async () => { order.push("request"); return { attachmentId: "a1", storageKey: "k", uploadUrl: "https://s3.example/put" }; });
    api.uploadFileToStorage.mockImplementation(async () => { order.push("put"); });
    api.confirmAttachmentUpload.mockImplementation(async () => { order.push("confirm"); });
    const user = userEvent.setup();
    renderSection();
    await screen.findByText("relatorio.pdf");
    const file = pdf();
    await user.upload(screen.getByTestId("attachment-input"), file);
    expect(await screen.findByText("Anexo enviado")).toBeInTheDocument();
    expect(order).toEqual(["request", "put", "confirm"]);
    expect(api.requestAttachmentUpload).toHaveBeenCalledWith("t1", { originalFilename: "contrato.pdf", contentType: "application/pdf", sizeBytes: file.size });
    expect(api.uploadFileToStorage).toHaveBeenCalledWith("https://s3.example/put", file, "application/pdf", expect.any(Function));
    expect(api.confirmAttachmentUpload).toHaveBeenCalledWith("t1", "a1");
    await waitFor(() => expect(api.listAttachments).toHaveBeenCalledTimes(2));
  });

  it("shows the backend rejection and never confirms or uploads", async () => {
    api.requestAttachmentUpload.mockRejectedValue(problem("Tipo de arquivo não permitido"));
    const user = userEvent.setup();
    renderSection();
    await user.upload(screen.getByTestId("attachment-input"), pdf());
    expect(await screen.findByText(/Tipo de arquivo não permitido/)).toBeInTheDocument();
    expect(api.uploadFileToStorage).not.toHaveBeenCalled();
    expect(api.confirmAttachmentUpload).not.toHaveBeenCalled();
  });

  it("does not confirm when the S3 upload fails", async () => {
    api.uploadFileToStorage.mockRejectedValue(new AxiosError("denied", undefined, undefined, undefined, { status: 403 } as never));
    const user = userEvent.setup();
    renderSection();
    await user.upload(screen.getByTestId("attachment-input"), pdf());
    expect(await screen.findByText(/armazenamento recusou o envio/)).toBeInTheDocument();
    expect(api.confirmAttachmentUpload).not.toHaveBeenCalled();
    expect(screen.queryByText("Upload concluído")).not.toBeInTheDocument();
  });

  it("retries only the confirmation after it failed, without a second upload", async () => {
    api.confirmAttachmentUpload.mockRejectedValueOnce(problem("Arquivo não encontrado")).mockResolvedValueOnce(undefined);
    const user = userEvent.setup();
    renderSection();
    await user.upload(screen.getByTestId("attachment-input"), pdf());
    expect(await screen.findByText(/não foi confirmado/)).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: /confirmar novamente/i }));
    expect(await screen.findByText("Anexo enviado")).toBeInTheDocument();
    expect(api.requestAttachmentUpload).toHaveBeenCalledTimes(1);
    expect(api.uploadFileToStorage).toHaveBeenCalledTimes(1);
    expect(api.confirmAttachmentUpload).toHaveBeenCalledTimes(2);
  });

  it("shows a retryable error when the list fails to load", async () => {
    api.listAttachments.mockRejectedValueOnce(problem("Falha ao listar")).mockResolvedValue([makeAttachment()]);
    const user = userEvent.setup();
    renderSection();
    expect(await screen.findByRole("alert")).toHaveTextContent("Falha ao listar");
    await user.click(screen.getByRole("button", { name: /tentar novamente/i }));
    expect(await screen.findByText("relatorio.pdf")).toBeInTheDocument();
  });
});
