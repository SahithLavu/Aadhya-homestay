"""Operator CLI only. No public endpoint for changing stay status."""
from argparse import ArgumentParser
from zoneinfo import ZoneInfo
from app.routers.aadhya import Booking, now, property_id
from app.db.database import SessionLocal

def transition(b,action):
    at=now()
    if b.payment_status!="paid": raise ValueError("Requires verified payment")
    if action=="check-in" and b.status=="confirmed":
        if not b.check_in<=at.astimezone(ZoneInfo("Asia/Kolkata")).date()<b.check_out:
            raise ValueError("Outside booked dates")
        b.status="checked_in"
        b.checked_in_at=at
    elif action=="check-out" and b.status=="checked_in":
        b.status="completed"
        b.checked_out_at=at
    else: raise ValueError("Invalid status transition")

if __name__=="__main__":
    args=ArgumentParser()
    args.add_argument("action",choices=["check-in","check-out"])
    args.add_argument("id",type=int)
    a=args.parse_args()
    with SessionLocal() as db:
        b=db.query(Booking).filter_by(id=a.id).with_for_update().one()
        if b.room.resort_id!=property_id(): raise ValueError("Wrong property")
        transition(b,a.action)
        print(b.id,b.status)
        db.commit()
