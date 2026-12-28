from fastapi import BackgroundTasks
from app.services.booking_email import send_confirmation
import os
import requests
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.db.database import get_db
from app.models.booking import Booking
from app.routers.auth import security, get_active_login_session
from app.routers.aadhya import Reservation, reserve, mine, expired, now, property_id

router = APIRouter(prefix="/bookings",tags=["Bookings"])

@router.post("/",status_code=201)
@router.post("",status_code=201,include_in_schema=False)
def create_booking(request:Reservation, credentials=Depends(security), db:Session=Depends(get_db)):
    return {"status":"success","message":"Awaiting payment","booking":reserve(request,credentials,db)}

@router.get("/my-bookings")
def get_my_bookings(credentials=Depends(security), db:Session=Depends(get_db)):
    rows=mine(credentials,db)
    return {"status":"success","total":len(rows),"bookings":rows}

def owned(bid,credentials,db):
    user,_=get_active_login_session(credentials.credentials,db)
    b=db.query(Booking).filter_by(id=bid,user_id=user.id).with_for_update().first()
    if not b or b.room.resort_id!=property_id():
        raise HTTPException(404,"Booking not found")
    return b

def keys():
    key=os.getenv("RAZORPAY_KEY_ID","")
    secret=os.getenv("RAZORPAY_KEY_SECRET","")
    if not key.startswith("rzp_test_") or not secret:
        raise HTTPException(503,"Configure Razorpay test credentials first.")
    return key,secret

def gateway(path,payload=None):
    try:
        response=requests.request("GET" if payload is None else "POST",
            "https://api.razorpay.com/v1/"+path,auth=keys(),json=payload,timeout=10,allow_redirects=False)
        response.raise_for_status()
        return response.json()
    except (requests.RequestException, ValueError):
        raise HTTPException(502,"Payment service unavailable. Check status before retrying.")

@router.post("/{bid}/order")
def order(bid:int,credentials=Depends(security),db:Session=Depends(get_db)):
    b=owned(bid,credentials,db)
    if b.status!="pending" or expired(b) or b.payment_status!="pending" or not b.expires_at:
        raise HTTPException(409,"This booking cannot accept payment.")
    amount=int(b.total_amount*100)
    if not b.order_id:
        data=gateway("orders",dict(amount=amount,currency="INR",receipt=f"stay-{b.id}"))
        if not data.get("id") or data.get("amount")!=amount or data.get("currency")!="INR":
            raise HTTPException(502,"Invalid order response")
        b.order_id=data["id"]
    result=dict(key=keys()[0],order_id=b.order_id,amount=amount,currency="INR")
    db.commit()
    return result

def capture(b,p):
    if (not b.order_id or p.get("order_id")!=b.order_id or not p.get("id")
        or p.get("status")!="captured" or p.get("currency")!="INR"
        or p.get("amount")!=int(b.total_amount*100) or p.get("amount_refunded",0)):
        raise HTTPException(409,"No matching captured payment.")
    if b.payment_id:
        if b.payment_id!=p["id"]:
            raise HTTPException(409,"Payment conflict. Contact staff.")
        return
    b.payment_id=p["id"]
    b.payment_method=p.get("method")
    b.paid_at=now()
    if b.status!="pending" or expired(b) or not b.expires_at:
        b.payment_status="review"
        if expired(b): b.status="expired"
        return
    b.payment_status="paid"
    b.status="confirmed"
    b.confirmed_at=b.paid_at

@router.post("/{bid}/sync")
def sync(tasks: BackgroundTasks, bid:int,credentials=Depends(security),db:Session=Depends(get_db)):
    b=owned(bid,credentials,db)
    if not b.order_id:
        raise HTTPException(409,"No payment order.")
    was_unpaid = not b.payment_id
    if not b.payment_id:
        items=gateway("orders/"+b.order_id+"/payments").get("items",[])
        for p in items:
            if p.get("status")=="captured":
                capture(b,p)
                break
    result={"payment_status":b.payment_status,"status":"expired" if expired(b) else b.status}
    notify_id = b.id if was_unpaid and b.payment_id and b.status == "confirmed" and b.payment_status == "paid" else None
    db.commit()
    if notify_id is not None:
        tasks.add_task(send_confirmation, notify_id)
    return result

import json,hmac
from fastapi import Request
from starlette.concurrency import run_in_threadpool

def apply_event(tasks, payment,db):
    if not payment.get("order_id"):
        return
    b=db.query(Booking).filter_by(order_id=payment["order_id"]).with_for_update().first()
    if b:
        was_unpaid = not b.payment_id
        capture(b,payment)
        notify_id = b.id if was_unpaid and b.payment_id and b.status == "confirmed" and b.payment_status == "paid" else None
        db.commit()
        if notify_id is not None:
            tasks.add_task(send_confirmation, notify_id)

@router.post("/webhook")
async def webhook(tasks: BackgroundTasks, request:Request,db:Session=Depends(get_db)):
    keys()
    secret=os.getenv("RAZORPAY_WEBHOOK_SECRET","")
    raw=await request.body()
    signature=request.headers.get("X-Razorpay-Signature","")
    if not secret or not hmac.compare_digest(hmac.digest(secret.encode(),raw,"sha256").hex(),signature):
        raise HTTPException(401,"Invalid webhook signature")
    event=json.loads(raw)
    if event.get("event")=="payment.captured":
        await run_in_threadpool(apply_event, tasks,event["payload"]["payment"]["entity"],db)
    return {"ok":True}
