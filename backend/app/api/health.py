
from fastapi import APIRouter

router = APIRouter()


@router.get("/health")
async def health_check():
    """Confirm that the backend is running."""
    return {
        "status": "ok",
        "service": "meshtastic-blockly-backend"
    }
