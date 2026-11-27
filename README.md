# MaintControl

Projeto final da disciplina C216 - Sistemas Distribuidos. O MaintControl organiza equipamentos, ordens de manutencao e historico de intervencoes em uma aplicacao full-stack.

## Problema e objetivo

Equipes de operacao precisam identificar ativos, registrar falhas, acompanhar responsaveis e preservar a solucao aplicada. O sistema oferece um fluxo persistente para esse processo, com dashboard operacional e historico consultavel.

O laboratorio de itens das praticas anteriores permanece disponivel para preservar compatibilidade com a API e os testes aprovados.

## Funcionalidades

- Dashboard com total de equipamentos e contagens reais de ordens abertas, em andamento, concluidas e canceladas.
- Cadastro, consulta, edicao e exclusao de equipamentos.
- Codigo de equipamento normalizado e unico.
- Bloqueio de exclusao de equipamento com historico de manutencao.
- Abertura de ordens preventivas ou corretivas.
- Prioridade, responsavel, descricao do problema e descricao da solucao.
- Transicoes de status controladas: `open`, `in_progress`, `completed` e `cancelled`.
- Historico de ordens encerradas por equipamento.
- API legada de `tasks` preservada.
- Recurso `items` preservado para as praticas anteriores.

## Arquitetura

```text
frontend React/Vite/Tailwind/Biome
        | fetch + CORS
backend FastAPI
        | routes -> services -> repositories
SQLAlchemy + Alembic
        |
PostgreSQL 15
```

O backend separa rotas HTTP, schemas Pydantic, services, repositories e modelos SQLAlchemy. O frontend usa clientes HTTP em `frontend/src/services/` e componentes React por dominio.

## Estrutura

```text
backend/
  app/api/routes/          rotas HTTP
  app/schemas/             contratos Pydantic
  app/services/             regras de negocio
  app/repositories/         acesso a dados
  app/models/               entidades SQLAlchemy
  alembic/versions/         migrations 0001 a 0004
  tests/                    testes unitarios e de integracao
frontend/
  src/components/           shell, dashboard e telas de dominio
  src/services/             clientes HTTP
  tests/unit/               testes de componentes e servicos
  tests/integration/        testes do App
  tests/e2e/                 Playwright real
docs/maintcontrol-domain.md dominio e decisoes de arquitetura
```

## Requisitos e ambiente

- Docker com Compose v2.
- Python 3.12 e Poetry 2.4.3 para execucao local do backend.
- Node.js 22.18.0 e npm para o frontend.
- Chromium do Playwright para E2E.

Copie o exemplo de ambiente e preencha valores locais:

```powershell
Copy-Item .env.example .env
```

Variaveis principais: `POSTGRES_DB`, `POSTGRES_USER`, `POSTGRES_PASSWORD`, `DATABASE_URL`, `API_PORT`, `DB_PORT`, `CORS_ORIGINS` e `VITE_API_URL`. O arquivo `.env` nao e versionado. Nunca coloque credenciais em variaveis `VITE_*`.

## Docker Compose

A stack de desenvolvimento usa `db`, `migrate`, `backend` e `frontend`. A API fica em `http://127.0.0.1:8001` e o frontend em `http://127.0.0.1:5173` por padrao.

```bash
make up-build
make ps
make logs
make down
```

`make clean` executa somente `down`; nao remove volumes. O volume persistente da aplicacao e `pratica5_postgres_data`. Nao use `docker compose down -v`.

A stack E2E e isolada em `docker-compose.e2e.yml`, usa banco PostgreSQL em `tmpfs`, portas 8002/4174 e nao reutiliza o volume de desenvolvimento:

```bash
make e2e
```

## Migrations

As migrations Alembic sao incrementais:

- `0001_create_tasks.py` - tarefas da Pratica 5.
- `0002_create_items.py` - itens da Pratica 7.
- `0003_create_equipments.py` - equipamentos MaintControl.
- `0004_create_maintenance_orders.py` - ordens de manutencao.

```bash
make migrate
make migration-current
make migration-history
```

