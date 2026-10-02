import pytest


def _create_task(client, title="Estudar FastAPI", description=None, completed=False):
    payload = {
        "title": title,
        "description": description,
        "completed": completed,
    }

    return client.post("/tasks", json=payload)


def test_post_task_creates_task_with_default_completed(client):
    response = client.post("/tasks", json={"title": "Criar API"})

    assert response.status_code == 201
    assert response.json() == {
        "id": 1,
        "title": "Criar API",
        "description": None,
        "completed": False,
    }


def test_get_tasks_returns_empty_list(client):
    response = client.get("/tasks")

    assert response.status_code == 200
    assert response.json() == []


def test_get_tasks_returns_created_tasks(client):
    _create_task(client, title="Primeira tarefa")
    _create_task(client, title="Segunda tarefa", completed=True)

    response = client.get("/tasks")

    assert response.status_code == 200
    assert response.json() == [
        {
            "id": 1,
            "title": "Primeira tarefa",
            "description": None,
            "completed": False,
        },
        {
            "id": 2,
            "title": "Segunda tarefa",
            "description": None,
            "completed": True,
        },
    ]


@pytest.mark.parametrize(
    ("completed", "expected_titles"),
    [
        ("true", ["Concluida"]),
        ("false", ["Pendente"]),
    ],
)
def test_get_tasks_filters_by_completed_query(client, completed, expected_titles):
    _create_task(client, title="Pendente", completed=False)
    _create_task(client, title="Concluida", completed=True)

    response = client.get(f"/tasks?completed={completed}")

    assert response.status_code == 200
    assert [task["title"] for task in response.json()] == expected_titles


def test_get_task_by_id_returns_existing_task(client):
    created = _create_task(
        client,
        title="Buscar tarefa",
        description="Usar path parameter",
    ).json()

    response = client.get(f"/tasks/{created['id']}")

    assert response.status_code == 200
    assert response.json() == created


@pytest.mark.parametrize(
    ("method", "path"),
    [
        ("get", "/tasks/999"),
        ("put", "/tasks/999"),
        ("patch", "/tasks/999"),
        ("delete", "/tasks/999"),
    ],
)
def test_task_endpoints_return_404_for_missing_task(client, method, path):
    payloads = {
        "put": {"title": "Inexistente", "description": None, "completed": False},
        "patch": {"completed": True},
    }

    request = getattr(client, method)
    payload = payloads.get(method)
    if payload is None:
        response = request(path)
    else:
        response = request(path, json=payload)

    assert response.status_code == 404
    assert response.json() == {"detail": "Task not found"}


def test_put_task_replaces_existing_task(client):
    created = _create_task(client, title="Titulo antigo", description="Antiga").json()

    response = client.put(
        f"/tasks/{created['id']}",
        json={
            "title": "Titulo novo",
            "description": "Descricao nova",
            "completed": True,
        },
    )

    assert response.status_code == 200
    assert response.json() == {
        "id": created["id"],
        "title": "Titulo novo",
        "description": "Descricao nova",
        "completed": True,
    }


def test_patch_task_updates_only_sent_fields(client):
    created = _create_task(
        client,
        title="Titulo original",
        description="Descricao original",
        completed=False,
    ).json()

    response = client.patch(f"/tasks/{created['id']}", json={"completed": True})

    assert response.status_code == 200
    assert response.json() == {
        "id": created["id"],
        "title": "Titulo original",
        "description": "Descricao original",
        "completed": True,
    }


def test_delete_task_removes_existing_task(client):
    created = _create_task(client, title="Remover tarefa").json()

    delete_response = client.delete(f"/tasks/{created['id']}")

    assert delete_response.status_code == 204
    assert delete_response.content == b""

    get_response = client.get(f"/tasks/{created['id']}")
    assert get_response.status_code == 404


def test_post_task_rejects_empty_title(client):
    response = client.post("/tasks", json={"title": ""})

    assert response.status_code == 422
