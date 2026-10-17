from fastapi import FastAPI, Request
from fastapi.responses import JSONResponse

from app.api.routes.system import router as system_router
from app.api.routes.tasks import router as tasks_router
from app.core.exceptions import InvalidTaskFieldError, TaskNotFoundError

app = FastAPI()


@app.exception_handler(TaskNotFoundError)
def task_not_found(request: Request, exc: TaskNotFoundError) -> JSONResponse:
    return JSONResponse(status_code=404, content={"detail": "Task not found"})


@app.exception_handler(InvalidTaskFieldError)
def invalid_task_field(request: Request, exc: InvalidTaskFieldError) -> JSONResponse:
    return JSONResponse(
        status_code=422,
        content={
            "detail": [
                {
                    "type": "value_error",
                    "loc": ["body", exc.field],
                    "msg": str(exc),
                    "input": None,
                }
            ]
        },
    )


app.include_router(system_router)
app.include_router(tasks_router)
