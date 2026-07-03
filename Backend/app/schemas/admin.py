from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime
from app.schemas.user import UserBrief

class ActivityLogOut(BaseModel):
    id: int
    user_id: Optional[int]
    user: Optional[UserBrief]
    action: str
    description: str
    created_at: datetime

    class Config:
        from_attributes = True

class SystemStatsOut(BaseModel):
    total_users: int
    total_cases: int
    total_hearings: int
    total_documents: int
    clients_count: int
    lawyers_count: int
    judges_count: int
    admins_count: int

class AdminCreateUserRequest(BaseModel):
    full_name: str
    email: str
    role: str

class AdminCreateUserResponse(BaseModel):
    user: UserOut
    temporary_password: str
