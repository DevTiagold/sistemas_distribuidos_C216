from collections.abc import Iterator
from contextlib import contextmanager

from app.core.exceptions import InvalidTaskFieldError, TaskNotFoundError
from app.models.task import Task
from app.repositories.task_repository import TaskRepository
from app.schemas.task import TaskCreate, TaskPatch, TaskUpdate


class TaskService:
    def __init__(self, repository: TaskRepository):
        self.repository = repository

    @contextmanager
    def _transaction(self) -> Iterator[None]:
        try:
            yield
            self.repository.session.commit()
        except Exception:
            self.repository.session.rollback()
            raise

    def list(self, completed: bool | None = None) -> list[Task]:
        return self.repository.list(completed)

    def get(self, task_id: int) -> Task:
        task = self.repository.get(task_id)
        if task is None:
            raise TaskNotFoundError("Task not found")
        return task

    def create(self, data: TaskCreate) -> Task:
        with self._transaction():
            task = self.repository.add(Task(**data.model_dump()))
        return task

    def replace(self, task_id: int, data: TaskUpdate) -> Task:
        with self._transaction():
            task = self.repository.update(self.get(task_id), data.model_dump())
        return task

    def patch(self, task_id: int, data: TaskPatch) -> Task:
        with self._transaction():
            task = self.get(task_id)
            changes = data.model_dump(exclude_unset=True)
            for field in ("title", "completed"):
                if field in changes and changes[field] is None:
                    raise InvalidTaskFieldError(field)
            task = self.repository.update(task, changes)
        return task

    def delete(self, task_id: int) -> None:
        with self._transaction():
            self.repository.delete(self.get(task_id))
