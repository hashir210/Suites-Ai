from datetime import datetime, timezone
from fastapi import APIRouter, Depends, HTTPException, Request, status
from fastapi.security import OAuth2PasswordRequestForm
from sqlalchemy.orm import Session
from pydantic import BaseModel

from app.core.database import get_db
from app.core.security import decode_token, create_access_token, create_refresh_token, is_token_blacklisted
from app.schemas.user import UserCreate, UserOut
from app.schemas.token import Token
from app.services.auth_service import auth_service
from app.repositories import user_repo, activity_repo
from app.api.dependencies.auth import get_current_user, reusable_oauth2
from app.models.user import User
from app.models.token_blacklist import TokenBlacklist


router = APIRouter()


# --- Request bodies ---

class LoginRequest(BaseModel):
    email: str
    password: str

class RefreshRequest(BaseModel):
    refresh_token: str

class LogoutRequest(BaseModel):
    refresh_token: str


# --- Endpoints ---

@router.post("/register", response_model=UserOut, status_code=status.HTTP_201_CREATED)
def register(user_in: UserCreate, db: Session = Depends(get_db)):
    return auth_service.register_user(db, user_in)

@router.post("/login", response_model=Token)
def login(body: LoginRequest, request: Request, db: Session = Depends(get_db)):
    client_ip = request.client.host if request.client else "unknown"
    return auth_service.authenticate_user(db, body.email, body.password, client_ip)

# OAuth2 Password flow endpoint for swagger UI
@router.post("/login-form", response_model=Token)
def login_form(request: Request, form_data: OAuth2PasswordRequestForm = Depends(), db: Session = Depends(get_db)):
    client_ip = request.client.host if request.client else "unknown"
    return auth_service.authenticate_user(db, form_data.username, form_data.password, client_ip)

@router.post("/refresh", response_model=Token)
def refresh(body: RefreshRequest, db: Session = Depends(get_db)):
    """
    Exchange a valid refresh token for a new access + refresh token pair.
    The old refresh token is blacklisted to prevent reuse (token rotation).
    """
    payload = decode_token(body.refresh_token)
    if not payload or payload.get("type") != "refresh":
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid refresh token",
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    # Check if refresh token has been blacklisted
    old_jti = payload.get("jti")
    if old_jti and is_token_blacklisted(db, old_jti):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Refresh token has been revoked",
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    user_id_str = payload.get("sub")
    if not user_id_str:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid refresh token claims"
        )
        
    user = user_repo.get(db, id=int(user_id_str))
    if not user or not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="User not found or inactive"
        )
    
    # Blacklist the old refresh token (rotation)
    if old_jti:
        exp_dt = datetime.fromtimestamp(payload["exp"], tz=timezone.utc)
        blacklisted = TokenBlacklist(
            jti=old_jti,
            token_type="refresh",
            user_id=user.id,
            expires_at=exp_dt,
        )
        db.add(blacklisted)
        db.commit()
        
    access_token = create_access_token(subject=user.id, role=user.role)
    new_refresh_token = create_refresh_token(subject=user.id, role=user.role)
    
    return Token(
        access_token=access_token,
        refresh_token=new_refresh_token,
        role=user.role
    )


@router.post("/logout", status_code=status.HTTP_200_OK)
def logout(
    body: LogoutRequest,
    db: Session = Depends(get_db),
    token: str = Depends(reusable_oauth2),
):
    """
    Logout: blacklist both the current access token and the provided refresh token.
    This ensures neither can be reused after logout.
    """
    # Blacklist the access token
    access_payload = decode_token(token)
    if access_payload and access_payload.get("jti"):
        existing = db.query(TokenBlacklist).filter(
            TokenBlacklist.jti == access_payload["jti"]
        ).first()
        if not existing:
            exp_dt = datetime.fromtimestamp(access_payload["exp"], tz=timezone.utc)
            db.add(TokenBlacklist(
                jti=access_payload["jti"],
                token_type="access",
                user_id=int(access_payload.get("sub", 0)),
                expires_at=exp_dt,
            ))

    # Blacklist the refresh token
    refresh_payload = decode_token(body.refresh_token)
    if refresh_payload and refresh_payload.get("jti"):
        existing = db.query(TokenBlacklist).filter(
            TokenBlacklist.jti == refresh_payload["jti"]
        ).first()
        if not existing:
            exp_dt = datetime.fromtimestamp(refresh_payload["exp"], tz=timezone.utc)
            db.add(TokenBlacklist(
                jti=refresh_payload["jti"],
                token_type="refresh",
                user_id=int(refresh_payload.get("sub", 0)),
                expires_at=exp_dt,
            ))

    db.commit()

    # Log logout
    if access_payload and access_payload.get("sub"):
        try:
            user_id = int(access_payload["sub"])
            user = user_repo.get(db, id=user_id)
            if user:
                log = activity_repo.model(
                    user_id=user.id,
                    action="USER_LOGOUT",
                    description=f"User {user.full_name} logged out."
                )
                activity_repo.create(db, obj_in=log)
        except (ValueError, TypeError):
            pass

    return {"message": "Successfully logged out"}
