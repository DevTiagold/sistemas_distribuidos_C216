import { useEffect, useState } from "react";
import { listEquipments } from "../services/equipments.js";
import { listMaintenanceOrders } from "../services/maintenance.js";

export default function HistoryPage() {
  const [orders, setOrders] = useState([]);
  const [equipment, setEquipment] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    Promise.all([listMaintenanceOrders(), listEquipments()])
      .then(([loadedOrders, loadedEquipment]) => {
        setOrders(
          loadedOrders.filter((order) =>
            ["completed", "cancelled"].includes(order.status),
          ),
        );
        setEquipment(loadedEquipment);
      })
      .catch((exception) => setError(exception.message));
  }, []);

  return (
    <section aria-labelledby="history-page-title" className="space-y-6">
      <div>
        <h3
          id="history-page-title"
          className="text-2xl font-semibold text-slate-950"
        >
          HistÃ³rico de manutenÃ§Ãµes
        </h3>
        <p className="mt-1 text-sm text-slate-600">
          Consulte as intervenÃ§Ãµes encerradas e as soluÃ§Ãµes registradas.
        </p>
      </div>
      {error && (
        <p role="alert" className="text-sm font-medium text-red-700">
          {error}
        </p>
      )}
      {orders.length === 0 ? (
        <p className="rounded-xl border border-dashed border-slate-300 p-8 text-center text-sm text-slate-600">
          Nenhuma intervenÃ§Ã£o encerrada.
        </p>
      ) : (
        <ul className="space-y-3">
          {orders.map((order) => {
            const item = equipment.find(
              (entry) => entry.id === order.equipment_id,
            );
            return (
              <li
                key={order.id}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
              >
                <div className="flex flex-wrap justify-between gap-3">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wide text-teal-700">
                      {item?.code || `Equipamento ${order.equipment_id}`}
                    </p>
                    <h4 className="mt-1 font-semibold text-slate-950">
                      {order.problem_description}
                    </h4>
                  </div>
                  <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700">
                    {order.status}
                  </span>
                </div>
                {order.resolution_description && (
                  <p className="mt-3 text-sm leading-6 text-slate-600">
                    SoluÃ§Ã£o: {order.resolution_description}
                  </p>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
