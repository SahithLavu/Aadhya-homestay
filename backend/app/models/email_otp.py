
from sqlalchemy import Column, Integer, String, DateTime
from datetime import datetime

from app.db.database import Base


class EmailOtp(Base):
    __tablename__ = "email_otps"

    id = Column(Integer, primary_key=True, index=True)

    email = Column(String(150), nullable=False, index=True)

    otp_hash = Column(String(255), nullable=False)

    expires_at = Column(DateTime, nullable=False)

    created_at = Column(DateTime, default=datetime.utcnow)
