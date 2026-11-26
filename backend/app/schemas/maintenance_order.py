from datetime import datetime
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field, field_validator

MaintenanceType = Literal["preventive", "corrective"]
Priority = Literal["low", "medium", "high", "critical"]
MaintenanceStatus = Literal["open", "in_progress", "completed", "cancelled"]


class MaintenanceOrderCreate(BaseModel):
    equipment_id: int = Field(..., ge=1)
    maintenance_type: MaintenanceType
    priority: Priority
    problem_description: str = Field(..., min_length=1, max_length=2000)
    assigned_to: str | None = Field(default=None, max_length=120)

    @field_validator("problem_description", "assigned_to", mode="before")
    @classmethod
    def trim_text_fields(cls, value: str | None) -> str | None:
        return value.strip() if isinstance(value, str) else value


class MaintenanceOrderUpdate(BaseModel):
    maintenance_type: MaintenanceType | None = None
    priority: Priority | None = None
    status: MaintenanceStatus | None = None
    problem_description: str | None = Field(default=None, min_length=1, max_length=2000)
    assigned_to: str | None = Field(default=None, max_length=120)
    resolution_description: str | None = Field(default=None, max_length=4000)

    @field_validator("problem_description", "assigned_to", "resolution_description", mode="before")
    @classmethod
    def trim_text_fields(cls, value: str | None) -> str | None:
        return value.strip() if isinstance(value, str) else value


class MaintenanceOrderRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    equipment_id: int
    maintenance_type: MaintenanceType
    priority: Priority
    status: MaintenanceStatus
    problem_description: str
    assigned_to: str | None
    resolution_description: str | None
    opened_at: datetime
    completed_at: datetime | None
