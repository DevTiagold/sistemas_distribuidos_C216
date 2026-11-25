import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import App from "../../src/App.jsx";

describe("cadastro integrado à lista", () => {
  it("mostra o estado inicial e informa que os dados são temporários", () => {
    render(<App />);
    expect(
      screen.getByRole("heading", { level: 1, name: "Gerenciador de Itens" }),
    ).toBeInTheDocument();
    expect(screen.getByText("Nenhum item cadastrado")).toBeInTheDocument();
    expect(
      screen.getByText(/serão apagados ao atualizar a página/),
    ).toBeInTheDocument();
  });

  it("adiciona nome e descrição normalizados à lista", async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.type(
      screen.getByRole("textbox", { name: /nome/i }),
      "  Caderno  ",
    );
    await user.type(
      screen.getByRole("textbox", { name: /descrição/i }),
      "  Notas da aula  ",
    );
    await user.click(screen.getByRole("button", { name: "Adicionar" }));
    const list = screen.getByRole("list", { name: "Itens cadastrados" });
    expect(
      within(list).getByRole("heading", { name: "Caderno" }),
    ).toHaveTextContent(/^Caderno$/);
    expect(within(list).getByText("Notas da aula")).toHaveTextContent(
      /^Notas da aula$/,
    );
  });

  it("não adiciona um cadastro inválido", async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.type(screen.getByRole("textbox", { name: /nome/i }), "   ");
    await user.click(screen.getByRole("button", { name: "Adicionar" }));
    expect(screen.getByRole("alert")).toBeInTheDocument();
    expect(screen.getByText("Nenhum item cadastrado")).toBeInTheDocument();
    expect(screen.queryByRole("listitem")).not.toBeInTheDocument();
  });

  it("mantém vários cadastros em ordem, inclusive nomes iguais", async () => {
    const user = userEvent.setup();
    render(<App />);
    for (const name of ["Livro", "Caderno", "Livro"]) {
      await user.type(screen.getByRole("textbox", { name: /nome/i }), name);
      await user.click(screen.getByRole("button", { name: "Adicionar" }));
    }
    expect(
      screen.getAllByRole("listitem").map((item) => item.textContent),
    ).toEqual(["Livro", "Caderno", "Livro"]);
    expect(screen.getByRole("status")).toHaveTextContent("3 itens");
  });

  it("limpa os campos após o cadastro válido", async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.type(screen.getByRole("textbox", { name: /nome/i }), "Livro");
    await user.type(
      screen.getByRole("textbox", { name: /descrição/i }),
      "Leitura",
    );
    await user.click(screen.getByRole("button", { name: "Adicionar" }));
    expect(screen.getByRole("textbox", { name: /nome/i })).toHaveValue("");
    expect(screen.getByRole("textbox", { name: /descrição/i })).toHaveValue("");
    expect(screen.getAllByRole("listitem")).toHaveLength(1);
  });

  it("substitui o estado vazio no primeiro cadastro sem descrição", async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.type(
      screen.getByRole("textbox", { name: /nome/i }),
      "Livro{Enter}",
    );
    expect(
      screen.queryByText("Nenhum item cadastrado"),
    ).not.toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Livro" })).toBeInTheDocument();
    expect(screen.getByRole("status")).toHaveTextContent("1 item");
  });
});
