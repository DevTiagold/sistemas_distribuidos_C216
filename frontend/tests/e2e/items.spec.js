import { expect, test } from "@playwright/test";

test.describe.configure({ mode: "serial" });

function uniqueName(prefix) {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

test.beforeEach(async ({ page }) => {
  await page.goto("/");
  await page
    .getByRole("button", { name: "Laboratório de itens (compatibilidade)" })
    .click();
  await expect(
    page.getByRole("heading", { level: 1, name: "Gerenciador de Itens" }),
  ).toBeVisible();
});

test("carrega a interface e a lista inicial", async ({ page }) => {
  await expect(page.getByRole("heading", { name: "Seus itens" })).toBeVisible();
  await expect(page.getByText("Nenhum item cadastrado")).toBeVisible();
});

test("valida nome obrigatorio sem chamar a API", async ({ page }) => {
  const name = page.getByRole("textbox", { name: /nome/i });
  await name.fill("   ");
  await page.getByRole("button", { name: "Adicionar" }).click();
  await expect(page.getByRole("alert")).toHaveText("Informe o nome do item.");
  await expect(name).toBeFocused();
  await expect(page.getByRole("listitem")).toHaveCount(0);
});

test("cadastra item pela API e limpa o formulario", async ({ page }) => {
  const name = uniqueName("Caderno");
  const description = page.getByRole("textbox", { name: /descri/i });
  await page.getByRole("textbox", { name: /nome/i }).fill(`  ${name}  `);
  await description.fill("  Notas da aula  ");
  await page.getByRole("button", { name: "Adicionar" }).click();
  const item = page.getByRole("listitem").filter({ hasText: name });
  await expect(item.getByRole("heading")).toHaveText(name);
  await expect(item.getByText("Notas da aula")).toHaveText("Notas da aula");
  await expect(page.getByRole("textbox", { name: /nome/i })).toHaveValue("");
  await expect(description).toHaveValue("");
});

test("mantem multiplos cadastros reais na lista", async ({ page }) => {
  const names = [uniqueName("Livro"), uniqueName("Caderno")];
  for (const name of names) {
    await page.getByRole("textbox", { name: /nome/i }).fill(name);
    await page.getByRole("button", { name: "Adicionar" }).click();
    await expect(
      page.getByRole("heading", { name, exact: true }),
    ).toBeVisible();
  }
  for (const name of names) {
    await expect(
      page.getByRole("listitem").filter({ hasText: name }),
    ).toHaveCount(1);
  }
});

test("preserva o item depois de recarregar a pagina", async ({ page }) => {
  const name = uniqueName("Persistente");
  await page.getByRole("textbox", { name: /nome/i }).fill(name);
  await page.getByRole("button", { name: "Adicionar" }).click();
  await expect(page.getByRole("heading", { name, exact: true })).toBeVisible();
  await page.reload();
  await page
    .getByRole("button", { name: "Laboratório de itens (compatibilidade)" })
    .click();
  await expect(page.getByRole("heading", { name, exact: true })).toBeVisible();
});

test("exibe conflito para nome duplicado", async ({ page }) => {
  const name = uniqueName("Duplicado");
  await page.getByRole("textbox", { name: /nome/i }).fill(name);
  await page.getByRole("button", { name: "Adicionar" }).click();
  await expect(page.getByRole("heading", { name, exact: true })).toBeVisible();
  await page.getByRole("textbox", { name: /nome/i }).fill(name);
  await page.getByRole("button", { name: "Adicionar" }).click();
  await expect(page.getByRole("alert")).toContainText(
    "existe um item com esse nome",
  );
  await expect(page.getByRole("textbox", { name: /nome/i })).toHaveValue(name);
});

test("valida o limite de 100 caracteres no navegador", async ({ page }) => {
  const name = page.getByRole("textbox", { name: /nome/i });
  await name.fill("a".repeat(101));
  await page.getByRole("button", { name: "Adicionar" }).click();
  await expect(page.getByRole("alert")).toContainText("100 caracteres");
  await expect(
    page.getByRole("heading", { name: "a".repeat(101), exact: true }),
  ).toHaveCount(0);
});

test("permite cadastro em tela pequena sem rolagem horizontal", async ({
  page,
}) => {
  const name = uniqueName("Mobile");
  await page.setViewportSize({ width: 375, height: 812 });
  await page.getByRole("textbox", { name: /nome/i }).fill(name);
  await page.getByRole("button", { name: "Adicionar" }).click();
  await expect(page.getByRole("heading", { name, exact: true })).toBeVisible();
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    ),
  ).toBe(true);
});
