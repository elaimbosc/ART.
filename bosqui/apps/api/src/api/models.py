from datetime import datetime, timezone
from uuid import uuid4

from sqlmodel import Field, SQLModel


def utc_now() -> datetime:
    return datetime.now(timezone.utc)


def new_id() -> str:
    return uuid4().hex


class Conversation(SQLModel, table=True):
    __tablename__ = "conversations"

    id: str = Field(default_factory=new_id, primary_key=True, max_length=32)
    title: str = Field(default="Nouvelle conversation", max_length=120)
    created_at: datetime = Field(default_factory=utc_now, nullable=False)
    updated_at: datetime = Field(default_factory=utc_now, nullable=False, index=True)


class Message(SQLModel, table=True):
    __tablename__ = "messages"

    id: str = Field(default_factory=new_id, primary_key=True, max_length=32)
    conversation_id: str = Field(foreign_key="conversations.id", index=True)
    role: str = Field(max_length=16)
    content: str = Field(max_length=4000)
    created_at: datetime = Field(default_factory=utc_now, nullable=False, index=True)


class Memory(SQLModel, table=True):
    __tablename__ = "memories"

    id: str = Field(default_factory=new_id, primary_key=True, max_length=32)
    content: str = Field(max_length=500)
    normalized_content: str = Field(max_length=500, unique=True, index=True)
    category: str = Field(default="preference", max_length=32)
    source_message_id: str | None = Field(default=None, foreign_key="messages.id")
    created_at: datetime = Field(default_factory=utc_now, nullable=False)
    updated_at: datetime = Field(default_factory=utc_now, nullable=False, index=True)
