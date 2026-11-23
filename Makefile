POETRY ?= poetry
COMPOSE ?= docker compose
TEST_COMPOSE = $(COMPOSE) -f docker-compose.test.yml

.PHONY: help install format format-check lint test test-unit test-verbose build up up-build down ps logs clean migrate migration migration-current migration-history

help:
	@echo "install format format-check lint test test-unit test-verbose"
	@echo "build up up-build down ps logs clean"
	@echo "migrate migration MESSAGE=descricao migration-current migration-history"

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

migrate:
	$(COMPOSE) run --rm migrate

migration:
	$(COMPOSE) run --rm --volume "$(CURDIR)/backend/alembic:/app/alembic" migrate alembic revision --autogenerate -m "$(MESSAGE)"

migration-current:
	$(COMPOSE) run --rm migrate alembic current

migration-history:
	$(COMPOSE) run --rm migrate alembic history
