from unittest.mock import Mock

import pytest
from sqlalchemy.orm import Session

from app.core.exceptions import InvalidTaskFieldError, TaskNotFoundError
from app.models.task import Task
from app.repositories.task_repository import TaskRepository
from app.schemas.task import TaskCreate, TaskPatch, TaskUpdate
from app.services.task_service import TaskService


@pytest.fixture
def repository():
    repository = Mock(spec=TaskRepository)
    repository.session = Mock(spec=Session)
    return repository


def test_create_commits_and_returns_created_task(repository):
    created = Task(id=7, title="Estudar", completed=False)
    repository.add.return_value = created

    result = TaskService(repository).create(TaskCreate(title="Estudar"))

    assert result is created
    inserted = repository.add.call_args.args[0]
    assert (inserted.title, inserted.description, inserted.completed) == ("Estudar", None, False)
    repository.session.commit.assert_called_once()
    repository.session.rollback.assert_not_called()


@pytest.mark.parametrize("operation", ["get", "replace", "patch", "delete"])
def test_missing_task_is_domain_error(repository, operation):
    repository.get.return_value = None
    service = TaskService(repository)
    arguments = {
        "get": (123,),
        "replace": (123, TaskUpdate(title="Nova", completed=True)),
        "patch": (123, TaskPatch(completed=True)),
        "delete": (123,),
    }

    with pytest.raises(TaskNotFoundError):
        getattr(service, operation)(*arguments[operation])

    repository.session.commit.assert_not_called()
    repository.delete.assert_not_called()
    repository.update.assert_not_called()
    if operation != "get":
        repository.session.rollback.assert_called_once()


def test_commit_failure_rolls_back(repository):
    repository.session.commit.side_effect = RuntimeError("commit failed")

    with pytest.raises(RuntimeError, match="commit failed"):
        TaskService(repository).create(TaskCreate(title="Nao persistir"))

    repository.session.rollback.assert_called_once()


def test_patch_does_not_replace_omitted_fields(repository):
    repository.get.return_value = Task(id=7, title="Original", completed=False)

    TaskService(repository).patch(7, TaskPatch(description=None))

    repository.update.assert_called_once_with(repository.get.return_value, {"description": None})
    repository.session.commit.assert_called_once()


@pytest.mark.parametrize("field", ["title", "completed"])
def test_patch_rejects_null_required_fields_and_rolls_back(repository, field):
    repository.get.return_value = Task(id=7, title="Original", completed=False)

    with pytest.raises(InvalidTaskFieldError):
        TaskService(repository).patch(7, TaskPatch(**{field: None}))

    repository.update.assert_not_called()
    repository.session.rollback.assert_called_once()


def test_list_preserves_false_filter_without_committing(repository):
    service = TaskService(repository)

    assert service.list(False) is repository.list.return_value
    repository.list.assert_called_once_with(False)
    repository.session.commit.assert_not_called()
