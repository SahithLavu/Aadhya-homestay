
from pydantic import BaseModel, Field


class PhoneVerificationRequest(BaseModel):
    id_token: str = Field(min_length=1)
