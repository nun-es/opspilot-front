import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect } from "react";
import * as api from "@/features/incidents/api/incident-api";
import type { Incident, IncidentFilters, IncidentSeverity, IncidentStatus } from "@/features/incidents/types/incident";
import { authToken } from "@/lib/auth-token";
export const incidentKeys={all:["incidents"] as const,pages:["incidents","pages"] as const,page:(f:IncidentFilters)=>["incidents","pages",f] as const,summary:["incidents","summary"] as const,detail:(id:string)=>["incidents",id] as const,history:(id:string)=>["incidents",id,"history"] as const,containment:(id:string)=>["incidents",id,"containment"] as const,byTicket:(id:string)=>["incidents","ticket",id] as const};
export const useIncidents=(filters:IncidentFilters)=>useQuery({queryKey:incidentKeys.page(filters),queryFn:()=>api.listIncidents(filters),placeholderData:keepPreviousData});
export const useIncidentSummary=()=>useQuery({queryKey:incidentKeys.summary,queryFn:api.getSummary});
export const useIncident=(id:string)=>useQuery({queryKey:incidentKeys.detail(id),queryFn:()=>api.getIncident(id),enabled:Boolean(id)});
export const useIncidentContainment=(id:string)=>useQuery({queryKey:incidentKeys.containment(id),queryFn:()=>api.getContainment(id),enabled:Boolean(id)});
export const useGenerateIncidentContainment=(id:string)=>{const qc=useQueryClient();return useMutation({mutationFn:()=>api.generateContainment(id),onSuccess:(data)=>qc.setQueryData(incidentKeys.containment(id),data)});};
export const useIncidentHistory=(id:string)=>useQuery({queryKey:incidentKeys.history(id),queryFn:()=>api.getHistory(id),enabled:Boolean(id)});
export const useTicketIncidents=(id:string,enabled=true)=>useQuery({queryKey:incidentKeys.byTicket(id),queryFn:()=>api.getTicketIncidents(id),enabled:enabled&&Boolean(id)});
function useIncidentMutation<T>(id:string,fn:(value:T)=>Promise<Incident>){const qc=useQueryClient();return useMutation({mutationFn:fn,onSuccess:(incident)=>{qc.setQueryData(incidentKeys.detail(id),incident);void qc.invalidateQueries({queryKey:incidentKeys.all});void qc.invalidateQueries({queryKey:incidentKeys.history(id)});incident.tickets.forEach(t=>void qc.invalidateQueries({queryKey:incidentKeys.byTicket(t.ticketId)}));}});}
export const useConfirmIncident=(id:string)=>useIncidentMutation(id,()=>api.confirmIncident(id));
export const useRejectIncident=(id:string)=>useIncidentMutation(id,()=>api.rejectIncident(id));
export const useChangeIncidentStatus=(id:string)=>useIncidentMutation<IncidentStatus>(id,(status)=>api.changeStatus(id,status));
export const useChangeIncidentSeverity=(id:string)=>useIncidentMutation<IncidentSeverity>(id,(severity)=>api.changeSeverity(id,severity));
export const useAddIncidentTicket=(id:string)=>useIncidentMutation<string>(id,(ticketId)=>api.addTicket(id,ticketId));
export const useRemoveIncidentTicket=(id:string)=>useIncidentMutation<string>(id,(ticketId)=>api.removeTicket(id,ticketId));

/** Authenticated fetch stream: unlike EventSource, this keeps the JWT out of the URL. */
export function useIncidentStream(){
 const queryClient=useQueryClient();
 useEffect(()=>{let stopped=false;let retry:number|undefined;let controller:AbortController|undefined;
  const reconnect=()=>{if(!stopped)retry=window.setTimeout(()=>void connect(),3000)};
  const connect=async()=>{const token=authToken.get();if(!token||stopped)return;controller=new AbortController();
   try{const base=import.meta.env.VITE_API_URL||"/api/v1";const response=await fetch(`${base}/incidents/stream`,{headers:{Accept:"text/event-stream",Authorization:`Bearer ${token}`},signal:controller.signal});if(response.status===401){stopped=true;return}if(!response.ok||!response.body)throw new Error("Incident stream unavailable");const reader=response.body.getReader();const decoder=new TextDecoder();let buffer="";while(!stopped){const {done,value}=await reader.read();if(done)break;buffer+=decoder.decode(value,{stream:true});const events=buffer.split("\n\n");buffer=events.pop()||"";if(events.some(event=>event.includes("event:incident-updated"))){void queryClient.invalidateQueries({queryKey:incidentKeys.all});}}reconnect();
   }catch(error){if(!stopped&&(error as Error).name!=="AbortError")reconnect();}
  };void connect();return()=>{stopped=true;controller?.abort();if(retry)clearTimeout(retry)};
 },[queryClient]);
}
