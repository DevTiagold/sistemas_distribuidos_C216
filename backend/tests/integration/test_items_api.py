from sqlalchemy.orm import Session

from app.models.item import Item
from app.repositories.item_repository import ItemRepository
from app.schemas.item import ItemCreate
from app.services.item_service import ItemService


def test_get_items_returns_empty_list(client):
    response = client.get("/items/")

    assert response.status_code == 200
    assert response.json() == []


def test_post_item_creates_item_with_normalized_name(client):
    response = client.post("/items/", json={"name": "  Caderno  ", "description": "notas"})

    assert response.status_code == 201
    body = response.json()
    assert body["name"] == "Caderno"
    assert body["description"] == "notas"
    assert isinstance(body["id"], int)


def test_post_item_rejects_missing_name(client):
    response = client.post("/items/", json={"description": "notas"})

    assert response.status_code == 422


def test_post_item_rejects_name_longer_than_100_characters(client):
    response = client.post("/items/", json={"name": "a" * 101})

    assert response.status_code == 422


def test_post_item_returns_conflict_for_duplicate_normalized_name(client):
    first = client.post("/items/", json={"name": "Caderno"})
    second = client.post("/items/", json={"name": "  Caderno  "})

    assert first.status_code == 201
    assert second.status_code == 409
    assert second.json() == {"detail": "Item name already exists"}


def test_items_are_persisted_between_independent_sessions(db_connection):
    with Session(
        bind=db_connection, join_transaction_mode="create_savepoint", expire_on_commit=False
    ) as first:
        created = ItemService(ItemRepository(first)).create(ItemCreate(name="Persistente"))
        item_id = created.id

    with Session(bind=db_connection, join_transaction_mode="create_savepoint") as second:
        saved = second.get(Item, item_id)
        assert saved is not None
        assert saved.name == "Persistente"


def test_allowed_cors_origin_is_returned(client):
    response = client.options(
        "/items/",
        headers={
            "Origin": "http://localhost:5173",
            "Access-Control-Request-Method": "POST",
            "Access-Control-Request-Headers": "content-type",
        },
    )

    assert response.status_code == 200
    assert response.headers["access-control-allow-origin"] == "http://localhost:5173"


def test_disallowed_cors_origin_is_not_returned(client):
    response = client.options(
        "/items/",
        headers={
            "Origin": "http://malicious.example",
            "Access-Control-Request-Method": "POST",
            "Access-Control-Request-Headers": "content-type",
        },
    )

    assert "access-control-allow-origin" not in response.headers
