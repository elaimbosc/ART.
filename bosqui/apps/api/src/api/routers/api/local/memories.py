from typing import Annotated

from fastapi import APIRouter, HTTPException, Path, Response

from api import repository as repo
from api.database import SessionDep
from api.schemas import MemoryResponse

router = APIRouter(tags=["memories"])


@router.get("", operation_id="list_memories")
def list_memories(session: SessionDep) -> list[MemoryResponse]:
    return [
        MemoryResponse.model_validate(memory)
        for memory in repo.list_memories(session)
    ]


@router.delete("/{memory_id}", operation_id="delete_memory", status_code=204)
def delete_memory(
    memory_id: Annotated[str, Path(min_length=1, max_length=32)],
    session: SessionDep,
) -> Response:
    memory = repo.get_memory(session, memory_id)
    if memory is None:
        raise HTTPException(status_code=404, detail="Souvenir introuvable.")
    session.delete(memory)
    session.commit()
    return Response(status_code=204)
