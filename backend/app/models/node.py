
from pydantic import BaseModel, Field


class NodeInfo(BaseModel):
    """Identity information for the local Meshtastic node."""

    node_id: str | None = None
    long_name: str | None = None
    short_name: str | None = None
    hardware: str | None = None


class NodeMetrics(BaseModel):
    """Available metrics reported by the local node."""

    battery_level: int | None = Field(
        default=None,
        description="Reported battery level. May include special values such as 101."
    )
    voltage: float | None = None
    channel_utilization: float | None = None
    air_utilization_tx: float | None = None
    uptime_seconds: int | None = None


class ApiError(BaseModel):
    """Structured error information."""

    code: str
    message: str


class LocalNodeResponse(BaseModel):
    """Connection state and available information for the local node."""

    connected: bool
    node: NodeInfo | None = None
    metrics: NodeMetrics | None = None
    error: ApiError | None = None
