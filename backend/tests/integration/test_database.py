import pytest
from sqlalchemy import inspect, select, text
from sqlalchemy.orm import Session

from alembic import command
from app.models.equipment import Equipment
from app.models.maintenance_order import MaintenanceOrder
from app.models.task import Task
from app.repositories.task_repository import TaskRepository
from app.schemas.task import TaskCreate
from app.services.task_service import TaskService
from tests.database import alembic_config, migrate_test_database

pytestmark = pytest.mark.integration


def test_migration_installs_expected_schema_and_can_run_again(test_engine):
    migrate_test_database(test_engine)
    inspector = inspect(test_engine)
    columns = {column["name"]: column for column in inspector.get_columns("tasks")}
    assert set(columns) == {"id", "title", "description", "completed"}
    assert columns["id"]["nullable"] is False
    assert columns["title"]["nullable"] is False
    assert columns["description"]["nullable"] is True
    assert columns["completed"]["nullable"] is False
    assert "false" in columns["completed"]["default"]
    item_columns = {column["name"]: column for column in inspector.get_columns("items")}
    assert set(item_columns) == {"id", "name", "description"}
    assert item_columns["name"]["nullable"] is False
    assert item_columns["description"]["nullable"] is True
    equipment_columns = {column["name"]: column for column in inspector.get_columns("equipments")}
    assert set(equipment_columns) == {
        "id",
        "code",
        "name",
        "category",
        "manufacturer",
        "model",
        "sector",
        "operational_status",
        "created_at",
    }
    assert equipment_columns["code"]["nullable"] is False
    assert equipment_columns["operational_status"]["default"] == "'operational'::text"
    assert equipment_columns["created_at"]["nullable"] is False
    order_columns = {
        column["name"]: column for column in inspector.get_columns("maintenance_orders")
    }
    assert set(order_columns) == {
        "id",
        "equipment_id",
        "maintenance_type",
        "priority",
        "status",
        "problem_description",
        "assigned_to",
        "resolution_description",
        "opened_at",
        "completed_at",
    }
    assert order_columns["equipment_id"]["nullable"] is False
    assert order_columns["status"]["default"] == "'open'::text"
    assert order_columns["opened_at"]["nullable"] is False

    with test_engine.connect() as connection:
        assert connection.scalar(text("SELECT version_num FROM alembic_version")) == "0004"
        config = alembic_config()
        config.attributes["connection"] = connection
        command.check(config)


def test_task_persists_between_independent_sessions(db_connection):
    with Session(
        bind=db_connection, join_transaction_mode="create_savepoint", expire_on_commit=False
    ) as first:
        created = TaskService(TaskRepository(first)).create(TaskCreate(title="Persistir"))
        task_id = created.id

    with Session(bind=db_connection, join_transaction_mode="create_savepoint") as second:
        saved = second.get(Task, task_id)
        assert saved is not None
        assert saved.title == "Persistir"
        assert saved.completed is False


@pytest.mark.parametrize("iteration", [1, 2])
def test_each_test_starts_without_previous_records(db_session, iteration):
    assert list(db_session.scalars(select(Task))) == []
    TaskService(TaskRepository(db_session)).create(TaskCreate(title=f"Isolada {iteration}"))
    assert len(list(db_session.scalars(select(Task)))) == 1


def test_database_default_completed_is_false(db_session):
    row = db_session.execute(
        text("INSERT INTO tasks (title) VALUES (:title) RETURNING completed"),
        {"title": "Default do PostgreSQL"},
    ).one()
    assert row.completed is False


def test_equipment_persists_default_status(db_session):
    equipment = Equipment(code="EQ-001", name="Servidor", category="Informática")
    db_session.add(equipment)
    db_session.flush()

    assert equipment.operational_status == "operational"


def test_maintenance_order_links_to_equipment(db_session):
    equipment = Equipment(code="EQ-ORDER", name="Servidor", category="Informática")
    db_session.add(equipment)
    db_session.flush()
    order = MaintenanceOrder(
        equipment_id=equipment.id,
        maintenance_type="corrective",
        priority="high",
        problem_description="Falha de rede",
    )
    db_session.add(order)
    db_session.flush()

    assert order.equipment is equipment
    assert order.status == "open"
    assert order.opened_at is not None
