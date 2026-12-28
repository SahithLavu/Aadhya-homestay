"""Import before Base.metadata.create_all in the FastAPI app."""
import hashlib
import hmac
import json
import logging
import os
import secrets
import time
import urllib.request

from fastapi import APIRouter, BackgroundTasks, Depends, HTTPException
from pydantic import BaseModel, EmailStr, SecretStr
from sqlalchemy import Column, ForeignKey, Integer, String
from sqlalchemy.orm import Session

from app.db.database import Base, SessionLocal, get_db
from app.models.login_session import LoginSession
from app.models.user import User
from app.routers.auth import password_hash

router = APIRouter(prefix="/auth", tags=["Password recovery"])
log = logging.getLogger(__name__)


class ResetCode(Base):
    __tablename__ = "password_reset_codes"
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), primary_key=True)
    digest = Column(String(64), nullable=False)
    issued = Column(Integer, nullable=False)
    attempts = Column(Integer, nullable=False)
    window = Column(Integer, nullable=False)
    sends = Column(Integer, nullable=False)


class Address(BaseModel):
    email: EmailStr


class Reset(Address):
    otp: SecretStr
    new_password: SecretStr


def digest(user, code):
    data = f"password-reset:{user.id}:{user.email}:{user.hashed_password}:{code}"
    return hmac.new(os.environ["OTP_SECRET"].encode(), data.encode(), hashlib.sha256).hexdigest()


def deliver(address, code):
    payload = {
        "sender": {"name": "Aadhya Homestay", "email": os.environ["BREVO_FROM_EMAIL"]},
        "to": [{"email": address}],
        "subject": "Reset your Aadhya Homestay password",
        "textContent": f"Your password reset code is {code}. It expires in 5 minutes. "
                       "Never share this code. If you did not request it, ignore this email."
    }
    request = urllib.request.Request(
        "https://api.brevo.com/v3/smtp/email",
        data=json.dumps(payload).encode(),
        headers={"api-key": os.environ["BREVO_API_KEY"], "Content-Type": "application/json"})
    with urllib.request.urlopen(request, timeout=15) as response:
        response.read()


def eligible(db, email):
    return db.query(User).filter(User.email == email, User.is_active.is_(True),
                                 User.email_verified.is_(True)).with_for_update().first()


def issue(email):
    try:
        with SessionLocal() as db:
            user = eligible(db, email)
            if not user:
                return
            now = int(time.time())
            row = db.get(ResetCode, user.id)
            if not row:
                row = ResetCode(user_id=user.id, window=now, sends=0)
                db.add(row)
            else:
                if now - row.issued < 60 or (row.attempts >= 5 and now - row.issued < 300):
                    return
                if now - row.window >= 3600:
                    row.window, row.sends = now, 0
                if row.sends >= 5:
                    return
            code = str(100000 + secrets.randbelow(900000))
            uid, token = user.id, digest(user, code)
            row.digest, row.issued, row.attempts = token, now, 0
            row.sends += 1
            db.commit()
            try:
                deliver(email, code)
            except Exception:
                db.query(ResetCode).filter_by(user_id=uid, digest=token).update({"digest": ""})
                db.commit()
                log.error("Brevo reset delivery failed")
    except Exception:
        log.error("Reset request could not be processed")


@router.post("/forgot-password", status_code=202)
def forgot_password(body: Address, tasks: BackgroundTasks):
    if not all(os.getenv(k) for k in ("BREVO_API_KEY", "BREVO_FROM_EMAIL", "OTP_SECRET")):
        raise HTTPException(503, "Password recovery is unavailable.")
    tasks.add_task(issue, str(body.email).strip().lower())
    return {"message": "If the account is eligible, a reset code will be emailed."}


@router.post("/reset-password")
def reset_password(body: Reset, db: Session = Depends(get_db)):
    password = body.new_password.get_secret_value()
    if not 12 <= len(password) <= 128 or not password.strip():
        raise HTTPException(400, "Use a password of 12 to 128 characters.")
    bad = HTTPException(400, "Invalid or expired code. Request a new code after five minutes.")
    code = body.otp.get_secret_value()
    user = eligible(db, str(body.email).strip().lower())
    row = db.get(ResetCode, user.id) if user else None
    if not row or not row.digest or row.attempts >= 5 or time.time() >= row.issued + 300:
        raise bad
    if len(code) != 6 or not hmac.compare_digest(row.digest, digest(user, code)):
        row.attempts += 1
        db.commit()
        raise bad
    user.hashed_password = password_hash.hash(password)
    row.digest = ""
    db.query(LoginSession).filter_by(user_id=user.id, status="active").update({"status": "expired"})
    db.commit()
    return {"status": "success", "message": "Password updated. Please log in."}
