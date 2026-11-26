# C216 — Prática 5: persistência de tarefas

API FastAPI com PostgreSQL 15, SQLAlchemy 2.x, psycopg 3 e Alembic. A API da Prática 4 foi preservada, substituindo o dicionário em memória por persistência relacional.

## Arquitetura

```text
backend/
├── app/
│   ├── main.py
│   ├── api/
│   │   ├── dependencies.py
│   │   └── routes/{system,tasks}.py
│   ├── schemas/task.py
│   ├── services/task_service.py
│   ├── repositories/task_repository.py
│   ├── models/task.py
│   ├── database/{base,session}.py
│   └── core/{config,exceptions}.py
├── alembic/
│   ├── env.py
│   └── versions/0001_create_tasks.py
├── alembic.ini
└── tests/
    ├── database.py
    ├── unit/
    └── integration/
```

Fluxo: router → service → repository → sessão SQLAlchemy → PostgreSQL.

Routers tratam HTTP e validação. Services coordenam operações, commit e rollback. Repositories consultam e alteram entidades sem fazer commit. Cada requisição recebe uma sessão, fechada ao final. Schemas Pydantic e modelos ORM são separados. A importação da aplicação não abre conexão com banco.

## Requisitos

- Python 3.12 para reproduzir Docker e CI; o projeto aceita Python `^3.12`.
- Poetry 2.4.3.
- Docker com Compose v2.
- Make, opcional: os comandos equivalentes são descritos abaixo.

## Ambiente

Na raiz, copie `.env.example` para `.env` e substitua os placeholders por valores locais. No PowerShell:

```powershell
Copy-Item .env.example .env
```

`.env` é ignorado pelo Git. Não use credenciais de produção. Configure:

| Variável | Uso |
|---|---|
| `POSTGRES_DB` | Banco novo deste projeto; exemplo: `c216_pratica5` |
| `POSTGRES_USER` | Usuário local deste PostgreSQL |
| `POSTGRES_PASSWORD` | Senha local, definida por você |
| `DATABASE_URL` | URL PostgreSQL com driver `postgresql+psycopg` |
| `API_PORT` | Porta do host para API; padrão 8001 |
| `DB_PORT` | Porta do override opcional; padrão 5435 |

A URL dentro do Compose segue `postgresql+psycopg://<usuario>:<senha-codificada>@db:5432/<banco>`. Faça percent-encoding de caracteres especiais no usuário/senha. Os valores precisam corresponder às variáveis `POSTGRES_*`.

Compose lê `.env` automaticamente. A aplicação e o Alembic leem `DATABASE_URL` do ambiente do processo; não carregam o arquivo automaticamente fora do Compose. A URL não possui valor padrão com credenciais no código.

## Docker Compose

```bash
make up-build
# equivalente:
docker compose up --build -d
docker compose ps -a
```

