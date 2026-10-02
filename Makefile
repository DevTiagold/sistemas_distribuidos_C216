PYTHON = python
POETRY = poetry
COMPOSE = docker compose

.PHONY: help install test test-verbose build up down ps logs clean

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
