from typing import Annotated

from fastapi import APIRouter, Depends, Response, status

from app.api.dependencies import get_equipment_service
from app.schemas.equipment import EquipmentCreate, EquipmentRead, EquipmentUpdate
from app.services.equipment_service import EquipmentService

router = APIRouter(prefix="/equipments", tags=["equipments"])
Service = Annotated[EquipmentService, Depends(get_equipment_service)]


@router.get("/", response_model=list[EquipmentRead])
def list_equipments(service: Service):
    return service.list()


@router.get("/{equipment_id}", response_model=EquipmentRead)
def get_equipment(equipment_id: int, service: Service):
    return service.get(equipment_id)


@router.post("/", response_model=EquipmentRead, status_code=status.HTTP_201_CREATED)
def create_equipment(equipment_data: EquipmentCreate, service: Service):
    return service.create(equipment_data)


@router.put("/{equipment_id}", response_model=EquipmentRead)
def replace_equipment(equipment_id: int, equipment_data: EquipmentUpdate, service: Service):
    return service.replace(equipment_id, equipment_data)


@router.delete("/{equipment_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_equipment(equipment_id: int, service: Service):
    service.delete(equipment_id)
    return Response(status_code=status.HTTP_204_NO_CONTENT)
