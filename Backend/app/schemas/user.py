from pydantic import BaseModel, EmailStr, Field, field_validator
from typing import Optional
from datetime import datetime
import re

# --- Password policy ---
PASSWORD_MIN_LENGTH = 8
PASSWORD_PATTERN = re.compile(
    r'^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*()_+\-=\[\]{};\'":\\|,.<>\/?`~])'
)
ALLOWED_SELF_REGISTER_ROLES = {"CLIENT", "LAWYER"}


class UserBase(BaseModel):
    full_name: str = Field(..., min_length=2, max_length=100)
    email: EmailStr

class UserCreate(UserBase):
    password: str = Field(..., min_length=PASSWORD_MIN_LENGTH, max_length=128)
    role: str = "CLIENT"  # ADMIN, LAWYER, JUDGE, CLIENT

    @field_validator("password")
    @classmethod
    def validate_password_strength(cls, v: str) -> str:
        if len(v) < PASSWORD_MIN_LENGTH:
            raise ValueError(f"Password must be at least {PASSWORD_MIN_LENGTH} characters long.")
        if not re.search(r'[a-z]', v):
            raise ValueError("Password must contain at least one lowercase letter.")
        if not re.search(r'[A-Z]', v):
            raise ValueError("Password must contain at least one uppercase letter.")
        if not re.search(r'\d', v):
            raise ValueError("Password must contain at least one digit.")
        if not re.search(r'[!@#$%^&*()_+\-=\[\]{};\'":\\|,.<>\/?`~]', v):
            raise ValueError("Password must contain at least one special character.")
        return v

    @field_validator("role")
    @classmethod
    def validate_role_for_self_registration(cls, v: str) -> str:
        role_upper = v.upper()
        if role_upper not in ALLOWED_SELF_REGISTER_ROLES:
            raise ValueError(
                f"Self-registration is only allowed for roles: {', '.join(sorted(ALLOWED_SELF_REGISTER_ROLES))}. "
                "Contact an administrator for ADMIN or JUDGE accounts."
            )
        return v

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class UserUpdate(BaseModel):
    full_name: Optional[str] = Field(None, min_length=2, max_length=100)
    email: Optional[EmailStr] = None
    password: Optional[str] = None

class UserOut(UserBase):
    id: int
    role: str
    profile_picture_url: Optional[str] = None
    is_active: bool
    created_at: datetime

    class Config:
        from_attributes = True
        
class UserBrief(BaseModel):
    id: int
    full_name: str
    email: EmailStr
    role: str
    profile_picture_url: Optional[str] = None

    class Config:
        from_attributes = True


# --- Admin-only user creation (no role restriction) ---
class AdminUserCreate(UserBase):
    """Used by admins to create users with any role including ADMIN and JUDGE."""
    password: str = Field(..., min_length=PASSWORD_MIN_LENGTH, max_length=128)
    role: str = "CLIENT"

    @field_validator("password")
    @classmethod
    def validate_password_strength(cls, v: str) -> str:
        if len(v) < PASSWORD_MIN_LENGTH:
            raise ValueError(f"Password must be at least {PASSWORD_MIN_LENGTH} characters long.")
        if not re.search(r'[a-z]', v):
            raise ValueError("Password must contain at least one lowercase letter.")
        if not re.search(r'[A-Z]', v):
            raise ValueError("Password must contain at least one uppercase letter.")
        if not re.search(r'\d', v):
            raise ValueError("Password must contain at least one digit.")
        if not re.search(r'[!@#$%^&*()_+\-=\[\]{};\'":\\|,.<>\/?`~]', v):
            raise ValueError("Password must contain at least one special character.")
        return v

    @field_validator("role")
    @classmethod
    def validate_role(cls, v: str) -> str:
        valid = {"ADMIN", "LAWYER", "JUDGE", "CLIENT"}
        if v.upper() not in valid:
            raise ValueError(f"Role must be one of: {', '.join(sorted(valid))}")
        return v
