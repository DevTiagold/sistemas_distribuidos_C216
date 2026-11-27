import pytest
from pydantic import ValidationError

from app.schemas.equipment import EquipmentCreate


def test_equipment_create_normalizes_code_and_trims_text():
    equipment = EquipmentCreate(
        code="  maq-001 ",
        name="  Compressor  ",
        category="  Industrial  ",
        sector="  Linha A  ",
    )

    assert equipment.code == "MAQ-001"
    assert equipment.name == "Compressor"
    assert equipment.category == "Industrial"
    assert equipment.sector == "Linha A"
    assert equipment.operational_status == "operational"


@pytest.mark.parametrize(
    ("field", "value"),
    [
        ("code", ""),
        ("code", " "),
        ("code", "a" * 51),
        ("name", ""),
        ("category", ""),
    ],
)
def test_equipment_create_rejects_invalid_required_fields(field, value):
    payload = {"code": "EQ-001", "name": "Servidor", "category": "Informática"}
    payload[field] = value

    with pytest.raises(ValidationError):
        EquipmentCreate(**payload)


def test_equipment_create_rejects_invalid_status():
    with pytest.raises(ValidationError):
        EquipmentCreate(
            code="EQ-001",
            name="Servidor",
            category="Informática",
            operational_status="unknown",
        )
