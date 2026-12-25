
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.db.database import get_db
from app.models.room import Room


router = APIRouter(
    prefix="/rooms",
    tags=["Rooms"]
)


@router.get("/")
def get_rooms(db: Session = Depends(get_db)):

    rooms = db.query(Room).filter(
        Room.is_available == True
    ).all()

    return {
        "status": "success",
        "total": len(rooms),
        "rooms": [
            {
                "id": room.id,
                "resort_id": room.resort_id,
                "room_type": room.room_type,
                "description": room.description,
                "price_per_night": float(room.price_per_night),
                "capacity": room.capacity,
                "total_rooms": room.total_rooms,
                "is_available": room.is_available
            }
            for room in rooms
        ]
    }


@router.get("/{room_id}")
def get_room(
    room_id: int,
    db: Session = Depends(get_db)
):

    room = db.query(Room).filter(
        Room.id == room_id
    ).first()

    if not room:
        raise HTTPException(
            status_code=404,
            detail="Room not found"
        )

    return {
        "id": room.id,
        "resort_id": room.resort_id,
        "room_type": room.room_type,
        "description": room.description,
        "price_per_night": float(room.price_per_night),
        "capacity": room.capacity,
        "total_rooms": room.total_rooms,
        "is_available": room.is_available
    }
