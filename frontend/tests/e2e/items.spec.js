import { expect, test } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.goto("/");
});

test("carrega a página com lista vazia", async ({ page }) => {
  await expect(page).toHaveTitle("Gerenciador de Itens");
  await expect(
    page.getByRole("heading", { level: 1, name: "Gerenciador de Itens" }),
  ).toBeVisible();
  await expect(page.getByText("Nenhum item cadastrado")).toBeVisible();
});

test("valida nome obrigatório e espaços com erro acessível", async ({
  page,
}) => {
  const name = page.getByRole("textbox", { name: /nome/i });
  for (const value of ["", "   "]) {
    await name.fill(value);
    await page.getByRole("button", { name: "Adicionar" }).click();
    await expect(page.getByRole("alert")).toHaveText("Informe o nome do item.");
    await expect(name).toBeFocused();
    await expect(name).toHaveAttribute("aria-invalid", "true");
    await expect(page.getByRole("listitem")).toHaveCount(0);
  }
});

test("cadastra um item, aplica trim e limpa o formulário", async ({ page }) => {
  const name = page.getByRole("textbox", { name: /nome/i });
  const description = page.getByRole("textbox", { name: /descrição/i });
  await name.fill("  Caderno  ");
  await description.fill("  Notas da aula  ");
  await page.getByRole("button", { name: "Adicionar" }).click();
  const item = page.getByRole("listitem");
  await expect(item.getByRole("heading")).toHaveText("Caderno");
  await expect(item.getByText("Notas da aula")).toHaveText("Notas da aula");
  await expect(name).toHaveValue("");
  await expect(description).toHaveValue("");
  await expect(page.getByText("Nenhum item cadastrado")).toHaveCount(0);
});

test("mantém múltiplos cadastros na lista", async ({ page }) => {
  for (const name of ["Livro", "Caderno", "Livro"]) {
    await page.getByRole("textbox", { name: /nome/i }).fill(name);
    await page.getByRole("button", { name: "Adicionar" }).click();
  }
  await expect(page.getByRole("listitem")).toHaveText([
    "Livro",
    "Caderno",
    "Livro",
  ]);
  await expect(page.getByRole("status")).toHaveText("3 itens");
});

test("descarta os itens ao recarregar a página", async ({ page }) => {
  await page.getByRole("textbox", { name: /nome/i }).fill("Temporário");
  await page.getByRole("button", { name: "Adicionar" }).click();
  await expect(page.getByRole("listitem")).toHaveCount(1);
  await page.reload();
  await expect(page.getByText("Nenhum item cadastrado")).toBeVisible();
  await expect(page.getByRole("listitem")).toHaveCount(0);
});

test("valida o limite de 100 caracteres no navegador", async ({ page }) => {
  const name = page.getByRole("textbox", { name: /nome/i });
  await name.fill("a".repeat(101));
  await page.getByRole("button", { name: "Adicionar" }).click();
  await expect(page.getByRole("alert")).toHaveText(
    "O nome deve ter até 100 caracteres.",
  );
  await expect(page.getByRole("listitem")).toHaveCount(0);
  await name.fill("a".repeat(100));
  await page.getByRole("button", { name: "Adicionar" }).click();
  await expect(page.getByRole("listitem")).toHaveText("a".repeat(100));
});

test("permite cadastro em tela pequena sem rolagem horizontal", async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.getByRole("textbox", { name: /nome/i }).fill("Livro");
  await page.getByRole("button", { name: "Adicionar" }).click();
  await expect(
    page.getByRole("heading", { name: "Livro", exact: true }),
  ).toBeVisible();
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    ),
  ).toBe(true);
});
