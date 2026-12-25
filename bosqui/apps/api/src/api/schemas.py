from datetime import datetime
from typing import Annotated, Literal

from pydantic import BaseModel, ConfigDict, Field, StringConstraints

MemoryCategory = Literal["preference", "profile", "setting"]


class OrmSchema(BaseModel):
    model_config = ConfigDict(from_attributes=True)


class ConversationCreate(BaseModel):
    title: Annotated[
        str,
        StringConstraints(strip_whitespace=True, min_length=1, max_length=120),
    ] = "Nouvelle conversation"


class MessageCreate(BaseModel):
    content: Annotated[
        str,
        StringConstraints(strip_whitespace=True, min_length=1, max_length=4000),
    ]


class ChatMessage(BaseModel):
    role: Literal["user", "assistant"]
    content: str


class MessageResponse(OrmSchema):
    id: str
    role: Literal["user", "assistant"]
    content: str
    created_at: datetime


class MemoryResponse(OrmSchema):
    id: str
    content: str
    category: MemoryCategory
    created_at: datetime
    updated_at: datetime


class ConversationSummary(OrmSchema):
    id: str
    title: str
    created_at: datetime
    updated_at: datetime
    message_count: int


class ConversationDetail(OrmSchema):
    id: str
    title: str
    created_at: datetime
    updated_at: datetime
    messages: list[MessageResponse]


class ChatResponse(BaseModel):
    user_message: MessageResponse
    assistant_message: MessageResponse
    memories: list[MemoryResponse] = Field(default_factory=list)
    memory_warning: str | None = None


class MemoryChange(BaseModel):
    model_config = ConfigDict(extra="forbid")

    action: Literal["create", "update", "delete"]
    memory_id: str | None = Field(default=None, max_length=32)
    content: str | None = Field(default=None, max_length=500)
    category: MemoryCategory = "preference"


class MemoryExtraction(BaseModel):
    model_config = ConfigDict(extra="forbid")

    changes: list[MemoryChange] = Field(default_factory=list, max_length=5)
