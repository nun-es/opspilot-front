import { CheckCircle2, CircleAlert, File as FileIcon, Paperclip, Plus, RotateCw, UploadCloud } from "lucide-react";
import { useRef, useState, type DragEvent } from "react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Spinner } from "@/components/ui/spinner";
import { useToast } from "@/components/ui/toast";
import { useAttachmentUpload } from "@/features/attachments/hooks/use-attachment-upload";
import { useTicketAttachments } from "@/features/attachments/hooks/use-attachment-queries";
import { attachmentStatusLabel, fileTypeLabel, formatFileSize, isUploaded, stageLabels } from "@/features/attachments/lib/attachment-utils";
import type { TicketAttachment, UploadItem } from "@/features/attachments/types/attachment";
import { formatDate } from "@/features/tickets/lib/ticket-utils";
import { getErrorMessage } from "@/lib/api-client";
import { cn } from "@/lib/utils";

export function TicketAttachments({ ticketId }: { ticketId: string }) {
  const query = useTicketAttachments(ticketId);
  const { toast } = useToast();
  const { items, addFiles, retry, dismiss } = useAttachmentUpload(ticketId, (item) => toast({ title: "Anexo enviado", description: item.file.name }));
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const attachments = query.data || [];

  const select = (files: FileList | null) => {
    if (files?.length) addFiles(Array.from(files));
    if (inputRef.current) inputRef.current.value = "";
  };
  const onDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setDragging(false);
    select(event.dataTransfer.files);
  };
  const busy = items.some((item) => ["requesting", "uploading", "confirming"].includes(item.stage));

  return <Card><CardHeader className="flex-col gap-3 sm:flex-row sm:items-start sm:justify-between"><div><CardTitle className="flex items-center gap-2 text-base"><Paperclip className="h-4 w-4 text-teal-700 dark:text-teal-300" /> Anexos</CardTitle><CardDescription>Arquivos enviados diretamente ao armazenamento e confirmados pelo sistema.</CardDescription></div><Button type="button" size="sm" onClick={() => inputRef.current?.click()}><Plus className="h-4 w-4" /> Adicionar arquivos</Button></CardHeader>
    <CardContent className="space-y-5">
      <input ref={inputRef} type="file" multiple className="sr-only" tabIndex={-1} aria-label="Selecionar arquivos para anexar" data-testid="attachment-input" onChange={(event) => select(event.target.files)} />
      <div onDragOver={(event) => { event.preventDefault(); setDragging(true); }} onDragLeave={() => setDragging(false)} onDrop={onDrop} className={cn("flex flex-col items-center gap-2 rounded-xl border-2 border-dashed px-4 py-6 text-center transition-colors", dragging ? "border-primary bg-primary/5" : "border-input bg-slate-50/60 dark:bg-slate-800/40")}>
        <UploadCloud className="h-7 w-7 text-teal-700 dark:text-teal-300" aria-hidden="true" />
        <p className="text-sm font-semibold text-foreground">Arraste arquivos para cá</p>
        <p className="text-xs text-muted-foreground">ou <button type="button" className="cursor-pointer font-semibold text-primary underline-offset-2 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" onClick={() => inputRef.current?.click()}>selecione do computador</button></p>
        {busy && <p className="text-xs font-medium text-muted-foreground" role="status">Envio em andamento. Aguarde a confirmação antes de sair da página.</p>}
      </div>

      {items.length > 0 && <ul className="space-y-2" aria-label="Envios em andamento">{items.map((item) => <UploadRow key={item.id} item={item} onRetry={() => retry(item.id)} onDismiss={() => dismiss(item.id)} />)}</ul>}

      {query.isLoading ? <div className="space-y-3" aria-label="Carregando anexos"><Skeleton className="h-14" /><Skeleton className="h-14" /></div>
        : query.isError ? <div role="alert" className="flex flex-col gap-3 rounded-lg border border-red-200 dark:border-red-800/60 bg-red-50 dark:bg-red-950/40 p-3 text-sm text-red-700 dark:text-red-300 sm:flex-row sm:items-center sm:justify-between"><span>{getErrorMessage(query.error, "Não foi possível carregar os anexos.")}</span><Button type="button" size="sm" variant="outline" onClick={() => void query.refetch()}><RotateCw className="h-3.5 w-3.5" /> Tentar novamente</Button></div>
        : attachments.length ? <ul className="divide-y rounded-xl border" aria-label="Anexos do ticket">{attachments.map((attachment) => <AttachmentRow key={attachment.id} attachment={attachment} />)}</ul>
        : items.length === 0 && <div className="rounded-lg border border-dashed py-6 text-center text-sm text-slate-500 dark:text-slate-400">Nenhum anexo neste ticket.</div>}
    </CardContent></Card>;
}

