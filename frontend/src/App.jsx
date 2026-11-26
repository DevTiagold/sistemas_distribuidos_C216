import { useEffect, useState } from "react";
import EquipmentPage from "./components/EquipmentPage.jsx";
import HistoryPage from "./components/HistoryPage.jsx";
import ItemForm from "./components/ItemForm.jsx";
import ItemList from "./components/ItemList.jsx";
import MaintControlShell from "./components/MaintControlShell.jsx";
import MaintenancePage from "./components/MaintenancePage.jsx";
import { createItem, listItems } from "./services/items.js";

const moduleContent = {
  dashboard: {
    title: "Visão operacional",
    description:
      "Acompanhe equipamentos e ordens de manutenção em um único espaço.",
  },
  equipments: {
    title: "Equipamentos",
    description: "Cadastre e consulte os equipamentos da operação.",
  },
  maintenance: {
    title: "Ordens de manutenção",
    description:
      "Abra, acompanhe e conclua intervenções preventivas ou corretivas.",
  },
  history: {
    title: "Histórico",
    description: "Consulte as intervenções realizadas em cada equipamento.",
  },
};

export default function App() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [activeModule, setActiveModule] = useState("dashboard");

  useEffect(() => {
    let active = true;
    listItems()
      .then((loadedItems) => {
        if (active) setItems(loadedItems);
      })
      .catch((error) => {
        if (active) setLoadError(error.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  async function addItem(values) {
    const item = await createItem(values);
    setItems((currentItems) => [...currentItems, item]);
  }

  const currentModule = moduleContent[activeModule];

  return (
    <MaintControlShell activeModule={activeModule} onNavigate={setActiveModule}>
      <main className="mx-auto max-w-7xl px-5 py-8 sm:px-8 sm:py-12">
        <section
          aria-labelledby="maintcontrol-overview-title"
          className="mb-8 rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-200 sm:p-8"
        >
          <p className="mb-3 text-xs font-bold uppercase tracking-[0.18em] text-teal-700">
            MaintControl
          </p>
          <h2
            id="maintcontrol-overview-title"
            className="text-3xl font-semibold tracking-tight text-slate-950 sm:text-4xl"
          >
            Manutenção com histórico e contexto
          </h2>
          <p className="mt-4 max-w-3xl leading-7 text-slate-600">
            Uma base para cadastrar equipamentos, acompanhar intervenções e
            registrar soluções de manutenção.
          </p>
          <div className="mt-7 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {[
              "Equipamentos",
              "Ordens abertas",
              "Em andamento",
              "Concluídas",
            ].map((label) => (
              <div key={label} className="rounded-2xl bg-slate-100 p-4">
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  {label}
                </p>
                <p className="mt-2 text-sm font-medium text-slate-700">
                  Disponível após integração da API
                </p>
              </div>
            ))}
          </div>
        </section>

        <section
          aria-labelledby="module-title"
          className="mb-8 rounded-2xl border border-teal-100 bg-teal-50/70 p-5 sm:p-6"
        >
          <h2 id="module-title" className="text-xl font-semibold text-teal-950">
            {currentModule.title}
          </h2>
          <p className="mt-2 text-sm leading-6 text-teal-900/80">
            {currentModule.description}
          </p>
        </section>

        {activeModule === "equipments" && <EquipmentPage />}
        {activeModule === "maintenance" && <MaintenancePage />}
        {activeModule === "history" && <HistoryPage />}

        <section aria-labelledby="items-workspace-title">
          <div className="mb-6 max-w-2xl">
            <p className="mb-3 text-xs font-bold uppercase tracking-[0.18em] text-teal-700">
              Compatibilidade com as práticas anteriores
            </p>
            <h1
              id="items-workspace-title"
              className="text-3xl font-semibold tracking-tight text-teal-950 sm:text-4xl"
            >
              Gerenciador de Itens
            </h1>
            <p className="mt-4 leading-7 text-slate-600">
              O laboratório de items permanece disponível enquanto os módulos do
              MaintControl evoluem.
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
            <section aria-live="polite">
              {loading && <p role="status">Carregando itens...</p>}
              {loadError && (
                <p
                  role="alert"
                  className="mb-4 text-sm font-medium text-red-700"
                >
                  {loadError}
                </p>
              )}
              <ItemList items={items} />
            </section>
          </div>

          <p className="mt-7 flex items-start gap-2 text-sm leading-6 text-slate-600">
            <span
              aria-hidden="true"
              className="mt-2 size-2 shrink-0 rounded-full bg-amber-600"
            />
            Seus itens são salvos no backend e permanecem disponíveis ao
            atualizar a página.
          </p>
        </section>
      </main>
    </MaintControlShell>
  );
}