O Compose executa `alembic upgrade head` no servico `migrate` antes de iniciar a API.

## API

### Sistema e tarefas legadas

- `GET /` e `GET /health`.
- `GET /tasks`, `GET /tasks/{id}`.
- `POST /tasks`, `PUT /tasks/{id}`, `PATCH /tasks/{id}`, `DELETE /tasks/{id}`.

### Itens legados

- `GET /items/`.
- `POST /items/`.

### Equipamentos

- `GET /equipments/`.
- `POST /equipments/` - retorna 409 para codigo duplicado.
- `GET /equipments/{id}`.
- `PUT /equipments/{id}`.
- `DELETE /equipments/{id}` - retorna 409 quando existe historico.

### Manutencoes

- `GET /maintenance-orders/` com filtros `equipment_id`, `status` e `priority`.
- `GET /maintenance-orders/{id}`.
- `POST /maintenance-orders/`.
- `PUT` ou `PATCH /maintenance-orders/{id}`.
- `GET /equipments/{equipment_id}/maintenance-orders/` para historico.

Uma ordem nova inicia em `open`. A conclusao exige `resolution_description` e define `completed_at`. Ordens em estados terminais nao aceitam novas transicoes.

## Execucao local

Backend, com um PostgreSQL exclusivo e `DATABASE_URL` configurada:

```powershell
cd backend
poetry install --no-root
poetry run alembic upgrade head
poetry run uvicorn app.main:app --host 127.0.0.1 --port 8002
```

Frontend:

```bash
npm --prefix frontend ci
npm --prefix frontend run dev
```

Defina `VITE_API_URL=http://127.0.0.1:8002` quando a API estiver no host nessa porta. Para a stack Compose, o valor padrao aponta para a API em 8001.

## Makefile e testes

```bash
make format-check
make lint
make test
make frontend-check
make frontend-test
make frontend-build
make e2e
make check-all
```

O backend usa exclusivamente a stack `docker-compose.test.yml` para os testes de integracao, com banco separado e temporario. O frontend usa Vitest e React Testing Library; os E2E usam Playwright sem mocks e executam React, FastAPI e PostgreSQL reais.

Validacao atual do projeto: 99 testes backend, 36 testes frontend e 10 testes E2E full-stack aprovados.

## CI

`ci-backend.yml` executa Ruff, migrations e Pytest em PostgreSQL efemero. `ci-frontend.yml` executa Biome, Vitest, build e Playwright full-stack em Compose isolado. Os workflows rodam em pushes para `main`, `aulas`, `pratica-6`, `pratica-7` e `projeto-final`; os PRs destinados a `main` e `aulas` sao contemplados.

## Demonstracao manual

1. Execute `make up-build`.
2. Abra o frontend em `http://127.0.0.1:5173`.
3. Cadastre um equipamento em **Equipamentos**.
4. Abra uma ordem em **Manutencoes**, inicie o atendimento e conclua informando a solucao.
5. Volte ao **Dashboard** e use **Atualizar indicadores** para conferir as contagens reais.
6. Consulte a intervencao em **Historico**.
7. Recarregue a pagina para confirmar a persistencia.

## Vídeo demonstrativo — Projeto Final C216

O vídeo apresenta o MaintControl, uma aplicação full-stack para gerenciamento de equipamentos e ordens de manutenção.

Durante a demonstração são apresentados:

- Objetivo e funcionalidades da aplicação.
- Arquitetura React, FastAPI e PostgreSQL.
- Organização do código em camadas.
- Inicialização dos serviços com Docker Compose.
- CRUD de equipamentos.
- Abertura e acompanhamento de manutenções.
- Regras de negócio e validações.
- Histórico das intervenções.
- Persistência das informações no PostgreSQL.
- Testes com Pytest, Vitest e Playwright.
- Integração contínua com GitHub Actions.
- Histórico incremental de commits.

### Assistir à apresentação

[Assistir ao vídeo demonstrativo do MaintControl](https://drive.google.com/file/d/16ISwPd_Q02H8iEj7vFIWB5lnf9ffnhHe/view?usp=sharing)
