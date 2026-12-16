from logging.config import fileConfig

from alembic import context
from alembic.autogenerate.api import AutogenContext
from pgvector.sqlalchemy import Vector

import app.models
from app.db.session import Base, database_url, engine

config = context.config

if config.config_file_name is not None:
    fileConfig(config.config_file_name)

target_metadata = Base.metadata

if database_url is not None and database_url.drivername != "postgresql+psycopg":
    raise RuntimeError("Alembic requires the configured PostgreSQL Psycopg URL")


def render_item(type_: str, obj: object, autogen_context: AutogenContext) -> str | bool:
    if type_ == "type" and isinstance(obj, Vector):
        autogen_context.imports.add("from pgvector.sqlalchemy import Vector")
        return f"Vector({obj.dim})"
    return False


def run_migrations_offline() -> None:
    if database_url is None:
        raise RuntimeError("DATABASE_URL is required to run migrations")

    context.configure(
        url=database_url.render_as_string(hide_password=False),
        target_metadata=target_metadata,
        literal_binds=True,
        dialect_opts={"paramstyle": "named"},
        compare_type=True,
        render_item=render_item,
    )

    with context.begin_transaction():
        context.run_migrations()


def run_migrations_online() -> None:
    if engine is None:
        raise RuntimeError("DATABASE_URL is required to run migrations")
    if engine.dialect.driver != "psycopg":
        raise RuntimeError("Alembic requires the synchronous Psycopg engine")

    with engine.connect() as connection:
        context.configure(
            connection=connection,
            target_metadata=target_metadata,
            compare_type=True,
            render_item=render_item,
        )

        with context.begin_transaction():
            context.run_migrations()


if context.is_offline_mode():
    run_migrations_offline()
else:
    run_migrations_online()
