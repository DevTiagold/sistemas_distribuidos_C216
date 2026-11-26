from typing import Annotated

from fastapi import Depends
from sqlalchemy.orm import Session

from app.database.session import get_session
from app.repositories.item_repository import ItemRepository
from app.repositories.task_repository import TaskRepository
from app.services.item_service import ItemService
from app.services.task_service import TaskService


def get_task_service(session: Annotated[Session, Depends(get_session)]) -> TaskService:
    return TaskService(TaskRepository(session))


def get_item_service(session: Annotated[Session, Depends(get_session)]) -> ItemService:
    return ItemService(ItemRepository(session))
