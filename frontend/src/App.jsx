import { useState } from "react";
import ItemForm from "./components/ItemForm.jsx";
import ItemList from "./components/ItemList.jsx";

export default function App() {
  const [items, setItems] = useState([]);

  function addItem(values) {
    const item = { ...values, id: crypto.randomUUID() };
    setItems((currentItems) => [...currentItems, item]);
  }

  return (
    <div className="min-h-screen">
      <header className="border-b border-teal-900/10 bg-white">
        <div className="mx-auto flex max-w-6xl items-center gap-3 px-5 py-5 sm:px-8">
          <span
            aria-hidden="true"
            className="grid size-10 place-items-center rounded-xl bg-teal-900 text-xl font-bold text-white"
          >
            i.
          </span>
          <span className="text-sm font-semibold tracking-wide text-teal-950">
            Seu espaço de organização
          </span>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-5 py-10 sm:px-8 sm:py-14">
        <div className="mb-9 max-w-2xl">
          <p className="mb-3 text-xs font-bold uppercase tracking-[0.18em] text-teal-700">
            Tudo em seu lugar
          </p>
          <h1 className="text-3xl font-semibold tracking-tight text-teal-950 sm:text-4xl">
            Gerenciador de Itens
          </h1>
          <p className="mt-4 leading-7 text-slate-600">
            Uma ideia, um material, uma tarefa. Adicione seus itens e mantenha
            tudo organizado em uma lista simples.
          </p>
        </div>

        <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)]">
          <section
            aria-labelledby="new-item-title"
            className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8"
          >
            <p className="mb-2 text-xs font-semibold uppercase tracking-widest text-teal-700">
              Novo registro
            </p>
            <h2
              id="new-item-title"
              className="text-xl font-semibold text-teal-950"
            >
              Adicionar item
            </h2>
            <p className="mb-7 mt-2 text-sm leading-6 text-slate-600">
              Comece pelo nome. Os detalhes ficam por sua conta.
            </p>
            <ItemForm onAddItem={addItem} />
          </section>
          <ItemList items={items} />
        </div>

        <p className="mt-7 flex items-start gap-2 text-sm leading-6 text-slate-600">
          <span
            aria-hidden="true"
            className="mt-2 size-2 shrink-0 rounded-full bg-amber-600"
          />
          Seus itens ficam apenas nesta sessão e serão apagados ao atualizar a
          página.
        </p>
      </main>
    </div>
  );
}
