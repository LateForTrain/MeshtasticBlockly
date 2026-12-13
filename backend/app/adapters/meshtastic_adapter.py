
import asyncio
import logging
import threading

from meshtastic.serial_interface import SerialInterface

from app.models.node import NodeInfo, NodeMetrics


class MeshtasticAdapter:
    """Maintains a persistent Meshtastic USB connection."""

    RETRY_INTERVAL = 5

    def __init__(self, port: str = "COM3"):
        self.port = port
        self.interface = None
        self._lock = threading.Lock()
        self._reconnect_task = None
        self._stopping = False

    async def start(self):
        """Connect immediately and start automatic reconnection."""

        self._stopping = False

        await self._attempt_connection()

        self._reconnect_task = asyncio.create_task(
            self._connection_loop()
        )

    async def stop(self):
        """Stop reconnection and close the connection."""

        self._stopping = True

        if self._reconnect_task is not None:
            await self._reconnect_task
            self._reconnect_task = None

        await asyncio.to_thread(self._close_interface)

    async def _connection_loop(self):
        """Monitor the connection and retry when necessary."""

        while not self._stopping:

            with self._lock:
                connected = (
                    self.interface is not None
                    and self.interface.isConnected.is_set()
                )

            if not connected:
                await asyncio.to_thread(self._close_interface)
                await self._attempt_connection()

            await asyncio.sleep(self.RETRY_INTERVAL)

    async def _attempt_connection(self):
        """Attempt to establish a new serial connection."""

        if self._stopping:
            return

        try:
            interface = await asyncio.to_thread(
                SerialInterface,
                devPath=self.port
            )

            with self._lock:
                if self._stopping:
                    interface.close()
                    return

                self.interface = interface

            logging.info(
                "Connected to Meshtastic device on %s.",
                self.port
            )

        except Exception as exc:
            logging.warning(
                "Meshtastic device unavailable on %s: %s",
                self.port,
                exc
            )

    def _close_interface(self):
        """Close and release the current serial interface."""

        with self._lock:
            interface = self.interface
            self.interface = None

        if interface is not None:
            try:
                interface.close()
                logging.info("Meshtastic connection closed.")
            except Exception:
                logging.exception(
                    "Error closing Meshtastic connection."
                )

    async def get_local_node(self) -> tuple[NodeInfo, NodeMetrics] | None:
        """Retrieve node information using the existing connection."""

        return await asyncio.to_thread(self._read_local_node)

    async def get_local_longname(self) -> str | None:
        """Retrieve longname information using the existing connection."""

        return await asyncio.to_thread(self._read_local_longname)

    async def get_local_shortname(self) -> str | None:
        """Retrieve shortname information using the existing connection."""

        return await asyncio.to_thread(self._read_local_shortname)

    async def get_local_id(self) -> str | None:
        """Retrieve id information using the existing connection."""

        return await asyncio.to_thread(self._read_local_id)

    async def send_message(self, message: str) -> None:
        """Send a text message without creating a new connection."""
        await asyncio.to_thread(self._send_message, message)

    def _read_local_node(self) -> tuple[NodeInfo, NodeMetrics] | None:
        """Read node information without creating a new connection."""

        with self._lock:
            if self.interface is None:
                return None

            if not self.interface.isConnected.is_set():
                return None

            raw_node = self.interface.getMyNodeInfo()

            if raw_node is None:
                return None

            user = raw_node.get("user") or {}
            raw_metrics = raw_node.get("deviceMetrics") or {}

            node = NodeInfo(
                node_id=user.get("id"),
                long_name=user.get("longName"),
                short_name=user.get("shortName"),
                hardware=user.get("hwModel"),
            )

            metrics = NodeMetrics(
                battery_level=raw_metrics.get("batteryLevel"),
                voltage=raw_metrics.get("voltage"),
                channel_utilization=raw_metrics.get("channelUtilization"),
                air_utilization_tx=raw_metrics.get("airUtilTx"),
                uptime_seconds=raw_metrics.get("uptimeSeconds"),
            )

            return node, metrics

    def _read_local_longname(self) -> str:
        """Read node longname without creating a new connection."""

        node, _ = self._read_local_node()
        output = node.long_name
            
        return output

    def _read_local_shortname(self) -> str:
        """Read node shortname without creating a new connection."""

        node, _ = self._read_local_node()
        output = node.short_name
            
        return output

    def _read_local_id(self) -> str:
        """Read node id without creating a new connection."""

        node, _ = self._read_local_node()
        output = node.node_id
            
        return output

    def _send_message(self, message: str) -> None:
        """Send a text message using the existing connection."""

        with self._lock:
            if self.interface is None:
                raise RuntimeError("Meshtastic radio is not connected.")

            if not self.interface.isConnected.is_set():
                raise RuntimeError("Meshtastic radio is not connected.")

            self.interface.sendText(message)