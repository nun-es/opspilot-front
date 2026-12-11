import { createTicket, expect, loginThroughUi, test } from "./fixtures/opspilot";

test("cria, lista, filtra, pagina, atualiza, comenta e resolve um ticket", async ({ page, request, account }) => {
  for (let index = 1; index <= 11; index += 1) {
    await createTicket(request, account, `Ticket para paginação ${String(index).padStart(2, "0")}`);
  }

  await loginThroughUi(page, account);
  await page.goto("/tickets/new");
  const title = `Falha E2E ${Date.now()}`;
  await page.getByLabel("Título").fill(title);
  await page.getByLabel("Descrição").fill("Pagamento recusado com erro reproduzível no ambiente de teste.");
  await page.getByLabel("Prioridade").selectOption("HIGH");
  await page.getByRole("combobox", { name: "Serviço gerenciado" }).click();
  await page.getByRole("option", { name: account.serviceName }).click();
  await page.getByRole("button", { name: "Criar ticket", exact: true }).click();

  await expect(page).toHaveURL(/\/tickets\/[0-9a-f-]+$/);
  await expect(page.getByRole("heading", { name: title })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Acordos de SLA" })).toBeVisible();

  await page.getByLabel("Prioridade", { exact: true }).selectOption("CRITICAL");
  await page.getByRole("button", { name: "Salvar prioridade" }).click();
  await expect(page.getByText("Prioridade atualizada")).toBeVisible();
  await expect(page.getByText("Crítica").first()).toBeVisible();

  await page.getByLabel("Alterar status").selectOption("IN_PROGRESS");
  await page.getByRole("button", { name: "Aplicar" }).click();
  await expect(page.getByText("Status atualizado")).toBeVisible();
  await expect(page.getByText("Em andamento").first()).toBeVisible();

  const comment = `Comentário E2E ${Date.now()}`;
  await page.getByLabel("Novo comentário").fill(comment);
  await page.getByRole("button", { name: "Publicar" }).click();
  await expect(page.getByText(comment)).toBeVisible();

  await page.getByRole("button", { name: "Resolver ticket" }).click();
  await page.getByLabel("Descrição da solução").fill("Reprocessamento concluído e transação confirmada.");
  await page.getByRole("button", { name: "Confirmar resolução" }).click();
  await expect(page.getByText("Ticket resolvido", { exact: true })).toBeVisible();
  await expect(page.getByText("Reprocessamento concluído e transação confirmada.")).toBeVisible();

  await page.goto("/tickets");
  await expect(page.getByText(/1 \/ 2/)).toBeVisible();
  await page.getByRole("button", { name: "Próxima" }).click();
  await expect(page.getByText(/2 \/ 2/)).toBeVisible();

  await page.getByLabel("Buscar tickets").fill(title);
  await expect(page.getByRole("link", { name: new RegExp(title) }).first()).toBeVisible();
  await page.getByLabel("Filtrar por prioridade").selectOption("CRITICAL");
  await expect(page.getByRole("link", { name: new RegExp(title) }).first()).toBeVisible();
  await page.getByLabel("Filtrar por status").selectOption("RESOLVED");
  await expect(page.getByRole("link", { name: new RegExp(title) }).first()).toBeVisible();
});
