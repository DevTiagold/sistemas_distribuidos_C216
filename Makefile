POETRY ?= poetry
COMPOSE ?= docker compose
TEST_COMPOSE = $(COMPOSE) -f docker-compose.test.yml

.PHONY: help install format format-check lint test test-unit test-verbose build up up-build down ps logs clean migrate migration migration-current migration-history frontend-install frontend-dev frontend-lint frontend-format frontend-check frontend-test frontend-test-e2e frontend-build check-all

help:
	@echo "Comandos disponíveis:"
	@echo "  make install  - Instala as dependências"
	@echo "  make test     - Executa os testes"
	@echo "  make test-verbose - Executa os testes em modo detalhado"
	@echo "  make build    - Constrói as imagens Docker"
	@echo "  make up       - Sobe os serviços com Docker Compose"
	@echo "  make down     - Para os serviços do Docker Compose"
	@echo "  make ps       - Mostra o status dos serviços"
	@echo "  make logs     - Exibe os logs dos serviços"
	@echo "  make clean    - Remove containers e volumes, preservando dados"
	@echo "  make format   - Formata o backend"
	@echo "  make format-check - Verifica a formatacao do backend"
	@echo "  make lint     - Executa o lint do backend"
	@echo "  make test-unit - Executa os testes unitarios do backend"
	@echo "  make up-build - Constroi e sobe os servicos"
	@echo "  make migrate  - Aplica as migrations"
	@echo "  make migration MESSAGE=descricao - Cria uma migration"
	@echo "  make migration-current - Mostra a migration atual"
	@echo "  make migration-history - Mostra o historico de migrations"
	@echo "  make frontend-install - Instala o frontend pelo lockfile"
	@echo "  make frontend-dev - Inicia o frontend em desenvolvimento"
	@echo "  make frontend-lint - Verifica regras de lint"
	@echo "  make frontend-format - Formata os arquivos do frontend"
	@echo "  make frontend-check - Verifica lint, formato e imports"
	@echo "  make frontend-test - Executa testes unitarios e de integracao"
	@echo "  make frontend-test-e2e - Compila e executa os testes Chromium"
	@echo "  make frontend-build - Compila o frontend para producao"
	@echo "  make check-all - Verifica frontend e backend"

install:
	cd backend && $(POETRY) install --no-root

format:
	cd backend && $(POETRY) run ruff format .

format-check:
	cd backend && $(POETRY) run ruff format --check .

lint:
	cd backend && $(POETRY) run ruff check .

test:
	$(TEST_COMPOSE) up --build --abort-on-container-exit --exit-code-from tests

test-verbose: test

test-unit:
	cd backend && $(POETRY) run pytest tests/unit -v

build:
	$(COMPOSE) build

up:
	$(COMPOSE) up -d

up-build:
	$(COMPOSE) up --build -d

down:
	$(COMPOSE) down

ps:
	$(COMPOSE) ps -a

logs:
	$(COMPOSE) logs

# Limpeza preserva volumes e dados.
clean: down

frontend-install:
	npm --prefix frontend ci

frontend-dev:
	npm --prefix frontend run dev

frontend-lint:
	npm --prefix frontend run lint

frontend-format:
	npm --prefix frontend run format

frontend-check:
	npm --prefix frontend run check

frontend-test:
	npm --prefix frontend run test

frontend-test-e2e:
	npm --prefix frontend run build
	npm --prefix frontend run test:e2e

frontend-build:
	npm --prefix frontend run build

check-all:
	$(MAKE) format-check
	$(MAKE) lint
	$(MAKE) frontend-check
	$(MAKE) frontend-test
	$(MAKE) test
	$(MAKE) frontend-test-e2e

migrate:
	$(COMPOSE) run --rm migrate

migration:
	$(COMPOSE) run --rm --volume "$(CURDIR)/backend/alembic:/app/alembic" migrate alembic revision --autogenerate -m "$(MESSAGE)"

migration-current:
	$(COMPOSE) run --rm migrate alembic current

migration-history:
	$(COMPOSE) run --rm migrate alembic history
