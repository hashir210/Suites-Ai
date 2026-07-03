from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime
from app.schemas.user import UserBrief

class CaseBase(BaseModel):
    title: str
    description: Optional[str] = None
    case_type: str
    priority: str = "MEDIUM"  # LOW, MEDIUM, HIGH, URGENT

class CaseCreate(CaseBase):
    client_id: Optional[int] = None

class CaseUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    case_type: Optional[str] = None
    priority: Optional[str] = None
    status: Optional[str] = None
    assigned_judge_id: Optional[int] = None

class LawyerAssignmentOut(BaseModel):
    id: int
    case_id: int
    lawyer: UserBrief
    assigned_at: datetime

    class Config:
        from_attributes = True

class CaseOut(CaseBase):
    id: int
    status: str
    client_id: int
    assigned_judge_id: Optional[int] = None
    client: Optional[UserBrief] = None
    assigned_judge: Optional[UserBrief] = None
    lawyer_assignments: List[LawyerAssignmentOut] = []
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True

class CaseAssignLawyers(BaseModel):
    lawyer_ids: List[int]
