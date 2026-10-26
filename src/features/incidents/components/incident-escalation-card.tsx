import { AlarmClock, CheckCircle2, ChevronsUp } from "lucide-react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { apiClient, getErrorMessage } from "@/lib/api-client";
import { formatDate } from "@/features/tickets/lib/ticket-utils";
import { useToast } from "@/components/ui/toast";

interface State { policyId: string | null; currentLevel: number; nextEscalationAt: string | null; acknowledgedAt: string | null; history: { id: string; level: number; actionType: string; detail: string; createdAt: string }[] }

export function IncidentEscalationCard({ incidentId, canManage, active }: { incidentId: string; canManage: boolean; active: boolean }) {
  const qc = useQueryClient();
  const { toast } = useToast();
  const queryKey = ["incidents", incidentId, "escalation"] as const;
  const query = useQuery({ queryKey, queryFn: () => apiClient.get<State>(`/incidents/${incidentId}/escalation`).then((r) => r.data), enabled: active, refetchInterval: active ? 15_000 : false });
  const useAction = (path: string) => useMutation({
    mutationFn: () => apiClient.post<State>(`/incidents/${incidentId}/${path}`).then((r) => r.data),
    onSuccess: (data) => qc.setQueryData(queryKey, data),
    onError: (error) => toast({ title: "Não foi possível executar a ação", description: getErrorMessage(error), variant: "error" }),
  });
  const acknowledge = useAction("acknowledge");
  const escalate = useAction("escalate");
  if (!active) return null;
  const state = query.data;
  return <Card><CardHeader><CardTitle className="flex items-center gap-2 text-base"><AlarmClock className="h-5 w-5" /> Escalonamento operacional</CardTitle></CardHeader><CardContent className="space-y-4">
    <div className="grid gap-3 sm:grid-cols-3"><Metric label="Nível atual" value={String(state?.currentLevel || 0)} /><Metric label="Próximo escalonamento" value={state?.nextEscalationAt ? formatDate(state.nextEscalationAt) : "Sem etapa pendente"} /><Metric label="Reconhecimento" value={state?.acknowledgedAt ? formatDate(state.acknowledgedAt) : "Pendente"} /></div>
    <div className="flex flex-wrap gap-2"><Button disabled={!state || Boolean(state.acknowledgedAt) || acknowledge.isPending} onClick={() => acknowledge.mutate()}><CheckCircle2 className="h-4 w-4" /> Reconhecer incidente</Button>{canManage && <Button variant="outline" disabled={!state?.policyId || escalate.isPending} onClick={() => escalate.mutate()}><ChevronsUp className="h-4 w-4" /> Escalonar agora</Button>}</div>
    {state?.history.length ? <div className="border-t pt-4"><p className="text-xs font-bold uppercase text-muted-foreground">Histórico de escalonamentos</p><div className="mt-3 space-y-2">{state.history.map((item) => <div key={item.id} className="rounded-lg bg-muted/40 p-3 text-sm"><b>Nível {item.level}</b> · {item.actionType === "MANUAL" ? "manual" : "automático"}<p className="mt-1 text-xs text-muted-foreground">{item.detail} · {formatDate(item.createdAt)}</p></div>)}</div></div> : null}
  </CardContent></Card>;
}

function Metric({ label, value }: { label: string; value: string }) { return <div className="rounded-xl bg-muted/40 p-3"><p className="text-[10px] font-bold uppercase text-muted-foreground">{label}</p><p className="mt-1 text-sm font-semibold">{value}</p></div>; }
