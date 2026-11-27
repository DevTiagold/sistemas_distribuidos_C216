from datetime import datetime
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field, field_validator

OperationalStatus = Literal["operational", "maintenance", "inactive"]


def normalize_code(value: str) -> str:
    return value.strip().upper()


class EquipmentCreate(BaseModel):
    code: str = Field(..., min_length=1, max_length=50)
    name: str = Field(..., min_length=1, max_length=120)
    category: str = Field(..., min_length=1, max_length=80)
    manufacturer: str | None = Field(default=None, max_length=120)
    model: str | None = Field(default=None, max_length=120)
    sector: str | None = Field(default=None, max_length=120)
    operational_status: OperationalStatus = "operational"

    @field_validator("code", mode="before")
    @classmethod
    def normalize_equipment_code(cls, value: str) -> str:
        return normalize_code(value)

    @field_validator("name", "category", "manufacturer", "model", "sector", mode="before")
    @classmethod
    def trim_text_fields(cls, value: str | None) -> str | None:
        return value.strip() if isinstance(value, str) else value


class EquipmentUpdate(EquipmentCreate):
    pass


class EquipmentRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    code: str
    name: str
    category: str
    manufacturer: str | None
    model: str | None
    sector: str | None
    operational_status: OperationalStatus
    created_at: datetime
