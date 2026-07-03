from sqlalchemy import Column, Integer, String, DateTime
from sqlalchemy.sql import func
from app.core.database import Base


class TokenBlacklist(Base):
    """
    Stores invalidated JWT token IDs (jti).
    
    When a user logs out, both access and refresh tokens are recorded here.
    The `get_current_user` dependency checks this table before granting access.
    Expired entries are periodically cleaned up by the startup task.
    """
    __tablename__ = "token_blacklist"

    id = Column(Integer, primary_key=True, index=True)
    jti = Column(String, unique=True, index=True, nullable=False)
    token_type = Column(String, nullable=False)  # "access" or "refresh"
    user_id = Column(Integer, nullable=True)
    expires_at = Column(DateTime(timezone=True), nullable=False)
    blacklisted_at = Column(DateTime(timezone=True), server_default=func.now())
