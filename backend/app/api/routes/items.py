from typing import Annotated

from fastapi import APIRouter, Depends, status

from app.api.dependencies import get_item_service
from app.schemas.item import ItemCreate, ItemRead
from app.services.item_service import ItemService

router = APIRouter(prefix="/items", tags=["items"])
Service = Annotated[ItemService, Depends(get_item_service)]


@router.get("/", response_model=list[ItemRead])
def list_items(service: Service):
    return service.list()


@router.post("/", response_model=ItemRead, status_code=status.HTTP_201_CREATED)
def create_item(item_data: ItemCreate, service: Service):
    return service.create(item_data)
