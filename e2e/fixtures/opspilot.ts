import { expect, test as base, type APIRequestContext, type Page } from "@playwright/test";

export interface E2eAccount {
  email: string;
  password: string;
  token: string;
  tenantId: string;
  serviceId: string;
  serviceName: string;
}

interface Fixtures {
  account: E2eAccount;
}

export const test = base.extend<Fixtures>({
  account: async ({ request }, provide, testInfo) => {
    const suffix = `${Date.now()}-${testInfo.workerIndex}-${Math.random().toString(36).slice(2, 8)}`;
    const account = await createAccount(request, suffix);
    await provide(account);
  },
});

export { expect };

export async function createAccount(request: APIRequestContext, suffix: string): Promise<E2eAccount> {
  const email = `e2e-${suffix}@example.test`;
  const password = "OpsPilot-e2e-2026";
  const organization = await request.post("/api/v1/organizations", {
    data: {
      organizationName: `OpsPilot E2E ${suffix}`,
      adminName: "Admin E2E",
      adminEmail: email,
      adminPassword: password,
    },
  });
  expect(organization.status(), await organization.text()).toBe(201);
  const created = await organization.json() as { organization: { id: string } };

  const login = await request.post("/api/v1/auth/login", { data: { email, password } });
  expect(login.status(), await login.text()).toBe(200);
  const { token } = await login.json() as { token: string };
  const headers = { Authorization: `Bearer ${token}` };

  const serviceName = `Serviço E2E ${suffix}`;
  const service = await request.post("/api/v1/services", {
    headers,
    data: { name: serviceName, description: "Serviço isolado para execução E2E" },
  });
  expect(service.status(), await service.text()).toBe(201);
  const { id: serviceId } = await service.json() as { id: string };

  // The tickets flow creates a HIGH ticket and raises it to CRITICAL; each priority needs its own SLA policy.
  for (const [priority, label, firstResponseMinutes, resolutionMinutes] of [["HIGH", "alta", 60, 480], ["CRITICAL", "crítica", 15, 240]] as const) {
    const sla = await request.post("/api/v1/sla-policies", {
      headers,
      data: { managedServiceId: serviceId, name: `SLA ${label} ${suffix}`, priority, firstResponseMinutes, resolutionMinutes },
    });
    expect(sla.status(), await sla.text()).toBe(201);
  }

  return { email, password, token, tenantId: created.organization.id, serviceId, serviceName };
}

export async function loginThroughUi(page: Page, account: Pick<E2eAccount, "email" | "password">) {
  await page.goto("/login");
  await page.getByLabel("E-mail").fill(account.email);
  await page.getByLabel("Senha", { exact: true }).fill(account.password);
  await page.getByRole("button", { name: /Entrar/ }).click();
  await expect(page).toHaveURL(/\/$/);
}

export async function createTicket(
  request: APIRequestContext,
  account: E2eAccount,
  title: string,
  priority: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL" = "HIGH",
) {
  const response = await request.post("/api/v1/tickets", {
    headers: { Authorization: `Bearer ${account.token}` },
    data: {
      title,
      description: `Descrição isolada para ${title}`,
      type: "INCIDENT",
      priority,
      managedServiceId: account.serviceId,
    },
  });
  expect(response.status(), await response.text()).toBe(201);
  return response.json() as Promise<{ id: string; title: string }>;
}
