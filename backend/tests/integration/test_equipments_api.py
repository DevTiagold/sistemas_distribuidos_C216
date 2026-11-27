from sqlalchemy.orm import Session

from app.models.equipment import Equipment
from app.repositories.equipment_repository import EquipmentRepository
from app.schemas.equipment import EquipmentCreate
from app.services.equipment_service import EquipmentService


def equipment_payload(code="EQ-001"):
    return {
        "code": code,
        "name": "Servidor principal",
        "category": "Informática",
        "manufacturer": "Fabricante",
        "model": "X100",
        "sector": "Data center",
    }


def test_equipment_crud_lifecycle(client):
    created = client.post("/equipments/", json=equipment_payload(" eq-001 "))
    assert created.status_code == 201
    equipment = created.json()
    assert equipment["code"] == "EQ-001"
    assert equipment["operational_status"] == "operational"

    listed = client.get("/equipments/")
    assert listed.status_code == 200
    assert [entry["id"] for entry in listed.json()] == [equipment["id"]]

    fetched = client.get(f"/equipments/{equipment['id']}")
    assert fetched.status_code == 200
    assert fetched.json()["name"] == "Servidor principal"

    updated_payload = {**equipment_payload("eq-002"), "name": "Servidor atualizado"}
    updated = client.put(f"/equipments/{equipment['id']}", json=updated_payload)
    assert updated.status_code == 200
    assert updated.json()["code"] == "EQ-002"
    assert updated.json()["name"] == "Servidor atualizado"

    deleted = client.delete(f"/equipments/{equipment['id']}")
    assert deleted.status_code == 204
    assert client.get(f"/equipments/{equipment['id']}").status_code == 404


def test_equipment_code_conflict_uses_normalized_value(client):
    first = client.post("/equipments/", json=equipment_payload("EQ-003"))
    second = client.post("/equipments/", json=equipment_payload("  eq-003  "))

    assert first.status_code == 201
    assert second.status_code == 409
    assert second.json() == {"detail": "Equipment code already exists"}


def test_equipment_not_found_returns_404(client):
    assert client.get("/equipments/2147483647").status_code == 404
    assert client.put("/equipments/2147483647", json=equipment_payload()).status_code == 404
    assert client.delete("/equipments/2147483647").status_code == 404


def test_equipment_invalid_payload_returns_422(client):
    response = client.post(
        "/equipments/",
        json={"code": " ", "name": "Servidor", "category": "Informática"},
    )

    assert response.status_code == 422


def test_equipment_persists_between_independent_sessions(db_connection):
    with Session(
        bind=db_connection, join_transaction_mode="create_savepoint", expire_on_commit=False
    ) as first:
        created = EquipmentService(EquipmentRepository(first)).create(
            EquipmentCreate(**equipment_payload("EQ-004"))
        )
        equipment_id = created.id

    with Session(bind=db_connection, join_transaction_mode="create_savepoint") as second:
        saved = second.get(Equipment, equipment_id)
        assert saved is not None
        assert saved.code == "EQ-004"
        assert saved.name == "Servidor principal"
