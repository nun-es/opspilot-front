import { pageInfo } from "@/components/layout/page-info";
import { PageInfoPopover } from "@/components/layout/page-info-popover";
import { useEffect, useRef, useState } from "react";
import { AlertTriangle, CircleAlert, Search } from "lucide-react";
import { Link, useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { IncidentSeverityBadge, IncidentStatusBadge, incidentSeverityLabels, incidentStatusLabels } from "@/features/incidents/components/incident-badges";
import { useIncidents, useIncidentStream, useIncidentSummary } from "@/features/incidents/hooks/use-incident-queries";
import { incidentListFromSearch, incidentListToSearch } from "@/features/incidents/lib/incident-list-url";
import { incidentSeverities, incidentStatuses, type IncidentFilters } from "@/features/incidents/types/incident";
import { formatDate } from "@/features/tickets/lib/ticket-utils";
import { getErrorMessage } from "@/lib/api-client";

const PAGE_SIZE=10;
export function IncidentListPage(){
 useIncidentStream();
 const [searchParams]=useSearchParams();
 const navigate=useNavigate();
 const location=useLocation();
 const [initial]=useState(()=>incidentListFromSearch(searchParams));
 const [draft,setDraft]=useState(initial.search);
 const [filters,setFilters]=useState<IncidentFilters>({...initial,size:PAGE_SIZE});
 useEffect(()=>{const timer=window.setTimeout(()=>setFilters(f=>f.search===draft?f:{...f,search:draft,page:0}),300);return()=>clearTimeout(timer)},[draft]);

 // Filters and page live in the URL so going back from an incident restores the list. `urlQuery` holds the last
 // query this page wrote: a different one means an outside navigation (e.g. the sidebar link), which wins.
 const urlQuery=useRef(searchParams.toString());
 useEffect(()=>{
  const current=searchParams.toString();
  if(current===urlQuery.current)return;
  urlQuery.current=current;
  const next=incidentListFromSearch(searchParams);
  setDraft(next.search);
  setFilters({...next,size:PAGE_SIZE});
 },[searchParams]);
 useEffect(()=>{
  const next=incidentListToSearch(filters).toString();
  if(next===urlQuery.current)return;
  urlQuery.current=next;
  navigate({search:next?`?${next}`:""},{replace:true});
 },[filters,navigate]);
 const query=useIncidents(filters);const summary=useIncidentSummary();
 return <div className="mx-auto max-w-[1450px] space-y-6 animate-fade-up">
  <div className="page-heading"><div><p className="page-eyebrow">AIOps</p><div className="page-title-row"><h2 className="page-title">Central de Incidentes</h2><PageInfoPopover {...pageInfo.incidents} /></div><p className="page-description">Sugestões de problemas operacionais compartilhados, sempre sujeitas à validação humana.</p></div></div>
  <div className="grid gap-4 sm:grid-cols-3">{[["Sugestões",summary.data?.suggested,"text-amber-600"],["Ativos",summary.data?.active,"text-blue-600"],["Resolvidos",summary.data?.resolved,"text-emerald-600"]].map(([label,value,color])=><Card key={String(label)}><CardContent className="p-5"><p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">{label}</p>{summary.isLoading?<Skeleton className="mt-3 h-8 w-16"/>:<p className={`mt-2 text-3xl font-black ${color}`}>{value??0}</p>}</CardContent></Card>)}</div>
  <Card><CardContent className="p-4"><div className="grid gap-3 md:grid-cols-[1fr_190px_170px_180px]"><div className="relative"><Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"/><Input aria-label="Pesquisar incidentes" className="pl-9" placeholder="Pesquisar título ou descrição" value={draft} onChange={e=>setDraft(e.target.value)}/></div><Select aria-label="Filtrar por status" value={filters.status} onChange={e=>setFilters(f=>({...f,status:e.target.value as IncidentFilters["status"],page:0}))}><option value="ALL">Todos os status</option>{incidentStatuses.map(v=><option value={v} key={v}>{incidentStatusLabels[v]}</option>)}</Select><Select aria-label="Filtrar por severidade" value={filters.severity} onChange={e=>setFilters(f=>({...f,severity:e.target.value as IncidentFilters["severity"],page:0}))}><option value="ALL">Todas severidades</option>{incidentSeverities.map(v=><option value={v} key={v}>{incidentSeverityLabels[v]}</option>)}</Select><Select aria-label="Ordenar incidentes" value={filters.sort} onChange={e=>setFilters(f=>({...f,sort:e.target.value as IncidentFilters["sort"],page:0}))}><option value="created-desc">Mais recentes</option><option value="created-asc">Mais antigos</option><option value="severity-desc">Maior severidade</option></Select></div></CardContent></Card>
  {query.isLoading?<div className="space-y-3">{[1,2,3].map(i=><Skeleton key={i} className="h-24"/>)}</div>:query.isError?<Card><CardContent className="flex flex-col items-center p-10 text-center"><CircleAlert className="h-9 w-9 text-red-500"/><p className="mt-3 font-bold">Não foi possível carregar os incidentes</p><p className="mt-1 text-sm text-muted-foreground">{getErrorMessage(query.error)}</p><Button className="mt-4" onClick={()=>void query.refetch()}>Tentar novamente</Button></CardContent></Card>:query.data?.content.length===0?<Card><CardContent className="flex flex-col items-center p-12 text-center"><AlertTriangle className="h-10 w-10 text-slate-400"/><p className="mt-4 font-bold">Nenhum incidente encontrado</p><p className="mt-1 text-sm text-muted-foreground">Novas sugestões aparecerão aqui quando os critérios de correlação forem atendidos.</p></CardContent></Card>:<div className="space-y-3">{query.data?.content.map(i=><Link key={i.id} to={`/incidents/${i.id}`} state={{backTo:location.pathname+location.search}} className="block"><Card className={i.status==="SUGGESTED"?"border-amber-300 dark:border-amber-800":""}><CardContent className="flex flex-col gap-4 p-5 md:flex-row md:items-center"><div className="min-w-0 flex-1"><div className="flex flex-wrap gap-2"><IncidentStatusBadge status={i.status}/><IncidentSeverityBadge severity={i.severity}/>{i.status==="SUGGESTED"&&<span className="text-xs font-bold text-amber-700 dark:text-amber-300">Nova sugestão</span>}</div><h2 className="mt-3 truncate font-extrabold">{i.title}</h2><p className="mt-1 text-xs text-muted-foreground">{i.code} · {i.serviceName||"Serviço não informado"}</p></div><div className="grid grid-cols-2 gap-5 text-sm md:text-right"><div><p className="text-xs text-muted-foreground">Tickets</p><p className="font-bold">{i.ticketCount}</p></div><div><p className="text-xs text-muted-foreground">Detectado</p><p className="font-semibold">{formatDate(i.createdAt)}</p></div></div></CardContent></Card></Link>)}</div>}
  {query.data&&query.data.totalPages>1&&<div className="flex items-center justify-between"><p className="text-sm text-muted-foreground">Página {filters.page+1} de {query.data.totalPages}</p><div className="flex gap-2"><Button variant="outline" disabled={query.data.first} onClick={()=>setFilters(f=>({...f,page:f.page-1}))}>Anterior</Button><Button variant="outline" disabled={query.data.last} onClick={()=>setFilters(f=>({...f,page:f.page+1}))}>Próxima</Button></div></div>}
 </div>;
}
