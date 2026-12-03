import axios from "axios";

import type { PresignedUpload, RequestAttachmentUploadPayload, TicketAttachment } from "@/features/attachments/types/attachment";
import { apiClient } from "@/lib/api-client";

const storageTimeoutMs = 10 * 60_000;

export async function listAttachments(ticketId: string) {
  return (await apiClient.get<TicketAttachment[]>(`/tickets/${ticketId}/attachments`)).data;
}

export async function requestAttachmentUpload(ticketId: string, payload: RequestAttachmentUploadPayload) {
  const data = (await apiClient.post<PresignedUpload>(`/tickets/${ticketId}/attachments`, payload)).data;
  if (!data?.attachmentId || !data.uploadUrl) throw new Error("Resposta de upload inválida: ID do anexo ou URL pré-assinada ausente.");
  return data;
}

/**
 * Envia os bytes direto ao S3. Usa o axios global (não o `apiClient`) para que o
 * JWT e a baseURL da API nunca sejam aplicados à URL pré-assinada.
 */
export async function uploadFileToStorage(uploadUrl: string, file: File, contentType: string, onProgress?: (percent: number) => void) {
  await axios.put(uploadUrl, file, {
    headers: { "Content-Type": contentType },
    timeout: storageTimeoutMs,
    onUploadProgress: (event) => {
      if (event.total) onProgress?.(Math.min(100, Math.round((event.loaded / event.total) * 100)));
    },
  });
}

export async function confirmAttachmentUpload(ticketId: string, attachmentId: string) {
  await apiClient.post(`/tickets/${ticketId}/attachments/${attachmentId}/confirm`);
}
