from fastapi import APIRouter

from app.models.node import LocalNodeResponse
from app.services.node_service import node_service

router = APIRouter()


@router.get("/node/local", response_model=LocalNodeResponse)
async def get_local_node():
    """Return information about the connected local Meshtastic node."""

    return await node_service.get_local_node()