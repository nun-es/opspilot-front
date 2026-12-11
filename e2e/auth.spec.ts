import { createAccount, expect, loginThroughUi, test } from "./fixtures/opspilot";

test("faz login com credenciais válidas", async ({ page, account }) => {
  await loginThroughUi(page, account);
  await page.getByRole("button", { name: "Abrir menu do perfil" }).click();
  await expect(page.getByText(account.email)).toBeVisible();
});

test("rejeita credenciais inválidas", async ({ page, account }) => {
  await page.goto("/login");
  await page.getByLabel("E-mail").fill(account.email);
  await page.getByLabel("Senha", { exact: true }).fill("senha-incorreta");
  await page.getByRole("button", { name: /Entrar/ }).click();
  await expect(page.getByRole("alert")).toContainText("E-mail ou senha incorretos");
  await expect(page).toHaveURL(/\/login$/);
});

test("redireciona rota protegida para o login", async ({ page }) => {
  await page.goto("/tickets");
  await expect(page).toHaveURL(/\/login$/);
});

test("isola tickets entre tenants", async ({ request, account }, testInfo) => {
  const second = await createAccount(request, `isolation-${Date.now()}-${testInfo.workerIndex}`);
  const created = await request.post("/api/v1/tickets", {
    headers: { Authorization: `Bearer ${account.token}` },
    data: {
      title: "Ticket exclusivo do primeiro tenant",
      description: "Este registro não pode atravessar a fronteira do tenant.",
      type: "INCIDENT",
      priority: "HIGH",
      managedServiceId: account.serviceId,
    },
  });
  expect(created.status()).toBe(201);
  const { id } = await created.json() as { id: string };

  const crossTenant = await request.get(`/api/v1/tickets/${id}`, {
    headers: { Authorization: `Bearer ${second.token}` },
  });
  expect(crossTenant.status()).toBe(404);
});
