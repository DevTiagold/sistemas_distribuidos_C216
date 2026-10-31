import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import ItemForm from "../../src/components/ItemForm.jsx";

describe("ItemForm", () => {
  it.each(["", "   "])(
    "informa erro acessível no envio de %j",
    async (value) => {
      const user = userEvent.setup();
      const onAddItem = vi.fn();
      render(<ItemForm onAddItem={onAddItem} />);
      const name = screen.getByRole("textbox", { name: /nome/i });
      if (value) await user.type(name, value);
      await user.click(screen.getByRole("button", { name: "Adicionar" }));
      expect(screen.getByRole("alert")).toHaveTextContent(
        "Informe o nome do item.",
      );
      expect(name).toHaveAttribute("aria-invalid", "true");
      expect(name).toHaveAccessibleDescription(/Informe o nome do item/);
      expect(name).toHaveFocus();
      expect(onAddItem).not.toHaveBeenCalled();
    },
  );

  it("envia os campos normalizados e limpa o formulário", async () => {
    const user = userEvent.setup();
    const onAddItem = vi.fn();
    render(<ItemForm onAddItem={onAddItem} />);
    const name = screen.getByRole("textbox", { name: /nome/i });
    const description = screen.getByRole("textbox", { name: /descrição/i });
    await user.type(name, "  Caderno  ");
    await user.type(description, "  Notas da aula  ");
    await user.click(screen.getByRole("button", { name: "Adicionar" }));
    expect(onAddItem).toHaveBeenCalledExactlyOnceWith({
      name: "Caderno",
      description: "Notas da aula",
    });
    expect(name).toHaveValue("");
    expect(description).toHaveValue("");
    expect(name).toHaveFocus();
  });

  it("permite cadastrar sem descrição usando o teclado", async () => {
    const user = userEvent.setup();
    const onAddItem = vi.fn();
    render(<ItemForm onAddItem={onAddItem} />);
    await user.type(
      screen.getByRole("textbox", { name: /nome/i }),
      "Livro{Enter}",
    );
    expect(onAddItem).toHaveBeenCalledExactlyOnceWith({
      name: "Livro",
      description: "",
    });
  });

  it("rejeita 101 caracteres e aceita a correção para 100", async () => {
    const user = userEvent.setup();
    const onAddItem = vi.fn();
    render(<ItemForm onAddItem={onAddItem} />);
    const name = screen.getByRole("textbox", { name: /nome/i });
    await user.click(name);
    await user.paste("a".repeat(101));
    await user.click(screen.getByRole("button", { name: "Adicionar" }));
    expect(screen.getByRole("alert")).toHaveTextContent(
      "O nome deve ter até 100 caracteres.",
    );
    expect(onAddItem).not.toHaveBeenCalled();
    await user.keyboard("{End}{Backspace}{Enter}");
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    expect(onAddItem).toHaveBeenCalledExactlyOnceWith({
      name: "a".repeat(100),
      description: "",
    });
  });
});
