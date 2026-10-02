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
