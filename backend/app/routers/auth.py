
import os
import uuid
import ipaddress
import requests
import jwt

from pathlib import Path
from datetime import datetime, timedelta, timezone

from dotenv import load_dotenv
from pwdlib import PasswordHash

from fastapi import (
    APIRouter,
    Depends,
    HTTPException,
    status,
    Request
)

from fastapi.security import (
    HTTPBearer,
    HTTPAuthorizationCredentials
)

from sqlalchemy.orm import Session
from sqlalchemy.exc import IntegrityError

from app.schemas.user import (
    UserCreate,
    UserLogin,
    UserResponse
)

from app.models.login_session import LoginSession
from app.models.user import User
from app.db.database import get_db


# ==========================================
# ENVIRONMENT CONFIGURATION
# ==========================================

BASE_DIR = Path(__file__).resolve().parents[2]

load_dotenv(BASE_DIR / ".env", override=True)

JWT_SECRET = os.getenv("JWT_SECRET", "").strip()

JWT_ALGORITHM = os.getenv(
    "JWT_ALGORITHM", "HS256"
).strip().upper()

ACCESS_TOKEN_EXPIRE_MINUTES = int(
    os.getenv("ACCESS_TOKEN_EXPIRE_MINUTES", "60")
)

# Enable ONLY for local development.
# Never trust this client-supplied header in production.
ENABLE_CLIENT_IP_HEADER = (
    os.getenv("ENABLE_CLIENT_IP_HEADER", "false").lower()
    == "true"
)

if not JWT_SECRET:
    raise RuntimeError("JWT_SECRET missing in backend/.env")

if ACCESS_TOKEN_EXPIRE_MINUTES <= 0:
    raise RuntimeError("Invalid token expiration")


# ==========================================
# FASTAPI CONFIGURATION
# ==========================================

router = APIRouter(
    prefix="/auth",
    tags=["Authentication"]
)

password_hash = PasswordHash.recommended()

security = HTTPBearer()


# ==========================================
# GET CLIENT IP
# ==========================================

def get_client_ip(request: Request):

    # Development-only public IP header from React
    if ENABLE_CLIENT_IP_HEADER:

        public_ip = request.headers.get(
            "X-Client-Public-IP"
        )

        if public_ip:

            try:
                parsed_ip = ipaddress.ip_address(
                    public_ip.strip()
                )

                if parsed_ip.is_global:
                    return str(parsed_ip)

            except ValueError:
                print("Invalid client IP header")

    # Normal direct connection IP
    if request.client:

        return request.client.host

    return None


# ==========================================
# GET LOCATION FROM PUBLIC IP
# ==========================================

def get_ip_location(ip_address: str):

    if not ip_address:
        return None

    try:

        ip = ipaddress.ip_address(ip_address)

        if not ip.is_global:
            return None

        # Provider 1: ipwho.is
        try:

            response = requests.get(
                f"https://ipwho.is/{ip}",
                timeout=8
            )

            if response.ok:

                data = response.json()

                if data.get("success"):

                    latitude = data.get("latitude")
                    longitude = data.get("longitude")

                    if latitude is not None and longitude is not None:

                        parts = [
                            data.get("city"),
                            data.get("region"),
                            data.get("country")
                        ]

                        location = ", ".join(
                            str(value)
                            for value in parts
                            if value
                        )

                        return {
                            "latitude": float(latitude),
                            "longitude": float(longitude),
                            "location": location or "Unknown location"
                        }

        except requests.RequestException as error:

            print("ipwho.is error:", error)

        # Provider 2: ipapi.co fallback
        try:

            response = requests.get(
                f"https://ipapi.co/{ip}/json/",
                timeout=8
            )

            if response.ok:

                data = response.json()

                if not data.get("error"):

                    latitude = data.get("latitude")
                    longitude = data.get("longitude")

                    if latitude is not None and longitude is not None:

                        parts = [
                            data.get("city"),
                            data.get("region"),
                            data.get("country_name")
                        ]

                        location = ", ".join(
                            str(value)
                            for value in parts
                            if value
                        )

                        return {
                            "latitude": float(latitude),
                            "longitude": float(longitude),
                            "location": location or "Unknown location"
                        }

        except requests.RequestException as error:

            print("ipapi.co error:", error)

        return None

    except (ValueError, TypeError) as error:

        print("IP geolocation error:", error)

        return None


# ==========================================
# DEVICE DETECTION
# ==========================================

def get_device(user_agent: str):

    ua = user_agent.lower()

    if any(value in ua for value in [
        "iphone",
        "android",
        "mobile",
        "ipad"
    ]):
        return "Mobile / Tablet"

    if "windows" in ua:
        return "Windows PC"

    if "macintosh" in ua or "mac os" in ua:
        return "Mac"

    if "linux" in ua:
        return "Linux"

    return "Unknown"


# ==========================================
# BROWSER DETECTION
# ==========================================

def get_browser(user_agent: str):

    ua = user_agent.lower()

    if "edg/" in ua:
        return "Microsoft Edge"

    if "firefox/" in ua:
        return "Mozilla Firefox"

    if "chrome/" in ua and "edg/" not in ua:
        return "Google Chrome"

    if "safari/" in ua and "chrome/" not in ua:
        return "Safari"

    return "Unknown"


