import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import App from "../../src/App.jsx";

function response(body, status = 200) {
  return {
    ok: status >= 200 && status < 300,
    status,
    json: vi.fn().mockResolvedValue(body),
  };
}

describe("cadastro integrado a API", () => {
  let fetchMock;

  beforeEach(() => {
    fetchMock = vi.fn((url) => {
      if (url.endsWith("/items/")) {
        return Promise.resolve(response([]));
      }
      return Promise.resolve(response([]));
    });
    vi.stubGlobal("fetch", fetchMock);
  });

  it("carrega a lista inicial da API", async () => {
    const user = userEvent.setup();
    render(<App />);
    expect(
      screen.queryByRole("heading", { name: "Gerenciador de Itens" }),
    ).not.toBeInTheDocument();
    await user.click(
      screen.getByRole("button", {
        name: "Laboratório de itens (compatibilidade)",
      }),
    );
    expect(
      await screen.findByText("Nenhum item cadastrado"),
    ).toBeInTheDocument();
    expect(fetchMock).toHaveBeenCalledWith(
      "http://127.0.0.1:8001/items/",
      expect.anything(),
    );
  });

  it("adiciona nome e descricao normalizados apos sucesso da API", async () => {
    const user = userEvent.setup();
    fetchMock.mockImplementation((url, options = {}) => {
      if (url.endsWith("/items/") && options.method === "POST") {
        return Promise.resolve(
          response(
            { id: 1, name: "Caderno", description: "Notas da aula" },
            201,
          ),
        );
      }
      return Promise.resolve(response([]));
    });
    render(<App />);
    await user.click(
      screen.getByRole("button", {
        name: "Laboratório de itens (compatibilidade)",
      }),
    );
    await user.type(
      screen.getByRole("textbox", { name: /nome/i }),
      "  Caderno  ",
    );
    await user.type(
      screen.getByRole("textbox", { name: /descri/i }),
      "  Notas da aula  ",
    );
    await user.click(screen.getByRole("button", { name: "Adicionar" }));
    const list = await screen.findByRole("list", { name: "Itens cadastrados" });
    expect(
      within(list).getByRole("heading", { name: "Caderno" }),
    ).toBeInTheDocument();
    expect(within(list).getByText("Notas da aula")).toBeInTheDocument();
  });

  it("preserva os valores e exibe conflito 409", async () => {
    const user = userEvent.setup();
    fetchMock.mockImplementation((url, options = {}) => {
      if (url.endsWith("/items/") && options.method === "POST") {
        return Promise.resolve(
          response({ detail: "Item name already exists" }, 409),
        );
      }
      return Promise.resolve(response([]));
    });
    render(<App />);
    await user.click(
      screen.getByRole("button", {
        name: "Laboratório de itens (compatibilidade)",
      }),
    );
    const name = screen.getByRole("textbox", { name: /nome/i });
    const description = screen.getByRole("textbox", { name: /descri/i });
    await user.type(name, "Livro");
    await user.type(description, "Notas");
    await user.click(screen.getByRole("button", { name: "Adicionar" }));
    expect(
      await screen.findByText(/existe um item com esse nome/),
    ).toBeInTheDocument();
    expect(name).toHaveValue("Livro");
    expect(description).toHaveValue("Notas");
  });

  it("exibe erro de rede ao carregar", async () => {
    const user = userEvent.setup();
    fetchMock.mockImplementation((url) => {
      if (url.endsWith("/items/")) {
        return Promise.reject(new Error("Backend indisponivel"));
      }
      return Promise.resolve(response([]));
    });
    render(<App />);
    await user.click(
      screen.getByRole("button", {
        name: "Laboratório de itens (compatibilidade)",
      }),
    );
    expect(await screen.findByText(/conectar.*API/)).toBeInTheDocument();
    expect(screen.getByText("Nenhum item cadastrado")).toBeInTheDocument();
  });

  it("renderiza itens persistidos retornados pela API", async () => {
    const user = userEvent.setup();
    fetchMock.mockImplementation((url) => {
      if (url.endsWith("/items/")) {
        return Promise.resolve(
          response([{ id: 7, name: "Persistente", description: "No banco" }]),
        );
      }
      return Promise.resolve(response([]));
    });
    render(<App />);
    await user.click(
      screen.getByRole("button", {
        name: "Laboratório de itens (compatibilidade)",
      }),
    );
    const list = await screen.findByRole("list", { name: "Itens cadastrados" });
    expect(
      within(list).getByRole("heading", { name: "Persistente" }),
    ).toBeInTheDocument();
  });
});
