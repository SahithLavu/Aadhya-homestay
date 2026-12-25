
from pydantic import BaseModel, Field


class SendOTPRequest(BaseModel):
    phone: str = Field(
        min_length=10,
        max_length=15
    )


class VerifyOTPRequest(BaseModel):
    phone: str = Field(
        min_length=10,
        max_length=15
    )

    otp: str = Field(
        min_length=6,
        max_length=6,
        pattern=r"^[0-9]{6}$"
    )