# ==========================================
# CREATE JWT TOKEN
# ==========================================

def create_access_token(
    user_id: int,
    session_token_id: str,
    expires_at: datetime
):

    payload = {
        "sub": str(user_id),
        "jti": session_token_id,
        "exp": expires_at
    }

    return jwt.encode(
        payload,
        JWT_SECRET,
        algorithm=JWT_ALGORITHM
    )


# ==========================================
# VERIFY JWT TOKEN
# ==========================================

def verify_access_token(token: str):

    try:

        payload = jwt.decode(
            token,
            JWT_SECRET,
            algorithms=[JWT_ALGORITHM],
            options={
                "require": ["exp", "sub", "jti"]
            }
        )

        user_id = int(payload["sub"])
        session_id = payload["jti"]

        if not isinstance(session_id, str) or not session_id:
            raise ValueError("Invalid session ID")

        return user_id, session_id

    except jwt.ExpiredSignatureError:

        raise HTTPException(
            status_code=401,
            detail="Access token expired. Please log in again."
        )

    except jwt.InvalidTokenError:

        raise HTTPException(
            status_code=401,
            detail="Invalid access token."
        )

    except (TypeError, ValueError, KeyError):

        raise HTTPException(
            status_code=401,
            detail="Invalid token payload."
        )


# ==========================================
# GET ACTIVE LOGIN SESSION
# ==========================================

def get_active_login_session(
    token: str,
    db: Session
):

    user_id, session_id = verify_access_token(token)

    user = db.query(User).filter(
        User.id == user_id
    ).first()

    if not user or not user.is_active:

        raise HTTPException(
            status_code=401,
            detail="User not found or account inactive"
        )

    login_session = db.query(LoginSession).filter(
        LoginSession.user_id == user_id,
        LoginSession.session_token_id == session_id
    ).first()

    if not login_session:

        raise HTTPException(
            status_code=401,
            detail="Login session not found"
        )

    now = datetime.now(timezone.utc)

    expires_at = login_session.expires_at

    if expires_at.tzinfo is None:
        expires_at = expires_at.replace(
            tzinfo=timezone.utc
        )

    if login_session.status != "active":

        raise HTTPException(
            status_code=401,
            detail="Login session is inactive"
        )

    if expires_at <= now:

        login_session.status = "expired"
        db.commit()

        raise HTTPException(
            status_code=401,
            detail="Login session expired"
        )

    return user, login_session


# ==========================================
# REGISTER USER
# ==========================================

@router.post(
    "/register",
    response_model=UserResponse,
    status_code=status.HTTP_201_CREATED
)
def register_user(
    request: UserCreate,
    db: Session = Depends(get_db)
):

    email = str(request.email).strip().lower()

    existing_user = db.query(User).filter(
        User.email == email
    ).first()

    if existing_user:

        raise HTTPException(
            status_code=409,
            detail="Email already registered"
        )

    new_user = User(
        full_name=request.full_name,
        email=email,
        hashed_password=password_hash.hash(request.password),
        email_verified=False,
        is_active=True
    )

    try:

        db.add(new_user)
        db.commit()
        db.refresh(new_user)

        return new_user

    except IntegrityError:

        db.rollback()

        raise HTTPException(
            status_code=409,
            detail="Email already registered"
        )


# ==========================================
# LOGIN USER
# ==========================================

@router.post("/login")
def login_user(
    request: UserLogin,
    http_request: Request,
    db: Session = Depends(get_db)
):

    email = str(request.email).strip().lower()

    user = db.query(User).filter(
        User.email == email
    ).first()

    if not user or not password_hash.verify(
        request.password,
        user.hashed_password
    ):

        raise HTTPException(
            status_code=401,
            detail="Invalid email or password"
        )

    if not user.email_verified:

        raise HTTPException(
            status_code=403,
            detail="Please verify your email before logging in"
        )

    if not user.is_active:

        raise HTTPException(
            status_code=403,
            detail="Your account is inactive"
        )

    return issue_login_session(user, http_request, db)


def issue_login_session(user, http_request, db):
    # Create independent session
    session_id = str(uuid.uuid4())

    login_time = datetime.now(timezone.utc)

    expires_at = login_time + timedelta(
        minutes=ACCESS_TOKEN_EXPIRE_MINUTES
    )

    access_token = create_access_token(
        user.id,
        session_id,
        expires_at
    )

    # Get visitor IP
    ip_address = get_client_ip(http_request)

    user_agent = http_request.headers.get(
        "user-agent",
        "Unknown"
    )

    # Find approximate location
    ip_location = get_ip_location(ip_address)

    location = (
        ip_location["location"]
        if ip_location
        else "Location unavailable"
    )

    latitude = (
        ip_location["latitude"]
        if ip_location
        else None
    )

    longitude = (
        ip_location["longitude"]
        if ip_location
        else None
    )

    # Create database session
    new_session = LoginSession(
        user_id=user.id,
        session_token_id=session_id,
        ip_address=ip_address,
        latitude=latitude,
        longitude=longitude,
        location=location,
        device=get_device(user_agent),
        browser=get_browser(user_agent),
        login_at=login_time,
        last_seen_at=login_time,
        expires_at=expires_at,
        status="active"
    )

    try:

        db.add(new_session)
        db.commit()
        db.refresh(new_session)

    except Exception as error:

        db.rollback()

        print("Session creation error:", error)

        raise HTTPException(
            status_code=500,
            detail="Could not create login session"
        )

    return {
        "status": "success",
        "message": "Login successful",
        "access_token": access_token,
        "token_type": "bearer",
        "session_id": session_id,
        "expires_at": expires_at.isoformat(),
        "ip_address": new_session.ip_address,
        "location": new_session.location,
        "latitude": new_session.latitude,
        "longitude": new_session.longitude,
        "user": {
            "id": user.id,
            "full_name": user.full_name,
            "email": user.email,
            "email_verified": user.email_verified
        }
    }


