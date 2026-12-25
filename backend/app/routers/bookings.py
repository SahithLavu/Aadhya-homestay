
from datetime import date
from decimal import Decimal

from fastapi import (
    APIRouter,
    Depends,
    HTTPException,
    status
)

from fastapi.security import (
    HTTPBearer,
    HTTPAuthorizationCredentials
)

from pydantic import BaseModel, Field

from sqlalchemy.orm import Session

from app.db.database import get_db
from app.models.booking import Booking
from app.models.room import Room
from app.routers.auth import get_active_login_session


router = APIRouter(
    prefix="/bookings",
    tags=["Bookings"]
)

security = HTTPBearer()


# ==========================================
# BOOKING REQUEST SCHEMA
# ==========================================

class BookingCreate(BaseModel):
    room_id: int = Field(gt=0)
    check_in: date
    check_out: date
    guests: int = Field(gt=0)


# ==========================================
# CREATE BOOKING
# ==========================================

@router.post(
    "/",
    status_code=status.HTTP_201_CREATED
)
def create_booking(
    request: BookingCreate,
    credentials: HTTPAuthorizationCredentials = Depends(security),
    db: Session = Depends(get_db)
):

    # Verify logged-in user and active session
    user, login_session = get_active_login_session(
        credentials.credentials,
        db
    )

    # Validate dates
    if request.check_in < date.today():
        raise HTTPException(
            status_code=400,
            detail="Check-in date cannot be in the past"
        )

    if request.check_out <= request.check_in:
        raise HTTPException(
            status_code=400,
            detail="Check-out must be after check-in"
        )

    # Find room
    room = db.query(Room).filter(
        Room.id == request.room_id
    ).first()

    if not room:
        raise HTTPException(
            status_code=404,
            detail="Room not found"
        )

    if not room.is_available:
        raise HTTPException(
            status_code=400,
            detail="This room is currently unavailable"
        )

    if request.guests > room.capacity:
        raise HTTPException(
            status_code=400,
            detail=f"This room allows a maximum of {room.capacity} guests"
        )

    # Check how many bookings overlap these dates
    overlapping_bookings = db.query(Booking).filter(
        Booking.room_id == room.id,
        Booking.check_in < request.check_out,
        Booking.check_out > request.check_in,
        Booking.status != "cancelled"
    ).count()

    if overlapping_bookings >= room.total_rooms:
        raise HTTPException(
            status_code=409,
            detail="No rooms available for these dates"
        )

    # Calculate total price
    number_of_nights = (
        request.check_out - request.check_in
    ).days

    total_amount = (
        Decimal(str(room.price_per_night))
        * number_of_nights
    )

    # Create booking
    new_booking = Booking(
        user_id=user.id,
        room_id=room.id,
        check_in=request.check_in,
        check_out=request.check_out,
        guests=request.guests,
        total_amount=total_amount,
        status="pending"
    )

    try:
        db.add(new_booking)
        db.commit()
        db.refresh(new_booking)

    except Exception as error:
        db.rollback()
        print("BOOKING DATABASE ERROR:", repr(error))

        raise HTTPException(
            status_code=500,
            detail="Could not save booking"
        )

    return {
        "status": "success",
        "message": "Booking created successfully",
        "booking": {
            "id": new_booking.id,
            "user_id": new_booking.user_id,
            "room_id": new_booking.room_id,
            "room_type": room.room_type,
            "check_in": new_booking.check_in,
            "check_out": new_booking.check_out,
            "guests": new_booking.guests,
            "number_of_nights": number_of_nights,
            "total_amount": float(new_booking.total_amount),
            "status": new_booking.status,
            "created_at": new_booking.created_at
        }
    }


# ==========================================
# GET LOGGED-IN USER BOOKINGS
# ==========================================

@router.get("/my-bookings")
def get_my_bookings(
    credentials: HTTPAuthorizationCredentials = Depends(security),
    db: Session = Depends(get_db)
):

    user, login_session = get_active_login_session(
        credentials.credentials,
        db
    )

    bookings = db.query(Booking).filter(
        Booking.user_id == user.id
    ).order_by(
        Booking.created_at.desc()
    ).all()

    result = []

    for booking in bookings:

        room = db.query(Room).filter(
            Room.id == booking.room_id
        ).first()

        result.append({
            "id": booking.id,
            "user_id": booking.user_id,
            "room_id": booking.room_id,
            "room_type": room.room_type if room else "Unknown room",
            "check_in": booking.check_in,
            "check_out": booking.check_out,
            "guests": booking.guests,
            "total_amount": float(booking.total_amount),
            "status": booking.status,
            "created_at": booking.created_at
        })

    return {
        "status": "success",
        "total": len(result),
        "bookings": result
    }
