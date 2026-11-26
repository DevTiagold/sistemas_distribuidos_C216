import { useCallback, useEffect, useState } from "react";
import { listEquipments } from "../services/equipments.js";
import {
  createMaintenanceOrder,
  listMaintenanceOrders,
  updateMaintenanceOrder,
} from "../services/maintenance.js";

const fieldClass =
  "w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-slate-900 focus-visible:border-teal-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700";

const emptyForm = {
  equipment_id: "",
  maintenance_type: "corrective",
  priority: "medium",
  problem_description: "",
  assigned_to: "",
};

function OrderForm({ equipment, onSaved }) {
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  function change(field, value) {
    setForm((current) => ({ ...current, [field]: value }));
    setError("");
  }

  async function submit(event) {
    event.preventDefault();
    if (!form.equipment_id || !form.problem_description.trim()) {
      setError("Selecione um equipamento e descreva o problema.");
      return;
    }
    setSaving(true);
    setError("");
    try {
      const saved = await createMaintenanceOrder({
        ...form,
        equipment_id: Number(form.equipment_id),
        problem_description: form.problem_description.trim(),
        assigned_to: form.assigned_to.trim() || null,
      });
      setForm(emptyForm);
      onSaved(saved);
    } catch (exception) {
      setError(exception.message || "NÃ£o foi possÃ­vel abrir a ordem.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={submit} className="space-y-4" noValidate>
      <label className="block text-sm font-semibold">
        Equipamento *
        <select
          aria-label="Equipamento da ordem"
          className={`${fieldClass} mt-1.5`}
          value={form.equipment_id}
          onChange={(event) => change("equipment_id", event.target.value)}
          disabled={saving}
        >
          <option value="">Selecione...</option>
          {equipment.map((item) => (
            <option key={item.id} value={item.id}>
              {item.code} - {item.name}
            </option>
          ))}
        </select>
      </label>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="text-sm font-semibold">
          Tipo
          <select
            className={`${fieldClass} mt-1.5`}
            value={form.maintenance_type}
            onChange={(event) => change("maintenance_type", event.target.value)}
            disabled={saving}
          >
            <option value="corrective">Corretiva</option>
            <option value="preventive">Preventiva</option>
          </select>
        </label>
        <label className="text-sm font-semibold">
          Prioridade
          <select
            className={`${fieldClass} mt-1.5`}
            value={form.priority}
            onChange={(event) => change("priority", event.target.value)}
            disabled={saving}
          >
            <option value="low">Baixa</option>
            <option value="medium">MÃ©dia</option>
            <option value="high">Alta</option>
            <option value="critical">CrÃ­tica</option>
          </select>
        </label>
      </div>
      <label className="block text-sm font-semibold">
        ResponsÃ¡vel
        <input
          aria-label="ResponsÃ¡vel pela ordem"
          className={`${fieldClass} mt-1.5`}
          value={form.assigned_to}
          onChange={(event) => change("assigned_to", event.target.value)}
          disabled={saving}
        />
      </label>
      <label className="block text-sm font-semibold">
        Problema *
        <textarea
          aria-label="DescriÃ§Ã£o do problema"
          className={`${fieldClass} mt-1.5 min-h-24`}
          value={form.problem_description}
          onChange={(event) =>
            change("problem_description", event.target.value)
          }
          disabled={saving}
        />
      </label>
      {error && (
        <p role="alert" className="text-sm font-medium text-red-700">
          {error}
        </p>
      )}
      <button
        type="submit"
        disabled={saving}
        className="rounded-lg bg-teal-800 px-4 py-2.5 font-semibold text-white hover:bg-teal-700 disabled:opacity-60"
      >
        {saving ? "Abrindo..." : "Abrir ordem"}
      </button>
    </form>
  );
}

function OrderCard({ order, equipment, onUpdated }) {
  const [error, setError] = useState("");
  const equipmentName = equipment.find(
    (item) => item.id === order.equipment_id,
  );

  async function changeStatus(status) {
    const resolution_description =
      status === "completed"
        ? window.prompt(
            "Descreva a soluÃ§Ã£o aplicada:",
            order.resolution_description || "",
          )
        : undefined;
    if (status === "completed" && !resolution_description?.trim()) return;
    try {
      const updated = await updateMaintenanceOrder(order.id, {
        status,
        ...(resolution_description
          ? { resolution_description: resolution_description.trim() }
          : {}),
      });
      onUpdated(updated);
      setError("");
    } catch (exception) {
      setError(exception.message);
    }
  }

  return (
    <li className="rounded-xl border border-slate-200 p-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-xs font-bold uppercase tracking-wide text-teal-700">
            Ordem #{order.id} Â·{" "}
            {equipmentName?.code || `Equipamento ${order.equipment_id}`}
          </p>
          <h4 className="mt-1 font-semibold text-slate-950">
            {order.problem_description}
          </h4>
          <p className="mt-1 text-sm text-slate-600">
            {order.maintenance_type} Â· prioridade {order.priority}
            {order.assigned_to ? ` Â· ${order.assigned_to}` : ""}
          </p>
        </div>
        <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700">
          {order.status}
        </span>
      </div>
      {error && (
        <p role="alert" className="mt-3 text-sm text-red-700">
          {error}
        </p>
      )}
      {order.status === "open" && (
        <button
          type="button"
          onClick={() => changeStatus("in_progress")}
          className="mt-4 rounded-md border border-teal-200 px-3 py-1.5 text-sm font-semibold text-teal-800 hover:bg-teal-50"
        >
          Iniciar atendimento
        </button>
      )}
      {order.status === "in_progress" && (
        <div className="mt-4 flex gap-2">
          <button
            type="button"
            onClick={() => changeStatus("completed")}
            className="rounded-md bg-teal-800 px-3 py-1.5 text-sm font-semibold text-white hover:bg-teal-700"
          >
            Concluir
          </button>
          <button
            type="button"
            onClick={() => changeStatus("cancelled")}
            className="rounded-md border border-red-200 px-3 py-1.5 text-sm font-semibold text-red-700 hover:bg-red-50"
          >
            Cancelar
          </button>
        </div>
      )}
    </li>
  );
}

export default function MaintenancePage() {
  const [equipment, setEquipment] = useState([]);
  const [orders, setOrders] = useState([]);
  const [status, setStatus] = useState("");
  const [priority, setPriority] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    listEquipments()
      .then(setEquipment)
      .catch((exception) => setError(exception.message));
  }, []);

  const loadOrders = useCallback(async () => {
    setLoading(true);
    try {
      setOrders(await listMaintenanceOrders({ status, priority }));
      setError("");
    } catch (exception) {
      setError(exception.message);
    } finally {
      setLoading(false);
    }
  }, [priority, status]);

  useEffect(() => {
    loadOrders();
  }, [loadOrders]);

  function replaceOrder(updated) {
    setOrders((current) =>
      current.map((order) => (order.id === updated.id ? updated : order)),
    );
  }

  return (
    <section aria-labelledby="maintenance-page-title" className="space-y-6">
      <div>
        <h3
          id="maintenance-page-title"
          className="text-2xl font-semibold text-slate-950"
        >
          Ordens de manutenção
        </h3>
        <p className="mt-1 text-sm text-slate-600">
          Registre problemas, responsáveis e soluções com rastreabilidade.
        </p>
      </div>
      <div className="grid gap-6 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]">
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <h4 className="mb-5 text-lg font-semibold text-slate-950">
            Nova ordem
          </h4>
          {equipment.length === 0 ? (
            <p className="text-sm text-slate-600">
              Cadastre um equipamento antes de abrir uma ordem.
            </p>
          ) : (
            <OrderForm
              equipment={equipment}
              onSaved={(saved) => setOrders((current) => [saved, ...current])}
            />
          )}
        </section>
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
            <h4 className="text-lg font-semibold text-slate-950">
              Acompanhamento
            </h4>
            <div className="flex gap-2">
              <select
                aria-label="Filtrar por status"
                className="rounded-lg border border-slate-300 px-2 py-2 text-sm"
                value={status}
                onChange={(event) => setStatus(event.target.value)}
              >
                <option value="">Todos os status</option>
                <option value="open">Abertas</option>
                <option value="in_progress">Em andamento</option>
                <option value="completed">ConcluÃ­das</option>
                <option value="cancelled">Canceladas</option>
              </select>
              <select
                aria-label="Filtrar por prioridade"
                className="rounded-lg border border-slate-300 px-2 py-2 text-sm"
                value={priority}
                onChange={(event) => setPriority(event.target.value)}
              >
                <option value="">Todas prioridades</option>
                <option value="low">Baixa</option>
                <option value="medium">MÃ©dia</option>
                <option value="high">Alta</option>
                <option value="critical">CrÃ­tica</option>
              </select>
            </div>
          </div>
          {loading && <p role="status">Carregando ordens...</p>}
          {error && (
            <p role="alert" className="mb-4 text-sm font-medium text-red-700">
              {error}
            </p>
          )}
          {!loading && orders.length === 0 && (
            <p className="rounded-xl border border-dashed border-slate-300 p-8 text-center text-sm text-slate-600">
              Nenhuma ordem encontrada.
            </p>
          )}
          <ul className="space-y-3">
            {orders.map((order) => (
              <OrderCard
                key={order.id}
                order={order}
                equipment={equipment}
                onUpdated={replaceOrder}
              />
            ))}
          </ul>
        </section>
      </div>
    </section>
  );
}
