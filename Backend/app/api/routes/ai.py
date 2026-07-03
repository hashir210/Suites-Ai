from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
import datetime

from app.core.database import get_db
from app.api.dependencies.auth import get_current_user
from app.schemas.ai import AIChatRequest, AIResponse, AISummaryRequest, AIDocumentInsightRequest
from app.models.user import User
from app.services.ai_service import ai_service

router = APIRouter()

@router.post("/chat", response_model=AIResponse)
async def chat_with_ai(
    request: AIChatRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    response = await ai_service.chat_with_assistant(
        db, 
        user_id=current_user.id, 
        prompt=request.prompt, 
        case_id=request.case_id,
        document_ids=request.document_ids
    )
    return AIResponse(response=response, created_at=datetime.datetime.now())

@router.post("/case-summary")
async def generate_case_summary(
    request: AISummaryRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    summary = await ai_service.generate_case_summary(db, case_id=request.case_id, user_id=current_user.id)
    return {"summary": summary}

@router.post("/document-insights")
async def generate_document_insights(
    request: AIDocumentInsightRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    insights = await ai_service.generate_document_insights(db, document_id=request.document_id, user_id=current_user.id)
    return {"insights": insights}

@router.post("/case-entities")
async def generate_case_entities(
    request: AISummaryRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    entities = await ai_service.generate_case_entities(db, case_id=request.case_id, user_id=current_user.id)
    return {"entities": entities}

@router.post("/case-risks")
async def generate_case_risks(
    request: AISummaryRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    risks = await ai_service.generate_case_risks(db, case_id=request.case_id, user_id=current_user.id)
    return {"risks": risks}
