from fastapi import FastAPI, Request
from fastapi.responses import JSONResponse
from starlette.middleware.cors import CORSMiddleware

from app.api.routes.equipments import router as equipments_router
from app.api.routes.items import router as items_router
from app.api.routes.maintenance_orders import (
    history_router as maintenance_history_router,
)
from app.api.routes.maintenance_orders import (
    router as maintenance_orders_router,
)
from app.api.routes.system import router as system_router
from app.api.routes.tasks import router as tasks_router
from app.core.config import cors_origins_from_environment
from app.core.exceptions import (
    EquipmentCodeAlreadyExistsError,
    EquipmentHasMaintenanceHistoryError,
    EquipmentNotFoundError,
    InvalidMaintenanceStatusTransitionError,
    InvalidTaskFieldError,
    ItemNameAlreadyExistsError,
    MaintenanceOrderIsTerminalError,
    MaintenanceOrderNotFoundError,
    MaintenanceOrderResolutionRequiredError,
    TaskNotFoundError,
)

app = FastAPI()
app.add_middleware(
    CORSMiddleware,
    allow_origins=cors_origins_from_environment(),
    allow_credentials=False,
    allow_methods=["GET", "POST", "PUT", "PATCH", "DELETE"],
    allow_headers=["Content-Type"],
)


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


@app.exception_handler(ItemNameAlreadyExistsError)
def item_name_already_exists(request: Request, exc: ItemNameAlreadyExistsError) -> JSONResponse:
    return JSONResponse(status_code=409, content={"detail": "Item name already exists"})


@app.exception_handler(EquipmentNotFoundError)
def equipment_not_found(request: Request, exc: EquipmentNotFoundError) -> JSONResponse:
    return JSONResponse(status_code=404, content={"detail": "Equipment not found"})


@app.exception_handler(EquipmentCodeAlreadyExistsError)
def equipment_code_already_exists(
    request: Request, exc: EquipmentCodeAlreadyExistsError
) -> JSONResponse:
    return JSONResponse(status_code=409, content={"detail": "Equipment code already exists"})


@app.exception_handler(EquipmentHasMaintenanceHistoryError)
def equipment_has_history(
    request: Request, exc: EquipmentHasMaintenanceHistoryError
) -> JSONResponse:
    return JSONResponse(
        status_code=409,
        content={"detail": "Equipment with maintenance history cannot be deleted"},
    )


@app.exception_handler(MaintenanceOrderNotFoundError)
def maintenance_order_not_found(
    request: Request, exc: MaintenanceOrderNotFoundError
) -> JSONResponse:
    return JSONResponse(status_code=404, content={"detail": "Maintenance order not found"})


@app.exception_handler(InvalidMaintenanceStatusTransitionError)
def invalid_maintenance_transition(
    request: Request, exc: InvalidMaintenanceStatusTransitionError
) -> JSONResponse:
    return JSONResponse(
        status_code=409, content={"detail": "Invalid maintenance status transition"}
    )


@app.exception_handler(MaintenanceOrderIsTerminalError)
def maintenance_order_is_terminal(
    request: Request, exc: MaintenanceOrderIsTerminalError
) -> JSONResponse:
    return JSONResponse(status_code=409, content={"detail": "Maintenance order is terminal"})


@app.exception_handler(MaintenanceOrderResolutionRequiredError)
def maintenance_resolution_required(
    request: Request, exc: MaintenanceOrderResolutionRequiredError
) -> JSONResponse:
    return JSONResponse(status_code=422, content={"detail": "Resolution is required to complete"})


app.include_router(system_router)
app.include_router(tasks_router)
app.include_router(items_router)
app.include_router(equipments_router)
app.include_router(maintenance_orders_router)
app.include_router(maintenance_history_router)
