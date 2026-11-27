import pytest
from pydantic import ValidationError

from app.schemas.maintenance_order import MaintenanceOrderCreate


def test_maintenance_order_create_trims_description_and_assignee():
    order = MaintenanceOrderCreate(
        equipment_id=1,
        maintenance_type="preventive",
        priority="medium",
        problem_description="  Revisar filtros  ",
        assigned_to="  Ana  ",
    )

    assert order.problem_description == "Revisar filtros"
    assert order.assigned_to == "Ana"


@pytest.mark.parametrize(
    ("field", "value"),
    [
        ("equipment_id", 0),
        ("maintenance_type", "emergency"),
        ("priority", "urgent"),
        ("problem_description", " "),
    ],
)
def test_maintenance_order_create_rejects_invalid_values(field, value):
    payload = {
        "equipment_id": 1,
        "maintenance_type": "corrective",
        "priority": "high",
        "problem_description": "Falha no equipamento",
    }
    payload[field] = value

    with pytest.raises(ValidationError):
        MaintenanceOrderCreate(**payload)
