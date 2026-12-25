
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

from app.routers import auth, email_auth, rooms, bookings


@asynccontextmanager
async def lifespan(app: FastAPI):

    Base.metadata.create_all(bind=engine)

    print("Aditya Resort database tables ready!")

    yield


app = FastAPI(
    title="Aditya Resort API",
    description="Resort and Hostel Booking Platform",
    version="1.0.0",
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
        "https://aditya-resort.vercel.app"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ==========================================
# REGISTER ROUTERS
# ==========================================

app.include_router(auth.router)
app.include_router(email_auth.router)
app.include_router(rooms.router)
app.include_router(bookings.router)


# ==========================================
# HOME
# ==========================================

@app.get("/")
def home():

    return {
        "message": "Welcome to Aditya Resort API!"
    }


# ==========================================
# TEST DATABASE
# ==========================================

@app.get("/test-db")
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
