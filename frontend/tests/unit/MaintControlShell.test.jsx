import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import MaintControlShell from "../../src/components/MaintControlShell.jsx";

describe("MaintControlShell", () => {
  it("exibe a identidade do produto e navegação acessível", () => {
    render(
      <MaintControlShell activeModule="dashboard" onNavigate={vi.fn()}>
        <p>Conteúdo</p>
      </MaintControlShell>,
    );

    expect(screen.getByText("MaintControl")).toBeInTheDocument();
    expect(
      screen.getByRole("navigation", { name: "Navegação principal" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Dashboard" })).toHaveAttribute(
      "aria-current",
      "page",
    );
  });

  it("emite a área selecionada", async () => {
    const user = userEvent.setup();
    const onNavigate = vi.fn();
    render(
      <MaintControlShell activeModule="dashboard" onNavigate={onNavigate}>
        <p>Conteúdo</p>
      </MaintControlShell>,
    );

    await user.click(screen.getByRole("button", { name: "Equipamentos" }));

    expect(onNavigate).toHaveBeenCalledExactlyOnceWith("equipments");
  });
});
