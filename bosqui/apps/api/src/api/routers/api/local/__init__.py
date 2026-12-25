from fastapi import Depends, HTTPException, params
from utils.mistral import (
    CallerNotAuthenticatedError,
    caller_credentials,
    caller_credentials_installed,
    mistral_credential_configured,
)

segment = ""


def require_local_user() -> None:
    if caller_credentials_installed():
        try:
            caller_credentials()
        except CallerNotAuthenticatedError as error:
            raise HTTPException(
                status_code=401,
                detail="Ouvre Bosqui via le gateway local pour t'authentifier.",
            ) from error
    elif not mistral_credential_configured():
        raise HTTPException(
            status_code=503,
            detail="Ajoute MISTRAL_API_KEY dans bosqui/.env avant d'utiliser Bosqui.",
        )


dependencies: tuple[params.Depends, ...] = (Depends(require_local_user),)
