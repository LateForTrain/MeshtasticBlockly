
from pydantic import BaseModel, Field


class HealthResponse(BaseModel):
    status: str = Field(
        description="Backend health status."
    )
    service: str = Field(
        description="Application service identifier."
    )
    version: str = Field(
        description="Backend application version."
    )
