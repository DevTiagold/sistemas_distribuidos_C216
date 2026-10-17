import os

from sqlalchemy.engine import URL, make_url


def database_url_from_environment() -> URL:
    value = os.environ.get("DATABASE_URL")
    if not value:
        raise RuntimeError("DATABASE_URL deve ser definida no ambiente.")

    url = make_url(value)
    if url.drivername == "postgresql":
        url = url.set(drivername="postgresql+psycopg")
    if url.drivername != "postgresql+psycopg":
        raise ValueError("DATABASE_URL deve utilizar PostgreSQL com psycopg 3.")
    return url
