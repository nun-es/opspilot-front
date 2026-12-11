import { expect, test, type Page, type Route } from "@playwright/test";
import { emptyPage, ids, json, mockSession, ticket } from "./support/mock-app";

type AiStatus = "PENDING" | "COMPLETED" | "FAILED";

async function mockDetail(page: Page, initialStatus: AiStatus) {
  await mockSession(page, "ADMIN");
  let reviewStatus = "PENDING";
  const analysis = () => ({
    id: "analysis-1",
    ticketId: ids.ticket,
    suggestedPriority: "CRITICAL",
    suggestedType: "PROBLEM",
    suggestedTeamId: null,
    summary: "A falha coincide com incidentes anteriores no gateway.",
    reason: "Os sintomas e o serviço afetado são semelhantes.",
    suggestedActions: ["Verificar a fila de pagamentos", "Analisar métricas do gateway"],
    status: initialStatus,
    reviewStatus,
    modelName: "modelo-determinístico-e2e",
    createdAt: "2030-01-01T12:00:00Z",
    updatedAt: "2030-01-01T12:01:00Z",
    referencedTicketIds: initialStatus === "COMPLETED" ? [ids.reference] : [],
  });
  const respond = (route: Route) => {
    const url = new URL(route.request().url());
    const path = url.pathname;
    if (path === "/api/v1/auth/me") return json(route, { name: "Admin E2E", email: "admin@example.test", status: "ACTIVE", tenant: { id: ids.tenant, name: "Tenant E2E", slug: "tenant-e2e", createdAt: "2030-01-01T00:00:00Z", updatedAt: "2030-01-01T00:00:00Z" } });
    if (path === `/api/v1/tickets/${ids.ticket}`) return json(route, ticket());
    if (path === `/api/v1/tickets/${ids.reference}`) return json(route, { ...ticket(ids.reference, "Gateway reiniciado com sucesso"), status: "RESOLVED", resolutionDescription: "Reinício seguro do worker." });
    if (path === `/api/v1/tickets/${ids.ticket}/ai-analysis`) return json(route, analysis());
    if (path === `/api/v1/tickets/${ids.ticket}/ai-analysis/reject`) { reviewStatus = "REJECTED"; return json(route, analysis()); }
    if (path === `/api/v1/tickets/${ids.ticket}/ai-analysis/accept`) { reviewStatus = "ACCEPTED"; return json(route, { ...ticket(), priority: "CRITICAL", type: "PROBLEM" }); }
    if (path === `/api/v1/tickets/${ids.ticket}/comments` || path === `/api/v1/tickets/${ids.ticket}/history` || path === `/api/v1/incidents/by-ticket/${ids.ticket}` || path === "/api/v1/teams") return json(route, []);
    if (path === "/api/v1/services") return json(route, [{ id: ids.service, name: "Pagamentos", description: null, status: "ACTIVE", createdAt: "2030-01-01T00:00:00Z", updatedAt: "2030-01-01T00:00:00Z" }]);
    if (path === `/api/v1/tickets/${ids.ticket}/sla-alerts`) return json(route, emptyPage());
    return json(route, { detail: `Mock ausente para ${path}` }, 404);
  };
  await page.route("**/api/v1/**", respond);
}

for (const [status, message] of [["PENDING", "Análise em processamento"], ["FAILED", "A análise não pôde ser concluída"]] as const) {
  test(`exibe análise de IA no estado ${status}`, async ({ page }) => {
    await mockDetail(page, status);
    await page.goto(`/tickets/${ids.ticket}`);
    await expect(page.getByText(message)).toBeVisible();
  });
}

test("apresenta sugestões, ações e referências e permite rejeitar", async ({ page }) => {
  await mockDetail(page, "COMPLETED");
  await page.goto(`/tickets/${ids.ticket}`);
  await expect(page.getByText("A falha coincide com incidentes anteriores no gateway.")).toBeVisible();
  await expect(page.getByText("Verificar a fila de pagamentos")).toBeVisible();
  await expect(page.getByRole("link", { name: "Visualizar referência" })).toBeVisible();
  await page.getByRole("button", { name: "Rejeitar sugestões" }).click();
  await page.getByRole("dialog", { name: "Rejeitar as sugestões?" }).getByRole("button", { name: "Rejeitar sugestões" }).click();
  await expect(page.getByText("Sugestões rejeitadas", { exact: true }).first()).toBeVisible();
});

test("permite aplicar sugestões quando autorizado", async ({ page }) => {
  await mockDetail(page, "COMPLETED");
  await page.goto(`/tickets/${ids.ticket}`);
  await page.getByRole("button", { name: "Aplicar sugestões" }).click();
  await expect(page.getByRole("dialog", { name: "Aplicar sugestões da IA" })).toBeVisible();
  await page.getByRole("button", { name: "Confirmar aplicação" }).click();
  await expect(page.getByText("Sugestões aplicadas", { exact: true }).first()).toBeVisible();
});
