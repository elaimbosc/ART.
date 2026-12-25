from asyncer import asyncify
from fastapi import FastAPI

from api.database import engine

order = -100


async def shutdown(app: FastAPI) -> None:
    await asyncify(engine.dispose)()
