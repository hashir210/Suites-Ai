from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List

from app.core.database import get_db
from app.api.dependencies.auth import get_current_user, RoleChecker
from app.schemas.hearing import HearingCreate, HearingOut, HearingUpdate, HearingBriefOut
from app.models.user import User
from app.models.hearing import Hearing
from app.models.case import Case
from app.models.case_assignment import CaseAssignment
from app.repositories import hearing_repo, case_repo, activity_repo
from app.services.notification_service import notification_service

router = APIRouter()

@router.post("/", response_model=HearingOut, status_code=status.HTTP_201_CREATED)
def schedule_hearing(
    hearing_in: HearingCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(RoleChecker(["JUDGE"]))
):
    case = case_repo.get(db, hearing_in.case_id)
    if not case:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Case not found")
        
    # Default to assigning current judge if judge_id is missing and user is judge
    judge_id = hearing_in.judge_id
    if not judge_id and current_user.role.upper() == "JUDGE":
        judge_id = current_user.id
        
    db_hearing = Hearing(
        case_id=hearing_in.case_id,
        judge_id=judge_id,
        scheduled_date=hearing_in.scheduled_date,
        courtroom=hearing_in.courtroom,
        notes=hearing_in.notes,
        status="SCHEDULED"
    )
    
    created = hearing_repo.create(db, obj_in=db_hearing)
    
    # Notify clients and lawyers
    notification_service.create_notification(
        db,
        user_id=case.client_id,
        title="Hearing Scheduled",
        message=f"A hearing for your case '{case.title}' has been scheduled on {created.scheduled_date} in {created.courtroom}."
    )
    
    # Notify assigned lawyers
    assignments = db.query(CaseAssignment).filter(CaseAssignment.case_id == case.id).all()
    for assign in assignments:
        notification_service.create_notification(
            db,
            user_id=assign.lawyer_id,
            title="Hearing Scheduled",
            message=f"Hearing scheduled for Case #{case.id} on {created.scheduled_date} in {created.courtroom}."
        )
        
    # Log audit
    log = activity_repo.model(
        user_id=current_user.id,
        action="SCHEDULE_HEARING",
        description=f"Scheduled hearing #{created.id} for Case #{case.id}."
    )
    activity_repo.create(db, obj_in=log)
    
    return created

@router.get("/", response_model=List[HearingBriefOut])
def list_hearings(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    role = current_user.role.upper()
    
    query = db.query(Hearing, Case.title.label("case_title")).join(Case, Case.id == Hearing.case_id)
    
    if role == "ADMIN":
        results = query.all()
    elif role == "CLIENT":
        results = query.filter(Case.client_id == current_user.id).all()
    elif role == "JUDGE":
        results = query.filter(Hearing.judge_id == current_user.id).all()
    elif role == "LAWYER":
        results = query.join(CaseAssignment, CaseAssignment.case_id == Case.id)\
                       .filter(CaseAssignment.lawyer_id == current_user.id).all()
    else:
        results = []
        
    hearings = []
    for h, case_title in results:
        hearings.append(HearingBriefOut(
            id=h.id,
            case_id=h.case_id,
            case_title=case_title,
            scheduled_date=h.scheduled_date,
            courtroom=h.courtroom,
            status=h.status,
            notes=h.notes,
            judge=h.judge
        ))
    return hearings

@router.put("/{id}", response_model=HearingOut)
def update_hearing(
    id: int,
    hearing_in: HearingUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(RoleChecker(["ADMIN", "JUDGE"]))
):
    hearing = hearing_repo.get(db, id)
    if not hearing:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Hearing not found")
        
    # If Judge is updating, verify they manage the hearing
    if current_user.role.upper() == "JUDGE" and hearing.judge_id != current_user.id:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Access denied")
        
    updated = hearing_repo.update(db, db_obj=hearing, obj_in=hearing_in)
    
    # Log audit
    log = activity_repo.model(
        user_id=current_user.id,
        action="UPDATE_HEARING",
        description=f"Updated hearing #{hearing.id} status to {hearing.status}."
    )
    activity_repo.create(db, obj_in=log)
    
    return updated