function AttachmentRow({ attachment }: { attachment: TicketAttachment }) {
  const uploaded = isUploaded(attachment.status);
  return <li className="flex flex-col gap-2 p-3.5 sm:flex-row sm:items-center sm:gap-4">
    <div className="flex min-w-0 flex-1 items-center gap-3"><div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-teal-50 text-teal-700 dark:bg-teal-950/50 dark:text-teal-300"><FileIcon className="h-4 w-4" aria-hidden="true" /></div><div className="min-w-0"><p className="truncate text-sm font-semibold text-foreground" title={attachment.originalFilename}>{attachment.originalFilename}</p><p className="mt-0.5 text-xs text-muted-foreground"><span title={attachment.contentType}>{fileTypeLabel(attachment.contentType, attachment.originalFilename)}</span> · {formatFileSize(attachment.sizeBytes)} · <time dateTime={attachment.createdAt}>{formatDate(attachment.createdAt)}</time></p></div></div>
    <span className={cn("inline-flex w-fit items-center rounded-full border px-2.5 py-1 text-[11px] font-bold whitespace-nowrap", uploaded ? "border-emerald-200 dark:border-emerald-800/60 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300" : "border-amber-200 dark:border-amber-800/60 bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-200")}>{attachmentStatusLabel(attachment.status)}</span>
  </li>;
}

function UploadRow({ item, onRetry, onDismiss }: { item: UploadItem; onRetry: () => void; onDismiss: () => void }) {
  const failed = item.stage === "error";
  const inFlight = item.stage === "requesting" || item.stage === "uploading" || item.stage === "confirming";
  const indeterminate = item.stage !== "uploading";
  const retryLabel = item.failedStep === "confirm" ? "Confirmar novamente" : "Tentar novamente";
  return <li className={cn("rounded-xl border p-3.5", failed ? "border-red-200 dark:border-red-800/60 bg-red-50/60 dark:bg-red-950/30" : "bg-card")}>
    <div className="flex items-start gap-3">
      <div className="mt-0.5 shrink-0">{failed ? <CircleAlert className="h-4 w-4 text-red-500 dark:text-red-400" aria-hidden="true" /> : item.stage === "done" ? <CheckCircle2 className="h-4 w-4 text-emerald-500 dark:text-emerald-400" aria-hidden="true" /> : inFlight ? <Spinner className="text-teal-700 dark:text-teal-300" /> : <FileIcon className="h-4 w-4 text-muted-foreground" aria-hidden="true" />}</div>
      <div className="min-w-0 flex-1"><p className="truncate text-sm font-semibold text-foreground" title={item.file.name}>{item.file.name} <span className="font-normal text-muted-foreground">· {formatFileSize(item.file.size)}</span></p><p className={cn("mt-0.5 text-xs", failed ? "font-medium text-red-700 dark:text-red-300" : "text-muted-foreground")} role={failed ? "alert" : "status"}>{failed ? item.error : stageLabels[item.stage]}{item.stage === "uploading" && ` ${item.progress}%`}</p>
        {inFlight && <div role="progressbar" aria-label={`Progresso do envio de ${item.file.name}`} aria-valuemin={0} aria-valuemax={100} aria-valuenow={indeterminate ? undefined : item.progress} className="mt-2 h-1.5 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700"><div className={cn("h-full rounded-full bg-primary transition-all", indeterminate && "w-1/3 animate-pulse")} style={indeterminate ? undefined : { width: `${item.progress}%` }} /></div>}
        {failed && <div className="mt-3 flex flex-wrap gap-2"><Button type="button" size="sm" variant="outline" onClick={onRetry}><RotateCw className="h-3.5 w-3.5" /> {retryLabel}</Button><Button type="button" size="sm" variant="ghost" onClick={onDismiss}>Descartar</Button></div>}
      </div>
    </div>
  </li>;
}
