import { expect, test } from "@playwright/test";
import { mockSession, mockTicketDependencies } from "./support/mock-app";

const roleNavigation = [
  { role: "ADMIN", visible: ["Dashboard", "Incidentes", "Equipes", "Serviços", "Políticas de SLA", "Alertas de SLA", "Usuários"] },
  { role: "MANAGER", visible: ["Dashboard", "Incidentes", "Equipes", "Serviços", "Políticas de SLA", "Alertas de SLA"], hidden: ["Usuários"] },
  { role: "AGENT", visible: ["Incidentes", "Alertas de SLA"], hidden: ["Dashboard", "Equipes", "Serviços", "Políticas de SLA", "Usuários"] },
  { role: "CUSTOMER", visible: ["Tickets"], hidden: ["Dashboard", "Incidentes", "Equipes", "Serviços", "Políticas de SLA", "Alertas de SLA", "Usuários"] },
] as const;

for (const profile of roleNavigation) {
  test(`exibe a navegação permitida para ${profile.role}`, async ({ page }) => {
    await mockSession(page, profile.role);
    await mockTicketDependencies(page);
    await page.goto("/tickets");
    const navigation = page.getByRole("navigation", { name: "Navegação principal" });
    for (const label of profile.visible) await expect(navigation.getByText(label, { exact: true })).toBeVisible();
    for (const label of profile.hidden || []) await expect(navigation.getByText(label, { exact: true })).toHaveCount(0);
  });
}

test("impede cliente de abrir funcionalidade administrativa", async ({ page }) => {
  await mockSession(page, "CUSTOMER");
  await mockTicketDependencies(page);
  await page.goto("/users");
  await expect(page).toHaveURL(/\/tickets$/);
  await expect(page.getByRole("heading", { name: "Tickets", level: 2 })).toBeVisible();
});
