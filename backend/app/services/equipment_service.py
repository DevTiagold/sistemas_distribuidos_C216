from collections.abc import Iterator
from contextlib import contextmanager

from sqlalchemy.exc import IntegrityError

from app.core.exceptions import (
    EquipmentCodeAlreadyExistsError,
    EquipmentHasMaintenanceHistoryError,
    EquipmentNotFoundError,
)
from app.models.equipment import Equipment
from app.repositories.equipment_repository import EquipmentRepository
from app.schemas.equipment import EquipmentCreate, EquipmentUpdate


class EquipmentService:
    def __init__(self, repository: EquipmentRepository):
        self.repository = repository

    @contextmanager
    def _transaction(self) -> Iterator[None]:
        try:
            yield
            self.repository.session.commit()
        except Exception:
            self.repository.session.rollback()
            raise

    def list(self) -> list[Equipment]:
        return self.repository.list()

    def get(self, equipment_id: int) -> Equipment:
        equipment = self.repository.get(equipment_id)
        if equipment is None:
            raise EquipmentNotFoundError("Equipment not found")
        return equipment

    def create(self, data: EquipmentCreate) -> Equipment:
        try:
            with self._transaction():
                equipment = self.repository.add(Equipment(**data.model_dump()))
        except IntegrityError as exc:
            self._raise_code_conflict(exc)
            raise
        return equipment

    def replace(self, equipment_id: int, data: EquipmentUpdate) -> Equipment:
        try:
            with self._transaction():
                equipment = self.repository.update(self.get(equipment_id), data.model_dump())
        except IntegrityError as exc:
            self._raise_code_conflict(exc)
            raise
        return equipment

    def delete(self, equipment_id: int) -> None:
        with self._transaction():
            equipment = self.get(equipment_id)
            if self.repository.has_maintenance_orders(equipment_id):
                raise EquipmentHasMaintenanceHistoryError
            self.repository.delete(equipment)

    @staticmethod
    def _raise_code_conflict(exc: IntegrityError) -> None:
        constraint_name = getattr(getattr(exc.orig, "diag", None), "constraint_name", None)
        if constraint_name == "uq_equipments_code":
            raise EquipmentCodeAlreadyExistsError from exc
