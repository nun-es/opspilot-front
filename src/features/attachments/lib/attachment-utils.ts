import axios from "axios";

import { uploadedStatus, type UploadStage, type UploadStep } from "@/features/attachments/types/attachment";
import { getErrorMessage } from "@/lib/api-client";

export const defaultContentType = "application/octet-stream";

export function resolveContentType(file: File) {
  return file.type || defaultContentType;
}

export function formatFileSize(bytes: number) {
  if (!Number.isFinite(bytes) || bytes < 0) return "—";
  if (bytes < 1024) return `${bytes} B`;
  const format = (value: number) => new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 1 }).format(value);
  if (bytes < 1024 * 1024) return `${format(bytes / 1024)} KB`;
  if (bytes < 1024 * 1024 * 1024) return `${format(bytes / (1024 * 1024))} MB`;
  return `${format(bytes / (1024 * 1024 * 1024))} GB`;
}

export function fileTypeLabel(contentType: string, filename: string) {
  const extension = filename.includes(".") ? filename.split(".").pop()?.toUpperCase() : undefined;
  if (extension && extension.length <= 5) return extension;
  const subtype = contentType.split("/")[1]?.split(/[+;]/)[0];
  return subtype ? subtype.toUpperCase() : "Arquivo";
}

const statusLabels: Record<string, string> = { [uploadedStatus]: "Enviado" };

export function attachmentStatusLabel(status: string) {
  return statusLabels[status] || status.replaceAll("_", " ").toLocaleLowerCase("pt-BR").replace(/^./, (letter) => letter.toLocaleUpperCase("pt-BR"));
}

export function isUploaded(status: string) {
  return status === uploadedStatus;
}

export const stageLabels: Record<UploadStage, string> = {
  waiting: "Aguardando envio",
  requesting: "Solicitando URL de upload…",
  uploading: "Enviando arquivo ao armazenamento…",
  confirming: "Confirmando upload…",
  done: "Upload concluído",
  error: "Erro durante o envio",
};

/** Mensagem compreensível para a falha em cada etapa do fluxo. */
export function uploadErrorMessage(step: UploadStep, error: unknown) {
  switch (step) {
    case "request":
      return `Não foi possível solicitar o upload. ${getErrorMessage(error, "O arquivo pode ter sido rejeitado pelas validações do servidor.")}`;
    case "upload": {
      const status = axios.isAxiosError(error) ? error.response?.status : undefined;
      if (status === 403) return "O armazenamento recusou o envio. A URL de upload pode ter expirado; tente novamente.";
      if (axios.isAxiosError(error) && !error.response) return "Não foi possível enviar o arquivo ao armazenamento. Verifique sua conexão e tente novamente.";
      return "O armazenamento recusou o envio do arquivo. Tente novamente.";
    }
    case "confirm":
      return `O arquivo foi enviado, mas o upload não foi confirmado. ${getErrorMessage(error, "Tente confirmar novamente.")}`;
  }
}
