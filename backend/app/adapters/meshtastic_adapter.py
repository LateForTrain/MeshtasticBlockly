
import asyncio
import logging
import threading

from meshtastic.serial_interface import SerialInterface
from pubsub import pub

from app.models.message import ReceivedMessage
from app.models.node import LocalNodeField, NodeInfo, NodeMetrics


class MeshtasticAdapter:
    """Maintains a persistent Meshtastic USB connection."""

    RETRY_INTERVAL = 5

    def __init__(self, port: str | None = None):
        self.port = port
        self.interface = None
        self._lock = threading.Lock()
        self._reconnect_task = None
        self._stopping = False
        self._message_callback = None
        self._receive_subscribed = False

    def set_message_callback(self, callback):
        """Set the callback used to publish received text messages."""

        self._message_callback = callback

    async def start(self):
        """Connect immediately and start automatic reconnection."""

        self._stopping = False
        if not self._receive_subscribed:
            pub.subscribe(self._on_receive, "meshtastic.receive")
            self._receive_subscribed = True

        await self._attempt_connection()

        self._reconnect_task = asyncio.create_task(
            self._connection_loop()
        )

    async def stop(self):
        """Stop reconnection and close the connection."""

        self._stopping = True
        if self._receive_subscribed:
            pub.unsubscribe(self._on_receive, "meshtastic.receive")
            self._receive_subscribed = False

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

    def _on_receive(self, packet, interface):
        """Translate Meshtastic text packets into application messages."""

        if not isinstance(packet, dict):
            logging.warning("Ignoring a received Meshtastic packet with an invalid shape.")
            return

        decoded = packet.get("decoded") or {}
        if not isinstance(decoded, dict):
            logging.warning("Ignoring a Meshtastic packet with invalid decoded data.")
            return

        portnum = decoded.get("portnum")
        raw_text = decoded.get("text")

        if raw_text is None:
            if portnum not in ("TEXT_MESSAGE_APP", 1, "1"):
                return
            raw_text = decoded.get("payload")

        if isinstance(raw_text, bytes):
            try:
                text = raw_text.decode("utf-8")
            except UnicodeDecodeError:
                logging.warning("Ignoring a received message that is not valid UTF-8.")
                return
        elif isinstance(raw_text, str):
            text = raw_text
        else:
            logging.warning("Ignoring a received text packet with an invalid payload.")
            return

        if self._message_callback is None:
            return

        sender = packet.get("from")
        channel = packet.get("channel")
        try:
            message = ReceivedMessage(
                text=text,
                sender_id=packet.get("fromId"),
                sender=str(sender) if sender is not None else None,
                channel=int(channel) if channel is not None else None,
                snr=packet.get("rxSnr"),
                rssi=packet.get("rxRssi"),
                hop_limit=packet.get("hopLimit"),
                packet_id=packet.get("id"),
            )
        except (TypeError, ValueError):
            logging.exception("Could not translate a received Meshtastic message.")
            return

        self._message_callback(message)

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

            detected_port = getattr(interface, "devPath", None) or self.port
            if detected_port is None:
                logging.info("Connected to Meshtastic device.")
            else:
                logging.info(
                    "Connected to Meshtastic device on %s.",
                    detected_port,
                )

        except Exception as exc:
            if self.port is None:
                logging.warning(
                    "Meshtastic serial device auto-detection failed: %s",
                    exc,
                )
            else:
                logging.warning(
                    "Meshtastic device unavailable on %s: %s",
                    self.port,
                    exc,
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

    async def get_local_node_field(
        self,
        field_name: LocalNodeField,
    ) -> tuple[bool, str | int | float | bool | None]:
        """Retrieve one local-node field using the existing connection."""

        return await asyncio.to_thread(self._read_local_node_field, field_name)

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

    def _read_local_node_field(
        self,
        field_name: LocalNodeField,
    ) -> tuple[bool, str | int | float | bool | None]:
        """Read one field from the current local node."""

        result = self._read_local_node()
        if result is None:
            return False, None

        node, metrics = result
        values = {
            "long_name": node.long_name,
            "short_name": node.short_name,
            "node_id": node.node_id,
            "hardware": node.hardware,
            "battery_level": metrics.battery_level,
            "voltage": metrics.voltage,
            "uptime_seconds": metrics.uptime_seconds,
            "is_powered": metrics.battery_level == 101,
        }
        return True, values[field_name]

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