import asyncio

from fastapi import APIRouter, WebSocket, WebSocketDisconnect
from fastapi.encoders import jsonable_encoder

from app.services.node_service import node_service

router = APIRouter()


@router.websocket("/ws/messages")
async def receive_messages(websocket: WebSocket):
    """Stream received Meshtastic text messages to the frontend."""

    queue = await node_service.subscribe_messages()

    try:
        await websocket.accept()
        while True:
            message = await queue.get()
            await websocket.send_json({
                "type": "message.received",
                "message": jsonable_encoder(message),
            })
    except WebSocketDisconnect:
        pass
    except asyncio.CancelledError:
        raise
    finally:
        await node_service.unsubscribe_messages(queue)
