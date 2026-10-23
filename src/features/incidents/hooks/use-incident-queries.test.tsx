import { QueryClient,QueryClientProvider } from "@tanstack/react-query";
import { renderHook,act,waitFor } from "@testing-library/react";
import type { PropsWithChildren } from "react";
import { describe,expect,it,vi } from "vitest";
import { incidentKeys,useConfirmIncident } from "@/features/incidents/hooks/use-incident-queries";
import { makeIncident } from "@/features/incidents/test/incident-factories";
const api=vi.hoisted(()=>({confirmIncident:vi.fn()}));
vi.mock("@/features/incidents/api/incident-api",()=>({...api,listIncidents:vi.fn(),getSummary:vi.fn(),getIncident:vi.fn(),getHistory:vi.fn(),getTicketIncidents:vi.fn(),rejectIncident:vi.fn(),changeStatus:vi.fn(),changeSeverity:vi.fn(),addTicket:vi.fn(),removeTicket:vi.fn()}));
describe("incident query mutations",()=>{it("updates detail and invalidates list, history and ticket caches",async()=>{const client=new QueryClient({defaultOptions:{queries:{retry:false},mutations:{retry:false}}});const incident=makeIncident({status:"CONFIRMED"});api.confirmIncident.mockResolvedValue(incident);const invalidate=vi.spyOn(client,"invalidateQueries");const wrapper=({children}:PropsWithChildren)=><QueryClientProvider client={client}>{children}</QueryClientProvider>;const {result}=renderHook(()=>useConfirmIncident(incident.id),{wrapper});await act(async()=>{await result.current.mutateAsync(undefined)});await waitFor(()=>expect(client.getQueryData(incidentKeys.detail(incident.id))).toEqual(incident));expect(invalidate).toHaveBeenCalledWith({queryKey:incidentKeys.all});expect(invalidate).toHaveBeenCalledWith({queryKey:incidentKeys.history(incident.id)});expect(invalidate).toHaveBeenCalledWith({queryKey:incidentKeys.byTicket(incident.tickets[0].ticketId)});});});
