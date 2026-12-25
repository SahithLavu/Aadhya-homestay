
import os
import hmac
import hashlib
import secrets
import traceback

from pathlib import Path
from datetime import datetime, timedelta

from dotenv import load_dotenv
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.db.database import get_db
from app.models.email_otp import EmailOtp
from app.models.user import User

from app.schemas.email_otp import (
    SendEmailOTPRequest,
    VerifyEmailOTPRequest
)

from app.services.email_service import send_email_otp


# ==========================================
# ENVIRONMENT CONFIGURATION
# ==========================================

BASE_DIR = Path(__file__).resolve().parents[2]

load_dotenv(BASE_DIR / ".env", override=True)

OTP_SECRET = os.getenv("OTP_SECRET")

router = APIRouter(
    prefix="/auth/email",
    tags=["Aditya Resort - Email Authentication"]
)


# ==========================================
# EMAIL NORMALIZATION
# ==========================================

def normalize_email(email: str) -> str:
    return email.strip().lower()


# ==========================================
# SECURE OTP HASHING
# ==========================================

def hash_otp(otp: str) -> str:

    if not OTP_SECRET:
        raise HTTPException(
            status_code=500,
            detail="OTP_SECRET is missing in backend .env"
        )

    return hmac.new(
        OTP_SECRET.encode("utf-8"),
        otp.encode("utf-8"),
        hashlib.sha256
    ).hexdigest()


# ==========================================
# INTERNAL OTP SENDING FUNCTION
# ==========================================

def create_and_send_otp(email: str, db: Session):

    email = normalize_email(email)

    if not OTP_SECRET:
        raise HTTPException(
            status_code=500,
            detail="OTP_SECRET is missing in backend .env"
        )

    if not os.getenv("GMAIL_ADDRESS") or not os.getenv("GMAIL_APP_PASSWORD"):
        raise HTTPException(
            status_code=500,
            detail="Gmail configuration is missing in backend .env"
        )

    user = db.query(User).filter(
        User.email == email
    ).first()

    if not user:
        raise HTTPException(
            status_code=404,
            detail="User not found. Please register first."
        )

    if user.email_verified:
        raise HTTPException(
            status_code=400,
            detail="Email is already verified. Please login."
        )

    # Generate six-digit OTP
    otp = str(secrets.randbelow(900000) + 100000)

    otp_hash = hash_otp(otp)

    expires_at = datetime.utcnow() + timedelta(minutes=5)

    try:

        # Delete previous OTP for this email
        db.query(EmailOtp).filter(
            EmailOtp.email == email
        ).delete(synchronize_session=False)

        # Store hashed OTP
        new_otp = EmailOtp(
            email=email,
            otp_hash=otp_hash,
            expires_at=expires_at
        )

        db.add(new_otp)
        db.commit()

        print(
            "Aditya Resort: OTP saved successfully.",
            flush=True
        )

        # Send OTP through Gmail
        try:

            send_email_otp(email, otp)

        except Exception:

            # Remove this OTP if email delivery fails
            db.query(EmailOtp).filter(
                EmailOtp.email == email,
                EmailOtp.otp_hash == otp_hash
            ).delete(synchronize_session=False)

            db.commit()

            raise HTTPException(
                status_code=502,
                detail="Email OTP delivery failed. Please try again."
            )

        print(
            "Aditya Resort: Verification email sent successfully.",
            flush=True
        )

        return {
            "status": "success",
            "message": "Email OTP sent successfully.",
            "email": email,
            "expires_in": 300
        }

    except HTTPException:
        raise

    except Exception as error:

        db.rollback()

        print(
            "OTP SENDING ERROR:",
            str(error),
            flush=True
        )

        traceback.print_exc()

        raise HTTPException(
            status_code=500,
            detail="Something went wrong while sending the email OTP."
        )


# ==========================================
# SEND EMAIL OTP
# ==========================================

@router.post("/send-otp")
def send_email_otp_endpoint(
    request: SendEmailOTPRequest,
    db: Session = Depends(get_db)
):

    return create_and_send_otp(
        str(request.email),
        db
    )


# ==========================================
# RESEND EMAIL OTP
# ==========================================

@router.post("/resend-otp")
def resend_email_otp(
    request: SendEmailOTPRequest,
    db: Session = Depends(get_db)
):

    return create_and_send_otp(
        str(request.email),
        db
    )


# ==========================================
# VERIFY EMAIL OTP
# ==========================================

@router.post("/verify-otp")
def verify_email_otp(
    request: VerifyEmailOTPRequest,
    db: Session = Depends(get_db)
):

    email = normalize_email(str(request.email))

    # Find registered user
    user = db.query(User).filter(
        User.email == email
    ).first()

    if not user:
        raise HTTPException(
            status_code=404,
            detail="User not found. Please register first."
        )

    if user.email_verified:
        return {
            "status": "success",
            "message": "Email is already verified.",
            "email": email,
            "email_verified": True
        }

    # Validate OTP format
    if not str(request.otp).isdigit() or len(str(request.otp)) != 6:
        raise HTTPException(
            status_code=400,
            detail="OTP must contain exactly six digits."
        )

    # Find stored OTP
    stored_otp = db.query(EmailOtp).filter(
        EmailOtp.email == email
    ).order_by(
        EmailOtp.created_at.desc()
    ).first()

    if not stored_otp:
        raise HTTPException(
            status_code=404,
            detail="OTP not found. Please request a new OTP."
        )

    # Check expiration
    if datetime.utcnow() > stored_otp.expires_at:

        try:
            db.delete(stored_otp)
            db.commit()

        except Exception:
            db.rollback()

            raise HTTPException(
                status_code=500,
                detail="Could not remove expired OTP."
            )

        raise HTTPException(
            status_code=400,
            detail="OTP expired. Please request a new OTP."
        )

    # Compare OTP hashes
    submitted_hash = hash_otp(str(request.otp))

    if not hmac.compare_digest(
        stored_otp.otp_hash,
        submitted_hash
    ):
        raise HTTPException(
            status_code=400,
            detail="Invalid OTP. Please try again."
        )

    # Verify email and delete OTP
    try:

        user.email_verified = True

        db.delete(stored_otp)

        db.commit()

        return {
            "status": "success",
            "message": "Aditya Resort email verification successful!",
            "email": email,
            "email_verified": True
        }

    except Exception as error:

        db.rollback()

        print(
            "EMAIL VERIFICATION ERROR:",
            str(error),
            flush=True
        )

        traceback.print_exc()

        raise HTTPException(
            status_code=500,
            detail="Could not update email verification status."
        )


# ==========================================
# EMAIL AUTHENTICATION HEALTH CHECK
# ==========================================

@router.get("/test")
def test_email_auth():

    return {
        "status": "success",
        "application": "Aditya Resort",
        "module": "Email Authentication",
        "message": "Aditya Resort Email Authentication is working!",
        "configuration": {
            "otp_secret_configured": bool(OTP_SECRET),
            "gmail_configured": bool(
                os.getenv("GMAIL_ADDRESS")
                and os.getenv("GMAIL_APP_PASSWORD")
            )
        },
        "features": [
            "Six-digit email OTP",
            "Secure OTP hashing",
            "Gmail delivery",
            "Five-minute OTP expiration",
            "Email verification",
            "OTP resend"
        ]
    }
