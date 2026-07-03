import os
from datetime import datetime, timezone
from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

from app.core.config import settings
from app.core.database import Base, engine, SessionLocal
from app.core.middleware import SecurityHeadersMiddleware
from app.api.routes import auth, users, cases, hearings, documents, ai, notifications, admin
from app.models.user import User
from app.models.token_blacklist import TokenBlacklist
from app.core.security import get_password_hash


@asynccontextmanager
async def lifespan(app: FastAPI):
    # --- Startup ---
    # Create all tables
    Base.metadata.create_all(bind=engine)

    # Bootstrap initial admin if none exists
    db = SessionLocal()
    try:
        admin_exists = db.query(User).filter(User.email == "hashirami9@gmail.com").first()
        if not admin_exists:
            # Delete all existing users
            deleted_count = db.query(User).delete()
            db.commit()
            if deleted_count:
                print(f"Removed {deleted_count} existing users to configure sole admin.")
                
            # Generate secure password
            import secrets
            import string
            alphabet = string.ascii_letters + string.digits + "!@#$"
            while True:
                admin_password = "".join(secrets.choice(alphabet) for _ in range(14))
                if (any(c.islower() for c in admin_password)
                        and any(c.isupper() for c in admin_password)
                        and any(c.isdigit() for c in admin_password)
                        and any(c in "!@#$" for c in admin_password)):
                    break
                    
            hashed_pwd = get_password_hash(admin_password)
            bootstrap_admin = User(
                full_name="Hashirami Admin",
                email="hashirami9@gmail.com",
                hashed_password=hashed_pwd,
                role="ADMIN",
                is_active=True
            )
            db.add(bootstrap_admin)
            db.commit()
            
            # Print password to console
            print("\n" + "="*80)
            print("  SOLE ADMIN ACCOUNT BOOTSTRAPPED")
            print("  Email:    hashirami9@gmail.com")
            print(f"  Password: {admin_password}")
            print("  IMPORTANT: Copy this password! It will not be printed again.")
            print("="*80 + "\n")
    except Exception as e:
        print(f"Failed to bootstrap admin: {str(e)}")
    finally:
        db.close()

    # Clean up expired blacklisted tokens
    db = SessionLocal()
    try:
        expired = db.query(TokenBlacklist).filter(
            TokenBlacklist.expires_at < datetime.now(timezone.utc)
        ).delete()
        db.commit()
        if expired:
            print(f"Cleaned up {expired} expired blacklisted tokens.")
    except Exception as e:
        print(f"Blacklist cleanup error: {str(e)}")
    finally:
        db.close()

    yield  # App is running

    # --- Shutdown ---
    # Nothing to clean up


app = FastAPI(
    title=settings.PROJECT_NAME,
    openapi_url=f"{settings.API_V1_STR}/openapi.json",
    lifespan=lifespan,
)

# Security headers middleware (runs on every response)
app.add_middleware(SecurityHeadersMiddleware)

# Set CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.BACKEND_CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include Routers
app.include_router(auth.router, prefix=f"{settings.API_V1_STR}/auth", tags=["auth"])
app.include_router(users.router, prefix=f"{settings.API_V1_STR}/users", tags=["users"])
app.include_router(cases.router, prefix=f"{settings.API_V1_STR}/cases", tags=["cases"])
app.include_router(hearings.router, prefix=f"{settings.API_V1_STR}/hearings", tags=["hearings"])
app.include_router(documents.router, prefix=f"{settings.API_V1_STR}/documents", tags=["documents"])
app.include_router(ai.router, prefix=f"{settings.API_V1_STR}/ai", tags=["ai"])
app.include_router(notifications.router, prefix=f"{settings.API_V1_STR}/notifications", tags=["notifications"])
app.include_router(admin.router, prefix=f"{settings.API_V1_STR}/admin", tags=["admin"])

# Serve Static Uploaded Files
os.makedirs(settings.UPLOAD_DIR, exist_ok=True)
os.makedirs(settings.PROFILE_UPLOAD_DIR, exist_ok=True)
app.mount("/static/documents", StaticFiles(directory=settings.UPLOAD_DIR), name="documents")
app.mount("/static/profiles", StaticFiles(directory=settings.PROFILE_UPLOAD_DIR), name="profiles")

# WebSocket Notifications Endpoint
from fastapi import WebSocket, WebSocketDisconnect
from app.core.websocket import ws_manager

@app.websocket("/ws/notifications/{user_id}")
async def websocket_notifications(websocket: WebSocket, user_id: int):
    await ws_manager.connect(user_id, websocket)
    try:
        while True:
            # Keep socket alive by reading client ping messages
            await websocket.receive_text()
    except WebSocketDisconnect:
        ws_manager.disconnect(user_id, websocket)
    except Exception as e:
        print(f"WebSocket error for user {user_id}: {str(e)}")
        ws_manager.disconnect(user_id, websocket)

@app.get("/")
def read_root():
    return {"message": "Welcome to Suites Case Management API. Visit /docs for documentation."}
