
import logging
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api import health, messages, node
from app.services.node_service import node_service


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Manage the Meshtastic connection during application lifetime."""

    logging.info("Starting MeshtasticBlockly backend...")

    await node_service.start()

    yield

    logging.info("Stopping MeshtasticBlockly backend...")

    await node_service.stop()


app = FastAPI(
    title="MeshtasticBlockly API",
    description="Local backend for the MeshtasticBlockly application.",
    version="0.1.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:8080",
        "http://127.0.0.1:8080",
    ],
    allow_credentials=False,
    allow_methods=["GET", "POST"],
    allow_headers=["*"],
)

app.include_router(health.router)
app.include_router(messages.router)
app.include_router(node.router)


@app.get("/")
async def root():
    return {
        "application": "MeshtasticBlockly",
        "message": "Backend is running."
    }
