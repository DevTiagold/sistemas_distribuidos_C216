export default function ItemList({ items }) {
  return (
    <section
      aria-labelledby="items-title"
      className="min-w-0 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8"
    >
      <div className="mb-6 flex items-center justify-between gap-4">
        <h2 id="items-title" className="text-xl font-semibold text-teal-950">
          Seus itens
        </h2>
        <p
          role="status"
          className="shrink-0 rounded-full bg-teal-50 px-3 py-1 text-xs font-semibold text-teal-900"
        >
          {items.length} {items.length === 1 ? "item" : "itens"}
        </p>
      </div>
      {items.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50/60 px-5 py-14 text-center">
          <span
            aria-hidden="true"
            className="mx-auto mb-5 grid size-14 place-items-center rounded-2xl border border-teal-100 bg-teal-50 text-2xl text-teal-800"
          >
            ≡
          </span>
          <p className="font-semibold text-slate-800">Nenhum item cadastrado</p>
          <p className="mx-auto mt-2 max-w-60 text-sm leading-6 text-slate-600">
            Use o formulário para adicionar o primeiro item à sua lista.
          </p>
        </div>
      ) : (
        <ul aria-label="Itens cadastrados" className="space-y-3">
          {items.map((item) => (
            <li
              key={item.id}
              className="rounded-xl border border-slate-200 border-l-4 border-l-teal-700 bg-white p-5"
            >
              <h3 className="wrap-anywhere font-semibold text-teal-950">
                {item.name}
              </h3>
              {item.description && (
                <p className="mt-2 whitespace-pre-wrap wrap-anywhere text-sm leading-6 text-slate-600">
                  {item.description}
                </p>
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
