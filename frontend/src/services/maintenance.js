const API_URL = (
  import.meta.env.VITE_API_URL || "http://127.0.0.1:8001"
).replace(/\/$/, "");

export class MaintenanceApiError extends Error {
  constructor(message, status) {
    super(message);
    this.name = "MaintenanceApiError";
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
      "NÃ£o foi possÃ­vel conectar Ã  API. Verifique se o backend estÃ¡ disponÃ­vel.",
    );
    networkError.code = "NETWORK_ERROR";
    networkError.cause = error;
    throw networkError;
  }

  let body = null;
  try {
    body = await response.json();
  } catch {
    // Respostas sem corpo ainda podem ser vÃ¡lidas.
  }

  if (!response.ok) {
    const detail = typeof body?.detail === "string" ? body.detail : null;
    throw new MaintenanceApiError(
      detail || `A API respondeu com HTTP ${response.status}.`,
      response.status,
    );
  }
  return body;
}

export function listMaintenanceOrders(filters = {}) {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(filters)) {
    if (value) params.set(key, value);
  }
  const query = params.toString();
  return request(`/maintenance-orders/${query ? `?${query}` : ""}`);
}

export function createMaintenanceOrder(order) {
  return request("/maintenance-orders/", {
    method: "POST",
    body: JSON.stringify(order),
  });
}

export function updateMaintenanceOrder(id, order) {
  return request(`/maintenance-orders/${id}`, {
    method: "PATCH",
    body: JSON.stringify(order),
  });
}

export function listEquipmentHistory(equipmentId) {
  return request(`/equipments/${equipmentId}/maintenance-orders/`);
}
