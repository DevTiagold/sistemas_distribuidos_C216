import pytest
from pydantic import ValidationError

from app.schemas.item import ItemCreate


def test_item_create_trims_name_and_description():
    item = ItemCreate(name="  Caderno  ", description="  notas  ")

    assert item.name == "Caderno"
    assert item.description == "  notas  "


@pytest.mark.parametrize("name", ["", "   ", "a" * 101])
def test_item_create_rejects_invalid_name(name):
    with pytest.raises(ValidationError):
        ItemCreate(name=name)
