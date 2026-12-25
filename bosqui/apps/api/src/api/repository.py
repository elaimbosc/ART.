from sqlalchemy import func
from sqlmodel import Session, select

from api.models import Conversation, Memory, Message, utc_now


def list_conversations(session: Session) -> list[tuple[Conversation, int]]:
    message_count = (
        select(func.count(Message.id))
        .where(Message.conversation_id == Conversation.id)
        .scalar_subquery()
    )
    statement = select(Conversation, message_count).order_by(Conversation.updated_at.desc())
    return [(conversation, int(count)) for conversation, count in session.exec(statement).all()]


def create_conversation(session: Session, title: str) -> Conversation:
    conversation = Conversation(title=title)
    session.add(conversation)
    session.commit()
    session.refresh(conversation)
    return conversation


def get_conversation(session: Session, conversation_id: str) -> Conversation | None:
    return session.get(Conversation, conversation_id)


def list_messages(session: Session, conversation_id: str, limit: int = 20) -> list[Message]:
    statement = (
        select(Message)
        .where(Message.conversation_id == conversation_id)
        .order_by(Message.created_at.desc())
        .limit(limit)
    )
    return list(reversed(session.exec(statement).all()))


def add_message(
    session: Session,
    conversation: Conversation,
    role: str,
    content: str,
) -> Message:
    message = Message(conversation_id=conversation.id, role=role, content=content)
    session.add(message)
    if role == "user" and conversation.title == "Nouvelle conversation":
        conversation.title = content[:57] + ("…" if len(content) > 57 else "")
    conversation.updated_at = utc_now()
    session.add(conversation)
    session.commit()
    session.refresh(message)
    session.refresh(conversation)
    return message


def list_memories(session: Session, limit: int = 100) -> list[Memory]:
    statement = select(Memory).order_by(Memory.updated_at.desc()).limit(limit)
    return list(session.exec(statement).all())


def get_memory(session: Session, memory_id: str) -> Memory | None:
    return session.get(Memory, memory_id)


def find_memory_by_normalized_content(session: Session, normalized_content: str) -> Memory | None:
    statement = select(Memory).where(Memory.normalized_content == normalized_content)
    return session.exec(statement).first()
