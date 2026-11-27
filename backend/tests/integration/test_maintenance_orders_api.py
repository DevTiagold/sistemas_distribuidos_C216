from datetime import datetime


def equipment_payload(code="EQ-ORDER"):
    return {"code": code, "name": "Servidor", "category": "Informática"}


def order_payload(equipment_id, **changes):
    payload = {
        "equipment_id": equipment_id,
        "maintenance_type": "corrective",
        "priority": "high",
        "problem_description": "Falha de rede",
        "assigned_to": "Ana",
    }
    payload.update(changes)
    return payload


def create_equipment(client, code="EQ-ORDER"):
    response = client.post("/equipments/", json=equipment_payload(code))
    assert response.status_code == 201
    return response.json()


def test_create_order_sets_open_status_and_opened_at(client):
    equipment = create_equipment(client)
    response = client.post("/maintenance-orders/", json=order_payload(equipment["id"]))

    assert response.status_code == 201
    order = response.json()
    assert order["status"] == "open"
    assert order["completed_at"] is None
    datetime.fromisoformat(order["opened_at"].replace("Z", "+00:00"))


def test_order_requires_existing_equipment(client):
    response = client.post("/maintenance-orders/", json=order_payload(2147483647))

    assert response.status_code == 404
    assert response.json() == {"detail": "Equipment not found"}


def test_order_filters_and_equipment_history(client):
    equipment = create_equipment(client, "EQ-HISTORY")
    created = client.post("/maintenance-orders/", json=order_payload(equipment["id"]))
    assert created.status_code == 201

    listed = client.get("/maintenance-orders/?status=open&priority=high")
    history = client.get(f"/equipments/{equipment['id']}/maintenance-orders/")

    assert listed.status_code == 200
    assert len(listed.json()) == 1
    assert history.status_code == 200
    assert len(history.json()) == 1


def test_order_can_move_to_progress_and_complete_with_solution(client):
    equipment = create_equipment(client, "EQ-COMPLETE")
    created = client.post("/maintenance-orders/", json=order_payload(equipment["id"]))
    order_id = created.json()["id"]

    started = client.patch(f"/maintenance-orders/{order_id}", json={"status": "in_progress"})
    completed = client.patch(
        f"/maintenance-orders/{order_id}",
        json={"status": "completed", "resolution_description": "Troca do cabo"},
    )

    assert started.status_code == 200
    assert started.json()["status"] == "in_progress"
    assert completed.status_code == 200
    assert completed.json()["status"] == "completed"
    assert completed.json()["resolution_description"] == "Troca do cabo"
    assert completed.json()["completed_at"] is not None


def test_order_cannot_complete_without_solution(client):
    equipment = create_equipment(client, "EQ-NO-SOLUTION")
    created = client.post("/maintenance-orders/", json=order_payload(equipment["id"]))
    order_id = created.json()["id"]
    client.patch(f"/maintenance-orders/{order_id}", json={"status": "in_progress"})

    response = client.patch(f"/maintenance-orders/{order_id}", json={"status": "completed"})

    assert response.status_code == 422
    assert response.json() == {"detail": "Resolution is required to complete"}


def test_order_rejects_invalid_transition_and_terminal_changes(client):
    equipment = create_equipment(client, "EQ-TRANSITION")
    created = client.post("/maintenance-orders/", json=order_payload(equipment["id"]))
    order_id = created.json()["id"]

    invalid = client.patch(
        f"/maintenance-orders/{order_id}",
        json={"status": "completed", "resolution_description": "Sem atendimento"},
    )
    cancelled = client.patch(f"/maintenance-orders/{order_id}", json={"status": "cancelled"})
    terminal = client.patch(f"/maintenance-orders/{order_id}", json={"priority": "low"})

    assert invalid.status_code == 409
    assert cancelled.status_code == 200
    assert terminal.status_code == 409


def test_equipment_with_history_cannot_be_deleted(client):
    equipment = create_equipment(client, "EQ-DELETE")
    created = client.post("/maintenance-orders/", json=order_payload(equipment["id"]))
    assert created.status_code == 201

    response = client.delete(f"/equipments/{equipment['id']}")

    assert response.status_code == 409
    assert response.json() == {"detail": "Equipment with maintenance history cannot be deleted"}
