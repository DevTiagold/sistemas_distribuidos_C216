# sistemas_distribuidos_C216

Repositorio para entregas da disciplina de C216 L1.

## Requisitos

- Python 3.12
- Poetry
- Docker e Docker Compose, quando for executar os servicos com containers

## Instalacao

```bash
cd backend
poetry install --no-root
```

## Executar backend

Com Poetry, a partir da pasta `backend`:

```bash
poetry run uvicorn main:app --host 0.0.0.0 --port 8000
```

Tambem e possivel executar com Docker Compose a partir da raiz do projeto:

```bash
make up
```

## API

A Pratica 4 organiza a API com `main.py` apenas inicializando a aplicacao e registrando routers.

Endpoints de sistema:

| Metodo | Rota | Descricao |
|---|---|---|
| GET | `/` | Mensagem de funcionamento do backend |
| GET | `/health` | Status simples da aplicacao |

Recurso `Task`:

| Metodo | Rota | Descricao |
|---|---|---|
| GET | `/tasks` | Lista tarefas |
| GET | `/tasks/{task_id}` | Busca uma tarefa pelo ID |
| POST | `/tasks` | Cria uma tarefa |
| PUT | `/tasks/{task_id}` | Substitui uma tarefa |
| PATCH | `/tasks/{task_id}` | Atualiza parcialmente uma tarefa |
| DELETE | `/tasks/{task_id}` | Remove uma tarefa |

O parametro de caminho `task_id` identifica a tarefa nas rotas por ID. A listagem aceita o parametro de consulta opcional `completed`, por exemplo `GET /tasks?completed=true`.

As tarefas usam armazenamento temporario em memoria, sem banco de dados, adequado para a pratica.

## Executar testes

A partir da raiz do projeto:

```bash
make test
```

Ou diretamente com Poetry:

```bash
cd backend
poetry run pytest
```

Para executar em modo detalhado:

```bash
cd backend
poetry run pytest -v
```

Os testes estao separados em:

```text
backend/tests/unit/
backend/tests/integration/
```

Testes unitarios validam modelos Pydantic sem chamadas HTTP. Testes de integracao usam `TestClient` para validar os endpoints.

## Docker

Os comandos Docker disponiveis no `Makefile` sao:

```bash
make build
make up
make down
make ps
make logs
make clean
```

## Prática 6 — Frontend independente

O **Gerenciador de Itens** usa React com JavaScript/JSX, Vite e Tailwind CSS v4.
O frontend cadastra e lista itens em memória com `useState`. Não utiliza a API,
HTTP para o backend, banco de dados, localStorage ou outra persistência.
Os itens são perdidos ao atualizar ou fechar a página. A integração com o
backend está prevista somente para a **Prática 7**.

### Requisitos do frontend

- Node.js 22.18.0 (versão utilizada no CI) e npm 10.9.3, ou versões compatíveis.
- Chromium do Playwright para os testes E2E.
- Make é opcional; todos os comandos podem ser executados diretamente com npm.

O jsdom está fixado em 27.4.0 para manter compatibilidade com Node.js 22.18.0.
As dependências estão fixadas em `frontend/package-lock.json` para instalação
reproduzível com `npm ci`. Não são usados TypeScript, ESLint ou Prettier.

### Instalação e inicialização

A partir da raiz do repositório:

```bash
npm --prefix frontend ci
npm --prefix frontend exec -- playwright install chromium
npm --prefix frontend run dev
```

Abra o endereço exibido pelo Vite, normalmente `http://localhost:5173`.
O frontend funciona sem iniciar Python, Docker ou qualquer banco de dados.
Em Linux/CI, utilize `playwright install --with-deps chromium` para instalar
também as bibliotecas de sistema necessárias ao navegador.

### Comandos npm e Makefile

Os scripts npm abaixo são executados dentro de `frontend/`. A alternativa
`make` é executada a partir da raiz do repositório.

