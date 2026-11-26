from typing import Annotated

from fastapi import Depends
from sqlalchemy.orm import Session

from app.database.session import get_session
from app.repositories.equipment_repository import EquipmentRepository
from app.repositories.item_repository import ItemRepository
from app.repositories.maintenance_order_repository import MaintenanceOrderRepository
from app.repositories.task_repository import TaskRepository
from app.services.equipment_service import EquipmentService
from app.services.item_service import ItemService
from app.services.maintenance_order_service import MaintenanceOrderService
from app.services.task_service import TaskService


def get_task_service(session: Annotated[Session, Depends(get_session)]) -> TaskService:
    return TaskService(TaskRepository(session))


def get_item_service(session: Annotated[Session, Depends(get_session)]) -> ItemService:
    return ItemService(ItemRepository(session))


def get_equipment_service(session: Annotated[Session, Depends(get_session)]) -> EquipmentService:
    return EquipmentService(EquipmentRepository(session))


def get_maintenance_order_service(
    session: Annotated[Session, Depends(get_session)],
) -> MaintenanceOrderService:
    return MaintenanceOrderService(
        MaintenanceOrderRepository(session), EquipmentRepository(session)
    )
