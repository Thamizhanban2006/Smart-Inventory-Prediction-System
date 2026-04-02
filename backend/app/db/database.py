import logging
import os
from contextlib import asynccontextmanager
from typing import AsyncIterator

from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException
from motor.motor_asyncio import AsyncIOMotorClient, AsyncIOMotorDatabase

load_dotenv()

logger = logging.getLogger(__name__)

MONGO_URI = os.getenv("MONGO_URI", "")
DB_NAME = os.getenv("DB_NAME", "inventory_db")

mongo_client: AsyncIOMotorClient | None = None
database: AsyncIOMotorDatabase | None = None


def get_database() -> AsyncIOMotorDatabase:
    if database is None:
        raise HTTPException(status_code=503, detail="Database not connected")
    return database


@asynccontextmanager
async def lifespan(app: FastAPI) -> AsyncIterator[None]:
    global mongo_client, database

    try:
        if not MONGO_URI:
            raise RuntimeError("MONGO_URI is not set")
        mongo_client = AsyncIOMotorClient(MONGO_URI)
        await mongo_client.admin.command("ping")
        database = mongo_client[DB_NAME]
        logger.info("Connected to MongoDB")
    except Exception as exc:
        logger.exception("MongoDB connection failed: %s", exc)
        mongo_client = None
        database = None

    try:
        yield
    finally:
        if mongo_client is not None:
            mongo_client.close()
            logger.info("MongoDB connection closed")
