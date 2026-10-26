import { render,screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter,Route,Routes } from "react-router-dom";
import { beforeEach,describe,expect,it,vi } from "vitest";
import { IncidentDetailPage } from "@/features/incidents/pages/incident-detail-page";
import { makeIncident } from "@/features/incidents/test/incident-factories";
const state=vi.hoisted(()=>({role:"MANAGER",confirm:vi.fn(),reject:vi.fn(),status:vi.fn(),severity:vi.fn(),add:vi.fn(),remove:vi.fn(),toast:vi.fn()}));
vi.mock("@/features/auth/auth-context",()=>({useAuth:()=>({hasAnyRole:(...roles:string[])=>roles.includes(state.role)})}));
vi.mock("@/components/ui/toast",async original=>({...await original<typeof import("@/components/ui/toast")>(),useToast:()=>({toast:state.toast})}));
vi.mock("@/features/incidents/hooks/use-incident-queries",()=>({useIncidentStream:vi.fn(),useIncident:()=>({data:makeIncident(),isLoading:false,isError:false}),useIncidentHistory:()=>({data:[{id:"h1",action:"INCIDENT_SUGGESTED",createdAt:"2026-10-23T10:05:00Z"}],isLoading:false}),useConfirmIncident:()=>({mutateAsync:state.confirm,isPending:false}),useRejectIncident:()=>({mutateAsync:state.reject,isPending:false}),useChangeIncidentStatus:()=>({mutateAsync:state.status,isPending:false}),useChangeIncidentSeverity:()=>({mutateAsync:state.severity,isPending:false}),useAddIncidentTicket:()=>({mutateAsync:state.add,isPending:false}),useRemoveIncidentTicket:()=>({mutateAsync:state.remove,isPending:false})}));
vi.mock("@/features/incidents/components/incident-escalation-card",()=>({IncidentEscalationCard:()=>null}));
function renderPage(){return render(<MemoryRouter initialEntries={["/incidents/11111111-1111-4111-8111-111111111111"]}><Routes><Route path="/incidents/:incidentId" element={<IncidentDetailPage/>}/></Routes></MemoryRouter>)}
describe("IncidentDetailPage",()=>{beforeEach(()=>{state.role="MANAGER";[state.confirm,state.reject,state.status,state.severity,state.add,state.remove].forEach(fn=>fn.mockReset().mockResolvedValue(makeIncident()));state.toast.mockReset();vi.spyOn(window,"confirm").mockReturnValue(true);});
 it("shows AI criteria, linked tickets and history",()=>{renderPage();expect(screen.getByText("Análise inteligente")).toBeInTheDocument();expect(screen.getByText(/similaridade 91.0%/i)).toBeInTheDocument();expect(screen.getByText(/não representam probabilidade/i)).toBeInTheDocument();expect(screen.getByText("Incidente sugerido")).toBeInTheDocument();});
 it("confirms and rejects only after explicit confirmation",async()=>{const user=userEvent.setup();renderPage();await user.click(screen.getByRole("button",{name:"Confirmar incidente"}));await user.click(screen.getByRole("button",{name:"Rejeitar sugestão"}));expect(state.confirm).toHaveBeenCalled();expect(state.reject).toHaveBeenCalled();expect(window.confirm).toHaveBeenCalledTimes(2);});
 it("hides management actions from agents",()=>{state.role="AGENT";renderPage();expect(screen.queryByRole("button",{name:"Confirmar incidente"})).not.toBeInTheDocument();expect(screen.queryByRole("button",{name:/remover cartão/i})).not.toBeInTheDocument();expect(screen.getByRole("link",{name:/cartão recusado/i})).toBeInTheDocument();});
});
