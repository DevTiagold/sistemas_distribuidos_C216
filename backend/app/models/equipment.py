from datetime import datetime
from typing import TYPE_CHECKING

from sqlalchemy import CheckConstraint, DateTime, Identity, Index, Integer, Text, func
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database.base import Base

if TYPE_CHECKING:
    from app.models.maintenance_order import MaintenanceOrder


class Equipment(Base):
    __tablename__ = "equipments"
    __table_args__ = (
        CheckConstraint(
            "length(code) >= 1 AND length(code) <= 50", name="ck_equipments_code_length"
        ),
        CheckConstraint(
            "length(name) >= 1 AND length(name) <= 120", name="ck_equipments_name_length"
        ),
        CheckConstraint(
            "length(category) >= 1 AND length(category) <= 80",
            name="ck_equipments_category_length",
        ),
        CheckConstraint(
            "operational_status IN ('operational', 'maintenance', 'inactive')",
            name="ck_equipments_operational_status",
        ),
        Index("ix_equipments_sector", "sector"),
        Index("ix_equipments_operational_status", "operational_status"),
    )

    id: Mapped[int] = mapped_column(Integer, Identity(), primary_key=True)
    code: Mapped[str] = mapped_column(Text, nullable=False, unique=True)
    name: Mapped[str] = mapped_column(Text, nullable=False)
    category: Mapped[str] = mapped_column(Text, nullable=False)
    manufacturer: Mapped[str | None] = mapped_column(Text, nullable=True)
    model: Mapped[str | None] = mapped_column(Text, nullable=True)
    sector: Mapped[str | None] = mapped_column(Text, nullable=True)
    operational_status: Mapped[str] = mapped_column(
        Text, nullable=False, default="operational", server_default="operational"
    )
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), nullable=False, server_default=func.now()
    )
    maintenance_orders: Mapped[list["MaintenanceOrder"]] = relationship(
        back_populates="equipment", passive_deletes=True
    )
