import { useEffect, useMemo, useState } from "react";
import {
  createEquipment,
  deleteEquipment,
  listEquipments,
  updateEquipment,
} from "../services/equipments.js";

const emptyForm = {
  code: "",
  name: "",
  category: "",
  manufacturer: "",
  model: "",
  sector: "",
  operational_status: "operational",
};

const fieldClass =
  "w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-slate-900 focus-visible:border-teal-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700";

function normalizeForm(form) {
  return Object.fromEntries(
    Object.entries(form).map(([key, value]) => [
      key,
      typeof value === "string" ? value.trim() : value,
    ]),
  );
}

function EquipmentForm({ editing, onCancel, onSaved }) {
  const [form, setForm] = useState(editing ? { ...editing } : emptyForm);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  function change(field, value) {
    setForm((current) => ({ ...current, [field]: value }));
    setError("");
  }

  async function submit(event) {
    event.preventDefault();
    const normalized = normalizeForm(form);
    if (!normalized.code || !normalized.name || !normalized.category) {
      setError("Informe código, nome e categoria do equipamento.");
      return;
    }

    setSaving(true);
    setError("");
    try {
      const saved = editing
        ? await updateEquipment(editing.id, normalized)
        : await createEquipment(normalized);
      onSaved(saved);
      if (!editing) setForm(emptyForm);
    } catch (exception) {
      setError(
        exception.status === 409
          ? "Já existe um equipamento com esse código."
          : exception.message || "Não foi possível salvar o equipamento.",
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={submit} className="space-y-4" noValidate>
      <div className="grid gap-4 sm:grid-cols-2">
        {[
          ["code", "Código", "Código"],
          ["name", "Nome", "Nome do equipamento"],
          ["category", "Categoria", "Categoria"],
          ["sector", "Setor", "Setor"],
          ["manufacturer", "Fabricante", "Fabricante"],
          ["model", "Modelo", "Modelo"],
        ].map(([field, label, ariaLabel]) => (
          <label key={field} className="text-sm font-semibold">
            {label}
            {["code", "name", "category"].includes(field) ? " *" : ""}
            <input
              aria-label={ariaLabel}
              className={`${fieldClass} mt-1.5`}
              value={form[field] || ""}
              onChange={(event) => change(field, event.target.value)}
              disabled={saving}
            />
          </label>
        ))}
      </div>
      <label className="block text-sm font-semibold">
        Status operacional
        <select
          aria-label="Status operacional"
          className={`${fieldClass} mt-1.5`}
          value={form.operational_status}
          onChange={(event) => change("operational_status", event.target.value)}
          disabled={saving}
        >
          <option value="operational">Operacional</option>
          <option value="maintenance">Em manutenção</option>
          <option value="inactive">Inativo</option>
        </select>
      </label>
      {error && (
        <p role="alert" className="text-sm font-medium text-red-700">
          {error}
        </p>
      )}
      <div className="flex flex-wrap gap-3">
        <button
          type="submit"
          disabled={saving}
          aria-busy={saving}
          className="rounded-lg bg-teal-800 px-4 py-2.5 font-semibold text-white hover:bg-teal-700 disabled:cursor-wait disabled:opacity-60"
        >
          {saving
            ? "Salvando..."
            : editing
              ? "Salvar alterações"
              : "Cadastrar equipamento"}
        </button>
        {editing && (
          <button
            type="button"
            onClick={onCancel}
            disabled={saving}
            className="rounded-lg border border-slate-300 px-4 py-2.5 font-semibold text-slate-700 hover:bg-slate-100"
          >
            Cancelar
          </button>
        )}
      </div>
    </form>
  );
}

export default function EquipmentPage() {
  const [equipments, setEquipments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [editing, setEditing] = useState(null);

  useEffect(() => {
    let active = true;
    listEquipments()
      .then((data) => {
        if (active) {
          setEquipments(data);
          setError("");
        }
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

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term) return equipments;
    return equipments.filter((equipment) =>
      [equipment.code, equipment.name, equipment.category, equipment.sector]
        .filter(Boolean)
        .some((value) => value.toLowerCase().includes(term)),
    );
  }, [equipments, search]);

  function handleSaved(saved) {
    setEquipments((current) => {
      const exists = current.some((equipment) => equipment.id === saved.id);
      return exists
        ? current.map((equipment) =>
            equipment.id === saved.id ? saved : equipment,
          )
        : [...current, saved];
    });
    setEditing(null);
  }

  async function handleDelete(equipment) {
    if (!window.confirm(`Excluir o equipamento ${equipment.code}?`)) return;
    try {
      await deleteEquipment(equipment.id);
      setEquipments((current) =>
        current.filter((entry) => entry.id !== equipment.id),
      );
      setError("");
    } catch (exception) {
      setError(
        exception.status === 409
          ? "Não é possível excluir um equipamento com histórico de manutenção."
          : exception.message,
      );
    }
  }

  return (
    <section aria-labelledby="equipment-page-title" className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h3
            id="equipment-page-title"
            className="text-2xl font-semibold text-slate-950"
          >
            Cadastro de equipamentos
          </h3>
          <p className="mt-1 text-sm text-slate-600">
            Identifique os ativos que fazem parte da operação.
          </p>
        </div>
        <label className="w-full text-sm font-semibold sm:w-72">
          Pesquisar equipamentos
          <input
            aria-label="Pesquisar equipamentos"
            className={`${fieldClass} mt-1.5`}
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Código, nome ou setor"
          />
        </label>
      </div>
      <div className="grid gap-6 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]">
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <h4 className="mb-5 text-lg font-semibold text-slate-950">
            {editing ? "Editar equipamento" : "Novo equipamento"}
          </h4>
          <EquipmentForm
            key={editing?.id ?? "new"}
            editing={editing}
            onCancel={() => setEditing(null)}
            onSaved={handleSaved}
          />
        </section>
        <section
          aria-label="Cadastro de equipamentos"
          className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6"
        >
          <div className="mb-5 flex items-center justify-between gap-3">
            <h4 className="text-lg font-semibold text-slate-950">
              Equipamentos cadastrados
            </h4>
            <span
              role="status"
              className="rounded-full bg-teal-50 px-3 py-1 text-xs font-semibold text-teal-900"
            >
              {filtered.length}
            </span>
          </div>
          {loading && <p role="status">Carregando equipamentos...</p>}
          {error && (
            <p role="alert" className="mb-4 text-sm font-medium text-red-700">
              {error}
            </p>
          )}
          {!loading && filtered.length === 0 && (
            <p className="rounded-xl border border-dashed border-slate-300 p-8 text-center text-sm text-slate-600">
              {search
                ? "Nenhum equipamento encontrado."
                : "Nenhum equipamento cadastrado."}
            </p>
          )}
          <ul aria-label="Equipamentos cadastrados" className="space-y-3">
            {filtered.map((equipment) => (
              <li
                key={equipment.id}
                className="rounded-xl border border-slate-200 p-4"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wide text-teal-700">
                      {equipment.code}
                    </p>
                    <h5 className="mt-1 font-semibold text-slate-950">
                      {equipment.name}
                    </h5>
                    <p className="mt-1 text-sm text-slate-600">
                      {equipment.category}
                      {equipment.sector ? ` · ${equipment.sector}` : ""}
                    </p>
                  </div>
                  <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700">
                    {equipment.operational_status}
                  </span>
                </div>
                <div className="mt-4 flex gap-2">
                  <button
                    type="button"
                    onClick={() => setEditing(equipment)}
                    className="rounded-md border border-slate-300 px-3 py-1.5 text-sm font-semibold text-slate-700 hover:bg-slate-100"
                  >
                    Editar
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(equipment)}
                    className="rounded-md border border-red-200 px-3 py-1.5 text-sm font-semibold text-red-700 hover:bg-red-50"
                  >
                    Excluir
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </section>
  );
}
