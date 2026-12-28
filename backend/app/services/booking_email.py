"""Aadhya Homestay confirmation for the Razorpay test checkout."""
import logging
import os
from html import escape
from urllib.parse import quote
import requests
from app.db.database import SessionLocal
from app.models.booking import Booking

log = logging.getLogger("uvicorn.error")
address = "Aadhya Homestay Hampi, Gvt, Huligi - Gangavathi Rd, Shivapur, Hampi, Karnataka 583234"
maps = "https://www.google.com/maps/search/?api=1&query=" + quote(address)


def content(b):
    name = b.user.full_name.strip().split()[0] if b.user.full_name.strip() else "there"
    title = f"Hi {name}, see you in Hampi!"
    welcome = ("Thank you for choosing Aadhya Homestay. We can’t wait to welcome you. "
               "When the sun starts to set, take a seat on the veranda swing and watch the hills change colour.")
    notice = "Test booking confirmed · No money was charged. This email is for testing only."
    rows = [
        ("Booking", f"#{b.id}"),
        ("Room", b.room.room_type),
        ("Check-in", f"{b.check_in:%d %b %Y} · From 12 pm IST"),
        ("Check-out", f"{b.check_out:%d %b %Y} · By 10 am IST"),
        ("Nights", str((b.check_out - b.check_in).days)),
        ("Guests", str(b.guests)),
        ("Test payment", f"₹{b.total_amount:,.2f}"),
    ]
    details = "".join(f'<tr><td style="padding:9px 4px;color:#87462f">{k}</td>'
                      f'<td align="right" style="padding:9px 4px"><b>{escape(v)}</b></td></tr>'
                      for k,v in rows)
    html = f"""<!doctype html><html lang="en"><meta charset="utf-8">
    <body style="margin:0;background:#fff9f5;color:#40261f;font:16px/1.55 Arial,sans-serif">
    <div style="max-width:540px;margin:20px auto;background:white;border:1px solid #f6dfd1;border-radius:24px;overflow:hidden">
    <div style="padding:28px;background:#ffddbf;background-image:linear-gradient(120deg,#ffd166,#ffbb97,#ffdae7)">
    <b style="letter-spacing:2px;font-size:12px">AADHYA HOMESTAY · HAMPI</b>
    <h1 style="font:32px Georgia,serif;margin:18px 0 8px">{escape(title)}</h1>
    <b style="font-size:14px">{notice}</b></div>
    <div style="padding:24px"><p style="margin-top:0">{welcome}</p>
    <table width="100%" style="font-size:14px;background:#fff6f1;padding:10px;border-radius:16px">{details}</table>
    <p>{address}</p><a href="{escape(maps)}" style="display:inline-block;padding:12px 22px;border-radius:30px;background:#ffb478;color:#422116;text-decoration:none"><b>Get directions ↗</b></a>
    <p>Warm wishes,<br><b>Sri Harsha &amp; the Aadhya team</b></p></div></div></body></html>"""
    text = "\n".join([notice,title,welcome,"",*(f"{k}: {v}" for k,v in rows),address,maps,"Warm wishes, Sri Harsha & the Aadhya team"])
    return dict(subject=f"[TEST] Aadhya Homestay · Booking #{b.id} confirmed",
                to=[{"email":b.user.email}],htmlContent=html,textContent=text)


def send_confirmation(booking_id):
    # Runs after the payment transaction commits. Never retry a charge for a mail failure.
    try:
        with SessionLocal() as db:
            b = db.get(Booking, booking_id)
            if not b or b.status != "confirmed" or b.payment_status != "paid" or not b.payment_id:
                return
            if not b.user.email_verified:
                log.warning("Booking %s email skipped: unverified address",booking_id)
                return
            payload = content(b)
        payload["sender"] = {"name":"Aadhya Homestay","email":os.environ["BREVO_FROM_EMAIL"]}
        result = requests.post("https://api.brevo.com/v3/smtp/email",
            headers={"api-key":os.environ["BREVO_API_KEY"],"accept":"application/json"},
            json=payload,timeout=(4,12),allow_redirects=False)
        if result.status_code == 201 and result.json().get("messageId"):
            log.info("Booking %s email accepted by Brevo",booking_id)
        else:
            log.error("Booking %s email unconfirmed, Brevo HTTP %s",booking_id,result.status_code)
    except Exception as exc:
        log.error("Booking %s email unconfirmed (%s)",booking_id,type(exc).__name__)