| Comando npm | Comando Make | Finalidade |
|---|---|---|
| `npm ci` | `make frontend-install` | Instalação pelo lockfile |
| `npm run dev` | `make frontend-dev` | Servidor de desenvolvimento |
| `npm run lint` | `make frontend-lint` | Lint com Biome |
| `npm run format` | `make frontend-format` | Formatação com Biome |
| `npm run format:check` | — | Verificação de formatação sem alterações |
| `npm run check` | `make frontend-check` | Lint, formato e organização de imports |
| `npm run test` | `make frontend-test` | Testes unitários, de componentes e integração |
| `npm run test:watch` | — | Testes em modo interativo |
| `npm run build` | `make frontend-build` | Build de produção em `frontend/dist/` |
| `npm run preview` | — | Servidor local para o build já gerado |
| `npm run test:e2e` | `make frontend-test-e2e` | Testes Chromium; o alvo Make compila antes |

`make check-all` executa as verificações Biome, os testes frontend, os testes
backend existentes e o build seguido dos E2E. Requer os ambientes frontend e
backend já instalados e o Chromium disponível. Os comandos anteriores do
backend e Docker foram preservados.

### Comportamento e arquitetura

O nome é obrigatório e aceita até 100 caracteres **depois do trim**.
A descrição é opcional; ambos os campos têm espaços das extremidades removidos.
Erros são associados ao campo nome e anunciados por uma mensagem acessível.
Após um cadastro válido, o formulário é limpo, o foco retorna ao nome e a lista
é atualizada imediatamente. Cada item recebe um identificador `crypto.randomUUID()`.
Nomes iguais são permitidos e representam itens distintos.

```text
frontend/
├── src/
│   ├── main.jsx              # Inicialização React
│   ├── App.jsx               # Estado da lista em memória
│   ├── index.css             # Tailwind v4 e estilos base
│   ├── validation.js         # Normalização e validação puras
│   └── components/
│       ├── ItemForm.jsx      # Campos, erros e cadastro
│       └── ItemList.jsx      # Estado vazio e listagem
├── tests/
│   ├── setup.js              # jest-dom e limpeza entre testes
│   ├── unit/                 # Validação, formulário e lista
│   ├── integration/          # App completo
│   └── e2e/                  # Fluxos Chromium no build de produção
├── vite.config.js
├── playwright.config.js
├── biome.json
├── index.html
├── package.json
└── package-lock.json
```

### Testes e CI frontend

Vitest executa testes unitários e de integração em jsdom. React Testing Library,
jest-dom e user-event verificam o comportamento visível dos componentes.
Playwright cobre carregamento, validação, cadastro, múltiplos itens, limite do
nome, tela pequena e perda dos dados ao recarregar.

Para reproduzir as verificações localmente, dentro de `frontend/`:

```bash
npm ci
npm run lint
npm run format:check
npm run check
npm run test
npm run build
npx playwright install chromium
npm run test:e2e
```

O Playwright inicia automaticamente o Vite preview do build em
`http://127.0.0.1:4173`, com porta fixa e sem reutilizar servidores existentes.
Execute o build antes de chamar diretamente `npm run test:e2e`; a porta 4173
deve estar livre. O relatório HTML fica em `frontend/playwright-report/`;
capturas e traces de falhas ficam nos diretórios de artefatos ignorados pelo Git.

`.github/workflows/ci-frontend.yml` executa as verificações independentemente
do backend, em pushes para `aulas`/`pratica-6` e PRs destinados a `aulas`.
O CI utiliza Node.js 22.18.0, cache npm baseado no lockfile, instala Chromium com
suas dependências e publica os relatórios Playwright em caso de falha.
Não há filtros `paths`, evitando que um check obrigatório deixe de ser criado
por mudanças restritas a determinados arquivos. O workflow backend permanece
independente e preservado.

O Biome ignora dependências, build, cobertura, lockfile e relatórios gerados.
`frontend/.gitattributes` fixa LF nos arquivos do frontend, inclusive em checkouts
Windows com `core.autocrlf=true`, mantendo a formatação consistente com o CI.
