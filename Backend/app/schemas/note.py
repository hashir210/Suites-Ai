from pydantic import BaseModel
from datetime import datetime
from app.schemas.user import UserBrief

class NoteBase(BaseModel):
    case_id: int
    content: str

class NoteCreate(NoteBase):
    pass

class NoteOut(NoteBase):
    id: int
    author_id: int
    author: Optional[UserBrief] = None
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True
