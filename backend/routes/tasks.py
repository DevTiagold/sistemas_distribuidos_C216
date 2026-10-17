from fastapi import APIRouter, HTTPException, Response, status

from models.task import Task, TaskCreate, TaskPatch, TaskUpdate


router = APIRouter(prefix="/tasks", tags=["tasks"])

_tasks: dict[int, Task] = {}
_next_task_id = 1


def reset_tasks() -> None:
    global _next_task_id

    _tasks.clear()
    _next_task_id = 1


def _get_task_or_404(task_id: int) -> Task:
    task = _tasks.get(task_id)
    if task is None:
        raise HTTPException(status_code=404, detail="Task not found")

    return task


@router.get("", response_model=list[Task])
def list_tasks(completed: bool | None = None):
    tasks = list(_tasks.values())

    if completed is None:
        return tasks

    return [task for task in tasks if task.completed is completed]


@router.get("/{task_id}", response_model=Task)
def get_task(task_id: int):
    return _get_task_or_404(task_id)


@router.post("", response_model=Task, status_code=status.HTTP_201_CREATED)
def create_task(task_data: TaskCreate):
    global _next_task_id

    task = Task(id=_next_task_id, **task_data.model_dump())
    _tasks[task.id] = task
    _next_task_id += 1

    return task


@router.put("/{task_id}", response_model=Task)
def replace_task(task_id: int, task_data: TaskUpdate):
    _get_task_or_404(task_id)

    task = Task(id=task_id, **task_data.model_dump())
    _tasks[task_id] = task

    return task


@router.patch("/{task_id}", response_model=Task)
def update_task(task_id: int, task_data: TaskPatch):
    current_task = _get_task_or_404(task_id)
    updated_data = current_task.model_dump()
    updated_data.update(task_data.model_dump(exclude_unset=True))

    task = Task(**updated_data)
    _tasks[task_id] = task

    return task


@router.delete("/{task_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_task(task_id: int):
    _get_task_or_404(task_id)
    del _tasks[task_id]

    return Response(status_code=status.HTTP_204_NO_CONTENT)
