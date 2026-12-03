import { useQueryClient } from "@tanstack/react-query";
import { useCallback, useState } from "react";

import * as attachmentApi from "@/features/attachments/api/attachment-api";
import { resolveContentType, uploadErrorMessage } from "@/features/attachments/lib/attachment-utils";
import { attachmentKeys } from "@/features/attachments/hooks/use-attachment-queries";
import type { UploadItem, UploadStep } from "@/features/attachments/types/attachment";

let sequence = 0;

/**
 * Orquestra o fluxo de 3 etapas: solicitar URL → PUT direto no S3 → confirmar.
 * Um anexo só é "done" depois da confirmação do backend. Se o S3 já recebeu o
 * arquivo e a confirmação falha, `retry` repete apenas a confirmação.
 */
export function useAttachmentUpload(ticketId: string, onCompleted?: (item: UploadItem) => void) {
  const queryClient = useQueryClient();
  const [items, setItems] = useState<UploadItem[]>([]);

  const patch = useCallback((id: string, changes: Partial<UploadItem>) => {
    setItems((current) => current.map((item) => (item.id === id ? { ...item, ...changes } : item)));
  }, []);
  const remove = useCallback((id: string) => setItems((current) => current.filter((item) => item.id !== id)), []);

  const run = useCallback(async (item: UploadItem, from: "request" | "confirm") => {
    let step: UploadStep = from;
    let attachmentId = item.attachmentId;
    try {
      if (from === "request") {
        patch(item.id, { stage: "requesting", progress: 0, error: undefined, failedStep: undefined });
        const presigned = await attachmentApi.requestAttachmentUpload(ticketId, { originalFilename: item.file.name, contentType: item.contentType, sizeBytes: item.file.size });
        attachmentId = presigned.attachmentId;
        patch(item.id, { stage: "uploading", attachmentId });
        step = "upload";
        await attachmentApi.uploadFileToStorage(presigned.uploadUrl, item.file, item.contentType, (progress) => patch(item.id, { progress }));
      }
      step = "confirm";
      patch(item.id, { stage: "confirming", progress: 100, error: undefined, failedStep: undefined });
      await attachmentApi.confirmAttachmentUpload(ticketId, attachmentId!);
    } catch (error) {
      patch(item.id, { stage: "error", failedStep: step, error: uploadErrorMessage(step, error) });
      return;
    }
    patch(item.id, { stage: "done" });
    onCompleted?.({ ...item, attachmentId, stage: "done" });
    // Mantém o item visível até a listagem refletir o novo anexo.
    await queryClient.invalidateQueries({ queryKey: attachmentKeys.list(ticketId) }).catch(() => undefined);
    remove(item.id);
  }, [onCompleted, patch, queryClient, remove, ticketId]);

  const addFiles = useCallback((files: File[]) => {
    const created: UploadItem[] = files.map((file) => ({ id: `upload-${++sequence}`, file, contentType: resolveContentType(file), stage: "waiting", progress: 0 }));
    if (!created.length) return;
    setItems((current) => [...current, ...created]);
    // Envia em série: os demais ficam em "Aguardando envio".
    void (async () => { for (const item of created) await run(item, "request"); })();
  }, [run]);

  const retry = useCallback((id: string) => {
    const item = items.find((candidate) => candidate.id === id);
    if (!item || item.stage !== "error") return;
    // Arquivo já está no S3: só confirma, sem iniciar outro upload.
    void run(item, item.failedStep === "confirm" && item.attachmentId ? "confirm" : "request");
  }, [items, run]);

  return { items, addFiles, retry, dismiss: remove };
}
