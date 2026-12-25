
import uuid

from sqlalchemy import (
    Column,
    Integer,
    String,
    Float,
    DateTime,
    ForeignKey,
    func
)

from app.db.database import Base


class LoginSession(Base):

    __tablename__ = "login_sessions"

    # Unique session ID
    id = Column(Integer, primary_key=True, index=True)

    # User who owns this session
    user_id = Column(
        Integer,
        ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False,
        index=True
    )

    # Unique identifier for this session (never store the raw JWT)
    session_token_id = Column(
        String(36),
        unique=True,
        nullable=False,
        default=lambda: str(uuid.uuid4()),
        index=True
    )

    # Network information
    ip_address = Column(String(45), nullable=True)

    # Browser GPS coordinates (only with user permission)
    latitude = Column(Float, nullable=True)
    longitude = Column(Float, nullable=True)

    # Approximate or reverse-geocoded location
    location = Column(String(255), nullable=True)

    # Device and browser information
    device = Column(String(150), nullable=True)
    browser = Column(String(150), nullable=True)

    # Session timestamps
    login_at = Column(
        DateTime(timezone=True),
        nullable=False,
        server_default=func.now()
    )

    logout_at = Column(DateTime(timezone=True), nullable=True)

    last_seen_at = Column(
        DateTime(timezone=True),
        nullable=False,
        server_default=func.now()
    )

    expires_at = Column(
        DateTime(timezone=True),
        nullable=False
    )

    # active, ended, expired
    status = Column(
        String(20),
        nullable=False,
        default="active",
        index=True
    )
