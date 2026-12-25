from sqlalchemy import (
    Column, Integer, String, Date,
    DateTime, ForeignKey, Numeric
)
from sqlalchemy.sql import func
from sqlalchemy.orm import relationship

from app.db.database import Base


class Booking(Base):
    __tablename__ = "bookings"

    id = Column(Integer, primary_key=True, index=True)

    user_id = Column(
        Integer,
        ForeignKey("users.id"),
        nullable=False
    )

    room_id = Column(
        Integer,
        ForeignKey("rooms.id"),
        nullable=False
    )

    check_in = Column(Date, nullable=False)

    check_out = Column(Date, nullable=False)

    guests = Column(Integer, nullable=False)

    total_amount = Column(Numeric(10, 2), nullable=False)

    status = Column(String(30), default="pending")

    created_at = Column(DateTime(timezone=True), server_default=func.now())

    user = relationship("User", back_populates="bookings")

    room = relationship("Room", back_populates="bookings")
