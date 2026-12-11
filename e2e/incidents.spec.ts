import { expect, test } from "@playwright/test";
import { emptyPage, ids, json, mockSession } from "./support/mock-app";

const incident = {
  id: ids.incident,
  code: "INC-2026-0001",
  title: "Instabilidade no gateway de pagamentos",
  description: "Falhas correlacionadas durante a confirmação de transações.",
  status: "SUGGESTED",
  severity: "HIGH",
  serviceId: ids.service,
  serviceName: "Pagamentos",
  correlationExplanation: "Três tickets ativos apresentam sintomas semanticamente próximos.",
  ticketCount: 1,
  tickets: [{
    ticketId: ids.ticket,
    title: "Falha no processamento de pagamentos",
    priority: "HIGH",
    status: "OPEN",
    serviceId: ids.service,
    serviceName: "Pagamentos",
    associationSource: "AUTOMATIC",
    similarityScore: 0.91,
    createdAt: "2030-01-01T12:00:00Z",
    associatedAt: "2030-01-01T12:01:00Z",
  }],
  createdAt: "2030-01-01T12:00:00Z",
  updatedAt: "2030-01-01T12:00:00Z",
  confirmedAt: null,
  resolvedAt: null,
  confirmedById: null,
  confirmedByName: null,
};

async function commonRoutes(page: import("@playwright/test").Page) {
  // Fallback for API calls a spec does not mock (registered first, so specific routes win). Without it they reach
  // the real API with the mocked token, get 401 and log the session out.
  await page.route("**/api/v1/**", (route) => route.fulfill({ status: 404, contentType: "application/problem+json", body: JSON.stringify({ status: 404, title: "Not mocked" }) }));
  await mockSession(page, "ADMIN");
  await page.route("**/api/v1/incidents/stream", (route) => route.fulfill({ status: 200, contentType: "text/event-stream", body: "" }));
  await page.route("**/api/v1/incidents/summary", (route) => json(route, { suggested: 1, active: 1, resolved: 0 }));
  await page.route(/\/api\/v1\/tickets\?.*/, (route) => json(route, emptyPage()));
}

test("mostra carregamento e ausência de incidentes", async ({ page }) => {
  await commonRoutes(page);
  let release!: () => void;
  const gate = new Promise<void>((resolve) => { release = resolve; });
  await page.route(/\/api\/v1\/incidents\?.*/, async (route) => { await gate; await json(route, emptyPage()); });
  await page.goto("/incidents");
  await expect(page.locator(".animate-pulse").first()).toBeVisible();
  release();
  await expect(page.getByText("Nenhum incidente encontrado")).toBeVisible();
});

test("mostra erro ao consultar incidentes", async ({ page }) => {
  await commonRoutes(page);
  await page.route(/\/api\/v1\/incidents\?.*/, (route) => json(route, { detail: "Falha controlada" }, 500));
  await page.goto("/incidents");
  await expect(page.getByText("Não foi possível carregar os incidentes")).toBeVisible();
  await expect(page.getByRole("button", { name: "Tentar novamente" })).toBeVisible();
});

test("lista incidente e abre detalhes com tickets associados", async ({ page }) => {
  await commonRoutes(page);
  await page.route(/\/api\/v1\/incidents\?.*/, (route) => json(route, { content: [incident], number: 0, size: 10, totalElements: 1, totalPages: 1, first: true, last: true }));
  await page.route(`**/api/v1/incidents/${ids.incident}`, (route) => json(route, incident));
  await page.route(`**/api/v1/incidents/${ids.incident}/history`, (route) => json(route, [{ id: "history-1", action: "INCIDENT_SUGGESTED", fieldName: null, oldValue: null, newValue: null, userId: null, createdAt: "2030-01-01T12:00:00Z" }]));
  await page.goto("/incidents");
  await page.getByRole("link", { name: /Instabilidade no gateway/ }).click();
  await expect(page.getByRole("heading", { name: incident.title })).toBeVisible();
  await expect(page.getByText("Tickets relacionados (1)")).toBeVisible();
  await expect(page.getByRole("link", { name: /Falha no processamento/ })).toBeVisible();
});
