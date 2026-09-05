PYTHON = python
POETRY = poetry

.PHONY: help install test

help:
	@echo "Comandos disponíveis:"
	@echo "  make install  - Instala as dependências"
	@echo "  make test     - Executa os testes"
	@echo "  make help     - Exibe esta ajuda"

install:
	cd backend && $(POETRY) install --no-root

test:
	cd backend && $(POETRY) run pytest