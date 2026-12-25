from asyncer import asyncify
from fastapi import FastAPI

from api.database import init_db


async def startup(app: FastAPI) -> None:
    await asyncify(init_db)()
