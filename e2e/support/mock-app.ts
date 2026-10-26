import type { Page, Route } from "@playwright/test";

type Role = "ADMIN" | "MANAGER" | "AGENT" | "CUSTOMER";

export const ids = {
  tenant: "10000000-0000-4000-8000-000000000001",
  user: "10000000-0000-4000-8000-000000000002",
  service: "10000000-0000-4000-8000-000000000003",
  ticket: "10000000-0000-4000-8000-000000000004",
  reference: "10000000-0000-4000-8000-000000000005",
  incident: "10000000-0000-4000-8000-000000000006",
};

export function ticket(id = ids.ticket, title = "Falha no processamento de pagamentos") {
  return {
    id,
    title,
    description: "Transações retornam erro 500 durante a confirmação.",
    type: "INCIDENT",
    priority: "HIGH",
    status: "OPEN",
    managedServiceId: ids.service,
    requesterId: ids.user,
    assignedUserId: null,
    teamId: null,
    slaPolicyId: "10000000-0000-4000-8000-000000000007",
    firstResponseDueAt: "2030-01-01T13:00:00Z",
    firstResponseWarningAt: "2030-01-01T12:45:00Z",
    firstResponseAt: null,
    resolutionDueAt: "2030-01-01T20:00:00Z",
    resolutionWarningAt: "2030-01-01T18:00:00Z",
    resolvedAt: null,
    resolutionDescription: null,
    closedAt: null,
    createdAt: "2030-01-01T12:00:00Z",
    updatedAt: "2030-01-01T12:00:00Z",
  };
}

export async function mockSession(page: Page, role: Role = "ADMIN") {
  const token = fakeToken(role);
  await page.addInitScript((value) => {
    window.sessionStorage.setItem("opspilot.session-token", value);
  }, token);
  await page.route("**/api/v1/auth/me", (route) => json(route, {
    name: `${role} E2E`,
    email: `${role.toLowerCase()}@example.test`,
    status: "ACTIVE",
    tenant: {
      id: ids.tenant,
      name: "Tenant E2E",
      slug: "tenant-e2e",
      createdAt: "2030-01-01T00:00:00Z",
      updatedAt: "2030-01-01T00:00:00Z",
    },
  }));
}

export async function mockTicketDependencies(page: Page) {
  await page.route("**/api/v1/services", (route) => json(route, [{
    id: ids.service,
    name: "Pagamentos",
    description: null,
    status: "ACTIVE",
    createdAt: "2030-01-01T00:00:00Z",
    updatedAt: "2030-01-01T00:00:00Z",
  }]));
  await page.route("**/api/v1/teams", (route) => json(route, []));
  await page.route("**/api/v1/tickets/summary", (route) => json(route, { total: 0, active: 0, urgent: 0 }));
  await page.route(/\/api\/v1\/tickets\?.*/, (route) => json(route, emptyPage()));
}

export function emptyPage() {
  return { content: [], number: 0, size: 10, totalElements: 0, totalPages: 0, first: true, last: true };
}

export function json(route: Route, body: unknown, status = 200) {
  return route.fulfill({ status, contentType: "application/json", body: JSON.stringify(body) });
}

function fakeToken(role: Role) {
  const encode = (value: object) => Buffer.from(JSON.stringify(value)).toString("base64url");
  return `${encode({ alg: "none", typ: "JWT" })}.${encode({ sub: ids.user, roles: [role], exp: Math.floor(Date.now() / 1000) + 3600 })}.signature`;
}
