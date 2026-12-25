from typing import Annotated, Literal, cast

from fastapi import APIRouter, HTTPException, Path
from sqlmodel import Session

from api import repository as repo
from api.database import SessionDep
from api.dependencies import ChatServiceDep
from api.models import Conversation, Message
from api.schemas import (
    ChatMessage,
    ChatResponse,
    ConversationCreate,
    ConversationDetail,
    ConversationSummary,
    MemoryResponse,
    MessageCreate,
    MessageResponse,
)
from api.services.memory import apply_memory_changes
from api.services.mistral import MistralServiceError

router = APIRouter(tags=["conversations"])


def conversation_detail(session: Session, conversation: Conversation) -> ConversationDetail:
    messages = repo.list_messages(session, conversation.id, limit=100)
    return ConversationDetail(
        id=conversation.id,
        title=conversation.title,
        created_at=conversation.created_at,
        updated_at=conversation.updated_at,
        messages=[MessageResponse.model_validate(message) for message in messages],
    )


def require_conversation(session: Session, conversation_id: str) -> Conversation:
    conversation = repo.get_conversation(session, conversation_id)
    if conversation is None:
        raise HTTPException(status_code=404, detail="Conversation introuvable.")
    return conversation


def chat_message(message: Message) -> ChatMessage:
    role = cast(Literal["user", "assistant"], message.role)
    return ChatMessage(role=role, content=message.content)


@router.get("", operation_id="list_conversations")
def list_conversations(session: SessionDep) -> list[ConversationSummary]:
    return [
        ConversationSummary(
            id=conversation.id,
            title=conversation.title,
            created_at=conversation.created_at,
            updated_at=conversation.updated_at,
            message_count=count,
        )
        for conversation, count in repo.list_conversations(session)
    ]


@router.post("", operation_id="create_conversation", status_code=201)
def create_conversation(
    payload: ConversationCreate,
    session: SessionDep,
) -> ConversationDetail:
    conversation = repo.create_conversation(session, payload.title)
    return conversation_detail(session, conversation)


@router.get("/{conversation_id}", operation_id="get_conversation")
def get_conversation(
    conversation_id: Annotated[str, Path(min_length=1, max_length=32)],
    session: SessionDep,
) -> ConversationDetail:
    conversation = require_conversation(session, conversation_id)
    return conversation_detail(session, conversation)


@router.post("/{conversation_id}/messages", operation_id="send_message")
def send_message(
    conversation_id: Annotated[str, Path(min_length=1, max_length=32)],
    payload: MessageCreate,
    session: SessionDep,
    chat: ChatServiceDep,
) -> ChatResponse:
    conversation = require_conversation(session, conversation_id)
    user_message = repo.add_message(session, conversation, "user", payload.content)
    history = repo.list_messages(session, conversation.id, limit=20)
    memories = repo.list_memories(session, limit=50)
    try:
        answer = chat.respond(
            [chat_message(message) for message in history],
            memories,
        )
    except MistralServiceError as error:
        raise HTTPException(
            status_code=502,
            detail="Bosqui n'a pas pu contacter Mistral. Ton message est conservé ; vérifie l'historique avant de réessayer.",
        ) from error
    assistant_message = repo.add_message(session, conversation, "assistant", answer)
    changed_memories = []
    memory_warning = None
    try:
        extraction = chat.extract_memory_changes(payload.content, memories)
        changed_memories = apply_memory_changes(session, extraction, user_message.id)
    except MistralServiceError:
        memory_warning = "Réponse enregistrée, mais la mémoire n'a pas pu être mise à jour."
    return ChatResponse(
        user_message=MessageResponse.model_validate(user_message),
        assistant_message=MessageResponse.model_validate(assistant_message),
        memories=[MemoryResponse.model_validate(memory) for memory in changed_memories],
        memory_warning=memory_warning,
    )
