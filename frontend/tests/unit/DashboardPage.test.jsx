import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import DashboardPage from "../../src/components/DashboardPage.jsx";

function response(body, status = 200) {
  return {
    ok: status >= 200 && status < 300,
    status,
    json: vi.fn().mockResolvedValue(body),
  };
}

const equipment = { id: 1, code: "EQ-001", name: "Servidor" };
const orders = [
  { id: 1, equipment_id: 1, status: "open", problem_description: "Falha" },
  {
    id: 2,
    equipment_id: 1,
    status: "in_progress",
    problem_description: "Ruído",
  },
  { id: 3, equipment_id: 1, status: "completed", problem_description: "Rede" },
  {
    id: 4,
    equipment_id: 1,
    status: "cancelled",
    problem_description: "Energia",
  },
];

describe("DashboardPage", () => {
  beforeEach(() => {
    vi.stubGlobal("fetch", vi.fn());
  });

  it("exibe estado vazio sem equipamentos e ordens", async () => {
    fetch
      .mockResolvedValueOnce(response([]))
      .mockResolvedValueOnce(response([]));
    render(<DashboardPage />);
    expect(
      await screen.findByLabelText("Total de equipamentos: 0"),
    ).toBeInTheDocument();
    expect(
      screen.getByText("Nenhuma ordem de manutenção registrada."),
    ).toBeInTheDocument();
  });

  it("calcula os indicadores por status e lista ordens recentes", async () => {
    fetch
      .mockResolvedValueOnce(response([equipment]))
      .mockResolvedValueOnce(response(orders));
    render(<DashboardPage />);
    expect(
      await screen.findByLabelText("Total de equipamentos: 1"),
    ).toBeInTheDocument();
    expect(screen.getByLabelText("Abertas: 1")).toBeInTheDocument();
    expect(screen.getByLabelText("Em andamento: 1")).toBeInTheDocument();
    expect(screen.getByLabelText("Concluídas: 1")).toBeInTheDocument();
    expect(screen.getByLabelText("Canceladas: 1")).toBeInTheDocument();
    expect(screen.getByText("Falha")).toBeInTheDocument();
  });

  it("exibe falha HTTP e atualiza os dados sob demanda", async () => {
    const user = userEvent.setup();
    fetch
      .mockRejectedValueOnce(new Error("API indisponível"))
      .mockResolvedValueOnce(response([]));
    render(<DashboardPage />);
    expect(await screen.findByRole("alert")).toHaveTextContent(/conectar.*API/);
    fetch
      .mockResolvedValueOnce(response([equipment]))
      .mockResolvedValueOnce(response(orders));
    await user.click(
      screen.getByRole("button", { name: "Atualizar indicadores" }),
    );
    expect(
      await screen.findByLabelText("Total de equipamentos: 1"),
    ).toBeInTheDocument();
  });
});
