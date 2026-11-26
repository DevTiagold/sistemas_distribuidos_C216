import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import MaintenancePage from "../../src/components/MaintenancePage.jsx";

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
};

const order = {
  id: 7,
  equipment_id: 1,
  maintenance_type: "corrective",
  priority: "high",
  status: "open",
  problem_description: "Falha de rede",
  assigned_to: "Ana",
};

describe("MaintenancePage", () => {
  beforeEach(() => {
    vi.stubGlobal("fetch", vi.fn());
  });

  it("carrega equipamentos e ordens da API", async () => {
    fetch
      .mockResolvedValueOnce(response([equipment]))
      .mockResolvedValueOnce(response([order]));
    render(<MaintenancePage />);
    expect(await screen.findByText("Falha de rede")).toBeInTheDocument();
    expect(screen.getAllByText(/EQ-001/).length).toBeGreaterThan(0);
  });

  it("abre uma ordem e atualiza a lista", async () => {
    const user = userEvent.setup();
    fetch
      .mockResolvedValueOnce(response([equipment]))
      .mockResolvedValueOnce(response([]))
      .mockResolvedValueOnce(response(order, 201));
    render(<MaintenancePage />);
    await user.selectOptions(
      await screen.findByRole("combobox", { name: "Equipamento da ordem" }),
      "1",
    );
    await user.type(
      screen.getByRole("textbox", { name: "DescriÃ§Ã£o do problema" }),
      "Falha de rede",
    );
    await user.click(screen.getByRole("button", { name: "Abrir ordem" }));
    expect(await screen.findByText("Falha de rede")).toBeInTheDocument();
  });
});
