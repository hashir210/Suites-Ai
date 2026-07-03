from datetime import datetime, timezone
from sqlalchemy.orm import Session
from fastapi import HTTPException, status
from app.repositories import user_repo, activity_repo
from app.schemas.user import UserCreate
from app.schemas.token import Token
from app.models.user import User
from app.core.security import get_password_hash, verify_password, create_access_token, create_refresh_token
from app.core.rate_limiter import login_rate_limiter


class AuthService:

    def register_user(self, db: Session, user_in: UserCreate) -> User:
        # Check email availability
        existing_user = user_repo.get_by_email(db, user_in.email)
        if existing_user:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Email already registered."
            )
            
        # Role constraint: Max 2 active admins
        role_upper = user_in.role.upper()
        if role_upper == "ADMIN":
            active_admins = db.query(User).filter(User.role == "ADMIN", User.is_active == True).count()
            if active_admins >= 2:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail="Maximum of 2 active admin accounts allowed in the system."
                )
        
        # Create user
        hashed_password = get_password_hash(user_in.password)
        db_user = User(
            full_name=user_in.full_name,
            email=user_in.email,
            hashed_password=hashed_password,
            role=role_upper,
            is_active=True
        )
        
        created = user_repo.create(db, obj_in=db_user)
        
        # Log action
        log = activity_repo.model(
            user_id=created.id,
            action="USER_REGISTRATION",
            description=f"User {created.full_name} registered with role {created.role}."
        )
        activity_repo.create(db, obj_in=log)
        
        return created

    def authenticate_user(self, db: Session, email: str, password: str, client_ip: str = "unknown") -> Token:
        """
        Authenticate a user with rate limiting and account lockout protection.
        
        Rate limiting flow:
          1. Check if IP is rate-limited (20 req/min)
          2. Check if account is locked (5 failures → 15 min lock)
          3. Check DB-level lockout
          4. Verify credentials
          5. On failure: record attempt, return remaining tries
          6. On success: reset counters, return tokens
        """
        # --- IP rate limit ---
        ip_ok, ip_retry = login_rate_limiter.check_ip(client_ip)
        if not ip_ok:
            raise HTTPException(
                status_code=status.HTTP_429_TOO_MANY_REQUESTS,
                detail=f"Too many login attempts. Please try again in {ip_retry} seconds.",
                headers={"Retry-After": str(ip_retry)},
            )

        # --- In-memory account lockout ---
        acct_ok, acct_remaining = login_rate_limiter.check_account(email)
        if not acct_ok:
            minutes_left = max(1, (acct_remaining or 0) // 60)
            raise HTTPException(
                status_code=status.HTTP_429_TOO_MANY_REQUESTS,
                detail=f"Account temporarily locked due to too many failed attempts. Try again in {minutes_left} minute(s).",
                headers={"Retry-After": str(acct_remaining)},
            )

        # --- DB-level lockout check ---
        user = user_repo.get_by_email(db, email)
        if user and user.locked_until:
            if user.locked_until.replace(tzinfo=timezone.utc) > datetime.now(timezone.utc):
                remaining_secs = int((user.locked_until.replace(tzinfo=timezone.utc) - datetime.now(timezone.utc)).total_seconds())
                minutes_left = max(1, remaining_secs // 60)
                raise HTTPException(
                    status_code=status.HTTP_429_TOO_MANY_REQUESTS,
                    detail=f"Account temporarily locked. Try again in {minutes_left} minute(s).",
                    headers={"Retry-After": str(remaining_secs)},
                )

        # --- Verify credentials ---
        if not user or not user.is_active or not verify_password(password, user.hashed_password):
            # Record failure
            remaining, is_locked = login_rate_limiter.record_failed(email, client_ip)

            # Also update DB-level lockout if user exists
            if user:
                user.failed_login_attempts = (user.failed_login_attempts or 0) + 1
                if user.failed_login_attempts >= login_rate_limiter.max_failed:
                    from datetime import timedelta
                    user.locked_until = datetime.now(timezone.utc) + timedelta(
                        seconds=login_rate_limiter.lockout_seconds
                    )
                db.add(user)
                db.commit()

                # Log failed attempt
                log = activity_repo.model(
                    user_id=user.id,
                    action="LOGIN_FAILED",
                    description=f"Failed login attempt for {user.email}. {remaining} attempts remaining."
                )
                activity_repo.create(db, obj_in=log)

            if is_locked:
                raise HTTPException(
                    status_code=status.HTTP_429_TOO_MANY_REQUESTS,
                    detail="Account locked due to too many failed attempts. Try again in 15 minutes.",
                    headers={"Retry-After": str(login_rate_limiter.lockout_seconds)},
                )

            detail = "Incorrect email or password"
            if remaining > 0 and remaining < login_rate_limiter.max_failed:
                detail += f". {remaining} attempt(s) remaining before lockout."

            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail=detail,
                headers={"WWW-Authenticate": "Bearer"},
            )
            
        # --- Success: reset lockout state ---
        login_rate_limiter.record_success(email)
        user.failed_login_attempts = 0
        user.locked_until = None
        db.add(user)
        db.commit()

        access_token = create_access_token(subject=user.id, role=user.role)
        refresh_token = create_refresh_token(subject=user.id, role=user.role)
        
        # Log action
        log = activity_repo.model(
            user_id=user.id,
            action="USER_LOGIN",
            description=f"User {user.full_name} logged in."
        )
        activity_repo.create(db, obj_in=log)
        
        return Token(
            access_token=access_token,
            refresh_token=refresh_token,
            role=user.role
        )

auth_service = AuthService()
