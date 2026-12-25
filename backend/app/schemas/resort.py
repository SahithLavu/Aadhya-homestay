from pydantic import BaseModel, ConfigDict


class ResortCreate(BaseModel):
    name: str
    location: str
    description: str
    price_per_night: float


class ResortResponse(BaseModel):
    id: int
    name: str
    location: str
    description: str
    price_per_night: float

    model_config = ConfigDict(from_attributes=True)
