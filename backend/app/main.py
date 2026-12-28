from app.routers import password_reset
from contextlib import asynccontextmanager

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware

from app.db.database import engine, Base, test_connection

from app.models import (
    User,
    Resort,
    Room,
    Booking,
    Otp,
    EmailOtp,
    LoginSession
)

from app.routers import (
    auth,
    email_auth,
    rooms,
    bookings,
    aadhya
)


# ==========================================
# APPLICATION STARTUP AND SHUTDOWN
# ==========================================

@asynccontextmanager
async def lifespan(app: FastAPI):

    Base.metadata.create_all(bind=engine)

    print("Aadhya Homestay database tables ready!")
    print("Aadhya Homestay backend started successfully!")

    yield

    engine.dispose()

    print("Aadhya Homestay backend stopped.")


# ==========================================
# FASTAPI APPLICATION
# ==========================================

app = FastAPI(
    title="Aadhya Homestay API",
    description=(
        "Aadhya Homestay - Hampi, Karnataka. "
        "Room availability, reservations, authentication, "
        "payments and guest management."
    ),
    version="2.0.0",
    lifespan=lifespan
)


# ==========================================
# CORS CONFIGURATION
# ==========================================

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "https://aadhya-homestay.vercel.app"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ==========================================
# REGISTER ROUTERS
# ==========================================

# User authentication
app.include_router(auth.router)
app.include_router(password_reset.router)

# Email OTP verification
app.include_router(email_auth.router)

# Room management
app.include_router(rooms.router)

# Bookings and payments
app.include_router(bookings.router)

# Aadhya Homestay availability
app.include_router(aadhya.router)


# ==========================================
# HOME
# ==========================================

@app.get("/", tags=["Home"])
def home():

    return {
        "status": "success",
        "message": "Welcome to Aadhya Homestay!",
        "location": "Hampi, Karnataka",
        "version": "2.0.0"
    }


# ==========================================
# HEALTH CHECK
# ==========================================

@app.get("/health", tags=["Health"])
def health_check():

    return {
        "status": "healthy",
        "service": "Aadhya Homestay API"
    }


# ==========================================
# DATABASE CONNECTION TEST
# ==========================================

@app.get("/test-db", tags=["Health"])
def test_database():

    try:

        test_connection()

        return {
            "status": "success",
            "message": "PostgreSQL connected successfully!"
        }

    except Exception as error:

        print("DATABASE ERROR:", repr(error))

        raise HTTPException(
            status_code=500,
            detail="Database connection failed"
        )
