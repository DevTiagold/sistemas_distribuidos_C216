PYTHON = python
POETRY = poetry
COMPOSE = docker compose

.PHONY: help install test test-verbose build up down ps logs clean frontend-install frontend-dev frontend-lint frontend-format frontend-check frontend-test frontend-test-e2e frontend-build check-all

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
	@echo "  make clean    - Remove containers e volumes"
	@echo "  make frontend-install - Instala o frontend pelo lockfile"
	@echo "  make frontend-dev - Inicia o frontend em desenvolvimento"
	@echo "  make frontend-lint - Verifica regras de lint"
	@echo "  make frontend-format - Formata os arquivos do frontend"
	@echo "  make frontend-check - Verifica lint, formato e imports"
	@echo "  make frontend-test - Executa testes unitarios e de integracao"
	@echo "  make frontend-test-e2e - Compila e executa os testes Chromium"
	@echo "  make frontend-build - Compila o frontend para producao"
	@echo "  make check-all - Verifica frontend, backend e E2E"

install:
	cd backend && $(POETRY) install --no-root

test:
	cd backend && $(POETRY) run pytest

test-verbose:
	cd backend && $(POETRY) run pytest -v

build:
	$(COMPOSE) build

up:
	$(COMPOSE) up -d

down:
	$(COMPOSE) down

ps:
	$(COMPOSE) ps

logs:
	$(COMPOSE) logs

clean:
	$(COMPOSE) down -v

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
	$(MAKE) frontend-check
	$(MAKE) frontend-test
	$(MAKE) test
	$(MAKE) frontend-test-e2e
