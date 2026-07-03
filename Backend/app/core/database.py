from sqlalchemy import create_engine
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker
from app.core.config import settings

# Check if using SQLite (local dev fallback) vs PostgreSQL (Supabase production)
if settings.DATABASE_URL.startswith("sqlite"):
    engine = create_engine(
        settings.DATABASE_URL, connect_args={"check_same_thread": False}
    )
else:
    # PostgreSQL / Supabase — use connection pooling best practices
    engine = create_engine(
        settings.DATABASE_URL,
        pool_pre_ping=True,       # Verify connections before use (handles Supabase idle disconnects)
        pool_size=5,              # Keep 5 connections in the pool
        max_overflow=10,          # Allow up to 10 additional connections under load
        pool_recycle=300,         # Recycle connections every 5 min (Supabase has idle timeouts)
    )

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
