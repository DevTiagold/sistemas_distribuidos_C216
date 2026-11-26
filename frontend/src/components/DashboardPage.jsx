import { useCallback, useEffect, useMemo, useState } from "react";
import { listEquipments } from "../services/equipments.js";
import { listMaintenanceOrders } from "../services/maintenance.js";

const statusLabels = {
  open: "Abertas",
  in_progress: "Em andamento",
  completed: "Concluídas",
  cancelled: "Canceladas",
};

function formatDate(value) {
  if (!value) return "";
  return new Intl.DateTimeFormat("pt-BR", {
    dateStyle: "short",
    timeStyle: "short",
  }).format(new Date(value));
}

export default function DashboardPage() {
  const [equipments, setEquipments] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadDashboard = useCallback(() => {
    setLoading(true);
    let active = true;
    Promise.all([listEquipments(), listMaintenanceOrders()])
      .then(([loadedEquipments, loadedOrders]) => {
        if (!active) return;
        setEquipments(loadedEquipments);
        setOrders(loadedOrders);
        setError("");
      })
      .catch((exception) => {
        if (active) setError(exception.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => loadDashboard(), [loadDashboard]);

  const indicators = useMemo(
    () => [
      ["Total de equipamentos", equipments.length, "equipments"],
      [
        "Abertas",
        orders.filter((order) => order.status === "open").length,
        "open",
      ],
      [
        "Em andamento",
        orders.filter((order) => order.status === "in_progress").length,
        "in-progress",
      ],
      [
        "Concluídas",
        orders.filter((order) => order.status === "completed").length,
        "completed",
      ],
      [
        "Canceladas",
        orders.filter((order) => order.status === "cancelled").length,
        "cancelled",
      ],
    ],
    [equipments, orders],
  );

  const equipmentById = useMemo(
    () => new Map(equipments.map((equipment) => [equipment.id, equipment])),
    [equipments],
  );

  return (
    <section aria-labelledby="dashboard-page-title" className="space-y-6">
      <div>
        <h3
          id="dashboard-page-title"
          className="text-2xl font-semibold text-slate-950"
        >
          Visão operacional
        </h3>
        <p className="mt-1 text-sm text-slate-600">
          Indicadores calculados a partir dos registros persistidos no sistema.
        </p>
        <button
          type="button"
          onClick={loadDashboard}
          disabled={loading}
          className="mt-4 rounded-lg border border-teal-200 px-3 py-2 text-sm font-semibold text-teal-800 hover:bg-teal-50 disabled:opacity-60"
        >
          {loading ? "Atualizando..." : "Atualizar indicadores"}
        </button>
      </div>
      {loading && <p role="status">Carregando indicadores...</p>}
      {error && (
        <p role="alert" className="text-sm font-medium text-red-700">
          {error}
        </p>
      )}
      {!loading && !error && (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {indicators.map(([label, value, key]) => (
              <article
                key={key}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
              >
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  {label}
                </p>
                <output
                  aria-label={`${label}: ${value}`}
                  className="mt-3 text-3xl font-semibold text-teal-900"
                >
                  {value}
                </output>
              </article>
            ))}
          </div>
          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
            <h4 className="text-lg font-semibold text-slate-950">
              Manutenções recentes
            </h4>
            {orders.length === 0 ? (
              <p className="mt-5 rounded-xl border border-dashed border-slate-300 p-8 text-center text-sm text-slate-600">
                Nenhuma ordem de manutenção registrada.
              </p>
            ) : (
              <ul aria-label="Manutenções recentes" className="mt-5 space-y-3">
                {orders.slice(0, 5).map((order) => {
                  const equipment = equipmentById.get(order.equipment_id);
                  return (
                    <li
                      key={order.id}
                      className="flex flex-wrap items-start justify-between gap-3 rounded-xl bg-slate-50 p-4"
                    >
                      <div>
                        <p className="text-xs font-bold uppercase tracking-wide text-teal-700">
                          Ordem #{order.id} ·{" "}
                          {equipment?.code ||
                            `Equipamento ${order.equipment_id}`}
                        </p>
                        <p className="mt-1 font-semibold text-slate-950">
                          {order.problem_description}
                        </p>
                        <p className="mt-1 text-xs text-slate-500">
                          Aberta em {formatDate(order.opened_at)}
                        </p>
                      </div>
                      <span className="rounded-full bg-white px-2.5 py-1 text-xs font-semibold text-slate-700">
                        {statusLabels[order.status] || order.status}
                      </span>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
        </>
      )}
    </section>
  );
}
