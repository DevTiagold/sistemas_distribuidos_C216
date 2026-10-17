import os

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import Session

from app.database.session import get_session
from app.main import app
from tests.database import migrate_test_database, validated_test_url


@pytest.fixture(scope="session")
def test_engine():
    url = validated_test_url(os.environ.get("TEST_DATABASE_URL"))
    engine = create_engine(url)
    migrate_test_database(engine)
    yield engine
    engine.dispose()


@pytest.fixture
def db_connection(test_engine):
    with test_engine.connect() as connection:
        transaction = connection.begin()
        yield connection
        transaction.rollback()


@pytest.fixture
def db_session(db_connection):
    with Session(
        bind=db_connection, join_transaction_mode="create_savepoint", expire_on_commit=False
    ) as session:
        yield session


@pytest.fixture
def client(db_session):
    def override_session():
        yield db_session

    app.dependency_overrides[get_session] = override_session
    with TestClient(app) as test_client:
        yield test_client
    app.dependency_overrides.clear()
