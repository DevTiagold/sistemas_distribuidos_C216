import pytest
from pydantic import ValidationError

from app.schemas.task import TaskCreate, TaskPatch, TaskUpdate


def test_task_create_accepts_valid_data():
    task = TaskCreate(
        title="Estudar FastAPI",
        description="Criar endpoints da pratica 4",
        completed=True,
    )

    assert task.title == "Estudar FastAPI"
    assert task.description == "Criar endpoints da pratica 4"
    assert task.completed is True


def test_task_create_uses_completed_false_by_default():
    task = TaskCreate(title="Estudar testes")

    assert task.completed is False


def test_task_create_accepts_optional_description():
    task = TaskCreate(title="Revisar README")

    assert task.description is None


@pytest.mark.parametrize(
    ("payload", "expected_dump"),
    [
        ({"title": "Novo titulo"}, {"title": "Novo titulo"}),
        ({"completed": True}, {"completed": True}),
        ({"description": "Detalhe atualizado"}, {"description": "Detalhe atualizado"}),
    ],
)
def test_task_patch_accepts_partial_data(payload, expected_dump):
    task_patch = TaskPatch(**payload)

    assert task_patch.model_dump(exclude_unset=True) == expected_dump


@pytest.mark.parametrize("model_class", [TaskCreate, TaskUpdate, TaskPatch])
def test_task_models_reject_empty_title(model_class):
    payload = {"title": ""}

    if model_class is TaskUpdate:
        payload["completed"] = False

    with pytest.raises(ValidationError):
        model_class(**payload)


def test_task_update_accepts_complete_editable_fields():
    task_update = TaskUpdate(
        title="Tarefa substituida",
        description=None,
        completed=False,
    )

    assert task_update.title == "Tarefa substituida"
    assert task_update.description is None
    assert task_update.completed is False


def test_task_update_requires_completed_field():
    with pytest.raises(ValidationError):
        TaskUpdate(title="Sem completed")
