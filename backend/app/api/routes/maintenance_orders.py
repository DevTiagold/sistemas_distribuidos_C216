from typing import Annotated

from fastapi import APIRouter, Depends, Query

from app.api.dependencies import get_maintenance_order_service
from app.schemas.maintenance_order import (
    MaintenanceOrderCreate,
    MaintenanceOrderRead,
    MaintenanceOrderUpdate,
    MaintenanceStatus,
    Priority,
)
from app.services.maintenance_order_service import MaintenanceOrderService

router = APIRouter(prefix="/maintenance-orders", tags=["maintenance-orders"])
history_router = APIRouter(
    prefix="/equipments/{equipment_id}/maintenance-orders", tags=["maintenance-orders"]
)
Service = Annotated[MaintenanceOrderService, Depends(get_maintenance_order_service)]


@router.get("/", response_model=list[MaintenanceOrderRead])
def list_maintenance_orders(
    service: Service,
    equipment_id: int | None = Query(default=None, ge=1),
    status: MaintenanceStatus | None = None,
    priority: Priority | None = None,
):
    return service.list(equipment_id, status, priority)


@router.get("/{order_id}", response_model=MaintenanceOrderRead)
def get_maintenance_order(order_id: int, service: Service):
    return service.get(order_id)


@router.post("/", response_model=MaintenanceOrderRead, status_code=201)
def create_maintenance_order(data: MaintenanceOrderCreate, service: Service):
    return service.create(data)


@router.put("/{order_id}", response_model=MaintenanceOrderRead)
@router.patch("/{order_id}", response_model=MaintenanceOrderRead)
def update_maintenance_order(order_id: int, data: MaintenanceOrderUpdate, service: Service):
    return service.update(order_id, data)


@history_router.get("/", response_model=list[MaintenanceOrderRead])
def list_equipment_maintenance_orders(equipment_id: int, service: Service):
    return service.list(equipment_id=equipment_id)
