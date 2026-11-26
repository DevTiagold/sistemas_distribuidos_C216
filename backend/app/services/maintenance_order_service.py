from collections.abc import Iterator
from contextlib import contextmanager
from datetime import UTC, datetime

from app.core.exceptions import (
    EquipmentNotFoundError,
    InvalidMaintenanceStatusTransitionError,
    MaintenanceOrderIsTerminalError,
    MaintenanceOrderNotFoundError,
    MaintenanceOrderResolutionRequiredError,
)
from app.models.maintenance_order import MaintenanceOrder
from app.repositories.equipment_repository import EquipmentRepository
from app.repositories.maintenance_order_repository import MaintenanceOrderRepository
from app.schemas.maintenance_order import MaintenanceOrderCreate, MaintenanceOrderUpdate


class MaintenanceOrderService:
    _allowed_transitions = {
        "open": {"in_progress", "cancelled"},
        "in_progress": {"completed", "cancelled"},
        "completed": set(),
        "cancelled": set(),
    }

    def __init__(
        self,
        repository: MaintenanceOrderRepository,
        equipment_repository: EquipmentRepository,
    ):
        self.repository = repository
        self.equipment_repository = equipment_repository

    @contextmanager
    def _transaction(self) -> Iterator[None]:
        try:
            yield
            self.repository.session.commit()
        except Exception:
            self.repository.session.rollback()
            raise

    def list(
        self,
        equipment_id: int | None = None,
        status: str | None = None,
        priority: str | None = None,
    ) -> list[MaintenanceOrder]:
        return self.repository.list(equipment_id, status, priority)

    def get(self, order_id: int) -> MaintenanceOrder:
        order = self.repository.get(order_id)
        if order is None:
            raise MaintenanceOrderNotFoundError("Maintenance order not found")
        return order

    def create(self, data: MaintenanceOrderCreate) -> MaintenanceOrder:
        with self._transaction():
            if self.equipment_repository.get(data.equipment_id) is None:
                raise EquipmentNotFoundError("Equipment not found")
            order = self.repository.add(MaintenanceOrder(**data.model_dump(), status="open"))
        return order

    def update(self, order_id: int, data: MaintenanceOrderUpdate) -> MaintenanceOrder:
        with self._transaction():
            order = self.get(order_id)
            changes = data.model_dump(exclude_unset=True)
            self._validate_changes(order, changes)
            if changes.get("status") == "completed":
                changes["completed_at"] = datetime.now(UTC)
            order = self.repository.update(order, changes)
        return order

    def _validate_changes(self, order: MaintenanceOrder, changes: dict) -> None:
        if not changes:
            return
        if order.status in {"completed", "cancelled"}:
            raise MaintenanceOrderIsTerminalError

        requested_status = changes.get("status", order.status)
        if (
            requested_status != order.status
            and requested_status not in self._allowed_transitions[order.status]
        ):
            raise InvalidMaintenanceStatusTransitionError

        if requested_status == "completed":
            solution = changes.get("resolution_description", order.resolution_description)
            if not solution or not solution.strip():
                raise MaintenanceOrderResolutionRequiredError
