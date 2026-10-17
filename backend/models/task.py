from pydantic import BaseModel, Field


class Task(BaseModel):
    id: int
    title: str = Field(..., min_length=1)
    description: str | None = None
    completed: bool


class TaskCreate(BaseModel):
    title: str = Field(..., min_length=1)
    description: str | None = None
    completed: bool = False


class TaskUpdate(BaseModel):
    title: str = Field(..., min_length=1)
    description: str | None = None
    completed: bool


class TaskPatch(BaseModel):
    title: str | None = Field(default=None, min_length=1)
    description: str | None = None
    completed: bool | None = None
