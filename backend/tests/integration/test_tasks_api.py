import pytest

pytestmark = pytest.mark.integration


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
    assert isinstance(response.json()["id"], int)
    assert response.json() == {
        "id": response.json()["id"],
        "title": "Criar API",
        "description": None,
        "completed": False,
    }


def test_get_tasks_returns_empty_list(client):
    response = client.get("/tasks")

    assert response.status_code == 200
    assert response.json() == []


def test_get_tasks_returns_created_tasks(client):
    first = _create_task(client, title="Primeira tarefa").json()
    second = _create_task(client, title="Segunda tarefa", completed=True).json()

    response = client.get("/tasks")

    assert response.status_code == 200
    assert response.json() == [
        {
            "id": first["id"],
            "title": "Primeira tarefa",
            "description": None,
            "completed": False,
        },
        {
            "id": second["id"],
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
        ("get", "/tasks/2147483647"),
        ("put", "/tasks/2147483647"),
        ("patch", "/tasks/2147483647"),
        ("delete", "/tasks/2147483647"),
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


@pytest.mark.parametrize(
    ("method", "path", "payload"),
    [
        ("post", "/tasks", {}),
        ("post", "/tasks", {"title": None}),
        ("get", "/tasks/not-an-integer", None),
        ("get", "/tasks?completed=invalid", None),
    ],
)
def test_invalid_requests_return_422(client, method, path, payload):
    request = getattr(client, method)
    response = request(path) if payload is None else request(path, json=payload)
    assert response.status_code == 422


def test_put_requires_completed_and_clears_omitted_description(client):
    created = _create_task(client, description="Antiga").json()
    path = f"/tasks/{created['id']}"
    assert client.put(path, json={"title": "Nova"}).status_code == 422
    response = client.put(path, json={"title": "Nova", "completed": True})
    assert response.status_code == 200
    assert response.json() == {
        "id": created["id"],
        "title": "Nova",
        "description": None,
        "completed": True,
    }


def test_patch_can_clear_description_and_accepts_empty_patch(client):
    created = _create_task(client, description="Antiga").json()
    path = f"/tasks/{created['id']}"
    assert client.patch(path, json={}).json() == created
    response = client.patch(path, json={"description": None})
    assert response.status_code == 200
    assert response.json() == {**created, "description": None}


@pytest.mark.parametrize("field", ["title", "completed"])
def test_patch_null_required_field_returns_422_and_does_not_modify_task(client, field):
    created = _create_task(client).json()
    path = f"/tasks/{created['id']}"
    assert client.patch(path, json={field: None}).status_code == 422
    assert client.get(path).json() == created


@pytest.mark.parametrize("method", ["put", "patch"])
def test_updates_reject_empty_title(client, method):
    created = _create_task(client).json()
    response = getattr(client, method)(
        f"/tasks/{created['id']}", json={"title": "", "completed": False}
    )
    assert response.status_code == 422
    assert client.get(f"/tasks/{created['id']}").json() == created
