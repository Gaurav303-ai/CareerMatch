from sqlalchemy import URL, create_engine
from sqlalchemy.engine import Engine, make_url
from sqlalchemy.orm import DeclarativeBase, sessionmaker

from app.core.config import get_settings


def _get_database_url() -> URL | None:
    configured_url = get_settings().database_url
    if configured_url is None:
        return None

    value = configured_url.get_secret_value().strip()
    if not value:
        return None

    url = make_url(value)
    if url.get_backend_name() != "postgresql":
        raise ValueError("DATABASE_URL must use a PostgreSQL connection URL")

    return url.set(drivername="postgresql+psycopg")


database_url = _get_database_url()
connect_args: dict[str, int | None] = {"connect_timeout": 10}
if database_url is not None and database_url.port == 6543:
    connect_args["prepare_threshold"] = None

engine: Engine | None = (
    create_engine(database_url, pool_pre_ping=True, connect_args=connect_args)
    if database_url is not None
    else None
)
SessionLocal = sessionmaker(bind=engine, autoflush=False, autocommit=False)


class Base(DeclarativeBase):
    pass
