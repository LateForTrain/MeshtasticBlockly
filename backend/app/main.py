
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api import health

app = FastAPI(
    title="MeshtasticBlockly API",
    description="Local backend for the MeshtasticBlockly application.",
    version="0.1.0",
)

# Allow the local Blockly frontend to communicate with this backend.
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:8080",
        "http://127.0.0.1:8080",
    ],
    allow_credentials=False,
    allow_methods=["GET"],
    allow_headers=["*"],
)

# Register API routes.
app.include_router(health.router)


@app.get("/")
async def root():
    return {
        "application": "MeshtasticBlockly",
        "message": "Backend is running."
    }
