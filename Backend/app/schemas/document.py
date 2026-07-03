from pydantic import BaseModel
from typing import Optional
from datetime import datetime
from app.schemas.user import UserBrief

class DocumentBase(BaseModel):
    case_id: int
    document_type: str  # EVIDENCE, LEGAL_DOCUMENT, COURT_ORDER, VERDICT, CONTRACT, etc.
    file_name: str
    visibility: str = "PUBLIC_TO_CASE"  # PUBLIC_TO_CASE, LAWYERS_ONLY, JUDGE_ONLY, ADMIN_ONLY
    description: Optional[str] = None

class DocumentCreate(DocumentBase):
    file_url: str

class DocumentUpdate(BaseModel):
    visibility: Optional[str] = None
    description: Optional[str] = None

class DocumentOut(DocumentBase):
    id: int
    file_url: str
    uploaded_by_id: int
    uploaded_by: Optional[UserBrief] = None
    uploaded_at: datetime

    class Config:
        from_attributes = True
