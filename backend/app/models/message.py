from pydantic import BaseModel


class ReceivedMessage(BaseModel):
    """Application-level representation of a received text message."""

    text: str
    sender_id: str | None = None
    sender: str | None = None
    channel: int | None = None
    snr: float | None = None
    rssi: int | None = None
    hop_limit: int | None = None
    packet_id: int | None = None
