import { describe, expect, it } from "vitest";
import { validateItem } from "../../src/validation.js";

describe("validação de itens", () => {
  it.each(["", "   \n\t "])("rejeita um nome vazio: %j", (name) => {
    expect(validateItem({ name })).toEqual({
      item: null,
      error: "Informe o nome do item.",
    });
  });

  it("aceita um nome com exatamente 100 caracteres", () => {
    const name = "a".repeat(100);
    expect(validateItem({ name })).toEqual({
      item: { name, description: "" },
      error: "",
    });
  });

  it("rejeita um nome com 101 caracteres", () => {
    expect(validateItem({ name: "a".repeat(101) })).toEqual({
      item: null,
      error: "O nome deve ter até 100 caracteres.",
    });
  });

  it("remove espaços das extremidades sem alterar espaços internos", () => {
    expect(
      validateItem({
        name: "  Meu item  ",
        description: "\n  Dois  detalhes \t",
      }),
    ).toEqual({
      item: { name: "Meu item", description: "Dois  detalhes" },
      error: "",
    });
  });

  it("aplica o limite depois do trim", () => {
    const name = "a".repeat(100);
    expect(validateItem({ name: `  ${name}  ` }).item.name).toBe(name);
  });

  it("aceita descrição omitida", () => {
    expect(validateItem({ name: "Caderno" }).item.description).toBe("");
  });

  it("normaliza uma descrição formada somente por espaços", () => {
    expect(
      validateItem({ name: "Caderno", description: "   " }).item.description,
    ).toBe("");
  });
});
