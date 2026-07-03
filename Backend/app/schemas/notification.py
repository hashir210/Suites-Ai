from pydantic import BaseModel
from datetime import datetime

class NotificationBase(BaseModel):
    title: str
    message: str

class NotificationOut(NotificationBase):
    id: int
    user_id: int
    is_read: bool
    created_at: datetime

    class Config:
        from_attributes = True

class DemoRequestIn(BaseModel):
    email: str
    source: str = "GET_STARTED"
    full_name: str | None = None
    message: str | None = None

class AdminQueryIn(BaseModel):
    title: str
    message: str

