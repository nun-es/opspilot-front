/** Corpo de POST /tickets/{ticketId}/attachments (RequestUploadAttachmentRequest). */
export interface RequestAttachmentUploadPayload {
  originalFilename: string;
  contentType: string;
  sizeBytes: number;
}

/** Resposta de POST /tickets/{ticketId}/attachments (PresignedUploadResponse). */
export interface PresignedUpload {
  attachmentId: string;
  storageKey: string;
  uploadUrl: string;
}

/** Item de GET /tickets/{ticketId}/attachments (TicketAttachmentResponse). */
export interface TicketAttachment {
  id: string;
  originalFilename: string;
  contentType: string;
  sizeBytes: number;
  /** O backend define os valores; `UPLOADED` indica upload confirmado. */
  status: string;
  createdAt: string;
}

export const uploadedStatus = "UPLOADED";

export type UploadStage = "waiting" | "requesting" | "uploading" | "confirming" | "done" | "error";
export type UploadStep = "request" | "upload" | "confirm";

export interface UploadItem {
  id: string;
  file: File;
  contentType: string;
  stage: UploadStage;
  /** 0–100, válido durante o envio ao S3. */
  progress: number;
  /** Preenchido após a etapa 1; necessário para repetir a confirmação. */
  attachmentId?: string;
  failedStep?: UploadStep;
  error?: string;
}
