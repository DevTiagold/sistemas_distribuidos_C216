from datetime import datetime
from typing import TYPE_CHECKING

from sqlalchemy import CheckConstraint, DateTime, ForeignKey, Identity, Index, Integer, Text, func
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database.base import Base

if TYPE_CHECKING:
    from app.models.equipment import Equipment


class MaintenanceOrder(Base):
    __tablename__ = "maintenance_orders"
    __table_args__ = (
        CheckConstraint(
            "maintenance_type IN ('preventive', 'corrective')",
            name="ck_maintenance_orders_type",
        ),
        CheckConstraint(
            "priority IN ('low', 'medium', 'high', 'critical')",
            name="ck_maintenance_orders_priority",
        ),
        CheckConstraint(
            "status IN ('open', 'in_progress', 'completed', 'cancelled')",
            name="ck_maintenance_orders_status",
        ),
        CheckConstraint(
            "length(problem_description) >= 1 AND length(problem_description) <= 2000",
            name="ck_maintenance_orders_problem_length",
        ),
        Index("ix_maintenance_orders_equipment_id", "equipment_id"),
        Index("ix_maintenance_orders_status", "status"),
        Index("ix_maintenance_orders_priority", "priority"),
    )

    id: Mapped[int] = mapped_column(Integer, Identity(), primary_key=True)
    equipment_id: Mapped[int] = mapped_column(
        ForeignKey("equipments.id", ondelete="RESTRICT"), nullable=False
    )
    maintenance_type: Mapped[str] = mapped_column(Text, nullable=False)
    priority: Mapped[str] = mapped_column(Text, nullable=False)
    status: Mapped[str] = mapped_column(Text, nullable=False, default="open", server_default="open")
    problem_description: Mapped[str] = mapped_column(Text, nullable=False)
    assigned_to: Mapped[str | None] = mapped_column(Text, nullable=True)
    resolution_description: Mapped[str | None] = mapped_column(Text, nullable=True)
    opened_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), nullable=False, server_default=func.now()
    )
    completed_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)

    equipment: Mapped["Equipment"] = relationship(back_populates="maintenance_orders")
