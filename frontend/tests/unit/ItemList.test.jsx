import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import ItemList from "../../src/components/ItemList.jsx";

describe("ItemList", () => {
  it("exibe a mensagem de lista vazia e a contagem", () => {
    render(<ItemList items={[]} />);
    expect(screen.getByText("Nenhum item cadastrado")).toBeInTheDocument();
    expect(screen.getByRole("status")).toHaveTextContent("0 itens");
    expect(screen.queryByRole("list")).not.toBeInTheDocument();
  });

  it("exibe nome, descrição e contagem singular", () => {
    render(
      <ItemList
        items={[{ id: "item-1", name: "Caderno", description: "Notas" }]}
      />,
    );
    const item = screen.getByRole("listitem");
    expect(
      within(item).getByRole("heading", { name: "Caderno" }),
    ).toBeInTheDocument();
    expect(within(item).getByText("Notas")).toBeInTheDocument();
    expect(screen.getByRole("status")).toHaveTextContent("1 item");
    expect(
      screen.queryByText("Nenhum item cadastrado"),
    ).not.toBeInTheDocument();
  });

  it("exibe vários itens, incluindo um sem descrição", () => {
    render(
      <ItemList
        items={[
          { id: "1", name: "Caderno", description: "Notas" },
          { id: "2", name: "Livro", description: "" },
        ]}
      />,
    );
    expect(screen.getAllByRole("listitem")).toHaveLength(2);
    expect(screen.getByRole("heading", { name: "Livro" })).toBeInTheDocument();
    expect(screen.getByRole("status")).toHaveTextContent("2 itens");
  });
});
