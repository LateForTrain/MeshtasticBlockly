import logging

from app.adapters.meshtastic_adapter import MeshtasticAdapter
from app.models.node import (
    ApiError,
    LocalNodeResponse,
)


class NodeService:
    """Provides application-level operations for the local node."""

    def __init__(self, adapter: MeshtasticAdapter):
        self.adapter = adapter

    async def start(self):
        """Start the Meshtastic connection and reconnection loop."""

        await self.adapter.start()

    async def stop(self):
        """Stop the reconnection loop and close the connection."""

        await self.adapter.stop()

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
        """Send text message on connected unit"""

        try:
            await self.adapter.send_message(message)
        except Exception:
            logging.exception("Failed to send message.")
            raise

node_service = NodeService(MeshtasticAdapter(port="COM3"))