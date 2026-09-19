# sistemas_distribuidos_C216
Repositório para entregas da disciplina de C216 L1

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
