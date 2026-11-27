import { expect, test } from "@playwright/test";

test.describe.configure({ mode: "serial" });

function uniqueCode() {
  return `E2E-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`.toUpperCase();
}

test("cadastra equipamento pela interface real", async ({ page }) => {
  const code = uniqueCode();
  await page.goto("/");
  await page.getByRole("button", { name: "Equipamentos" }).click();
  await expect(
    page.getByRole("heading", { name: "Cadastro de equipamentos" }),
  ).toBeVisible();
  await page.getByRole("textbox", { name: "Código" }).fill(code);
  await page
    .getByRole("textbox", { name: "Nome do equipamento" })
    .fill("Servidor E2E");
  await page.getByRole("textbox", { name: "Categoria" }).fill("Informatica");
  await page.getByRole("button", { name: "Cadastrar equipamento" }).click();
  await expect(
    page.getByRole("heading", { name: "Servidor E2E" }),
  ).toBeVisible();
});

test("abre e inicia ordem de manutencao pela interface real", async ({
  page,
}) => {
  const code = uniqueCode();
  await page.goto("/");
  await page.getByRole("button", { name: "Equipamentos" }).click();
  await page.getByRole("textbox", { name: "Código" }).fill(code);
  await page
    .getByRole("textbox", { name: "Nome do equipamento" })
    .fill("Ativo de manutencao");
  await page.getByRole("textbox", { name: "Categoria" }).fill("Rede");
  await page.getByRole("button", { name: "Cadastrar equipamento" }).click();
  await expect(
    page.getByRole("heading", { name: "Ativo de manutencao" }),
  ).toBeVisible();
  await page.getByRole("button", { name: /Manuten/ }).click();
  await expect(page.locator("#maintenance-page-title")).toBeVisible();
  await page
    .getByRole("combobox", { name: "Equipamento da ordem" })
    .selectOption({ label: `${code} - Ativo de manutencao` });
  await page
    .locator('textarea[aria-label*="problema"]')
    .fill("Falha identificada no teste E2E");
  await page.getByRole("button", { name: "Abrir ordem" }).click();
  await expect(page.getByText("Falha identificada no teste E2E")).toBeVisible();
  await page.getByRole("button", { name: "Iniciar atendimento" }).click();
  await expect(page.getByText("in_progress")).toBeVisible();
});
