
from fastapi import APIRouter

from app.models.health import HealthResponse

router = APIRouter()


@router.get("/health", response_model=HealthResponse)
async def health_check():
    """Confirm that the backend is running."""

    return HealthResponse(
        status="ok",
        service="meshtastic-blockly-backend",
        version="0.1.0"
    )
