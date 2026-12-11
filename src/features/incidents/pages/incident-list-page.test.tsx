import { render,screen,waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter,Route,Routes,useLocation } from "react-router-dom";
import { listBackTo } from "@/lib/list-back-to";
import { beforeEach,describe,expect,it,vi } from "vitest";
import { IncidentListPage } from "@/features/incidents/pages/incident-list-page";
import { makeIncident,makeIncidentPage } from "@/features/incidents/test/incident-factories";
const state=vi.hoisted(()=>({incidents:vi.fn(),summary:vi.fn()}));
vi.mock("@/features/incidents/hooks/use-incident-queries",()=>({useIncidentStream:vi.fn(),useIncidents:(filters:unknown)=>state.incidents(filters),useIncidentSummary:()=>state.summary()}));
function LocationProbe(){const location=useLocation();return <output data-testid="location">{location.pathname+location.search}</output>;}
function DetailProbe(){return <output data-testid="back-to">{listBackTo(useLocation().state,"/incidents")}</output>;}
function renderAt(path:string){return render(<MemoryRouter initialEntries={[path]}><Routes><Route path="/incidents" element={<><IncidentListPage/><LocationProbe/></>}/><Route path="/incidents/:incidentId" element={<DetailProbe/>}/></Routes></MemoryRouter>);}
describe("IncidentListPage",()=>{beforeEach(()=>{state.incidents.mockReset().mockReturnValue({data:makeIncidentPage([makeIncident()],{totalPages:2,last:false,totalElements:11}),isLoading:false,isError:false});state.summary.mockReturnValue({data:{suggested:1,active:2,resolved:3},isLoading:false});});
 it("renders summary, incident details and backend pagination",async()=>{const user=userEvent.setup();render(<MemoryRouter><IncidentListPage/></MemoryRouter>);expect(screen.getByRole("heading",{level:2,name:"Central de Incidentes"})).toBeInTheDocument();expect(screen.getByText("Possível falha em Pagamentos")).toBeInTheDocument();expect(screen.getByText("Nova sugestão")).toBeInTheDocument();await user.click(screen.getByRole("button",{name:"Próxima"}));expect(state.incidents).toHaveBeenLastCalledWith(expect.objectContaining({page:1,size:10}));});
 it("sends status and severity filters to the real query hook",async()=>{const user=userEvent.setup();render(<MemoryRouter><IncidentListPage/></MemoryRouter>);await user.selectOptions(screen.getByLabelText("Filtrar por status"),"CONFIRMED");await user.selectOptions(screen.getByLabelText("Filtrar por severidade"),"CRITICAL");expect(state.incidents).toHaveBeenLastCalledWith(expect.objectContaining({status:"CONFIRMED",severity:"CRITICAL",page:0}));});
 it("shows empty, loading and error states",()=>{state.incidents.mockReturnValue({data:undefined,isLoading:true,isError:false});const loading=render(<MemoryRouter><IncidentListPage/></MemoryRouter>);expect(document.querySelectorAll(".animate-pulse").length).toBeGreaterThan(0);loading.unmount();state.incidents.mockReturnValue({data:makeIncidentPage([]),isLoading:false,isError:false});const empty=render(<MemoryRouter><IncidentListPage/></MemoryRouter>);expect(screen.getByText("Nenhum incidente encontrado")).toBeInTheDocument();empty.unmount();state.incidents.mockReturnValue({isLoading:false,isError:true,error:new Error("fail"),refetch:vi.fn()});render(<MemoryRouter><IncidentListPage/></MemoryRouter>);expect(screen.getByText("Não foi possível carregar os incidentes")).toBeInTheDocument();});
 it("keeps the selected page after the search debounce window",async()=>{
  const user=userEvent.setup();
  render(<MemoryRouter><IncidentListPage/></MemoryRouter>);
  await user.click(screen.getByRole("button",{name:"Próxima"}));
  await new Promise(resolve=>setTimeout(resolve,450));
  expect(state.incidents).toHaveBeenLastCalledWith(expect.objectContaining({page:1,size:10}));
 });

 it("restores filters and page from the URL",()=>{
  renderAt("/incidents?status=CONFIRMED&severity=HIGH&page=2");
  expect(state.incidents).toHaveBeenLastCalledWith(expect.objectContaining({status:"CONFIRMED",severity:"HIGH",page:1,size:10}));
  expect(screen.getByLabelText("Filtrar por status")).toHaveValue("CONFIRMED");
 });
 it("keeps filters and page in the URL and returns to them from the detail",async()=>{
  const user=userEvent.setup();
  renderAt("/incidents");
  await user.selectOptions(screen.getByLabelText("Filtrar por severidade"),"CRITICAL");
  await user.click(screen.getByRole("button",{name:"Próxima"}));
  await waitFor(()=>expect(screen.getByTestId("location")).toHaveTextContent("/incidents?severity=CRITICAL&page=2"));
  await user.click(screen.getByRole("link",{name:/Possível falha em Pagamentos/}));
  expect(screen.getByTestId("back-to")).toHaveTextContent("/incidents?severity=CRITICAL&page=2");
 });
});
