import asyncio
import logging
import time

from app.adapters.meshtastic_adapter import MeshtasticAdapter
from app.models.message import ReceivedMessage
from app.models.node import (
    ApiError,
    LocalNodeField,
    LocalNodeFieldResponse,
    LocalNodeResponse,
)


class MessageRateLimitError(Exception):
    """Raised when outgoing messages are sent too frequently."""


class NodeService:
    """Provides application-level operations for the local node."""

    def __init__(self, adapter: MeshtasticAdapter):
        self.adapter = adapter
        self._message_loop = None
        self._message_subscribers = set()
        self._message_send_lock = asyncio.Lock()
        self._last_message_sent_at: float | None = None

    async def start(self):
        """Start the Meshtastic connection and reconnection loop."""

        self._message_loop = asyncio.get_running_loop()
        self.adapter.set_message_callback(self.publish_received_message)
        await self.adapter.start()

    async def stop(self):
        """Stop the reconnection loop and close the connection."""

        await self.adapter.stop()
        self._message_subscribers.clear()
        self._message_loop = None

    async def subscribe_messages(self) -> asyncio.Queue:
        """Subscribe a WebSocket client to received text messages."""

        queue = asyncio.Queue(maxsize=100)
        self._message_subscribers.add(queue)
        return queue

    async def unsubscribe_messages(self, queue: asyncio.Queue):
        """Remove a WebSocket client's message subscription."""

        self._message_subscribers.discard(queue)

    def publish_received_message(self, message: ReceivedMessage):
        """Publish a received message from the Meshtastic callback thread."""

        loop = self._message_loop
        if loop is None or not loop.is_running():
            logging.warning("Received a Meshtastic message while the backend is stopping.")
            return

        loop.call_soon_threadsafe(self._broadcast_received_message, message)

    def _broadcast_received_message(self, message: ReceivedMessage):
        for queue in tuple(self._message_subscribers):
            if queue.full():
                queue.get_nowait()
                logging.warning("Dropping the oldest message for a slow WebSocket client.")
            queue.put_nowait(message)

    async def get_local_node(self) -> LocalNodeResponse:
        """Return information about the local Meshtastic node."""

        try:
            result = await self.adapter.get_local_node()

        except Exception:
            logging.exception("Failed to communicate with Meshtastic device.")
            return LocalNodeResponse(
                connected=False,
                node=None,
                metrics=None,
                error=ApiError(
                    code="CONNECTION_FAILED",
                    message="Could not communicate with the Meshtastic device."
                )
            )

        if result is None:
            return LocalNodeResponse(
                connected=False,
                node=None,
                metrics=None,
                error=ApiError(
                    code="DEVICE_NOT_CONNECTED",
                    message="No Meshtastic device connection is available."
                )
            )

        node, metrics = result

        return LocalNodeResponse(
            connected=True,
            node=node,
            metrics=metrics,
            error=None
        )

    async def get_local_node_field(
        self,
        field_name: LocalNodeField,
    ) -> LocalNodeFieldResponse:
        """Return one value from the local Meshtastic node."""

        connected, value = await self.adapter.get_local_node_field(field_name)
        if not connected:
            return LocalNodeFieldResponse(
                connected=False,
                value=None,
                message="No device connected",
            )

        if field_name == "battery_level" and value == 101:
            return LocalNodeFieldResponse(
                connected=True,
                value=None,
                value_text="Plugged in",
            )

        return LocalNodeFieldResponse(connected=True, value=value)

    async def get_local_longname(self) -> str | None:
        """Return the local node longname."""

        try:
            return await self.adapter.get_local_longname()
        except Exception:
            logging.exception("Failed to retrieve local node longname.")
            return None

    async def get_local_shortname(self) -> str | None:
        """Return the local node shortname."""

        try:
            return await self.adapter.get_local_shortname()
        except Exception:
            logging.exception("Failed to retrieve local node shortname.")
            return None

    async def get_local_id(self) -> str | None:
        """Return the local node id information."""

        try:
            return await self.adapter.get_local_id()
        except Exception:
            logging.exception("Failed to retrieve local node id information.")
            return None

    async def send_message(self, message:str) -> None:
        """Send a text message, limiting transmissions to one per second."""

        async with self._message_send_lock:
            now = time.monotonic()
            if (
                self._last_message_sent_at is not None
                and now - self._last_message_sent_at < 1
            ):
                raise MessageRateLimitError(
                    "Please wait at least one second between messages."
                )
            self._last_message_sent_at = now

            try:
                await self.adapter.send_message(message)
            except Exception:
                logging.exception("Failed to send message.")
                raise

node_service = NodeService(MeshtasticAdapter(port="COM3"))