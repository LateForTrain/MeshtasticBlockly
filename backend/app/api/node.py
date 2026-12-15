from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field

from app.models.node import LocalNodeResponse
from app.services.node_service import MessageRateLimitError, node_service

router = APIRouter()

class SendMessageRequest(BaseModel):
    message: str = Field(min_length=1, max_length=200)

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
    if not request.message.strip():
        raise HTTPException(
            status_code=422,
            detail="Message must contain non-whitespace text.",
        )
    if len(request.message.encode("utf-8")) > 200:
        raise HTTPException(
            status_code=422,
            detail="Message must be no longer than 200 UTF-8 bytes.",
        )

    try:
        await node_service.send_message(request.message)
    except MessageRateLimitError as exc:
        raise HTTPException(status_code=429, detail=str(exc)) from exc
    except Exception as exc:
        raise HTTPException(
            status_code=503,
            detail="Could not send message through the Meshtastic device.",
        ) from exc

    return {"success": True, "message": "Message sent."}
