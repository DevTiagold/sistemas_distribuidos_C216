import sys
from pathlib import Path

import pytest
from fastapi.testclient import TestClient

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from main import app
from routes.tasks import reset_tasks


@pytest.fixture(autouse=True)
def clean_tasks_storage():
    reset_tasks()
    yield
    reset_tasks()


@pytest.fixture
def client():
    return TestClient(app)
