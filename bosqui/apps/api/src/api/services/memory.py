from sqlmodel import Session

from api.models import Memory, utc_now
from api.repository import find_memory_by_normalized_content, get_memory
from api.schemas import MemoryExtraction


def clean_memory_content(content: str) -> str:
    return " ".join(content.split())


def normalize_memory_content(content: str) -> str:
    return clean_memory_content(content).casefold()


def apply_memory_changes(
    session: Session,
    extraction: MemoryExtraction,
    source_message_id: str,
) -> list[Memory]:
    changed: list[Memory] = []
    for change in extraction.changes:
        content = clean_memory_content(change.content or "")
        normalized_content = normalize_memory_content(content)
        if change.action in ("create", "update") and not normalized_content:
            continue
        if change.action == "create":
            if find_memory_by_normalized_content(session, normalized_content) is not None:
                continue
            memory = Memory(
                content=content,
                normalized_content=normalized_content,
                category=change.category,
                source_message_id=source_message_id,
            )
            session.add(memory)
            changed.append(memory)
            continue
        if not change.memory_id:
            continue
        memory = get_memory(session, change.memory_id)
        if memory is None:
            continue
        if change.action == "delete":
            session.delete(memory)
            continue
        duplicate = find_memory_by_normalized_content(session, normalized_content)
        if duplicate is not None and duplicate.id != memory.id:
            continue
        memory.content = content
        memory.normalized_content = normalized_content
        memory.category = change.category
        memory.source_message_id = source_message_id
        memory.updated_at = utc_now()
        session.add(memory)
        changed.append(memory)
    session.commit()
    for memory in changed:
        session.refresh(memory)
    return changed
