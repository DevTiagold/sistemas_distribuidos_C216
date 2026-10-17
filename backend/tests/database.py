"""Migracoes exclusivas do PostgreSQL de testes; nunca limpa bancos."""

import os
from pathlib import Path

from alembic.config import Config
from sqlalchemy import Engine, create_engine, inspect, text
from sqlalchemy.engine import URL, make_url

from alembic import command

BACKEND = Path(__file__).resolve().parents[1]


def validated_test_url(value: str | None) -> URL:
    if not value:
        raise RuntimeError("Defina TEST_DATABASE_URL para executar integracao.")
    url = make_url(value)
    if (
        url.drivername != "postgresql+psycopg"
        or url.database != "c216_test"
        or url.username != "c216_test"
    ):
        raise RuntimeError("Testes exigem PostgreSQL com banco e usuario exclusivos c216_test.")

    development = os.environ.get("DATABASE_URL")
    if development:
        dev = make_url(development)
        if (url.host, url.port or 5432, url.database) == (
            dev.host,
            dev.port or 5432,
            dev.database,
        ):
            raise RuntimeError("TEST_DATABASE_URL nao pode apontar para DATABASE_URL.")
    return url


def alembic_config() -> Config:
    return Config(str(BACKEND / "alembic.ini"))


def migrate_test_database(engine: Engine) -> None:
    with engine.connect() as connection:
        database, username = connection.execute(
            text("SELECT current_database(), current_user")
        ).one()
        if (database, username) != ("c216_test", "c216_test"):
            raise RuntimeError("Destino conectado nao e o PostgreSQL isolado de testes.")
        tables = set(inspect(connection).get_table_names())
        if tables and "alembic_version" not in tables:
            raise RuntimeError(
                "Banco de testes possui tabelas sem historico Alembic; interrompido."
            )
        connection.rollback()
        config = alembic_config()
        config.attributes["connection"] = connection
        command.upgrade(config, "head")


def main() -> None:
    url = validated_test_url(os.environ.get("TEST_DATABASE_URL"))
    print(f"Migrations de testes: host={url.host}, banco={url.database}, usuario={url.username}")
    engine = create_engine(url)
    try:
        migrate_test_database(engine)
    finally:
        engine.dispose()


if __name__ == "__main__":
    main()
