const navigation = [
  ["dashboard", "Dashboard"],
  ["equipments", "Equipamentos"],
  ["maintenance", "Manutenções"],
  ["history", "Histórico"],
];

export default function MaintControlShell({
  activeModule,
  onNavigate,
  children,
}) {
  return (
    <div className="min-h-screen bg-slate-50">
      <header className="border-b border-slate-800 bg-slate-950 text-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-5 py-4 sm:px-8">
          <div className="flex items-center gap-3">
            <span
              aria-hidden="true"
              className="grid size-10 place-items-center rounded-xl bg-teal-400 text-lg font-black text-slate-950"
            >
              M
            </span>
            <div>
              <p className="font-semibold tracking-wide">MaintControl</p>
              <p className="text-xs text-slate-300">Gestão de manutenção</p>
            </div>
          </div>
          <nav
            aria-label="Navegação principal"
            className="flex max-w-full gap-1 overflow-x-auto"
          >
            {navigation.map(([id, label]) => (
              <button
                key={id}
                type="button"
                aria-current={activeModule === id ? "page" : undefined}
                onClick={() => onNavigate(id)}
                className={`whitespace-nowrap rounded-lg px-3 py-2 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-300 ${
                  activeModule === id
                    ? "bg-teal-400 text-slate-950"
                    : "text-slate-200 hover:bg-slate-800 hover:text-white"
                }`}
              >
                {label}
              </button>
            ))}
          </nav>
        </div>
      </header>
      {children}
    </div>
  );
}
