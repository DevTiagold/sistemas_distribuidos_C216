import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import EquipmentPage from "../../src/components/EquipmentPage.jsx";

function response(body, status = 200) {
  return {
    ok: status >= 200 && status < 300,
    status,
    json: vi.fn().mockResolvedValue(body),
  };
}

const equipment = {
  id: 1,
  code: "EQ-001",
  name: "Servidor",
  category: "Informática",
  manufacturer: null,
  model: null,
  sector: "Data center",
  operational_status: "operational",
};

describe("EquipmentPage", () => {
  beforeEach(() => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(response([equipment])));
    vi.stubGlobal("confirm", vi.fn().mockReturnValue(true));
  });

  it("carrega e filtra equipamentos da API", async () => {
    const user = userEvent.setup();
    render(<EquipmentPage />);
    expect(
      await screen.findByRole("heading", { name: "Servidor" }),
    ).toBeInTheDocument();
    await user.type(
      screen.getByRole("textbox", { name: "Pesquisar equipamentos" }),
      "inexistente",
    );
    expect(
      screen.getByText("Nenhum equipamento encontrado."),
    ).toBeInTheDocument();
  });

  it("cadastra equipamento e limpa o formulário após sucesso", async () => {
    const user = userEvent.setup();
    fetch.mockResolvedValueOnce(response([]));
    fetch.mockResolvedValueOnce(response({ ...equipment, id: 2 }, 201));
    render(<EquipmentPage />);
    await user.type(
      screen.getByRole("textbox", { name: "Código" }),
      " eq-002 ",
    );
    await user.type(
      screen.getByRole("textbox", { name: "Nome do equipamento" }),
      " Switch ",
    );
    await user.type(
      screen.getByRole("textbox", { name: "Categoria" }),
      " Rede ",
    );
    await user.click(
      screen.getByRole("button", { name: "Cadastrar equipamento" }),
    );
    expect(
      await screen.findByRole("heading", { name: "Servidor" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("textbox", { name: "Código" })).toHaveValue("");
  });

  it("preserva dados e exibe conflito no cadastro", async () => {
    const user = userEvent.setup();
    fetch.mockResolvedValueOnce(response([]));
    fetch.mockResolvedValueOnce(
      response({ detail: "Equipment code already exists" }, 409),
    );
    render(<EquipmentPage />);
    const code = screen.getByRole("textbox", { name: "Código" });
    await user.type(code, "EQ-001");
    await user.type(
      screen.getByRole("textbox", { name: "Nome do equipamento" }),
      " Switch ",
    );
    await user.type(
      screen.getByRole("textbox", { name: "Categoria" }),
      " Rede ",
    );
    await user.click(
      screen.getByRole("button", { name: "Cadastrar equipamento" }),
    );
    expect(await screen.findByRole("alert")).toHaveTextContent("Já existe");
    expect(code).toHaveValue("EQ-001");
  });

  it("edita e exclui equipamento com confirmação", async () => {
    const user = userEvent.setup();
    fetch.mockResolvedValueOnce(response([equipment]));
    fetch.mockResolvedValueOnce(
      response({ ...equipment, name: "Servidor atualizado" }),
    );
    fetch.mockResolvedValueOnce(response(null, 204));
    render(<EquipmentPage />);
    await screen.findByText("EQ-001");
    await user.click(screen.getByRole("button", { name: "Editar" }));
    const name = screen.getByRole("textbox", { name: "Nome do equipamento" });
    await user.clear(name);
    await user.type(name, "Servidor atualizado");
    await user.click(screen.getByRole("button", { name: "Salvar alterações" }));
    expect(
      await screen.findByRole("heading", { name: "Servidor atualizado" }),
    ).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Excluir" }));
    expect(confirm).toHaveBeenCalledOnce();
    expect(
      screen.queryByRole("heading", { name: "Servidor atualizado" }),
    ).not.toBeInTheDocument();
  });
});
