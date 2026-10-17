from fastapi import FastAPI

from routes.system import router as system_router
from routes.tasks import router as tasks_router

app = FastAPI()

app.include_router(system_router)
app.include_router(tasks_router)
