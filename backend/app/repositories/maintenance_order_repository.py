from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models.maintenance_order import MaintenanceOrder


class MaintenanceOrderRepository:
    def __init__(self, session: Session):
        self.session = session

    def list(
        self,
        equipment_id: int | None = None,
        status: str | None = None,
        priority: str | None = None,
    ) -> list[MaintenanceOrder]:
        statement = select(MaintenanceOrder).order_by(MaintenanceOrder.id)
        if equipment_id is not None:
            statement = statement.where(MaintenanceOrder.equipment_id == equipment_id)
        if status is not None:
            statement = statement.where(MaintenanceOrder.status == status)
        if priority is not None:
            statement = statement.where(MaintenanceOrder.priority == priority)
        return list(self.session.scalars(statement))

    def get(self, order_id: int) -> MaintenanceOrder | None:
        return self.session.get(MaintenanceOrder, order_id)

    def add(self, order: MaintenanceOrder) -> MaintenanceOrder:
        self.session.add(order)
        self.session.flush()
        return order

    def update(self, order: MaintenanceOrder, values: dict) -> MaintenanceOrder:
        for field, value in values.items():
            setattr(order, field, value)
        self.session.flush()
        return order
