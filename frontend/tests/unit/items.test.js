import { describe, expect, it, vi } from "vitest";
import { createItem, listItems } from "../../src/services/items.js";

function response(body, status = 200) {
  return {
    ok: status >= 200 && status < 300,
    status,
    json: vi.fn().mockResolvedValue(body),
  };
}

describe("cliente HTTP de items", () => {
  it("lista itens pela rota da API", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValue(response([{ id: 1, name: "Livro" }]));
    vi.stubGlobal("fetch", fetchMock);

    await expect(listItems()).resolves.toEqual([{ id: 1, name: "Livro" }]);
    expect(fetchMock).toHaveBeenCalledWith(
      "http://127.0.0.1:8001/items/",
      expect.objectContaining({
        headers: { "Content-Type": "application/json" },
      }),
    );
  });

  it("cria item com POST", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValue(response({ id: 1, name: "Livro" }, 201));
    vi.stubGlobal("fetch", fetchMock);

    await createItem({ name: "Livro", description: "Notas" });
    expect(fetchMock).toHaveBeenCalledWith(
      "http://127.0.0.1:8001/items/",
      expect.objectContaining({
        method: "POST",
        body: JSON.stringify({ name: "Livro", description: "Notas" }),
      }),
    );
  });

  it("expõe status e detail de erro HTTP", async () => {
    vi.stubGlobal(
      "fetch",
      vi
        .fn()
        .mockResolvedValue(
          response({ detail: "Item name already exists" }, 409),
        ),
    );

    await expect(
      createItem({ name: "Livro", description: "" }),
    ).rejects.toEqual(
      expect.objectContaining({
        name: "ApiError",
        status: 409,
        message: "Item name already exists",
      }),
    );
  });

  it("converte falha de rede em erro compreensível", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("offline")));

    await expect(listItems()).rejects.toEqual(
      expect.objectContaining({ code: "NETWORK_ERROR" }),
    );
  });
});
