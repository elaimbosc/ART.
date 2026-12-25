from collections.abc import Iterator
from pathlib import Path
from typing import Annotated

from env.bosqui import env
from fastapi import Depends
from sqlalchemy.engine import Engine
from sqlmodel import Session, SQLModel, create_engine

from api.models import Conversation, Memory, Message


def build_engine(url: str) -> Engine:
    connect_args = {"check_same_thread": False} if url.startswith("sqlite") else {}
    return create_engine(url, connect_args=connect_args)


engine = build_engine(env.bosqui_database_url)


def init_database(target: Engine) -> None:
    database = target.url.database
    if target.dialect.name == "sqlite" and database and database != ":memory:":
        Path(database).expanduser().parent.mkdir(parents=True, exist_ok=True)
    SQLModel.metadata.create_all(
        target,
        tables=[Conversation.__table__, Message.__table__, Memory.__table__],
    )


def init_db() -> None:
    init_database(engine)


def get_session() -> Iterator[Session]:
    with Session(engine) as session:
        yield session


SessionDep = Annotated[Session, Depends(get_session)]
