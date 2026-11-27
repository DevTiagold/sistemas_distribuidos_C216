import pytest

from app.core.config import database_url_from_environment
from tests.database import validated_test_url


@pytest.mark.parametrize(
    "url",
    [
        None,
        "sqlite:///test.db",
        "postgresql+psycopg://c216_test:fake@localhost/c216_pratica5",
        "postgresql+psycopg://c216_dev:fake@localhost/c216_test",
    ],
)
def test_test_guard_refuses_missing_or_development_database(url, monkeypatch):
    monkeypatch.delenv("DATABASE_URL", raising=False)
    with pytest.raises(RuntimeError):
        validated_test_url(url)


def test_test_guard_refuses_same_destination_as_application(monkeypatch):
    monkeypatch.setenv("DATABASE_URL", "postgresql+psycopg://other:fake@localhost:5432/c216_test")
    with pytest.raises(RuntimeError, match="nao pode apontar"):
        validated_test_url("postgresql+psycopg://c216_test:fake@localhost/c216_test")


def test_application_requires_environment_url(monkeypatch):
    monkeypatch.delenv("DATABASE_URL", raising=False)
    with pytest.raises(RuntimeError, match="DATABASE_URL"):
        database_url_from_environment()


def test_application_selects_psycopg3_for_postgresql_url(monkeypatch):
    monkeypatch.setenv("DATABASE_URL", "postgresql://example:fake@db:5432/example")
    assert database_url_from_environment().drivername == "postgresql+psycopg"


def test_application_refuses_non_postgresql_backend(monkeypatch):
    monkeypatch.setenv("DATABASE_URL", "sqlite:///tasks.db")
    with pytest.raises(ValueError, match="PostgreSQL"):
        database_url_from_environment()
