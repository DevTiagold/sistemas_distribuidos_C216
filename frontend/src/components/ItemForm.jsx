import { useRef, useState } from "react";
import { MAX_NAME_LENGTH, validateItem } from "../validation.js";

const fieldClass =
  "w-full rounded-lg border border-slate-400 bg-white px-3.5 py-3 text-slate-900 placeholder:text-slate-500 focus-visible:border-teal-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700";

export default function ItemForm({ onAddItem }) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [error, setError] = useState("");
  const [saveError, setSaveError] = useState("");
  const [saving, setSaving] = useState(false);
  const nameInput = useRef(null);

  async function handleSubmit(event) {
    event.preventDefault();
    const result = validateItem({ name, description });
    setError(result.error);

    if (result.error) {
      nameInput.current.focus();
      return;
    }

    setSaveError("");
    setSaving(true);
    try {
      await onAddItem(result.item);
      setName("");
      setDescription("");
      nameInput.current.focus();
    } catch (saveException) {
      setSaveError(
        saveException.status === 409
          ? "Já existe um item com esse nome."
          : saveException.message || "Não foi possível salvar o item.",
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate>
      <label htmlFor="item-name" className="mb-2 block text-sm font-semibold">
        Nome <span className="font-normal text-slate-600">(obrigatório)</span>
      </label>
      <input
        ref={nameInput}
        id="item-name"
        name="name"
        required
        value={name}
        onChange={(event) => {
          setName(event.target.value);
          setError("");
        }}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? "name-hint name-error" : "name-hint"}
        placeholder="Ex.: Caderno de anotações"
        className={fieldClass}
      />
      <div
        id="name-hint"
        className="mt-2 flex justify-between gap-3 text-xs text-slate-600"
      >
        <span>
          Até {MAX_NAME_LENGTH} caracteres, sem espaços nas extremidades.
        </span>
        <span className="shrink-0 tabular-nums">
          {name.trim().length}/{MAX_NAME_LENGTH}
        </span>
      </div>
      {error && (
        <p
          id="name-error"
          role="alert"
          className="mt-2 text-sm font-medium text-red-700"
        >
          {error}
        </p>
      )}
      {saveError && (
        <p role="alert" className="mt-2 text-sm font-medium text-red-700">
          {saveError}
        </p>
      )}

      <label
        htmlFor="item-description"
        className="mb-2 mt-6 block text-sm font-semibold"
      >
        Descrição <span className="font-normal text-slate-600">(opcional)</span>
      </label>
      <textarea
        id="item-description"
        name="description"
        rows={4}
        value={description}
        onChange={(event) => setDescription(event.target.value)}
        placeholder="Inclua os detalhes que achar úteis…"
        className={`${fieldClass} min-h-28 resize-y`}
      />

      <button
        type="submit"
        disabled={saving}
        aria-busy={saving}
        className="mt-6 flex w-full items-center justify-center gap-2 rounded-lg bg-teal-900 px-5 py-3 font-semibold text-white transition-colors hover:bg-teal-800 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-teal-700"
      >
        <span aria-hidden="true" className="text-xl leading-none">
          +
        </span>
        {saving ? "Salvando..." : "Adicionar"}
      </button>
    </form>
  );
}
