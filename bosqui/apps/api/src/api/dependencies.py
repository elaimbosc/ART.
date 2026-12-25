from typing import Annotated

from env.bosqui import env
from fastapi import Depends, HTTPException
from utils.mistral import MistralNotConfiguredError, caller_mistral_client

from api.services.mistral import ChatService, MistralChatService


def get_chat_service() -> ChatService:
    try:
        client = caller_mistral_client()
    except MistralNotConfiguredError as error:
        raise HTTPException(
            status_code=503,
            detail="Ajoute MISTRAL_API_KEY dans bosqui/.env ou ouvre Bosqui via le gateway local.",
        ) from error
    return MistralChatService(client=client, model=env.bosqui_model)


ChatServiceDep = Annotated[ChatService, Depends(get_chat_service)]