A API fica em [http://127.0.0.1:8001](http://127.0.0.1:8001) e o Swagger em [http://127.0.0.1:8001/docs](http://127.0.0.1:8001/docs).

A inicialização segue: PostgreSQL saudável → `migrate` executa `alembic upgrade head` → API. A API só inicia se a migration terminar com sucesso. Um container `migrate` encerrado com código 0 é esperado.

O projeto Compose chama-se `c216-pratica5`, sem nomes globais fixos de containers. O volume novo `pratica5_postgres_data` é dedicado a esta prática; o volume `postgres_data` das práticas anteriores não é reutilizado nem removido.

Antes da primeira execução, confirme que se trata de um banco novo destinado a esta prática. Não aponte a URL de migrations para bancos existentes de outros projetos. Variáveis de inicialização do PostgreSQL não alteram usuários/senhas de um volume já inicializado; não apague o volume para corrigir configuração.

Para consultar e parar somente os serviços deste projeto, preservando os volumes:

```bash
make logs
make down
```

`make clean` também preserva volumes. Nenhum alvo executa remoção de volumes.

## Conflitos de portas e execução local

As portas 8000 e 5432 do host podem continuar ocupadas por outros projetos. A API publica apenas `127.0.0.1:8001:8000`; o PostgreSQL não publica porta por padrão e continua acessível à API em `db:5432`.

Caso 8001 esteja ocupada, altere `API_PORT` no `.env`. Não encerre containers de outros projetos.

Para acessar o PostgreSQL deste projeto pelo host, use o override opcional:

```bash
docker compose -f docker-compose.yml -f docker-compose.host.yml up -d db
```

Ele publica `127.0.0.1:5435:5432`; altere `DB_PORT` se necessário. Essa publicação não é necessária para executar a API ou os testes em Docker.

Para executar a API pelo host:

```powershell
cd backend
poetry install --no-root
# Substitua os placeholders e use a porta definida em DB_PORT.
$env:DATABASE_URL = "postgresql+psycopg://<usuario>:<senha-codificada>@localhost:5435/<banco>"
poetry run alembic upgrade head
poetry run uvicorn app.main:app --host 127.0.0.1 --port 8002
```

A porta 8002 permite executar a API local junto da API em Docker. Confirme a disponibilidade antes. Não inicie a API local antes de aplicar migrations.

## Migrations

A revisão `0001` cria `tasks` com ID identity, título obrigatório, descrição opcional e `completed` obrigatório com padrão falso. Há uma constraint de título não vazio. O schema é criado pelo Alembic; não há `Base.metadata.create_all`.

Com o ambiente Compose configurado:

```bash
make migrate
make migration-current
make migration-history
make migration MESSAGE="descricao_da_alteracao"
```

O último comando gera uma revisão no diretório local usando um bind mount. Revise o arquivo antes de aplicá-lo. Dentro de `backend`, com `DATABASE_URL` exportada, também é possível usar diretamente:

```bash
poetry run alembic upgrade head
poetry run alembic current
poetry run alembic history
poetry run alembic check
poetry run alembic revision --autogenerate -m "descricao_da_alteracao"
```

O `downgrade` da revisão inicial remove a tabela; ele não faz parte da inicialização ou dos testes automatizados e não deve ser usado em dados que precisam ser preservados.

## Testes

```bash
make test
# equivalente:
docker compose -f docker-compose.test.yml up --build --abort-on-container-exit --exit-code-from tests
```

Esse ambiente usa o projeto separado `c216-pratica5-tests`, PostgreSQL em tmpfs, banco/usuário `c216_test` e nenhuma porta publicada. A senha fictícia `test-only` é exclusiva desse serviço temporário. O runner confirma o destino, aplica migrations e executa Pytest.

As fixtures recusam URL ausente, outro driver, outro nome de banco/usuário e destino igual ao `DATABASE_URL` da aplicação. Também verificam banco/usuário efetivamente conectados e recusam tabelas preexistentes sem histórico Alembic. Não executam limpeza global, exclusão de banco ou remoção de volumes. Cada teste de integração tem transação externa com rollback e sessões com savepoints, permitindo testar os commits do service.

A cobertura inclui schemas, services, rollback em falhas, proteção do destino, CRUD, filtro, 404/422, semântica PUT/PATCH, migration reproduzível, correspondência ORM/schema, padrão do banco, isolamento e persistência entre sessões. IDs são obtidos das respostas: sequências PostgreSQL não são reiniciadas por rollback.

Somente unitários, sem banco:

```bash
make test-unit
# ou, em backend:
poetry run pytest tests/unit -v
```

Para rodar a suíte pelo host, provisione um PostgreSQL novo e exclusivo com banco/usuário `c216_test`, exporte `TEST_DATABASE_URL` para esse destino e execute, em `backend`:

```bash
poetry run python -m tests.database
poetry run pytest -v
```

Não use o banco de desenvolvimento como destino de testes. A integração falha explicitamente quando falta a configuração; não é marcada como aprovada ou ignorada.

## Qualidade e CI

```bash
make format
make format-check
make lint
```

Ruff está configurado para Python 3.12. `format` aplica formatação; `format-check` e `lint` verificam sem corrigir.

O GitHub Actions executa em push e pull request, instala o lock com Poetry 2.4.3 e Python 3.12 e verifica formatação, lint, migrations, correspondência ORM/schema e testes contra PostgreSQL 15 exclusivo do job. A credencial fictícia de CI existe apenas durante esse job. O workflow não modifica regras remotas de aprovação ou proteção de branches.

## Endpoints e contrato

| Método | Rota | Resultado |
|---|---|---|
| GET | `/` | 200, mensagem original |
| GET | `/health` | 200, `{"status":"ok"}` |
| GET | `/tasks` | 200, lista ordenada por ID |
| GET | `/tasks?completed=true` | 200, filtro de conclusão |
| GET | `/tasks/{task_id}` | 200 ou 404 |
| POST | `/tasks` | 201, tarefa criada |
| PUT | `/tasks/{task_id}` | 200, substituição |
| PATCH | `/tasks/{task_id}` | 200, atualização parcial |
| DELETE | `/tasks/{task_id}` | 204 sem corpo |

Tarefas têm `id`, `title`, `description` e `completed`. POST usa `completed=false` por padrão; PUT exige título e conclusão e limpa a descrição omitida; PATCH preserva campos omitidos e permite limpar a descrição com `null`. Título vazio é inválido. Tarefa inexistente retorna `{"detail":"Task not found"}`. Validações retornam 422.

Decisão explícita em relação à Prática 4: PATCH com `title: null` ou `completed: null` retorna 422 e preserva o registro. Anteriormente esses valores passavam pelo schema parcial e causavam erro 500 na reconstrução da tarefa. Os schemas de entrada mantêm seus campos originais.

Outras decisões: SQLAlchemy síncrono, compatível com os endpoints síncronos existentes; volume novo para não aplicar a migration inicial em armazenamento antigo; e runner de testes em Docker para reproduzir Python 3.12 sem depender das portas ocupadas do host.

## Verificar persistência após reiniciar a API

Crie uma tarefa via POST, anote o ID e consulte-a. Depois execute:

```bash
docker compose restart backend
```

Aguarde `GET /health` voltar a responder e consulte o mesmo ID. O registro deve permanecer com os mesmos campos. Reinicie somente `backend`; o banco e seu volume permanecem ativos.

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

## Prática 7 — Integração full-stack

A Prática 7 adiciona o recurso independente `items` sem remover ou alterar a API
aprovada de tarefas da Prática 5.

### API de itens

| Método | Rota | Resultado |
|---|---|---|
| GET | `/items/` | Lista itens persistidos |
| POST | `/items/` | Cria item com HTTP 201 |

Um item possui `id`, `name` e `description`. O nome é obrigatório, normalizado
com `trim`, limitado a 100 caracteres e protegido por uma restrição `UNIQUE` no
PostgreSQL. Nomes iguais após a normalização retornam HTTP 409. A comparação é
exata e sensível a maiúsculas/minúsculas, seguindo a unicidade convencional do
PostgreSQL. A descrição é opcional e pode ser `null`.

### Cliente e CORS

O frontend usa `fetch` em `frontend/src/services/items.js`. A URL da API é
configurada por `VITE_API_URL`, com padrão local `http://127.0.0.1:8001`.
Variáveis `VITE_*` não devem conter credenciais.

O backend usa `CORSMiddleware` com origens explícitas configuradas por
`CORS_ORIGINS`. As portas locais padrão são 5173 para o Vite e 4173 para o
preview local. O navegador acessa a API pela porta publicada no host; ele não
usa nomes internos como `backend` ou `db`.

### Docker

O Compose de desenvolvimento mantém `db`, `migrate` e `backend` e adiciona o
serviço `frontend`. O volume `pratica5_postgres_data` é preservado. A stack E2E
em `docker-compose.e2e.yml` usa PostgreSQL efêmero em `tmpfs`, portas 8002/4174
e um projeto Compose separado.

```bash
make up-build
make db-upgrade
make down
```

`make clean` executa apenas `down` e não remove volumes.

### Testes e CI

```bash
make format-check
make lint
make test
npm --prefix frontend run lint
npm --prefix frontend run format:check
npm --prefix frontend run check
npm --prefix frontend run test
npm --prefix frontend run build
make e2e
```

Os testes unitários e de integração do frontend usam `fetch` mockado. Os testes
Playwright full-stack não usam mocks: executam React, FastAPI e PostgreSQL reais,
incluindo cadastro, HTTP 409, validação, múltiplos itens e persistência após
`page.reload()`.

O workflow frontend executa qualidade, Vitest, build e a stack E2E isolada. O
workflow backend continua executando migrations e testes contra PostgreSQL de
testes separado. Nenhum workflow depende do banco de desenvolvimento.
