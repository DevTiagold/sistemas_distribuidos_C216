const API_URL = (
  import.meta.env.VITE_API_URL || "http://127.0.0.1:8001"
).replace(/\/$/, "");

export class EquipmentApiError extends Error {
  constructor(message, status) {
    super(message);
    this.name = "EquipmentApiError";
    this.status = status;
  }
}

async function request(path, options = {}) {
  let response;
  try {
    response = await fetch(`${API_URL}${path}`, {
      ...options,
      headers: { "Content-Type": "application/json", ...options.headers },
    });
  } catch (error) {
    const networkError = new Error(
      "Não foi possível conectar à API. Verifique se o backend está disponível.",
    );
    networkError.code = "NETWORK_ERROR";
    networkError.cause = error;
    throw networkError;
  }

  let body = null;
  try {
    body = await response.json();
  } catch {
    // Respostas sem corpo, como DELETE 204, são válidas.
  }

  if (!response.ok) {
    const detail = typeof body?.detail === "string" ? body.detail : null;
    throw new EquipmentApiError(
      detail || `A API respondeu com HTTP ${response.status}.`,
      response.status,
    );
  }

  return body;
}

export function listEquipments() {
  return request("/equipments/");
}

export function createEquipment(equipment) {
  return request("/equipments/", {
    method: "POST",
    body: JSON.stringify(equipment),
  });
}

export function updateEquipment(id, equipment) {
  return request(`/equipments/${id}`, {
    method: "PUT",
    body: JSON.stringify(equipment),
  });
}

export function deleteEquipment(id) {
  return request(`/equipments/${id}`, { method: "DELETE" });
}
