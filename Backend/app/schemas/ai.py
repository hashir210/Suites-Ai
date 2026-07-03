from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime

class AIChatRequest(BaseModel):
    prompt: str
    case_id: Optional[int] = None
    document_ids: Optional[List[int]] = None

class AIResponse(BaseModel):
    response: str
    created_at: datetime

    class Config:
        from_attributes = True

class AISummaryRequest(BaseModel):
    case_id: int

class AIDocumentInsightRequest(BaseModel):
    document_id: int
