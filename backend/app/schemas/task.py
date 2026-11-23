from pydantic import BaseModel, ConfigDict, Field


class Task(BaseModel):
    model_config = ConfigDict(from_attributes=True)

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
