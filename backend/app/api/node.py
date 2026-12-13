from pydantic import BaseModel
from fastapi import APIRouter

from app.models.node import LocalNodeResponse
from app.services.node_service import node_service

router = APIRouter()

class SendMessageRequest(BaseModel):
    message: str

@router.get("/node/local", response_model=LocalNodeResponse)
async def get_local_node():
    """Return information about the connected local Meshtastic node."""

    return await node_service.get_local_node()


@router.get("/node/local/longname")
async def get_local_longname():
    """Return the local node long name."""

    return await node_service.get_local_longname()


@router.get("/node/local/shortname")
async def get_local_shortname():
    """Return the local node short name."""

    return await node_service.get_local_shortname()


@router.get("/node/local/id")
async def get_local_id():
    """Return the local node user information."""

    return await node_service.get_local_id()

@router.post("/node/local/message")
async def send_message(request: SendMessageRequest):
    await node_service.send_message(request.message)
    return {"success": True, "message": "Message sent."}
