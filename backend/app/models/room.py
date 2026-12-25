from sqlalchemy import (
    Column, Integer, String, Text,
    Boolean, ForeignKey, Numeric
)
from sqlalchemy.orm import relationship
from app.db.database import Base


class Room(Base):
    __tablename__ = "rooms"

    id = Column(Integer, primary_key=True, index=True)

    resort_id = Column(
        Integer,
        ForeignKey("resorts.id"),
        nullable=False
    )

    room_type = Column(String(100), nullable=False)

    description = Column(Text, nullable=True)

    price_per_night = Column(Numeric(10, 2), nullable=False)

    capacity = Column(Integer, nullable=False)

    total_rooms = Column(Integer, nullable=False, default=1)

    is_available = Column(Boolean, default=True)

    resort = relationship("Resort", back_populates="rooms")

    bookings = relationship("Booking", back_populates="room")
