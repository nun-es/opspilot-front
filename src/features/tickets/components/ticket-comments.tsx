import { zodResolver } from "@hookform/resolvers/zod";
import { LockKeyhole, MessageCircle, Send } from "lucide-react";
import { useForm } from "react-hook-form";

import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Spinner } from "@/components/ui/spinner";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/components/ui/toast";
import { useAddTicketComment, useTicketComments } from "@/features/tickets/hooks/use-ticket-queries";
import { formatDate } from "@/features/tickets/lib/ticket-utils";
import { commentSchema, type CommentFormData } from "@/features/tickets/schemas/ticket-schemas";
import { getErrorMessage } from "@/lib/api-client";
import { initials } from "@/lib/utils";

export function TicketComments({ ticketId, canUseInternal }: { ticketId: string; canUseInternal: boolean }) {
  const query = useTicketComments(ticketId);
  const mutation = useAddTicketComment(ticketId);
  const { toast } = useToast();
  const { register, handleSubmit, reset, formState: { errors } } = useForm<CommentFormData>({ resolver: zodResolver(commentSchema), defaultValues: { content: "", internal: false } });
  const visibleComments = (query.data || []).filter((comment) => canUseInternal || !comment.internal);

  const submit = async (data: CommentFormData) => {
    try {
      await mutation.mutateAsync({ content: data.content.trim(), internal: canUseInternal && data.internal });
      reset();
      toast({ title: data.internal ? "Nota interna adicionada" : "Comentário publicado" });
    } catch (error) { toast({ title: "Não foi possível comentar", description: getErrorMessage(error), variant: "error" }); }
  };

  return <Card><CardHeader><CardTitle className="flex items-center gap-2 text-base"><MessageCircle className="h-4 w-4 text-teal-700 dark:text-teal-300" /> Comentários</CardTitle><CardDescription>Comunicação registrada em ordem cronológica.</CardDescription></CardHeader><CardContent>
    {query.isLoading ? <div className="space-y-4"><Skeleton className="h-16" /><Skeleton className="h-16" /></div> : query.isError ? <div role="alert" className="rounded-lg border border-red-200 dark:border-red-800/60 bg-red-50 dark:bg-red-950/40 p-3 text-sm text-red-700 dark:text-red-300">{getErrorMessage(query.error)}</div> : visibleComments.length ? <div className="max-h-[440px] space-y-5 overflow-y-auto pr-2">{visibleComments.map((comment) => <article key={comment.id} className="flex gap-3"><Avatar className="h-8 w-8"><AvatarFallback>{initials(comment.authorName)}</AvatarFallback></Avatar><div className="min-w-0 flex-1 rounded-xl rounded-tl-sm bg-slate-50 dark:bg-slate-800 p-3.5"><div className="flex flex-wrap items-center gap-2"><p className="text-xs font-bold text-slate-800 dark:text-slate-200">{comment.authorName}</p>{comment.internal && <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 dark:bg-amber-900/40 px-2 py-0.5 text-[10px] font-bold text-amber-800 dark:text-amber-200"><LockKeyhole className="h-3 w-3" /> Interno</span>}<time className="ml-auto text-[10px] text-slate-400">{formatDate(comment.createdAt)}</time></div><p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-slate-600 dark:text-slate-300">{comment.content}</p></div></article>)}</div> : <div className="rounded-lg border border-dashed py-8 text-center text-sm text-slate-500 dark:text-slate-400">Ainda não há comentários neste ticket.</div>}
    <form onSubmit={handleSubmit(submit)} className="mt-6 border-t pt-5"><Textarea placeholder="Escreva uma atualização…" className="min-h-24" aria-label="Novo comentário" aria-invalid={Boolean(errors.content)} {...register("content")} />{errors.content && <p role="alert" className="mt-1.5 text-xs font-medium text-red-600 dark:text-red-400">{errors.content.message}</p>}<div className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">{canUseInternal ? <label className="flex cursor-pointer items-center gap-2 text-xs font-medium text-slate-600 dark:text-slate-300"><input type="checkbox" className="h-4 w-4 rounded border-slate-300 dark:border-slate-600 accent-teal-600" {...register("internal")} /> Nota interna para a equipe</label> : <span className="text-xs text-slate-400">O comentário será visível no ticket.</span>}<Button type="submit" size="sm" disabled={mutation.isPending}>{mutation.isPending ? <Spinner /> : <Send className="h-3.5 w-3.5" />} Publicar</Button></div></form>
  </CardContent></Card>;
}
