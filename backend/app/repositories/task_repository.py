from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models.task import Task


class TaskRepository:
    def __init__(self, session: Session):
        self.session = session

    def list(self, completed: bool | None = None) -> list[Task]:
        statement = select(Task).order_by(Task.id)
        if completed is not None:
            statement = statement.where(Task.completed.is_(completed))
        return list(self.session.scalars(statement))

    def get(self, task_id: int) -> Task | None:
        return self.session.get(Task, task_id)

    def add(self, task: Task) -> Task:
        self.session.add(task)
        self.session.flush()
        return task

    def update(self, task: Task, values: dict) -> Task:
        for field, value in values.items():
            setattr(task, field, value)
        self.session.flush()
        return task

    def delete(self, task: Task) -> None:
        self.session.delete(task)
        self.session.flush()
