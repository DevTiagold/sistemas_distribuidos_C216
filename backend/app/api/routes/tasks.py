from typing import Annotated

from fastapi import APIRouter, Depends, Response, status

from app.api.dependencies import get_task_service
from app.schemas.task import Task, TaskCreate, TaskPatch, TaskUpdate
from app.services.task_service import TaskService

router = APIRouter(prefix="/tasks", tags=["tasks"])
Service = Annotated[TaskService, Depends(get_task_service)]


@router.get("", response_model=list[Task])
def list_tasks(service: Service, completed: bool | None = None):
    return service.list(completed)


@router.get("/{task_id}", response_model=Task)
def get_task(task_id: int, service: Service):
    return service.get(task_id)


@router.post("", response_model=Task, status_code=status.HTTP_201_CREATED)
def create_task(task_data: TaskCreate, service: Service):
    return service.create(task_data)


@router.put("/{task_id}", response_model=Task)
def replace_task(task_id: int, task_data: TaskUpdate, service: Service):
    return service.replace(task_id, task_data)


@router.patch("/{task_id}", response_model=Task)
def update_task(task_id: int, task_data: TaskPatch, service: Service):
    return service.patch(task_id, task_data)


@router.delete("/{task_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_task(task_id: int, service: Service):
    service.delete(task_id)
    return Response(status_code=status.HTTP_204_NO_CONTENT)
