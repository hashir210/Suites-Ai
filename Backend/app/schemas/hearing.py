from pydantic import BaseModel
from typing import Optional
from datetime import datetime
from app.schemas.user import UserBrief

class HearingBase(BaseModel):
    case_id: int
    scheduled_date: datetime
    courtroom: str
    notes: Optional[str] = None

class HearingCreate(HearingBase):
    judge_id: Optional[int] = None

class HearingUpdate(BaseModel):
    scheduled_date: Optional[datetime] = None
    courtroom: Optional[str] = None
    notes: Optional[str] = None
    status: Optional[str] = None
    judge_id: Optional[int] = None

class HearingOut(HearingBase):
    id: int
    judge_id: Optional[int] = None
    status: str
    judge: Optional[UserBrief] = None
    created_at: datetime

    class Config:
        from_attributes = True
        
class HearingBriefOut(BaseModel):
    id: int
    case_id: int
    case_title: Optional[str] = None
    scheduled_date: datetime
    courtroom: str
    status: str
    notes: Optional[str] = None
    judge: Optional[UserBrief] = None

    class Config:
        from_attributes = True