# ==========================================
# GET CURRENT USER
# ==========================================

@router.get(
    "/me",
    response_model=UserResponse
)
def get_current_user(
    credentials: HTTPAuthorizationCredentials = Depends(security),
    db: Session = Depends(get_db)
):

    user, login_session = get_active_login_session(
        credentials.credentials,
        db
    )

    login_session.last_seen_at = datetime.now(timezone.utc)

    db.commit()

    return user


# ==========================================
# GET CURRENT LOGIN SESSION
# ==========================================

@router.get("/session/current")
def get_current_login_session(
    credentials: HTTPAuthorizationCredentials = Depends(security),
    db: Session = Depends(get_db)
):

    user, login_session = get_active_login_session(
        credentials.credentials,
        db
    )

    return {
        "status": "success",
        "user_id": user.id,
        "session_id": login_session.session_token_id,
        "ip_address": login_session.ip_address,
        "location": login_session.location,
        "latitude": login_session.latitude,
        "longitude": login_session.longitude,
        "device": login_session.device,
        "browser": login_session.browser,
        "login_at": login_session.login_at,
        "last_seen_at": login_session.last_seen_at,
        "expires_at": login_session.expires_at,
        "session_status": login_session.status
    }


# ==========================================
# TEST AUTHENTICATION API
# ==========================================

@router.get("/test")
def test_auth():

    return {
        "message": "Aditya Resort Authentication API is working!"
    }


import secrets
from google.auth.transport.requests import Request as GoogleRequest
from google.auth.exceptions import GoogleAuthError, TransportError
from google.oauth2 import id_token
from pydantic import BaseModel, Field
from sqlalchemy import Column, ForeignKey, Integer, String
from app.db.database import Base


class GoogleIdentity(Base):
    __tablename__ = "google_identities"
    subject = Column(String(255), primary_key=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"),
                     unique=True, nullable=False)


class GoogleLogin(BaseModel):
    credential: str = Field(min_length=1, max_length=16384)


@router.post("/google")
def google_login(request: GoogleLogin, http_request: Request, db: Session = Depends(get_db)):
    client = os.getenv("GOOGLE_CLIENT_ID", "").strip()
    if not client:
        raise HTTPException(503, "Google sign-in is not configured.")
    try:
        claims = id_token.verify_oauth2_token(
            request.credential, GoogleRequest(), audience=client
        )
    except TransportError:
        raise HTTPException(503, "Google verification unavailable. Please retry.") from None
    except (ValueError, GoogleAuthError, TypeError, KeyError):
        raise HTTPException(401, "Invalid or expired Google sign-in.") from None

    subject = claims.get("sub")
    email = str(claims.get("email") or "").strip().lower()
    if (not isinstance(subject, str) or not 0 < len(subject) <= 255
            or claims.get("email_verified") is not True or len(email) > 150
            or not (email.endswith("@gmail.com") or claims.get("hd"))):
        raise HTTPException(403, "Use a verified Gmail or Workspace account, or sign in with email.")

    # Match returning guests by Google's stable account ID.
    link = db.get(GoogleIdentity, subject)
    if link:
        user = db.get(User, link.user_id)
        if not user or user.email != email:
            raise HTTPException(403, "Email changed. Please use password sign-in.")
    else:
        user = db.query(User).filter_by(email=email).first()
        if user and (not email.endswith("@gmail.com") or not user.email_verified
                     or not user.is_active or db.query(GoogleIdentity).filter_by(user_id=user.id).first()):
            raise HTTPException(403, "Please use your existing email sign-in.")
        try:
            if not user:
                name = str(claims.get("name") or "").strip() or email.split("@")[0]
                user = User(full_name=name[:100], email=email, email_verified=True,
                            is_active=True, hashed_password=password_hash.hash(secrets.token_urlsafe(32)))
                db.add(user)
                db.flush()
            db.add(GoogleIdentity(subject=subject, user_id=user.id))
            db.flush()
        except IntegrityError:
            db.rollback()
            raise HTTPException(409, "Account changed. Please sign in again.") from None

    if not user.is_active or not user.email_verified:
        raise HTTPException(403, "Account unavailable.")
    return issue_login_session(user, http_request, db)

