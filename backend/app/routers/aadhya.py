"""One booking row reserves one room. All reservation writers must lock the room first."""
import os
from datetime import date, datetime
from decimal import Decimal
from zoneinfo import ZoneInfo
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field
from sqlalchemy import text
from sqlalchemy.orm import Session
from app.db.database import get_db
from app.routers.auth import security, get_active_login_session

router = APIRouter(prefix="/stay", tags=["Aadhya Homestay"])

class Stay(BaseModel):
    check_in: date
    check_out: date
    guests: int = Field(ge=1)

class Reservation(Stay):
    room_id: int = Field(gt=0)
    quoted_total: Decimal | None = Field(default=None, gt=0)

def property_id():
    value = os.getenv("AADHYA_RESORT_ID", "1")
    if not value.isdigit() or int(value) < 1:
        raise HTTPException(503, "Configure AADHYA_RESORT_ID for this property.")
    return int(value)

def validate(stay):
    if stay.check_in < datetime.now(ZoneInfo("Asia/Kolkata")).date():
        raise HTTPException(422, "Select a check-in date from today onwards.")
    if stay.check_out <= stay.check_in:
        raise HTTPException(422, "Check-out must be after check-in.")

def remaining(room, stays, stay):
    # Check peak simultaneous demand, not the count of all overlapping rows.
    changes = {}
    for start, end in stays:
        start, end = date.fromisoformat(str(start)), date.fromisoformat(str(end))
        first = max(start, stay.check_in)
        last = min(end, stay.check_out)
        if first >= last:
            continue
        changes[first] = changes.get(first, 0) + 1
        changes[last] = changes.get(last, 0) - 1
    used = peak = 0
    for day in sorted(changes):
        used += changes[day]
        peak = max(used, peak)
    return max(0, room["total_rooms"] - peak)

def find_rooms(db, stay, room_id=None):
    validate(stay)
    params = dict(resort=property_id(), guests=stay.guests, start=stay.check_in, end=stay.check_out)
    query = """SELECT r.id,r.room_type,r.description,r.capacity,r.price_per_night,r.total_rooms
        FROM rooms r JOIN resorts s ON s.id=r.resort_id
        WHERE s.id=:resort AND s.is_active AND r.is_available AND r.capacity>=:guests
        AND r.total_rooms>0 AND r.price_per_night>0"""
    if room_id is not None:
        params["room"] = room_id
        query += " AND r.id=:room FOR UPDATE OF r"
    else:
        query += " ORDER BY r.price_per_night,r.id"
    rooms = db.execute(text(query), params).mappings().all()
    result = []
    nights = (stay.check_out - stay.check_in).days
    for row in rooms:
        stays = db.execute(text("""SELECT check_in,check_out FROM bookings
            WHERE room_id=:room AND check_in < :end AND check_out > :start
            AND NOT (status = 'pending' AND expires_at IS NOT NULL AND expires_at <= CURRENT_TIMESTAMP) AND lower(coalesce(status::text,'')) NOT IN ('cancelled','canceled','rejected','expired')"""),
            dict(params, room=row["id"])).all()
        left = remaining(row, stays, stay)
        if left:
            result.append(dict(row, remaining=left, nights=nights,
                               total=str(row["price_per_night"] * nights)))
    return result

@router.get("/availability")
def availability(stay: Stay = Depends(), db: Session = Depends(get_db)):
    return find_rooms(db, stay)

from datetime import timezone, timedelta
from app.models.booking import Booking
from app.models.room import Room

def now():
    return datetime.now(timezone.utc)

def expired(b):
    return b.status == "pending" and b.expires_at is not None and b.expires_at <= now()

def summary(b):
    return dict(id=b.id, user_id=b.user_id, room_id=b.room_id, room_type=b.room.room_type,
                check_in=b.check_in, check_out=b.check_out, guests=b.guests,
                number_of_nights=(b.check_out-b.check_in).days,total_amount=float(b.total_amount),
                status="expired" if expired(b) else b.status, payment_status=b.payment_status,
                paid_at=b.paid_at, confirmed_at=b.confirmed_at, expires_at=b.expires_at,
                checked_in_at=b.checked_in_at, checked_out_at=b.checked_out_at, created_at=b.created_at)

@router.post("/reserve", status_code=201)
def reserve(stay: Reservation, credentials=Depends(security), db: Session = Depends(get_db)):
    user, _ = get_active_login_session(credentials.credentials, db)
    choices = find_rooms(db, stay, stay.room_id)
    if not choices:
        raise HTTPException(409,"No availability for this stay.")
    total = Decimal(choices[0]["total"])
    if stay.quoted_total is not None and stay.quoted_total != total:
        raise HTTPException(409,"Rate changed. Please search again.")
    prior = db.query(Booking).filter_by(user_id=user.id,room_id=stay.room_id,
        check_in=stay.check_in,check_out=stay.check_out).all()
    if any(b.status in ("pending","confirmed","checked_in") and not expired(b) for b in prior):
        raise HTTPException(409,"Check My Bookings for your existing reservation.")
    b = Booking(room_id=stay.room_id,user_id=user.id,check_in=stay.check_in,
                check_out=stay.check_out,guests=stay.guests,total_amount=total,
                status="pending",payment_status="pending",expires_at=now()+timedelta(minutes=15))
    db.add(b)
    db.flush()
    result = summary(b)
    db.commit()
    return result

@router.get("/mine")
def mine(credentials=Depends(security), db: Session = Depends(get_db)):
    user, _ = get_active_login_session(credentials.credentials, db)
    rows=db.query(Booking).join(Room,Room.id==Booking.room_id).filter(
        Booking.user_id==user.id, Room.resort_id==property_id()).order_by(Booking.id.desc()).all()
    return [summary(b) for b in rows]
